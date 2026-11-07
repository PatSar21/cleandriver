// CleanDriver — automatische E-Mails für Kündigungen (§ 312k BGB) und Meldungen (Art. 16 DSA).
//
// Wird von einem Datenbank-Trigger (pg_net) nach jedem neuen Eintrag in
// public.cancellations bzw. public.content_notices aufgerufen: { table, id }.
// Die Funktion liest den Eintrag selbst mit dem Service-Role-Key und verschickt nur
// E-Mails, die für genau diesen Eintrag noch nicht verschickt wurden. Ein fremder
// Aufruf kann daher keine beliebigen Inhalte versenden.
//
// Benötigte Secrets (Supabase → Edge Functions → Secrets):
//   SMTP_HOST (z. B. smtp.ionos.de), SMTP_PORT (465), SMTP_USER, SMTP_PASS,
//   MAIL_FROM (z. B. "CleanDriver <hallo@cleandriver.eu>"), NOTIFY_TO (Empfänger der Benachrichtigung)
import nodemailer from "npm:nodemailer@6.9.16";
import { createClient } from "npm:@supabase/supabase-js@2.58.0";

// Leere oder nur aus Leerzeichen bestehende Secrets gelten als nicht gesetzt.
const env = (k: string, d = "") => (Deno.env.get(k) ?? "").trim() || d;
const sb = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });

const fmtTs = (iso: string) =>
  new Date(iso).toLocaleString("de-DE", { timeZone: "Europe/Berlin", dateStyle: "long", timeStyle: "medium" }) + " (Uhrzeit Berlin)";
const fmtDate = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("de-DE");

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

function transport() {
  const port = Number(env("SMTP_PORT", "465"));
  return nodemailer.createTransport({
    host: env("SMTP_HOST", "smtp.ionos.de"),
    port,
    secure: port === 465,
    auth: { user: env("SMTP_USER"), pass: env("SMTP_PASS") },
  });
}

function cancellationMails(c: Record<string, any>) {
  const art = c.kind === "ausserordentlich" ? "Außerordentliche Kündigung aus wichtigem Grund" : "Ordentliche Kündigung";
  const zeitpunkt = c.effective === "zum_datum" ? `zum ${fmtDate(c.effective_date)}` : "mit sofortiger Wirkung";
  const lines = [
    `Eingangsnummer: ${c.id}`,
    `Eingegangen am: ${fmtTs(c.created_at)}`,
    `Art der Kündigung: ${art}`,
    c.kind === "ausserordentlich" ? `Angegebener Grund: ${c.reason}` : null,
    `Name: ${c.full_name}`,
    `E-Mail-Adresse: ${c.email}`,
    c.account_email ? `E-Mail-Adresse des Kontos: ${c.account_email}` : null,
    `Gewünschter Zeitpunkt: ${zeitpunkt}`,
  ].filter(Boolean).join("\n");
  const user = {
    to: c.email,
    subject: "Eingangsbestätigung deiner Kündigung bei CleanDriver",
    text:
`Hallo ${c.full_name},

wir bestätigen den Eingang deiner Kündigung über die Schaltfläche „Verträge hier kündigen“ auf cleandriver.eu.

${lines}

Dein Nutzungsvertrag mit CleanDriver endet ${zeitpunkt}. Zu diesem Zeitpunkt deaktivieren wir dein Nutzerkonto; deine Daten werden nach Ablauf der gesetzlichen Aufbewahrungsfristen gelöscht (siehe Datenschutzerklärung).

Diese E-Mail wurde automatisch erstellt. Bei Fragen antworte einfach auf diese Nachricht.

CleanDriver
https://cleandriver.eu`,
  };
  const admin = {
    subject: `Neue Kündigung (${art}) – ${c.full_name}`,
    text: `Über den Kündigungsbutton ist eine Kündigung eingegangen.\n\n${lines}\n\nBitte das Konto zum Zeitpunkt deaktivieren und handled_at in der Tabelle cancellations setzen.`,
  };
  return { user, admin };
}

function noticeMails(n: Record<string, any>) {
  const lines = [
    `Eingangsnummer: ${n.id}`,
    `Eingegangen am: ${fmtTs(n.created_at)}`,
    `Fundstelle: ${n.location}`,
  ].join("\n");
  const user = n.notifier_email ? {
    to: n.notifier_email,
    subject: "Eingangsbestätigung deiner Meldung bei CleanDriver",
    text:
`Hallo${n.notifier_name ? " " + n.notifier_name : ""},

wir bestätigen den Eingang deiner Meldung nach Art. 16 des Digital Services Act.

${lines}

Wir prüfen die Meldung zeitnah, sorgfältig und objektiv und teilen dir unsere Entscheidung an diese E-Mail-Adresse mit.

Diese E-Mail wurde automatisch erstellt.

CleanDriver
https://cleandriver.eu`,
  } : null;
  const admin = {
    subject: `Neue Meldung (Art. 16 DSA) – ${String(n.location).slice(0, 60)}`,
    text: `Über das Meldeformular ist eine Meldung eingegangen.\n\n${lines}\n\nBegründung:\n${n.explanation}\n\nMeldende Person: ${n.notifier_name || "(keine Angabe)"} <${n.notifier_email || "keine E-Mail"}>\n\nBitte prüfen, entscheiden und decision/decided_at in der Tabelle content_notices setzen.`,
  };
  return { user, admin };
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json(405, { error: "method_not_allowed" });
  let body: { table?: string; id?: string };
  try { body = await req.json(); } catch { return json(400, { error: "bad_json" }); }
  const { table, id } = body;
  if (!id || !/^[0-9a-f-]{36}$/i.test(id) || (table !== "cancellations" && table !== "content_notices")) {
    return json(400, { error: "bad_request" });
  }
  if (!env("SMTP_USER") || !env("SMTP_PASS")) return json(503, { error: "smtp_not_configured" });

  const sentCol = table === "cancellations" ? "confirmation_sent_at" : "receipt_sent_at";
  const { data: row, error } = await sb.from(table).select("*").eq("id", id).maybeSingle();
  if (error || !row) return json(404, { error: "not_found" });

  const mails = table === "cancellations" ? cancellationMails(row) : noticeMails(row);
  const from = env("MAIL_FROM", env("SMTP_USER"));
  // NOTIFY_TO muss eine E-Mail-Adresse enthalten, sonst geht die Benachrichtigung an SMTP_USER.
  const notifyRaw = env("NOTIFY_TO");
  const notifyTo = /[^@\s<>]+@[^@\s<>]+\.[^@\s<>]+/.test(notifyRaw) ? notifyRaw : env("SMTP_USER");
  const tx = transport();
  const result: Record<string, string> = {};

  // 1) Bestätigung an die Person — nur einmal (Eintrag wird vorher "beansprucht").
  if (mails.user && !row[sentCol]) {
    const { data: claimed } = await sb.from(table).update({ [sentCol]: new Date().toISOString() })
      .eq("id", id).is(sentCol, null).select("id");
    if (claimed && claimed.length) {
      try {
        await tx.sendMail({ from, replyTo: notifyTo, to: mails.user.to, subject: mails.user.subject, text: mails.user.text });
        await sb.from(table).update({ mail_error: null }).eq("id", id);
        result.user = "sent";
      } catch (e) {
        await sb.from(table).update({ [sentCol]: null, mail_error: String(e).slice(0, 500) }).eq("id", id);
        result.user = "failed";
      }
    }
  }

  // 2) Benachrichtigung an CleanDriver — ebenfalls nur einmal.
  if (!row.admin_notified_at) {
    const { data: claimed } = await sb.from(table).update({ admin_notified_at: new Date().toISOString() })
      .eq("id", id).is("admin_notified_at", null).select("id");
    if (claimed && claimed.length) {
      try {
        await tx.sendMail({ from, to: notifyTo, replyTo: mails.user?.to, subject: mails.admin.subject, text: mails.admin.text });
        result.admin = "sent";
      } catch (e) {
        await sb.from(table).update({ admin_notified_at: null, mail_error: String(e).slice(0, 500) }).eq("id", id);
        result.admin = "failed";
      }
    }
  }

  const failed = Object.values(result).includes("failed");
  return json(failed ? 502 : 200, { ok: !failed, result });
});
