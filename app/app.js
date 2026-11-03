/* ===== CleanDriver app ===== */
(function () {
  const cfg = window.CLEANDRIVER_CONFIG || {};
  const LIVE = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase);
  const sb = LIVE ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;
  window._sb = sb;

  // Major European festivals (big parking/camping + party scene) where a sober-driver service fits.
  const FESTIVAL_GROUPS = [
    { country: "🇧🇪 Belgium", items: ["Tomorrowland", "Pukkelpop", "Rock Werchter", "Dour Festival", "Extrema Outdoor"] },
    { country: "🇳🇱 Netherlands", items: ["Awakenings", "Defqon.1", "Mysteryland", "Lowlands", "Dekmantel", "DGTL Amsterdam", "Amsterdam Open Air", "Verknipt"] },
    { country: "🇩🇪 Germany", items: ["Rock am Ring", "Rock im Park", "Wacken Open Air", "Parookaville", "Hurricane Festival", "Southside Festival", "Lollapalooza Berlin", "Deichbrand", "Splash! Festival", "Highfield Festival", "Time Warp", "Nature One", "World Club Dome", "Mayday Dortmund", "Fusion Festival", "Airbeat One", "SonneMondSterne", "Superbloom", "Summer Breeze", "Sputnik Spring Break", "Electrisize", "Open Beatz", "Ruhr-in-Love", "MS Dockville", "Ikarus Festival", "HIVE Festival", "Ferdinands Feld Festival", "NIBIRII Festival", "Syndicate", "Zurück zu den Wurzeln", "Bachblyten Festival", "Psychedelic Experience Open Air", "Indian Spirit", "Psychedelic Circus Festival", "Blacklist Festival", "Toxicator", "Modus Festival", "Third Eye Festival", "Stone Techno Festival", "Libella Festival", "Hexon Festival", "Habitat Festival", "Feel Festival", "Love Family Park", "Juicy Beats", "Faceless Open Air", "Greenfields Open Air", "Overdrive Open Air", "Shifted Festival", "San Hejmo", "Electric Horizon Festival", "Echelon Festival", "Tanzinsel Festival", "Zukunftsmusik Open Air", "Wilde Möhre Festival", "Solå Festival", "Bassaffekt Open Air", "Future Beatzz Festival", "Hell Festival", "Ferra Festival", "Waves Open Air", "Glücksgefühle Festival", "Solem Festival", "Camakavum Festival", "Rheingrün Open Air", "The Holy Shit Show", "Fairground Festival", "Hardshift Festival", "Army of Hardcore", "Docklands Festival", "Affenkäfig Festival"] },
    { country: "🇬🇧 United Kingdom", items: ["Creamfields", "Boomtown Fair", "Parklife", "Glastonbury", "Field Day"] },
    { country: "🇪🇸 Spain", items: ["Primavera Sound", "Sónar", "Medusa Festival", "Dreambeach", "A Summer Story"] },
    { country: "🇭🇷 Croatia", items: ["Ultra Europe", "Hideout Festival", "Sonus Festival", "Fresh Island"] },
    { country: "🇷🇸 Serbia", items: ["EXIT Festival"] },
    { country: "🇷🇴 Romania", items: ["UNTOLD", "Neversea"] },
    { country: "🇭🇺 Hungary", items: ["Sziget", "Balaton Sound", "Ozora Festival"] },
    { country: "🇵🇹 Portugal", items: ["Boom Festival", "Afro Nation", "NOS Alive"] },
    { country: "🇫🇷 France", items: ["Hellfest", "Nuits Sonores", "Marvellous Island", "Astropolis", "Les Plages Électroniques"] },
    { country: "🇮🇹 Italy", items: ["Kappa FuturFestival"] },
    { country: "🇦🇹 Austria", items: ["Electric Love", "Snowbombing"] },
    { country: "🇨🇭 Switzerland", items: ["Street Parade", "Caprices Festival"] },
    { country: "🇨🇿 Czechia", items: ["Beats for Love"] },
    { country: "🇵🇱 Poland", items: ["Audioriver", "Tauron Nowa Muzyka"] },
    { country: "🇩🇰 Denmark", items: ["Roskilde Festival", "Copenhagen Distortion", "NorthSide Festival"] },
    { country: "🇱🇺 Luxembourg", items: ["LOA Festival (Luxembourg Open Air)", "e-Lake Festival"] },
  ];
  const FESTIVALS_BASE = FESTIVAL_GROUPS.reduce((a, g) => a.concat(g.items), []);
  const CUSTOM_KEY = "cleandriver_custom_festivals";
  // Basic sanity gate so people can't add nonsense as a "festival".
  function isPlausibleFestival(name) {
    name = (name || "").trim();
    if (name.length < 3 || name.length > 60) return false;
    const letters = name.replace(/[^A-Za-zÀ-ÿäöüßÄÖÜ]/g, "");
    if (letters.length < 3) return false;                       // must be mostly letters
    if (!/[aeiouyäöüàáâãèéêëìíîïòóôõùúûAEIOUYÄÖÜ]/.test(name)) return false; // must contain a vowel
    if (/(.)\1\1\1/.test(name)) return false;                   // no 4+ identical chars in a row (aaaa)
    if (new Set(letters.toLowerCase().split("")).size < 3) return false;    // too few distinct letters (asasas)
    if (/^[0-9\W]+$/.test(name)) return false;                  // not only numbers/symbols
    return true;
  }
  // Hide contact details shared in the free chat, so rides run through the platform (free booking) instead of swapping numbers off-platform.
  function redactContact(text) {
    let redacted = false;
    const HID = "🔒[hidden until booking]";
    let out = String(text);
    // e-mail addresses
    out = out.replace(/[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}/g, () => { redacted = true; return HID; });
    // phone numbers: 7+ digits, allowing spaces / dashes / dots / brackets / +
    out = out.replace(/(\+?\d[\d\s().\-]{5,}\d)/g, (m) => { if (m.replace(/\D/g, "").length >= 7) { redacted = true; return HID; } return m; });
    // spelled-out numbers (5+ in a row) — German + English
    const nw = "(?:null|eins|zwei|drei|vier|f\\u00fcnf|fuenf|sechs|sieben|acht|neun|zero|one|two|three|four|five|six|seven|eight|nine|oh)";
    out = out.replace(new RegExp("(?:\\b" + nw + "\\b[\\s,.\\-]*){5,}", "gi"), () => { redacted = true; return HID; });
    // messaging handles / off-platform apps
    out = out.replace(/\b(whats\s?app|telegram|signal|insta(?:gram)?|snap(?:chat)?|@[A-Za-z0-9._]{2,})\b[:\s]*[A-Za-z0-9._+]*/gi, () => { redacted = true; return HID; });
    return { clean: out, redacted };
  }
  function getCustomFestivals() { try { return JSON.parse(localStorage.getItem(CUSTOM_KEY) || "[]"); } catch { return []; } }
  function addCustomFestival(name) {
    name = (name || "").trim(); if (!name) return;
    const c = getCustomFestivals();
    if (!c.includes(name) && !FESTIVALS_BASE.includes(name)) { c.push(name); localStorage.setItem(CUSTOM_KEY, JSON.stringify(c)); }
  }
  function allGroups() {
    const custom = getCustomFestivals();
    return custom.length ? FESTIVAL_GROUPS.concat([{ country: "➕ Added by the community", items: custom }]) : FESTIVAL_GROUPS;
  }
  const FESTIVALS = () => allGroups().reduce((a, g) => a.concat(g.items), []);
  function festivalOptions(selected) {
    return allGroups().map(g =>
      `<optgroup label="${esc(g.country)}">` +
      g.items.map(f => `<option value="${esc(f)}"${f === selected ? " selected" : ""}>${esc(f)}</option>`).join("") +
      `</optgroup>`
    ).join("");
  }
  function offerSelectHTML() {
    return `<option value="" disabled selected>${esc(tr("off_choose", "Choose a festival…"))}</option>` + festivalOptions() +
      `<option value="__add__">${esc(tr("off_addbtn", "➕ Add another festival…"))}</option>`;
  }

  /* ---------- helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const initials = (n) => { const w = String(n || "?").match(/[A-Za-z0-9]+/g) || ["?"]; return (w[0][0] + (w[1] ? w[1][0] : "")).toUpperCase(); };
  // Public display name: first name + last initial only. Full name + phone are revealed after booking.
  const publicName = (n) => { const p = String(n || "").trim().split(/\s+/).filter(Boolean); return p.length > 1 ? p[0] + " " + p[1][0] + "." : (p[0] || "User"); };
  const tr = (k, d) => (window.t ? window.t(k) : (d != null ? d : k)); // localize a dynamic string
  const fmtDate = (d) => { try { return new Date(d).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" }); } catch { return d; } };
  const fmtTime = (d) => { try { return new Date(d).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }); } catch { return ""; } };

  let toastTimer = null;
  window.toast = function (msg) {
    let el = $(".toast");
    if (!el) { el = document.createElement("div"); el.className = "toast"; document.body.appendChild(el); }
    el.innerHTML = msg;
    requestAnimationFrame(() => el.classList.add("show"));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 3600);
  };

  window.go = function (screen) {
    $$(".app-screen").forEach(s => s.classList.remove("active"));
    const t = $("#screen-" + screen);
    if (t) t.classList.add("active");
    CD.state.screen = screen;
    CD.renderNav();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* ----- service types (festival drive today; city/home-drive scaffold for expansion) ----- */
  const SERVICE_TYPES = [
    { id: "festival", icon: "🎪", key: "svc_festival", d: "Festival" },
    { id: "city", icon: "🌃", key: "svc_city", d: "Stadt / Heimfahrt" },
  ];
  function serviceToggleHTML(active) {
    return SERVICE_TYPES.map((s) => `<button type="button" class="seg ${s.id === active ? "active" : ""}" onclick="CD.setServiceType('${s.id}')">${s.icon} ${esc(tr(s.key, s.d))}</button>`).join("");
  }

  /* ================= DEMO BACKEND (used until live database is connected) ================= */
  function DemoDB() {
    const KEY = "cleandriver_demo_v7";
    function seed() {
      const today = new Date();
      const d = (n) => { const x = new Date(today); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
      return {
        users: {
          u_lena: { id: "u_lena", name: "Lena Vermeulen", email: "lena@example.com", phone: "+49 171 2345678", rides: 34, up: 33, down: 1, verified: true },
          u_marco: { id: "u_marco", name: "Marco Dietrich", email: "marco@example.com", phone: "+49 152 99887766", rides: 58, up: 55, down: 3, verified: true },
          u_sven: { id: "u_sven", name: "Sven Kloos", email: "sven@example.com", phone: "+31 6 12345678", rides: 12, up: 12, down: 0, verified: true },
          u_amir: { id: "u_amir", name: "Amir Benali", email: "amir@example.com", phone: "+49 176 55443322", rides: 4, up: 4, down: 0, verified: false },
          u_julie: { id: "u_julie", name: "Julie Maes", email: "julie@example.com", phone: "+49 160 11223344", rides: 41, up: 40, down: 1, verified: true },
        },
        listings: [
          { id: "l1", driver_id: "u_lena", festival: "Tomorrowland", service_type: "festival", event_date: d(2), price: null, note: "Near blue zone entrance from 1am. Up to 4 passengers, calm driver.", created_at: Date.now() - 3600e3 },
          { id: "l2", driver_id: "u_marco", festival: "Tomorrowland", service_type: "festival", event_date: d(2), price: null, note: "10+ festivals done. I bring water and a phone charger.", created_at: Date.now() - 7200e3 },
          { id: "l3", driver_id: "u_sven", festival: "Awakenings", service_type: "festival", event_date: d(5), price: null, note: "Sober every weekend. Speak EN/NL/DE.", created_at: Date.now() - 5400e3 },
          { id: "l4", driver_id: "u_amir", festival: "Rock Werchter", service_type: "festival", event_date: d(9), price: null, note: "Friendly, on time, automatic & manual.", created_at: Date.now() - 9000e3 },
          { id: "l5", driver_id: "u_julie", festival: "Pukkelpop", service_type: "festival", event_date: d(14), price: null, note: "Female driver, happy to drive groups of friends.", created_at: Date.now() - 1200e3 },
          { id: "l6", driver_id: "u_marco", festival: "Lowlands", service_type: "festival", event_date: d(21), price: null, note: "Long distance no problem, I'll get you all the way home.", created_at: Date.now() - 600e3 },
          { id: "c1", driver_id: "u_marco", festival: "Köln", service_type: "city", event_date: d(1), price: null, note: "Bringe dich und dein Auto sicher aus der Innenstadt nach Hause. Klapproller dabei.", created_at: Date.now() - 3000e3 },
          { id: "c2", driver_id: "u_julie", festival: "Berlin", service_type: "city", event_date: d(3), price: null, note: "Abends nach Feier oder Restaurant. Automatik & Schaltung.", created_at: Date.now() - 4200e3 },
          { id: "c3", driver_id: "u_sven", festival: "München", service_type: "city", event_date: d(2), price: null, note: "Nüchtern, pünktlich, spreche DE/EN.", created_at: Date.now() - 1500e3 },
        ],
        conversations: [],
        messages: [],
        requests: [
          { id: "rq1", rider_id: "u_julie", festival: "Tomorrowland", service_type: "festival", event_date: d(2), note: "Automatic car, 2 of us, heading to Antwerp. Meet at Blue Zone P.", created_at: Date.now() - 2400e3 },
          { id: "rq2", rider_id: "u_amir", festival: "Awakenings", service_type: "festival", event_date: d(5), note: "Need someone calm, manual car, going towards Utrecht.", created_at: Date.now() - 4800e3 },
          { id: "rqc1", rider_id: "u_amir", festival: "Hamburg", service_type: "city", event_date: d(1), note: "Nach der Firmenfeier, Automatik, Richtung Altona.", created_at: Date.now() - 2000e3 },
        ],
      };
    }
    let db = JSON.parse(localStorage.getItem(KEY) || "null") || seed();
    const save = () => localStorage.setItem(KEY, JSON.stringify(db));
    const SKEY = "cleandriver_demo_session";

    const driverReplies = [
      "Hey! Yeah I'm available that night 👍 Where's your car parked?",
      "Sure thing — I'll be at the blue zone entrance around 1am. Sound good?",
      "No problem! How many of you are there? I can take up to 4.",
    ];

    return {
      live: false,
      async currentUser() {
        const s = JSON.parse(localStorage.getItem(SKEY) || "null");
        return s;
      },
      async signIn() { return this.signInWith("google"); },
      async signInWith(provider, email) {
        let me;
        if (provider === "email") {
          const n = ((email || "you").split("@")[0]) || "you";
          me = { id: "me", name: n.charAt(0).toUpperCase() + n.slice(1), email: email || "you@email.com", demo: true };
        } else if (provider === "apple") {
          me = { id: "me", name: "You (Apple demo)", email: "you@icloud.com", demo: true };
        } else {
          me = { id: "me", name: "You (demo)", email: "you@cleandriver.app", demo: true };
        }
        localStorage.setItem(SKEY, JSON.stringify(me));
        db.users.me = me; save();
        return me;
      },
      async signOut() { localStorage.removeItem(SKEY); },
      async listListings(festival, serviceType) {
        const st = serviceType || "festival";
        let rows = db.listings.slice().filter(r => (r.service_type || "festival") === st).sort((a, b) => b.created_at - a.created_at);
        if (festival && festival !== "All") rows = rows.filter(r => r.festival === festival);
        return rows.map(r => ({ ...r, driver: db.users[r.driver_id] || { name: "Driver" } }));
      },
      async createListing({ festival, event_date, price, note, service_type }) {
        const me = await this.currentUser();
        const row = { id: "l" + Date.now(), driver_id: me.id, festival, service_type: service_type || "festival", event_date, price: Number(price), note: note || "", created_at: Date.now() };
        db.listings.unshift(row); save(); return row;
      },
      async listRequests(festival, serviceType) {
        const st = serviceType || "festival";
        let rows = (db.requests || []).slice().filter(r => (r.service_type || "festival") === st).sort((a, b) => b.created_at - a.created_at);
        if (festival && festival !== "All") rows = rows.filter(r => r.festival === festival);
        return rows.map(r => ({ ...r, rider: db.users[r.rider_id] || { name: "Rider" } }));
      },
      async createRequest({ festival, event_date, note, service_type }) {
        const me = await this.currentUser();
        const row = { id: "rq" + Date.now(), rider_id: me.id, festival, service_type: service_type || "festival", event_date, note: note || "", created_at: Date.now() };
        db.requests = db.requests || []; db.requests.unshift(row); save(); return row;
      },
      async startRequestConversation(req) {
        const me = await this.currentUser();
        let c = db.conversations.find(x => x.request_id === req.id && (x.driver_id === me.id || x.rider_id === me.id));
        let created = false;
        if (!c) { c = { id: "c" + Date.now(), request_id: req.id, festival: req.festival, rider_id: req.rider_id, driver_id: me.id, created_at: Date.now() }; db.conversations.unshift(c); save(); created = true; }
        return { id: c.id, created };
      },
      async startConversation(listing) {
        const me = await this.currentUser();
        let c = db.conversations.find(x => x.listing_id === listing.id && x.rider_id === me.id);
        let created = false;
        if (!c) {
          c = { id: "c" + Date.now(), listing_id: listing.id, festival: listing.festival, rider_id: me.id, driver_id: listing.driver_id, created_at: Date.now() };
          db.conversations.unshift(c); save(); created = true;
        }
        return { id: c.id, created };
      },
      async getMeeting(cid) { const c = db.conversations.find(x => x.id === cid); return (c && c.meeting) ? c.meeting : null; },
      async setMeeting(cid, m) { const c = db.conversations.find(x => x.id === cid); if (c) { c.meeting = m; save(); } return m; },
      async getRideStatus(cid) { const c = db.conversations.find(x => x.id === cid); return (c && c.ride_status) || "chatting"; },
      async setRideStatus(cid, s) { const c = db.conversations.find(x => x.id === cid); if (c) { c.ride_status = s; save(); } return s; },
      async getContact(cid) {
        const me = await this.currentUser();
        const c = db.conversations.find(x => x.id === cid); if (!c) return null;
        const otherId = c.rider_id === me.id ? c.driver_id : c.rider_id;
        const u = db.users[otherId] || {};
        return { name: u.name || "User", phone: u.phone || "—" };
      },
      async isRated(cid) { const c = db.conversations.find(x => x.id === cid); return !!(c && c.rated); },
      async rateDriver(cid, val) {
        const c = db.conversations.find(x => x.id === cid); if (!c) return;
        const u = db.users[c.driver_id];
        if (u) { u.rides = (u.rides || 0) + 1; if (val === "up") u.up = (u.up || 0) + 1; else u.down = (u.down || 0) + 1; }
        c.rated = true; save();
      },
      async reportUser(otherId, reason) { db.reports = db.reports || []; db.reports.push({ otherId, reason, ts: Date.now() }); save(); },
      async listConversations() {
        const me = await this.currentUser();
        return db.conversations
          .filter(c => c.rider_id === me.id || c.driver_id === me.id)
          .map(c => {
            const otherId = c.rider_id === me.id ? c.driver_id : c.rider_id;
            const msgs = db.messages.filter(m => m.conversation_id === c.id).sort((a, b) => a.created_at - b.created_at);
            const last = msgs[msgs.length - 1];
            return {
              id: c.id, festival: c.festival, other_id: otherId,
              other_name: publicName((db.users[otherId] || {}).name || "Driver"),
              last_text: last ? last.body : "Say hi to arrange your ride",
              last_at: last ? last.created_at : c.created_at,
            };
          })
          .sort((a, b) => b.last_at - a.last_at);
      },
      async listMessages(cid) {
        return db.messages.filter(m => m.conversation_id === cid).sort((a, b) => a.created_at - b.created_at);
      },
      async sendMessage(cid, body) {
        const me = await this.currentUser();
        const m = { id: "m" + Date.now(), conversation_id: cid, sender_id: me.id, body, created_at: Date.now() };
        db.messages.push(m); save();
        // simulate the driver replying so messaging is visibly two-way in the demo
        const c = db.conversations.find(x => x.id === cid);
        const mineCount = db.messages.filter(x => x.conversation_id === cid && x.sender_id === me.id).length;
        if (c && mineCount <= driverReplies.length) {
          const reply = driverReplies[mineCount - 1];
          setTimeout(() => {
            db.messages.push({ id: "m" + Date.now(), conversation_id: cid, sender_id: c.driver_id, body: reply, created_at: Date.now() });
            save();
            if (CD.state.activeConvo === cid && CD.state.screen === "messages") CD.openThread(cid, true);
          }, 1300);
        }
        return m;
      },
      subscribe() { return () => {}; },
    };
  }

  /* ================= LIVE BACKEND (Supabase) ================= */
  function SupabaseDB() {
    return {
      live: true,
      async currentUser() {
        const { data } = await sb.auth.getUser();
        const u = data && data.user;
        if (!u) return null;
        return { id: u.id, name: u.user_metadata.full_name || u.user_metadata.name || u.email, email: u.email, avatar: u.user_metadata.avatar_url };
      },
      async signOut() { await sb.auth.signOut(); },
      // 5 € Unkostenbeitrag (rider side) when confirming a connection with a driver.
      async startBookingPayment(listingId) {
        window.location.href = "/.netlify/functions/mollie-booking?listing=" + encodeURIComponent(listingId);
      },
      async listListings(festival, serviceType) {
        let q = sb.from("listings").select("*, driver:profiles!listings_driver_id_fkey(id,full_name)").eq("service_type", serviceType || "festival").order("created_at", { ascending: false });
        if (festival && festival !== "All") q = q.eq("festival", festival);
        const { data, error } = await q;
        if (error) { console.error(error); return []; }
        return (data || []).map(r => ({ ...r, driver: { id: r.driver && r.driver.id, name: (r.driver && r.driver.full_name) || "Driver" } }));
      },
      async createListing({ festival, event_date, price, note, service_type }) {
        const me = await this.currentUser();
        const { data, error } = await sb.from("listings").insert({ driver_id: me.id, festival, service_type: service_type || "festival", event_date, price: Number(price), note: note || "" }).select().single();
        if (error) throw error; return data;
      },
      async listRequests(festival, serviceType) {
        let q = sb.from("requests").select("*, rider:profiles!requests_rider_id_fkey(id,full_name)").eq("service_type", serviceType || "festival").order("created_at", { ascending: false });
        if (festival && festival !== "All") q = q.eq("festival", festival);
        const { data, error } = await q;
        if (error) { console.error(error); return []; }
        return (data || []).map(r => ({ ...r, rider: { id: r.rider && r.rider.id, name: (r.rider && r.rider.full_name) || "Rider" } }));
      },
      async createRequest({ festival, event_date, note, service_type }) {
        const me = await this.currentUser();
        const { data, error } = await sb.from("requests").insert({ rider_id: me.id, festival, service_type: service_type || "festival", event_date, note: note || "" }).select().single();
        if (error) throw error; return data;
      },
      async startRequestConversation(req) {
        const me = await this.currentUser();
        const { data: existing } = await sb.from("conversations").select("id").eq("request_id", req.id).eq("driver_id", me.id).maybeSingle();
        if (existing) return { id: existing.id, created: false };
        const { data, error } = await sb.from("conversations").insert({ request_id: req.id, festival: req.festival, rider_id: req.rider.id, driver_id: me.id }).select("id").single();
        if (error) throw error; return { id: data.id, created: true };
      },
      async startConversation(listing) {
        const me = await this.currentUser();
        const { data: existing } = await sb.from("conversations").select("id").eq("listing_id", listing.id).eq("rider_id", me.id).maybeSingle();
        if (existing) return { id: existing.id, created: false };
        const { data, error } = await sb.from("conversations").insert({ listing_id: listing.id, festival: listing.festival, rider_id: me.id, driver_id: listing.driver.id }).select("id").single();
        if (error) throw error; return { id: data.id, created: true };
      },
      async getMeeting(cid) {
        const { data } = await sb.from("conversations").select("meeting_place, meeting_time, meeting_phone").eq("id", cid).maybeSingle();
        if (!data || !data.meeting_place) return null;
        return { place: data.meeting_place, time: data.meeting_time, phone: data.meeting_phone };
      },
      async setMeeting(cid, m) {
        const { error } = await sb.from("conversations").update({ meeting_place: m.place, meeting_time: m.time, meeting_phone: m.phone }).eq("id", cid);
        if (error) throw error; return m;
      },
      async getRideStatus(cid) {
        const { data } = await sb.from("conversations").select("ride_status").eq("id", cid).maybeSingle();
        return (data && data.ride_status) || "chatting";
      },
      async setRideStatus(cid, s) {
        const { error } = await sb.from("conversations").update({ ride_status: s }).eq("id", cid);
        if (error) throw error; return s;
      },
      async getContact(cid) {
        // Secure RPC returns the phone only after a paid booking (see get_contact in the SQL).
        const { data, error } = await sb.rpc("get_contact", { p_conversation: cid });
        if (error || !data || !data.length) return { name: "User", phone: "🔒 unlocks after booking" };
        return { name: data[0].name || "User", phone: data[0].phone || "🔒 unlocks after booking" };
      },
      // €2 booking fee via Mollie — unlocks contact once paid (webhook sets ride_status='booked').
      async startBookingPayment(cid) { window.location.href = "/.netlify/functions/mollie-booking?conversation=" + encodeURIComponent(cid); },
      // Real refund: a server function verifies the no-show + issues the Mollie refund of the €2 booking fee.
      async requestRefund(cid) { window.location.href = "/.netlify/functions/mollie-refund?conversation=" + encodeURIComponent(cid); },
      async isRated(cid) {
        const me = await this.currentUser(); if (!me) return false;
        const { data } = await sb.from("ratings").select("id").eq("conversation_id", cid).eq("rater_id", me.id).maybeSingle();
        return !!data;
      },
      async rateDriver(cid, val) {
        const me = await this.currentUser();
        const { data: c } = await sb.from("conversations").select("driver_id").eq("id", cid).maybeSingle();
        if (!c) return;
        await sb.from("ratings").insert({ conversation_id: cid, rater_id: me.id, ratee_id: c.driver_id, thumbs_up: val === "up" });
      },
      async reportUser(otherId, reason) {
        const me = await this.currentUser();
        await sb.from("reports").insert({ reporter_id: me.id, reported_id: otherId, reason: reason || "" });
      },
      async listConversations() {
        const me = await this.currentUser();
        const { data, error } = await sb.from("conversations")
          .select("id, festival, rider_id, driver_id, created_at, rider:profiles!conversations_rider_id_fkey(full_name), driver:profiles!conversations_driver_id_fkey(full_name), messages(body,created_at)")
          .order("created_at", { ascending: false });
        if (error) { console.error(error); return []; }
        return (data || []).map(c => {
          const mine = c.rider_id === me.id;
          const msgs = (c.messages || []).slice().sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
          const last = msgs[msgs.length - 1];
          return {
            id: c.id, festival: c.festival, other_id: mine ? c.driver_id : c.rider_id,
            other_name: publicName((mine ? (c.driver && c.driver.full_name) : (c.rider && c.rider.full_name)) || "Driver"),
            last_text: last ? last.body : "Say hi to arrange your ride",
            last_at: last ? new Date(last.created_at).getTime() : new Date(c.created_at).getTime(),
          };
        }).sort((a, b) => b.last_at - a.last_at);
      },
      async listMessages(cid) {
        const { data, error } = await sb.from("messages").select("*").eq("conversation_id", cid).order("created_at", { ascending: true });
        if (error) { console.error(error); return []; }
        return (data || []).map(m => ({ ...m, created_at: new Date(m.created_at).getTime() }));
      },
      async sendMessage(cid, body) {
        const me = await this.currentUser();
        const { data, error } = await sb.from("messages").insert({ conversation_id: cid, sender_id: me.id, body }).select().single();
        if (error) throw error; return data;
      },
      subscribe(cid, cb) {
        const ch = sb.channel("msg-" + cid)
          .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: "conversation_id=eq." + cid }, cb)
          .subscribe();
        return () => sb.removeChannel(ch);
      },
    };
  }

  const DB = LIVE ? SupabaseDB() : DemoDB();

  /* ================= UI CONTROLLER ================= */
  const CD = window.CD = {
    state: { user: null, sub: null, screen: "home", serviceType: "festival", activeFestival: "All", browseMode: "drivers", requests: [], activeConvo: null, convos: [], unsub: null },

    // Access is FREE — the platform earns only a flat 5 € Unkostenbeitrag per confirmed connection (no membership, no gate).
    async refreshSub() { this.state.sub = { status: "free" }; return this.state.sub; },
    isActive() { return true; },
    async guardAccess() { return !!this.state.user; },

    // In-flight guard: stops the same action firing twice (impatient clicks / high load) — protects payments especially.
    _busy: {},
    async once(key, fn) {
      if (this._busy[key]) { window.toast("⏳ One moment — still processing…"); return; }
      this._busy[key] = true;
      try { return await fn(); }
      catch (err) { console.error(err); window.toast("The service is busy — please try again in a moment."); }
      finally { this._busy[key] = false; }
    },

    async init() {
      // populate the festival dropdown on the offer form
      const sel = $("#of-festival");
      if (sel) {
        sel.innerHTML = offerSelectHTML();
        sel.addEventListener("change", function () {
          const custom = $("#of-festival-custom");
          if (!custom) return;
          const adding = this.value === "__add__";
          custom.style.display = adding ? "block" : "none";
          custom.required = adding;
          if (adding) custom.focus();
        });
      }
      const rqSel = $("#rq-festival");
      if (rqSel) rqSel.innerHTML = `<option value="" disabled selected>${esc(tr("off_choose", "Choose a festival…"))}</option>` + festivalOptions();

      // restore session
      if (LIVE) {
        const { data } = await sb.auth.getSession();
        if (data && data.session) this.state.user = await DB.currentUser();
        sb.auth.onAuthStateChange(async (_e, sess) => {
          this.state.user = sess ? await DB.currentUser() : null;
          await this.refreshSub();
          this.renderNav();
          if (sess && this.state.screen === "home") this.routeAfterAuth();
        });
      } else {
        this.state.user = await DB.currentUser();
      }
      await this.refreshSub();
      this.renderNav();
      if (this.state.user && this.state.screen === "home") this.routeAfterAuth();
    },

    routeAfterAuth() { this.openBrowse(); },

    renderNav() {
      const el = $("#nav-actions"); if (!el) return;
      const u = this.state.user;
      const tt = (k, d) => (window.t ? window.t(k) : d);
      const bn = $("#bottom-nav");
      document.body.classList.toggle("signed-in", !!u);
      if (bn) {
        const sc = this.state.screen;
        bn.innerHTML = !u ? "" : `
          <button class="${sc === "browse" ? "active" : ""}" onclick="CD.openBrowse()"><span class="bi">🔎</span>${esc(tt("tab_browse", "Browse"))}</button>
          <button class="${sc === "offer" ? "active" : ""}" onclick="CD.openOffer()"><span class="bi">🚗</span>${esc(tt("bn_offer", "Offer"))}</button>
          <button class="${sc === "messages" ? "active" : ""}" onclick="CD.openMessages()"><span class="bi">💬</span>${esc(tt("tab_messages", "Messages"))}</button>`;
      }
      if (!u) {
        el.innerHTML = `
          <a href="#how" class="hide-mobile">${esc(tt("nav_how", "How it works"))}</a>
          <button class="btn btn-cyan btn-sm" onclick="login()">${esc(tt("nav_signin", "Sign in"))}</button>`;
        return;
      }
      const sc = this.state.screen;
      const av = u.avatar ? `<img class="avatar" src="${esc(u.avatar)}" alt="" />` : `<div class="dc-ava" style="width:34px;height:34px;font-size:.85rem">${esc(initials(u.name))}</div>`;
      el.innerHTML = `
        <button class="tab ${sc === "browse" ? "active" : ""}" onclick="CD.openBrowse()">${esc(tt("tab_browse", "Browse"))}</button>
        <button class="tab ${sc === "offer" ? "active" : ""}" onclick="CD.openOffer()">${esc(tt("tab_offer", "Offer to drive"))}</button>
        <button class="tab ${sc === "messages" ? "active" : ""}" onclick="CD.openMessages()">${esc(tt("tab_messages", "Messages"))}</button>
        <div class="menu-wrap">
          <span style="cursor:pointer" onclick="CD.toggleMenu(event)">${av}</span>
          <div class="menu" id="user-menu">
            <div class="me"><b>${esc(u.name)}</b><span>${esc(u.email || "")}</span></div>
            <button onclick="CD.openFaq()">${esc(tt("footer_help", "Help & FAQ"))}</button>
            <button onclick="CD.signOut()">${esc(tt("menu_signout", "Sign out"))}</button>
          </div>
        </div>`;
    },

    toggleMenu(e) { e && e.stopPropagation(); const m = $("#user-menu"); if (m) m.classList.toggle("open"); },

    async signIn() {
      this.state.user = await DB.signIn();
      await this.refreshSub();
      this.renderNav();
      this.openBrowse();
      window.toast("✨ Welcome back!");
    },

    /* ----- auth modal (Google / Apple / email) ----- */
    openAuth(intent) {
      this.state.authIntent = intent || null;
      const cb = $("#agb-accept"); if (cb) cb.checked = false;
      this.agbChanged();
      const m = $("#auth-modal"); if (m) m.classList.add("open");
    },
    closeAuth() { const m = $("#auth-modal"); if (m) m.classList.remove("open"); },
    // Mandatory AGB/Datenschutz acceptance gates every sign-in method.
    agbChanged() {
      const ok = !!($("#agb-accept") && $("#agb-accept").checked);
      ["#auth-email-btn", "#auth-google-btn", "#auth-apple-btn"].forEach(sel => { const b = $(sel); if (b) b.disabled = !ok; });
    },
    agbAccepted() {
      if ($("#agb-accept") && $("#agb-accept").checked) {
        try { localStorage.setItem("cleandriver_agb", JSON.stringify({ ts: Date.now() })); } catch (e) {}
        return true;
      }
      window.toast("Bitte akzeptiere zuerst die AGB und die Datenschutzerklärung.");
      return false;
    },
    async authGoogle() {
      if (!this.agbAccepted()) return;
      if (LIVE) { sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin + window.location.pathname } }); return; }
      await this._demoAuth("google");
    },
    async authApple() {
      if (!this.agbAccepted()) return;
      if (LIVE) { sb.auth.signInWithOAuth({ provider: "apple", options: { redirectTo: window.location.origin + window.location.pathname } }); return; }
      await this._demoAuth("apple");
    },
    async authEmail(e) {
      e.preventDefault();
      if (!this.agbAccepted()) return false;
      const email = ($("#auth-email").value || "").trim();
      if (!email) return false;
      if (LIVE) {
        const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin + window.location.pathname } });
        if (error) { window.toast("Couldn't send the link — please check the address."); return false; }
        window.toast("📧 Login link sent to " + email + " — check your inbox.");
        this.closeAuth();
        return false;
      }
      await this._demoAuth("email", email);
      return false;
    },
    async _demoAuth(provider, email) {
      this.state.user = await DB.signInWith(provider, email);
      await this.refreshSub();
      this.renderNav();
      this.closeAuth();
      const intent = this.state.authIntent;
      if (intent === "offer") this.openOffer(); else this.routeAfterAuth();
      window.toast("✨ You're in! Browsing, chatting and booking are all free.");
    },

    async signOut() {
      await DB.signOut();
      this.state.user = null;
      this.state.sub = null;
      go("home");
      window.toast("Signed out.");
    },

    openFaq() { go("faq"); },
    // Membership/paywall removed — access is free; the platform earns only a flat 5 € Unkostenbeitrag per confirmed connection.

    /* ----- browse ----- */
    async openBrowse(mode) {
      if (!(await this.guardAccess())) return;
      if (mode) this.state.browseMode = mode;
      go("browse");
      this.renderServiceToggles();
      this.renderBrowseHead();
      this.renderFilters();
      if (this.state.browseMode === "requests") await this.renderRequests();
      else await this.renderDrivers();
    },
    renderBrowseHead() {
      const el = $("#browse-toggle"); const m = this.state.browseMode;
      if (el) el.innerHTML = `
        <button class="seg ${m === "drivers" ? "active" : ""}" onclick="CD.setBrowseMode('drivers')">${esc(tr("tg_find", "🔎 Find a driver"))}</button>
        <button class="seg ${m === "requests" ? "active" : ""}" onclick="CD.setBrowseMode('requests')">${esc(tr("tg_requests", "🙋 Ride requests"))}</button>`;
      const t = $("#browse-title"), s = $("#browse-sub");
      const city = this.state.serviceType === "city";
      if (m === "requests") {
        if (t) t.textContent = tr("brt_requests", "People looking for a driver");
        if (s) s.textContent = tr("brs_requests", "Vehicle owners who need a sober driver. Offer to drive them home.");
      } else if (city) {
        if (t) t.textContent = tr("svc_brt_city", "Clean drivers in your city");
        if (s) s.textContent = tr("svc_brs_city", "Sober drivers who take you and your own car home from a night out.");
      } else {
        if (t) t.textContent = tr("brt_drivers", "Clean drivers near the blue zone");
        if (s) s.textContent = tr("brs_drivers", "Sober drivers ready to get your car — and you — home safe. Pick your festival.");
      }
    },
    async setBrowseMode(m) { this.state.browseMode = m; await this.openBrowse(); },
    onLangChange() {
      // repopulate JS-built festival dropdowns so their placeholders re-translate (keep selection)
      const sel = $("#of-festival"); if (sel) { const v = sel.value; sel.innerHTML = offerSelectHTML(); sel.value = v; }
      const rq = $("#rq-festival"); if (rq) { const v = rq.value; rq.innerHTML = `<option value="" disabled selected>${esc(tr("off_choose", "Choose a festival…"))}</option>` + festivalOptions(); rq.value = v; }
      // re-render the dynamic screen so JS-rendered labels pick up the new language
      this.renderServiceToggles();
      this.applyServiceFields();
      const s = this.state.screen;
      if (s === "browse") { this.renderBrowseHead(); this.renderFilters(); if (this.state.browseMode === "requests") this.renderRequests(); else this.renderDrivers(); }
      else if (s === "messages" && this.state.activeConvo) { this.renderConvos(); this.openThread(this.state.activeConvo, true); }
    },
    async openOffer() {
      if (!(await this.guardAccess())) return;
      go("offer");
      this.renderServiceToggles();
      this.applyServiceFields();
    },
    async openRequestForm() {
      if (!(await this.guardAccess())) return;
      go("request");
      this.renderServiceToggles();
      this.applyServiceFields();
    },
    /* ----- service type (festival vs city/home-drive) ----- */
    renderServiceToggles() {
      ["#svc-toggle", "#svc-toggle-of", "#svc-toggle-rq"].forEach((sel) => { const el = $(sel); if (el) el.innerHTML = serviceToggleHTML(this.state.serviceType); });
    },
    async setServiceType(t) {
      if (this.state.serviceType === t) return;
      this.state.serviceType = t;
      this.state.activeFestival = "All"; // location filter doesn't carry across modes
      this.renderServiceToggles();
      const s = this.state.screen;
      if (s === "offer" || s === "request") this.applyServiceFields();
      else if (s === "browse") { this.renderBrowseHead(); this.renderFilters(); if (this.state.browseMode === "requests") await this.renderRequests(); else await this.renderDrivers(); }
    },
    // swap the festival dropdown for a free-text city field (and adjust labels) per mode
    applyServiceFields() {
      const city = this.state.serviceType === "city";
      // offer form
      const ofSel = $("#of-festival"), ofAdd = $(".add-fest-btn"), ofCust = $("#of-festival-custom"), ofCity = $("#of-city"), ofLbl = $("#offer-form label[for=of-festival]");
      if (ofSel) { ofSel.style.display = city ? "none" : ""; ofSel.required = !city; }
      if (ofAdd) ofAdd.style.display = city ? "none" : "";
      if (ofCust && city) { ofCust.style.display = "none"; ofCust.required = false; }
      if (ofCity) { ofCity.style.display = city ? "" : "none"; ofCity.required = city; }
      if (ofLbl) ofLbl.textContent = city ? tr("svc_qcity", "Which city?") : tr("off_qf", "Which festival?");
      // request form
      const rqSel = $("#rq-festival"), rqCity = $("#rq-city"), rqLbl = $("#request-form label[for=rq-festival]");
      if (rqSel) { rqSel.style.display = city ? "none" : ""; rqSel.required = !city; }
      if (rqCity) { rqCity.style.display = city ? "" : "none"; rqCity.required = city; }
      if (rqLbl) rqLbl.textContent = city ? tr("svc_qcity", "Which city?") : tr("off_qf", "Which festival?");
    },
    async renderRequests() {
      const grid = $("#driver-grid"); if (!grid) return;
      grid.innerHTML = `<div class="empty">Loading…</div>`;
      const rowsAll = await DB.listRequests(this.state.activeFestival, this.state.serviceType);
      const blocked = this.getBlocked();
      const rows = rowsAll.filter(r => !r.rider.id || !blocked.includes(r.rider.id));
      this.state.requests = rows;
      const me = this.state.user;
      const postBtn = `<div class="grid-cta"><button class="btn btn-pink" onclick="CD.openRequestForm()">${esc(tr("r_postbtn", "＋ Post your own request"))}</button></div>`;
      if (!rows.length) { grid.innerHTML = postBtn + `<div class="empty" style="grid-column:1/-1"><div class="big">🙋</div>No open requests here yet.<br/>Post one and drivers will reach out.</div>`; return; }
      grid.innerHTML = postBtn + rows.map(r => {
        const mine = me && r.rider_id === me.id;
        return `<div class="driver-card">
          <div class="dc-top">
            <div class="dc-ava">${esc(initials(r.rider.name))}</div>
            <div><div class="dc-name">${esc(publicName(r.rider.name))}${mine ? ` <span class="verif">you</span>` : ""}</div><div class="dc-sub">${esc(tr("r_looking", "Looking for a driver"))}</div></div>
          </div>
          <div class="dc-row"><span class="k">${esc(r.service_type === "city" ? tr("svc_loc_city", "City") : tr("f_festival", "Festival"))}</span><span class="v">${esc(r.festival)}</span></div>
          <div class="dc-row"><span class="k">${esc(tr("c_night", "Night"))}</span><span class="v">${esc(fmtDate(r.event_date))}</span></div>
          ${r.note ? `<div class="dc-sub" style="line-height:1.45">${esc(r.note)}</div>` : ""}
          <div style="margin-top:auto;padding-top:6px">
            ${mine ? `<div class="dc-price-open">${esc(tr("r_yours", "Your request is live"))}</div>` : `<button class="btn btn-cyan btn-sm btn-block" onclick="CD.respondToRequest('${esc(String(r.id))}')">${esc(tr("r_offerbtn", "Offer to drive them"))}</button>`}
          </div>
        </div>`;
      }).join("");
    },
    async respondToRequest(reqId) {
      const req = (this.state.requests || []).find(x => String(x.id) === String(reqId));
      if (!req) { window.toast("That request isn't available anymore."); return; }
      const { id, created } = await DB.startRequestConversation(req);
      await this.openMessages(id);
      if (created) window.toast("👋 You reached out — arrange the ride below.");
      else window.toast("💬 Back to your conversation.");
    },
    async submitRequest(e) {
      e.preventDefault();
      const city = this.state.serviceType === "city";
      const festival = (city ? ($("#rq-city").value || "") : $("#rq-festival").value).trim();
      const event_date = $("#rq-date").value;
      const note = $("#rq-note").value.trim();
      if (!festival || !event_date) { window.toast("Please choose a festival/city and night."); return false; }
      try {
        await DB.createRequest({ festival, event_date, note, service_type: this.state.serviceType });
        $("#request-form").reset();
        window.toast("✅ Your request is live! Drivers at " + festival + " can now reach out.");
        this.state.activeFestival = (!city && FESTIVALS().includes(festival)) ? festival : "All";
        await this.openBrowse("requests");
      } catch (err) { console.error(err); window.toast("Couldn't post that — please try again."); }
      return false;
    },
    renderFilters() {
      const el = $("#festival-filters"); if (!el) return;
      if (this.state.serviceType === "city") { el.innerHTML = `<div class="filter-note">🌃 ${esc(tr("svc_city", "Stadt / Heimfahrt"))} · Beta</div>`; return; }
      const cur = this.state.activeFestival;
      el.innerHTML = `
        <label class="filter-select">
          <span>${esc(tr("f_festival", "Festival"))}</span>
          <select class="select" onchange="CD.filterFestival(this.value)">
            <option value="All"${cur === "All" ? " selected" : ""}>${esc(tr("f_all", "All festivals"))}</option>
            ${festivalOptions(cur !== "All" ? cur : null)}
            <option value="__add__">➕ Add another festival…</option>
          </select>
        </label>
        <div class="browse-add" id="browse-add" style="display:none">
          <input class="input" id="browse-add-input" placeholder="Festival name"
            onkeydown="if(event.key==='Enter'){event.preventDefault();CD.confirmAddFestivalBrowse();}" />
          <button type="button" class="btn btn-cyan btn-sm" onclick="CD.confirmAddFestivalBrowse()">Add</button>
        </div>`;
    },
    async filterFestival(f) {
      if (f === "__add__") {
        const row = $("#browse-add"); if (row) row.style.display = "flex";
        const i = $("#browse-add-input"); if (i) i.focus();
        return;
      }
      this.state.activeFestival = f; this.renderFilters(); await this.renderDrivers();
    },
    async confirmAddFestivalBrowse() {
      const i = $("#browse-add-input"); const name = i ? i.value.trim() : "";
      if (!name) { window.toast("Type a festival name first."); return; }
      if (!isPlausibleFestival(name)) { window.toast("Please enter a real festival name — that doesn't look valid."); return; }
      addCustomFestival(name);
      this.state.activeFestival = name;
      this.renderFilters();
      await this.renderDrivers();
      window.toast("✅ '" + name + "' added — now available everywhere.");
    },
    async renderDrivers() {
      const grid = $("#driver-grid"); if (!grid) return;
      grid.innerHTML = `<div class="empty">Loading drivers…</div>`;
      const rowsAll = await DB.listListings(this.state.activeFestival, this.state.serviceType);
      const blocked = this.getBlocked();
      const rows = rowsAll.filter(r => !r.driver.id || !blocked.includes(r.driver.id));
      this.state.listings = rows; // keep for lookup by id (avoids embedding data in HTML)
      if (!rows.length) {
        grid.innerHTML = `<div class="empty"><div class="big">🌙</div>No drivers listed here yet.<br/>Be the first — tap <b>Offer to drive</b>.</div>`;
        return;
      }
      grid.innerHTML = rows.map(r => `
        <div class="driver-card">
          <div class="dc-top">
            <div class="dc-ava">${esc(initials(r.driver.name))}</div>
            <div>
              <div class="dc-name">${esc(publicName(r.driver.name))}${r.driver.verified ? ` <span class="verif" title="Phone verified">✔</span>` : ""}</div>
              ${this.trustHtml(r.driver)}
            </div>
          </div>
          <div class="dc-row"><span class="k">${esc(r.service_type === "city" ? tr("svc_loc_city", "City") : tr("f_festival", "Festival"))}</span><span class="v">${esc(r.festival)}</span></div>
          <div class="dc-row"><span class="k">${esc(tr("c_night", "Night"))}</span><span class="v">${esc(fmtDate(r.event_date))}</span></div>
          ${r.note ? `<div class="dc-sub" style="line-height:1.45">${esc(r.note)}</div>` : ""}
          <div style="display:flex;align-items:flex-end;justify-content:space-between;margin-top:auto;padding-top:6px">
            ${(r.price || r.price === 0) ? `<div class="dc-price">€${esc(r.price)}</div>` : `<div class="dc-price dc-price-open">${esc(tr("c_price_open", "Price on request"))}</div>`}
            <button class="btn btn-cyan btn-sm" onclick="CD.book('${esc(String(r.id))}')">${esc(tr("c_message", "Message"))}</button>
          </div>
        </div>`).join("");
    },

    /* ----- trust & safety ----- */
    trustHtml(d) {
      const rides = d.rides || 0, up = d.up || 0, down = d.down || 0, total = up + down;
      if (rides > 0) { const pct = total ? Math.round(up / total * 100) : 100; return `<div class="dc-sub trust-badge">✅ ${rides} ${esc(tr("w_rides", "rides"))} · 👍 ${pct}%</div>`; }
      return `<div class="dc-sub trust-badge new">${esc(tr("c_new", "✨ New driver"))}</div>`;
    },
    getBlocked() { try { return JSON.parse(localStorage.getItem("cleandriver_blocked") || "[]"); } catch { return []; } },
    addBlocked(id) { const b = this.getBlocked(); if (id && !b.includes(id)) { b.push(id); localStorage.setItem("cleandriver_blocked", JSON.stringify(b)); } },
    async reportUser() {
      const convo = this.state.convos.find(c => c.id === this.state.activeConvo);
      try { await DB.reportUser(convo ? convo.other_id : null, "reported from chat"); } catch (e) {}
      window.toast("🚩 Reported — our team will review within 24 h. Thanks for keeping CleanDriver safe.");
    },
    async blockUser() {
      const convo = this.state.convos.find(c => c.id === this.state.activeConvo);
      if (convo && convo.other_id) this.addBlocked(convo.other_id);
      window.toast("🚫 Blocked — you won't see this person again.");
      await this.openBrowse();
    },
    async rateDriver(val) {
      await DB.rateDriver(this.state.activeConvo, val);
      await this.openThread(this.state.activeConvo, true);
      window.toast(val === "up" ? "👍 Thanks for the rating!" : "👎 Thanks — your feedback is noted.");
    },

    /* ----- offer ----- */
    showAddFestival() {
      const sel = $("#of-festival"); const custom = $("#of-festival-custom");
      if (sel) sel.value = "__add__";
      if (custom) { custom.style.display = "block"; custom.required = true; custom.focus(); }
    },
    async submitOffer(e) {
      e.preventDefault();
      const city = this.state.serviceType === "city";
      let festival;
      if (city) { festival = ($("#of-city").value || "").trim(); }
      else { festival = $("#of-festival").value.trim(); if (festival === "__add__") festival = ($("#of-festival-custom").value || "").trim(); }
      const event_date = $("#of-date").value;
      const note = $("#of-note").value.trim();
      if (!festival || !event_date) { window.toast("Please choose a festival/city and night."); return false; }
      if (!city && !FESTIVALS_BASE.includes(festival) && !isPlausibleFestival(festival)) {
        window.toast("Please enter a real festival name — that doesn't look valid. New festivals are checked before they appear for everyone.");
        return false;
      }
      const btn = $("#offer-form button[type=submit]");
      try {
        if (!city) addCustomFestival(festival); // remember any newly added festival so it shows in the dropdowns
        if (btn) { btn.disabled = true; btn.textContent = "Publishing…"; }
        await DB.createListing({ festival, event_date, price: null, note, service_type: this.state.serviceType });
        $("#offer-form").reset();
        const sel = $("#of-festival"); if (sel) sel.innerHTML = offerSelectHTML();
        const cust = $("#of-festival-custom"); if (cust) { cust.style.display = "none"; cust.required = false; cust.value = ""; }
        window.toast("✅ Your ride is live — free to post! You keep your full fare; the platform takes 7% only after a completed ride.");
        this.state.activeFestival = festival;
        await this.openBrowse();
      } catch (err) {
        console.error(err); window.toast("Couldn't post that — please try again.");
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = "Publish ride"; }
      }
      return false;
    },

    /* ----- messaging ----- */
    async book(listingId) {
      const listing = (this.state.listings || []).find(x => String(x.id) === String(listingId));
      if (!listing) { window.toast("That ride isn't available anymore."); return; }
      // Chatting is free; confirming the booking (also free) registers the ride and shares contact.
      const { id, created } = await DB.startConversation(listing);
      await this.openMessages(id);
      if (created) window.toast("💬 Chat started — free to arrange. Confirm the booking when you're both ready.");
      else window.toast("💬 Back to your conversation.");
    },
    async confirmBooking() {
      const cid = this.state.activeConvo;
      if (!cid) return;
      // Safety & liability checklist is mandatory before any booking.
      if (!this.hasConsent(cid)) { this.openConsent(cid); return; }
      return this._doBook(cid);
    },
    _doBook(cid) {
      return this.once("book:" + cid, async () => {
        await DB.setRideStatus(cid, "booked");
        await this.openThread(cid, true);
        window.toast(tr("book_done", "✅ Booked — name & phone number unlocked. Arrange any cost-sharing directly between you two."));
      });
    },

    /* ----- booking consent / safety checklist (liability paper-trail) ----- */
    hasConsent(cid) { try { return !!(JSON.parse(localStorage.getItem("cleandriver_consent") || "{}")[cid]); } catch { return false; } },
    getConsent(cid) { try { return JSON.parse(localStorage.getItem("cleandriver_consent") || "{}")[cid] || null; } catch { return null; } },
    openConsent(cid) {
      this.state.pendingConsent = cid;
      document.querySelectorAll("#consent-modal .consent-cb").forEach(cb => { cb.checked = false; });
      const btn = $("#consent-submit"); if (btn) btn.disabled = true;
      const m = $("#consent-modal"); if (m) m.classList.add("open");
    },
    closeConsent() { const m = $("#consent-modal"); if (m) m.classList.remove("open"); },
    consentChanged() {
      const cbs = Array.from(document.querySelectorAll("#consent-modal .consent-cb"));
      const all = cbs.length > 0 && cbs.every(cb => cb.checked);
      const btn = $("#consent-submit"); if (btn) btn.disabled = !all;
    },
    submitConsent(e) {
      if (e) e.preventDefault();
      const cbs = Array.from(document.querySelectorAll("#consent-modal .consent-cb"));
      if (!cbs.length || !cbs.every(cb => cb.checked)) { window.toast("Bitte alle Punkte bestätigen."); return false; }
      const cid = this.state.pendingConsent;
      const map = (() => { try { return JSON.parse(localStorage.getItem("cleandriver_consent") || "{}"); } catch { return {}; } })();
      const items = Array.from(document.querySelectorAll("#consent-modal .consent-item span")).map(s => s.textContent);
      map[cid] = { ts: Date.now(), by: this.state.user ? (this.state.user.email || this.state.user.name) : null, items };
      localStorage.setItem("cleandriver_consent", JSON.stringify(map));
      this.closeConsent();
      this._doBook(cid);
      return false;
    },
    async openMessages(cid) {
      if (!(await this.guardAccess())) return;
      go("messages");
      await this.renderConvos();
      if (cid) await this.openThread(cid);
      else if (this.state.convos[0]) await this.openThread(this.state.convos[0].id);
    },
    async renderConvos() {
      const el = $("#convo-list"); if (!el) return;
      const convos = await DB.listConversations();
      this.state.convos = convos;
      if (!convos.length) { el.innerHTML = `<div class="empty" style="padding:40px 20px">No messages yet.</div>`; return; }
      el.innerHTML = convos.map(c => `
        <div class="convo ${this.state.activeConvo === c.id ? "active" : ""}" onclick="CD.openThread('${c.id}')">
          <div class="dc-ava" style="width:42px;height:42px">${esc(initials(c.other_name))}</div>
          <div class="meta"><b>${esc(c.other_name)}</b><span>${esc(c.last_text)}</span></div>
        </div>`).join("");
    },
    async openThread(cid, keepScroll) {
      this.state.activeConvo = cid;
      await this.renderConvos();
      const convo = this.state.convos.find(c => c.id === cid);
      const thread = $("#thread"); if (!thread || !convo) return;
      const msgs = await DB.listMessages(cid);
      const me = this.state.user;
      const pending = this.getOutbox().filter(o => o.cid === cid);
      const sentHtml = msgs.map(m => `<div class="bubble ${m.sender_id === me.id ? "me" : "them"}">${esc(m.body)}<span class="t">${fmtTime(m.created_at)}</span></div>`).join("");
      const pendHtml = pending.map(p => `<div class="bubble me pending">${esc(p.body)}<span class="status">⏳ waiting for signal…</span></div>`).join("");
      const bodyHtml = (msgs.length || pending.length) ? (sentHtml + pendHtml) : `<div class="thread-empty">Send the first message to arrange your ride out of the blue zone.</div>`;
      const meeting = await DB.getMeeting(cid);
      this.state.currentMeeting = meeting;
      const meetingBar = meeting
        ? `<div class="meeting-bar set" id="meeting-bar">
             <div class="mb-main"><span class="mb-pin">📍</span><div><b>${esc(meeting.place)}</b><span class="mb-sub">${[meeting.time ? ("🕐 " + esc(meeting.time)) : "", meeting.phone ? ("☎ " + esc(meeting.phone)) : ""].filter(Boolean).join(" · ") || "Saved on your phone"}</span></div></div>
             <button class="btn btn-ghost btn-sm" onclick="CD.editMeeting()">Edit</button>
           </div>`
        : `<div class="meeting-bar" id="meeting-bar">
             <button class="btn btn-ghost btn-sm" onclick="CD.editMeeting()">${esc(tr("meet_agree", "📍 Agree a meeting point"))}</button>
             <span class="mb-hint">Saved on your phone — find each other even with no signal.</span>
           </div>`;
      const rideStatus = await DB.getRideStatus(cid);
      const rated = await DB.isRated(cid);
      let statusBar;
      if (rideStatus === "completed" && !rated) statusBar = `<div class="ride-status rate">
          <span class="rs-label">How was ${esc(convo.other_name)}?</span>
          <button class="btn btn-ghost btn-sm" onclick="CD.rateDriver('up')">👍 Good</button>
          <button class="btn btn-ghost btn-sm" onclick="CD.rateDriver('down')">👎 Not great</button>
        </div>`;
      else if (rideStatus === "completed") statusBar = `<div class="ride-status done">✅ Ride completed — thanks for rating!</div>`;
      else if (rideStatus === "booked") {
        const contact = await DB.getContact(cid);
        const telHref = (contact && contact.phone ? contact.phone : "").replace(/[^0-9+]/g, "");
        const consent = this.getConsent(cid);
        statusBar = `<div class="ride-status booked-bar">
          <div class="contact-reveal">🔓 <b>${esc(contact ? contact.name : "Contact")}</b> · <a href="tel:${esc(telHref)}">${esc(contact ? contact.phone : "")}</a></div>
          ${consent ? `<div class="consent-ok">✔ ${esc(tr("consent_ok", "Safety checklist confirmed"))} · ${esc(fmtDate(consent.ts))}</div>` : ""}
          <div class="rs-after">
            <span class="rs-label">${esc(tr("chat_after", "After the ride:"))}</span>
            <button class="btn btn-ghost btn-sm" onclick="CD.markRideDone()">${esc(tr("chat_fine", "✅ It went fine"))}</button>
          </div>
          <span class="rs-hint">${esc(tr("chat_settle", "Confirm the fare in your 📊 Dashboard — the 7% is settled there."))}</span>
        </div>`;
      }
      else statusBar = `<div class="ride-status">
          <span class="rs-label">${esc(tr("chat_hidden", "🔒 Contact hidden — chat is free."))}</span>
          <button class="btn btn-cyan btn-sm" onclick="CD.confirmBooking()">${esc(tr("chat_book", "Confirm booking · free"))}</button>
          <span class="rs-hint">${esc(tr("chat_unlocks", "Unlocks their name & phone number — free"))}</span>
        </div>`;
      thread.innerHTML = `
        <div class="thread-head">
          <div class="dc-ava" style="width:38px;height:38px">${esc(initials(convo.other_name))}</div>
          <div style="flex:1;min-width:0"><b>${esc(convo.other_name)}</b><div class="dc-sub">${esc(convo.festival)}</div></div>
          <div class="th-actions">
            <button class="th-act" onclick="CD.reportUser()" title="Report this user">🚩</button>
            <button class="th-act" onclick="CD.blockUser()" title="Block this user">🚫</button>
          </div>
        </div>
        ${meetingBar}
        ${statusBar}
        <div class="thread-body" id="thread-body">${bodyHtml}</div>
        <form class="thread-input" onsubmit="return CD.sendInThread(event)">
          <input class="input" id="msg-input" placeholder="Type a message…" autocomplete="off" />
          <button class="btn btn-cyan btn-sm" type="submit">Send</button>
        </form>`;
      const body = $("#thread-body"); if (body) body.scrollTop = body.scrollHeight;
      if (!keepScroll) { const i = $("#msg-input"); if (i) i.focus(); }

      // live updates
      if (this.state.unsub) { this.state.unsub(); this.state.unsub = null; }
      if (DB.live) this.state.unsub = DB.subscribe(cid, () => this.openThread(cid, true));
    },
    async sendInThread(e) {
      e.preventDefault();
      const input = $("#msg-input"); let body = input.value.trim();
      if (!body) return false;
      input.value = "";
      const cid = this.state.activeConvo;
      // Until the (free) booking is confirmed, strip phone numbers / contacts so rides run through the platform.
      const status = await DB.getRideStatus(cid);
      if (status !== "booked") {
        const r = redactContact(body);
        if (r.redacted) { body = r.clean; window.toast("📵 Contact details appear once you confirm the booking — it's free, and it keeps the ride covered."); }
      }
      if (!navigator.onLine) {
        // No signal: queue it and show it as pending; it sends automatically on reconnect.
        this.enqueue(cid, body);
        await this.openThread(cid, true);
        window.toast("📴 No signal — message saved. It'll send the moment you're back online.");
        return false;
      }
      try {
        await DB.sendMessage(cid, body);
      } catch (err) {
        this.enqueue(cid, body); // send failed (weak signal) → queue for retry
        await this.openThread(cid, true);
        window.toast("Weak signal — message queued and will retry automatically.");
        return false;
      }
      await this.openThread(cid, true);
      return false;
    },

    /* ----- offline message outbox ----- */
    getOutbox() { try { return JSON.parse(localStorage.getItem("cleandriver_outbox") || "[]"); } catch { return []; } },
    setOutbox(q) { localStorage.setItem("cleandriver_outbox", JSON.stringify(q)); },
    enqueue(cid, body) { const q = this.getOutbox(); q.push({ cid, body, ts: Date.now() }); this.setOutbox(q); },
    async flushOutbox() {
      let q = this.getOutbox();
      if (!q.length || !navigator.onLine) return;
      const remaining = [];
      for (const item of q) {
        try { await DB.sendMessage(item.cid, item.body); }
        catch (err) { remaining.push(item); }
      }
      this.setOutbox(remaining);
      const sent = q.length - remaining.length;
      if (sent > 0) {
        window.toast("✅ Back online — " + sent + " queued message" + (sent > 1 ? "s" : "") + " sent.");
        if (this.state.screen === "messages" && this.state.activeConvo) await this.openThread(this.state.activeConvo, true);
      }
    },
    updateNet() {
      const off = !navigator.onLine;
      document.body.classList.toggle("offline", off);
      const b = $("#net-banner"); if (b) b.classList.toggle("show", off);
      if (!off) this.flushOutbox();
    },

    /* ----- meeting point (saved on the phone, works offline) ----- */
    editMeeting() {
      const bar = $("#meeting-bar"); if (!bar) return;
      const m = this.state.currentMeeting || {};
      bar.classList.add("editing");
      bar.innerHTML = `
        <form class="meeting-form" onsubmit="return CD.saveMeeting(event)">
          <div class="mf-title">📍 Where & when will you meet?</div>
          <input class="input" id="mt-place" placeholder="Meeting point (e.g. Blue Zone entrance, row P)" value="${esc(m.place || "")}" required />
          <div class="mf-row">
            <input class="input" id="mt-time" placeholder="Time (e.g. 01:30)" value="${esc(m.time || "")}" />
            <input class="input" id="mt-phone" placeholder="Fallback phone (optional)" value="${esc(m.phone || "")}" />
          </div>
          <div class="mf-actions">
            <button class="btn btn-cyan btn-sm" type="submit">Save meeting point</button>
            <button class="btn btn-ghost btn-sm" type="button" onclick="CD.openThread(CD.state.activeConvo, true)">Cancel</button>
          </div>
        </form>`;
      const p = $("#mt-place"); if (p) p.focus();
    },
    async saveMeeting(e) {
      e.preventDefault();
      const place = $("#mt-place").value.trim();
      if (!place) { window.toast("Add a meeting point first."); return false; }
      const time = ($("#mt-time").value || "").trim();
      const phone = ($("#mt-phone").value || "").trim();
      try { await DB.setMeeting(this.state.activeConvo, { place, time, phone }); }
      catch (err) { console.error(err); window.toast("Couldn't save — please try again."); return false; }
      await this.openThread(this.state.activeConvo, true);
      window.toast("📍 Meeting point saved — you'll both see it, even offline.");
      return false;
    },

    /* ----- ride outcome ----- */
    async markRideDone() {
      await DB.setRideStatus(this.state.activeConvo, "completed");
      await this.openThread(this.state.activeConvo, true);
      window.toast("✅ Marked as completed — settle the fare & 7% in your Dashboard.");
    },
  };

  /* login entry point used by landing buttons — opens the auth modal */
  window.login = function (intent) { CD.openAuth(intent); };

  // close menu on outside click
  document.addEventListener("click", () => { const m = $("#user-menu"); if (m) m.classList.remove("open"); });

  // connectivity — banner + auto-send queued messages when signal returns
  window.addEventListener("online", () => CD.updateNet());
  window.addEventListener("offline", () => CD.updateNet());
  CD.updateNet();

  // year + boot
  const yr = $("#yr"); if (yr) yr.textContent = new Date().getFullYear();
  CD.init();
})();
