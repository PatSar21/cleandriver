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
  // Volljährigkeit (>= 18 Jahre) anhand eines Geburtsdatums "YYYY-MM-DD".
  const isAdult = (d) => { if (!d) return false; const b = new Date(d + "T00:00:00"); if (isNaN(b)) return false; const t = new Date(); t.setFullYear(t.getFullYear() - 18); return b <= t; };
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
    document.body.classList.toggle("on-home", screen === "home");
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
      async createListing({ festival, event_date, note, service_type }) {
        const me = await this.currentUser();
        const row = { id: "l" + Date.now(), driver_id: me.id, festival, service_type: service_type || "festival", event_date, note: note || "", created_at: Date.now() };
        db.listings.unshift(row); save(); return row;
      },
      async listRequests(festival, serviceType) {
        const st = serviceType || "festival";
        let rows = (db.requests || []).slice().filter(r => (r.service_type || "festival") === st).sort((a, b) => b.created_at - a.created_at);
        if (festival && festival !== "All") rows = rows.filter(r => r.festival === festival);
        return rows.map(r => ({ ...r, rider: db.users[r.rider_id] || { name: "Rider" } }));
      },
      async createRequest({ festival, event_date, note, service_type, start_place, destination, pickup_time, passenger_name }) {
        const me = await this.currentUser();
        const row = { id: "rq" + Date.now(), rider_id: me.id, festival, service_type: service_type || "festival", event_date, start_place: start_place || "", destination: destination || "", pickup_time: pickup_time || "", passenger_name: passenger_name || "", note: note || "", created_at: Date.now() };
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
      async getRide(cid) {
        const me = await this.currentUser();
        const c = db.conversations.find(x => x.id === cid); if (!c) return null;
        return { status: c.ride_status || "chatting", role: c.rider_id === me.id ? "rider" : "driver", fee_status: c.fee_status || "none", fee_amount: 5 };
      },
      // Demo: Fahrgast wählt Fahrer -> Demo-Fahrer bestätigt nach kurzer Zeit zahlungspflichtig.
      async chooseDriver(cid, items) {
        const me = await this.currentUser();
        const c = db.conversations.find(x => x.id === cid);
        if (!c || c.rider_id !== me.id) throw new Error("not_rider");
        if ((c.ride_status || "chatting") !== "chatting") throw new Error("invalid_status");
        c.ride_status = "chosen"; c.consents = (c.consents || []).concat([{ role: "rider", items, ts: Date.now() }]); save();
        if (c.driver_id !== "me") setTimeout(() => {
          c.ride_status = "booked"; c.fee_status = "due"; save();
          if (CD.state.activeConvo === cid && CD.state.screen === "messages") CD.openThread(cid, true);
        }, 1800);
      },
      async withdrawChoice(cid) { const c = db.conversations.find(x => x.id === cid); if (c && c.ride_status === "chosen") { c.ride_status = "chatting"; save(); } },
      async confirmBooking(cid, items, waiver) {
        const me = await this.currentUser();
        const c = db.conversations.find(x => x.id === cid);
        if (!c || c.driver_id !== me.id) throw new Error("not_driver");
        if (c.ride_status !== "chosen") throw new Error("invalid_status");
        if (!waiver) throw new Error("waiver_required");
        const p = this._profile();
        if (!p.adult_confirmed_at) throw new Error("profile_incomplete");
        if (!p.license_class_b || p.license_status !== "verified") throw new Error("license_not_verified");
        c.ride_status = "booked"; c.fee_status = "due"; c.consents = (c.consents || []).concat([{ role: "driver", items, waiver: true, ts: Date.now() }]); save();
      },
      async finishRide(cid, outcome) {
        const c = db.conversations.find(x => x.id === cid); if (!c || c.ride_status !== "booked") return;
        c.ride_status = outcome === "completed" ? "completed" : "not_completed";
        if (outcome !== "completed" && c.fee_status === "due") c.fee_status = "review";
        save();
      },
      _profile() { db.profile = db.profile || { full_name: "", phone: "", birth_date: "", adult_confirmed_at: null, license_class_b: false, license_status: "none", has_license_file: false }; return db.profile; },
      async getProfile() { const me = await this.currentUser(); const p = this._profile(); return { ...p, full_name: p.full_name || (me && me.name) || "" }; },
      async saveProfile({ full_name, phone, birth_date, license_class_b }) {
        if (!String(full_name || "").trim()) throw new Error("name_required");
        if (!isAdult(birth_date)) throw new Error("not_adult");
        const p = this._profile();
        Object.assign(p, { full_name: full_name.trim(), phone: (phone || "").trim(), birth_date, license_class_b: !!license_class_b, adult_confirmed_at: p.adult_confirmed_at || Date.now() });
        save();
      },
      // Demo: hochgeladener Führerschein gilt sofort als geprüft, damit der Ablauf testbar ist.
      async uploadLicense(file) { const p = this._profile(); p.has_license_file = true; p.license_status = "verified"; save(); },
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
      async submitCancellation(d) { const row = { id: "demo-" + Date.now().toString(36), created_at: new Date().toISOString(), ...d }; db.cancellations = (db.cancellations || []).concat([row]); save(); return row; },
      async submitContentNotice(d) { const row = { id: "demo-" + Date.now().toString(36), created_at: new Date().toISOString(), ...d }; db.notices = (db.notices || []).concat([row]); save(); return row; },
      async listConversations() {
        const me = await this.currentUser();
        return db.conversations
          .filter(c => c.rider_id === me.id || c.driver_id === me.id)
          .map(c => {
            const otherId = c.rider_id === me.id ? c.driver_id : c.rider_id;
            const msgs = db.messages.filter(m => m.conversation_id === c.id).sort((a, b) => a.created_at - b.created_at);
            const last = msgs[msgs.length - 1];
            return {
              id: c.id, festival: c.festival, other_id: otherId, role: c.rider_id === me.id ? "rider" : "driver",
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
      async listListings(festival, serviceType) {
        let q = sb.from("listings").select("*, driver:profiles!listings_driver_id_fkey(id,full_name)").eq("service_type", serviceType || "festival").order("created_at", { ascending: false });
        if (festival && festival !== "All") q = q.eq("festival", festival);
        const { data, error } = await q;
        if (error) { console.error(error); return []; }
        return (data || []).map(r => ({ ...r, driver: { id: r.driver && r.driver.id, name: (r.driver && r.driver.full_name) || "Driver" } }));
      },
      async createListing({ festival, event_date, note, service_type }) {
        const me = await this.currentUser();
        const { data, error } = await sb.from("listings").insert({ driver_id: me.id, festival, service_type: service_type || "festival", event_date, note: note || "" }).select().single();
        if (error) throw error; return data;
      },
      async listRequests(festival, serviceType) {
        let q = sb.from("requests").select("*, rider:profiles!requests_rider_id_fkey(id,full_name)").eq("service_type", serviceType || "festival").order("created_at", { ascending: false });
        if (festival && festival !== "All") q = q.eq("festival", festival);
        const { data, error } = await q;
        if (error) { console.error(error); return []; }
        return (data || []).map(r => ({ ...r, rider: { id: r.rider && r.rider.id, name: (r.rider && r.rider.full_name) || "Rider" } }));
      },
      async createRequest({ festival, event_date, note, service_type, start_place, destination, pickup_time, passenger_name }) {
        const me = await this.currentUser();
        const { data, error } = await sb.from("requests").insert({ rider_id: me.id, festival, service_type: service_type || "festival", event_date, start_place: start_place || null, destination: destination || null, pickup_time: pickup_time || null, passenger_name: passenger_name || null, note: note || "" }).select().single();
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
      async getRide(cid) {
        const me = await this.currentUser();
        const { data } = await sb.from("conversations").select("ride_status, rider_id, fee_status, fee_amount").eq("id", cid).maybeSingle();
        if (!data) return null;
        return { status: data.ride_status, role: data.rider_id === me.id ? "rider" : "driver", fee_status: data.fee_status, fee_amount: Number(data.fee_amount) };
      },
      async _rpc(fn, args) { const { error } = await sb.rpc(fn, args); if (error) throw new Error(error.message || fn); },
      async chooseDriver(cid, items) { return this._rpc("choose_driver", { p_conversation: cid, p_items: items }); },
      async withdrawChoice(cid) { return this._rpc("withdraw_choice", { p_conversation: cid }); },
      async confirmBooking(cid, items, waiver) { return this._rpc("confirm_booking", { p_conversation: cid, p_items: items, p_withdrawal_waiver: !!waiver }); },
      async finishRide(cid, outcome) { return this._rpc("finish_ride", { p_conversation: cid, p_outcome: outcome }); },
      async getProfile() {
        const { data, error } = await sb.rpc("get_my_profile");
        if (error || !data || !data.length) return null;
        return data[0];
      },
      async saveProfile({ full_name, phone, birth_date, license_class_b }) {
        return this._rpc("save_profile", { p_full_name: full_name, p_phone: phone || null, p_birth_date: birth_date || null, p_license_class_b: !!license_class_b });
      },
      async uploadLicense(file) {
        const me = await this.currentUser();
        const ext = ((file.name || "").split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
        const path = me.id + "/fuehrerschein-" + Date.now() + "." + ext;
        const { error } = await sb.storage.from("licenses").upload(path, file, { upsert: false, contentType: file.type || undefined });
        if (error) throw new Error(error.message || "upload_failed");
        return this._rpc("set_license_uploaded", { p_path: path });
      },
      async getContact(cid) {
        // Secure RPC returns the phone only after a paid booking (see get_contact in the SQL).
        const { data, error } = await sb.rpc("get_contact", { p_conversation: cid });
        if (error || !data || !data.length) return { name: "User", phone: "🔒 unlocks after booking" };
        return { name: data[0].name || "User", phone: data[0].phone || "🔒 unlocks after booking" };
      },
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
      // Kündigung (§ 312k BGB) und Meldung (Art. 16 DSA): auch ohne Anmeldung, nur per RPC.
      async submitCancellation(d) {
        const { data, error } = await sb.rpc("submit_cancellation", { p_kind: d.kind, p_reason: d.reason || null, p_full_name: d.full_name, p_email: d.email, p_account_email: d.account_email || null, p_effective: d.effective, p_effective_date: d.effective_date || null });
        if (error || !data || !data.length) throw new Error((error && error.message) || "submit_failed");
        return data[0];
      },
      async submitContentNotice(d) {
        const { data, error } = await sb.rpc("submit_content_notice", { p_location: d.location, p_explanation: d.explanation, p_notifier_name: d.notifier_name || null, p_notifier_email: d.notifier_email || null, p_good_faith: !!d.good_faith });
        if (error || !data || !data.length) throw new Error((error && error.message) || "submit_failed");
        return data[0];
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
            id: c.id, festival: c.festival, other_id: mine ? c.driver_id : c.rider_id, role: mine ? "rider" : "driver",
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

    // Zugang ist kostenlos. Einzige Plattformgebühr: 5,00 € Vermittlungsgebühr, die ausschließlich der Fahrer
    // mit seiner zahlungspflichtigen Bestätigung schuldet (AGB v3 § 4). Der Fahrgast zahlt der Plattform nichts.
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
      document.body.classList.toggle("on-home", this.state.screen === "home");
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

      // Google/Apple-Login nur anzeigen, wenn in Supabase eingerichtet (config.js)
      if (LIVE) {
        const g = $("#auth-google-btn"), a = $("#auth-apple-btn"), or = $(".auth-or");
        if (g && !cfg.ENABLE_GOOGLE) g.style.display = "none";
        if (a && !cfg.ENABLE_APPLE) a.style.display = "none";
        if (or && !cfg.ENABLE_GOOGLE && !cfg.ENABLE_APPLE) or.style.display = "none";
      }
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
            <button onclick="CD.openProfile()">${esc(tt("menu_profile", "My profile"))}</button>
            <button onclick="CD.openFaq()">${esc(tt("footer_help", "Help & FAQ"))}</button>
            <button onclick="CD.openCancel()">Verträge hier kündigen</button>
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
          <div class="dc-row"><span class="k">${esc(tr("c_night", "Night"))}</span><span class="v">${esc(fmtDate(r.event_date))}${r.pickup_time ? " · " + esc(r.pickup_time) : ""}</span></div>
          ${(r.start_place || r.destination) ? `<div class="dc-row"><span class="k">${esc(tr("r_route", "Route"))}</span><span class="v">${esc(r.start_place || "?")} → ${esc(r.destination || "?")}</span></div>` : ""}
          ${r.passenger_name ? `<div class="dc-row"><span class="k">${esc(tr("r_for", "For"))}</span><span class="v">${esc(r.passenger_name)}</span></div>` : ""}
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
      const val = (id) => (($(id) && $(id).value) || "").trim();
      const start_place = val("#rq-start"), destination = val("#rq-dest"), pickup_time = val("#rq-time"), passenger_name = val("#rq-passenger");
      if (!festival || !event_date) { window.toast("Please choose a festival/city and night."); return false; }
      if (!(await this.requireProfile())) return false;
      try {
        await DB.createRequest({ festival, event_date, note, service_type: this.state.serviceType, start_place, destination, pickup_time, passenger_name });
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
            <div class="dc-price dc-price-open">${esc(tr("c_price_open", "Cost-sharing max. €0.25/km"))}</div>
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
      window.toast("🚩 Gemeldet – danke. Für eine ausführliche Meldung mit Begründung nutze bitte „Inhalte melden“ unten auf der Seite.");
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
      if (!(await this.requireProfile())) return false;
      const btn = $("#offer-form button[type=submit]");
      try {
        if (!city) addCustomFestival(festival); // remember any newly added festival so it shows in the dropdowns
        if (btn) { btn.disabled = true; btn.textContent = "Publishing…"; }
        await DB.createListing({ festival, event_date, note, service_type: this.state.serviceType });
        $("#offer-form").reset();
        const sel = $("#of-festival"); if (sel) sel.innerHTML = offerSelectHTML();
        const cust = $("#of-festival-custom"); if (cust) { cust.style.display = "none"; cust.required = false; cust.value = ""; }
        window.toast("✅ Dein Angebot ist online. Fahrgäste wählen ihren Fahrer selbst und können dich jetzt anschreiben.");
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
      // Chatten ist kostenlos. Der Fahrgast wählt den Fahrer, danach bestätigt der Fahrer zahlungspflichtig.
      const { id, created } = await DB.startConversation(listing);
      await this.openMessages(id);
      if (created) window.toast("💬 Chat gestartet – kostenlos. Wenn ihr euch einig seid, wähle den Fahrer.");
      else window.toast("💬 Back to your conversation.");
    },
    /* ----- Buchungsablauf (AGB v3 § 5) -----
       1. Fahrgast wählt Fahrer (chooseDriver)  2. Fahrer bestätigt zahlungspflichtig (confirmBooking)
       Zustimmungen werden serverseitig mit Zeitstempel gespeichert (booking_consents). */
    _consentItems(role) {
      return role === "rider"
        ? ["chs_i1", "chs_i2", "chs_i3", "chs_i4", "chs_i5"]
        : ["cnf_i1", "cnf_i2", "cnf_i3", "cnf_i4"];
    },
    openConsent(role) {
      const cid = this.state.activeConvo; if (!cid) return;
      this.state.pendingConsent = { cid, role };
      const rider = role === "rider";
      $("#consent-title").textContent = tr(rider ? "chs_title" : "cnf_title");
      $("#consent-sub").textContent = tr(rider ? "chs_sub" : "cnf_sub");
      const items = this._consentItems(role).map(k => `<label class="consent-item"><input type="checkbox" class="consent-cb" data-key="${k}" onchange="CD.consentChanged()" /> <span>${esc(tr(k))}</span></label>`);
      if (!rider) items.push(`<label class="consent-item consent-waiver"><input type="checkbox" class="consent-cb" data-key="cnf_waiver" onchange="CD.consentChanged()" /> <span>${esc(tr("cnf_waiver"))}</span></label>`);
      $("#consent-items").innerHTML = items.join("");
      const fee = $("#consent-fee");
      if (fee) { fee.style.display = rider ? "none" : ""; fee.textContent = rider ? "" : tr("cnf_fee"); }
      const btn = $("#consent-submit"); btn.textContent = tr(rider ? "chs_submit" : "cnf_submit"); btn.disabled = true;
      const m = $("#consent-modal"); if (m) m.classList.add("open");
    },
    closeConsent() { const m = $("#consent-modal"); if (m) m.classList.remove("open"); },
    consentChanged() {
      const cbs = Array.from(document.querySelectorAll("#consent-modal .consent-cb"));
      const btn = $("#consent-submit"); if (btn) btn.disabled = !(cbs.length && cbs.every(cb => cb.checked));
    },
    async submitConsent(e) {
      if (e) e.preventDefault();
      const pc = this.state.pendingConsent; if (!pc) return false;
      const cbs = Array.from(document.querySelectorAll("#consent-modal .consent-cb"));
      if (!cbs.length || !cbs.every(cb => cb.checked)) { window.toast("Bitte alle Punkte bestätigen."); return false; }
      // Gespeichert wird der angezeigte Wortlaut (Nachweis), nicht nur der Schlüssel.
      const items = Array.from(document.querySelectorAll("#consent-modal .consent-item span")).map(sp => sp.textContent);
      await this.once("consent:" + pc.cid, async () => {
        try {
          if (pc.role === "rider") {
            await DB.chooseDriver(pc.cid, items);
            this.closeConsent();
            window.toast(tr("t_chosen"));
          } else {
            await DB.confirmBooking(pc.cid, items, true);
            this.closeConsent();
            window.toast(tr("book_done"));
          }
        } catch (err) {
          const msg = String((err && err.message) || "");
          this.closeConsent();
          if (msg.includes("license_not_verified") || msg.includes("profile_incomplete")) { window.toast(tr("t_license")); this.openProfile(); return; }
          if (msg.includes("already_chosen_other")) { window.toast("Du hast für diese Fahrt schon einen anderen Fahrer gewählt. Ziehe die Auswahl dort zuerst zurück."); return; }
          console.error(err); window.toast("Das hat nicht geklappt – bitte versuche es erneut.");
        }
        await this.openThread(pc.cid, true);
      });
      return false;
    },
    async withdrawChoice() {
      const cid = this.state.activeConvo; if (!cid) return;
      await this.once("withdraw:" + cid, async () => { await DB.withdrawChoice(cid); await this.openThread(cid, true); });
    },
    async finishRide(outcome) {
      const cid = this.state.activeConvo; if (!cid) return;
      await this.once("finish:" + cid, async () => { await DB.finishRide(cid, outcome); await this.openThread(cid, true); });
    },

    /* ----- Kündigungsbutton (§ 312k BGB) ----- */
    openCancel() {
      go("kuendigung");
      $("#kd-form-wrap").style.display = ""; $("#kd-done").style.display = "none";
      const u = this.state.user;
      if (u && u.email && !$("#kd-email").value) $("#kd-email").value = u.email;
      this.cancelFormChanged();
    },
    cancelFormChanged() {
      const kind = (document.querySelector('input[name="kd-kind"]:checked') || {}).value;
      const when = (document.querySelector('input[name="kd-when"]:checked') || {}).value;
      const rf = $("#kd-reason-field"), r = $("#kd-reason"), d = $("#kd-date");
      if (rf) rf.style.display = kind === "ausserordentlich" ? "" : "none";
      if (r) r.required = kind === "ausserordentlich";
      if (d) { d.style.display = when === "zum_datum" ? "" : "none"; d.required = when === "zum_datum"; }
    },
    async submitCancel(e) {
      if (e) e.preventDefault();
      const kind = (document.querySelector('input[name="kd-kind"]:checked') || {}).value || "ordentlich";
      const effective = (document.querySelector('input[name="kd-when"]:checked') || {}).value || "sofort";
      const d = {
        kind, effective,
        reason: kind === "ausserordentlich" ? $("#kd-reason").value.trim() : "",
        full_name: $("#kd-name").value.trim(),
        email: $("#kd-email").value.trim(),
        account_email: $("#kd-account").value.trim(),
        effective_date: effective === "zum_datum" ? $("#kd-date").value : "",
      };
      if (d.full_name.length < 2 || !d.email) { window.toast("Bitte Name und E-Mail-Adresse angeben."); return false; }
      if (kind === "ausserordentlich" && !d.reason) { window.toast("Bitte gib den Grund der außerordentlichen Kündigung an."); return false; }
      if (effective === "zum_datum" && !d.effective_date) { window.toast("Bitte ein Datum wählen."); return false; }
      const btn = $("#kd-submit"); if (btn) btn.disabled = true;
      try {
        const res = await DB.submitCancellation(d);
        this.state.lastCancel = { ...d, id: res.id, created_at: res.created_at };
        this.renderCancelDone();
      } catch (err) { console.error(err); window.toast("Die Kündigung konnte nicht übermittelt werden. Bitte versuche es erneut oder schreibe an hallo@cleandriver.eu."); }
      finally { if (btn) btn.disabled = false; }
      return false;
    },
    _cancelReceiptText() {
      const c = this.state.lastCancel; if (!c) return "";
      const ts = new Date(c.created_at).toLocaleString("de-DE", { dateStyle: "long", timeStyle: "medium" });
      return [
        "CleanDriver – Eingangsbestätigung Kündigung",
        "Eingangsnummer: " + c.id,
        "Eingegangen am: " + ts,
        "Art: " + (c.kind === "ausserordentlich" ? "Außerordentliche Kündigung" : "Ordentliche Kündigung"),
        c.kind === "ausserordentlich" ? "Grund: " + c.reason : null,
        "Name: " + c.full_name,
        "E-Mail für die Bestätigung: " + c.email,
        c.account_email ? "E-Mail des Kontos: " + c.account_email : null,
        "Zeitpunkt: " + (c.effective === "zum_datum" ? "zum " + new Date(c.effective_date + "T00:00:00").toLocaleDateString("de-DE") : "sofort"),
      ].filter(Boolean).join("\n");
    },
    renderCancelDone() {
      $("#kd-form-wrap").style.display = "none";
      const el = $("#kd-done"); el.style.display = "";
      el.innerHTML = `<div class="form-card">
          <h2 style="margin-top:0">✅ Deine Kündigung ist eingegangen</h2>
          <pre class="receipt">${esc(this._cancelReceiptText())}</pre>
          <p>Eine Bestätigung mit diesen Angaben senden wir dir zusätzlich per E-Mail an ${esc(this.state.lastCancel.email)}. Bitte speichere sie. Wir deaktivieren dein Konto zum angegebenen Zeitpunkt.</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <button class="btn btn-cyan btn-sm" onclick="CD.downloadReceipt('kuendigung')">Bestätigung speichern</button>
            <button class="btn btn-ghost btn-sm" onclick="window.print()">Drucken</button>
          </div>
        </div>`;
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    downloadReceipt(kind) {
      const text = kind === "kuendigung" ? this._cancelReceiptText() : this._noticeReceiptText();
      const rec = kind === "kuendigung" ? this.state.lastCancel : this.state.lastNotice;
      if (!text || !rec) return;
      const blob = new Blob([text + "\n"], { type: "text/plain;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "CleanDriver-" + (kind === "kuendigung" ? "Kuendigung" : "Meldung") + "-" + String(rec.id).slice(0, 8) + ".txt";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    },

    /* ----- Meldeformular (Art. 16 DSA) ----- */
    openReport() {
      go("melden");
      $("#md-form-wrap").style.display = ""; $("#md-done").style.display = "none";
      const u = this.state.user;
      if (u && u.email && !$("#md-email").value) $("#md-email").value = u.email;
    },
    async submitReport(e) {
      if (e) e.preventDefault();
      const d = {
        location: $("#md-location").value.trim(),
        explanation: $("#md-explanation").value.trim(),
        notifier_name: $("#md-name").value.trim(),
        notifier_email: $("#md-email").value.trim(),
        good_faith: $("#md-goodfaith").checked,
      };
      if (d.location.length < 3) { window.toast("Bitte gib an, wo sich der Inhalt befindet."); return false; }
      if (d.explanation.length < 10) { window.toast("Bitte begründe kurz, warum der Inhalt rechtswidrig ist (mind. 10 Zeichen)."); return false; }
      if (!d.good_faith) { window.toast("Bitte bestätige die Erklärung guten Glaubens."); return false; }
      const btn = $("#md-submit"); if (btn) btn.disabled = true;
      try {
        const res = await DB.submitContentNotice(d);
        this.state.lastNotice = { ...d, id: res.id, created_at: res.created_at };
        $("#md-form-wrap").style.display = "none";
        const el = $("#md-done"); el.style.display = "";
        el.innerHTML = `<div class="form-card">
            <h2 style="margin-top:0">✅ Deine Meldung ist eingegangen</h2>
            <pre class="receipt">${esc(this._noticeReceiptText())}</pre>
            <p>Wir prüfen die Meldung zügig und sorgfältig.${d.notifier_email ? " Eine Eingangsbestätigung senden wir dir per E-Mail; unsere Entscheidung teilen wir dir ebenfalls an diese Adresse mit." : " Da du keine E-Mail-Adresse angegeben hast, können wir dich über unsere Entscheidung nicht informieren."}</p>
            <button class="btn btn-ghost btn-sm" onclick="CD.downloadReceipt('meldung')">Bestätigung speichern</button>
          </div>`;
        $("#md-form").reset();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch (err) { console.error(err); window.toast("Die Meldung konnte nicht übermittelt werden. Bitte versuche es erneut oder schreibe an hallo@cleandriver.eu."); }
      finally { if (btn) btn.disabled = false; }
      return false;
    },
    _noticeReceiptText() {
      const n = this.state.lastNotice; if (!n) return "";
      const ts = new Date(n.created_at).toLocaleString("de-DE", { dateStyle: "long", timeStyle: "medium" });
      return ["CleanDriver – Eingangsbestätigung Meldung (Art. 16 DSA)", "Eingangsnummer: " + n.id, "Eingegangen am: " + ts, "Fundstelle: " + n.location].join("\n");
    },

    /* ----- Profil (Volljährigkeit, Telefon, Führerschein) ----- */
    async requireProfile() {
      const p = await DB.getProfile();
      if (p && p.adult_confirmed_at) return true;
      window.toast(tr("t_profile_needed"));
      await this.openProfile();
      return false;
    },
    async openProfile() {
      if (!(await this.guardAccess())) return;
      go("profile");
      const p = (await DB.getProfile()) || {};
      $("#pf-name").value = p.full_name || "";
      $("#pf-phone").value = p.phone || "";
      $("#pf-birth").value = p.birth_date || "";
      $("#pf-classb").checked = !!p.license_class_b;
      const st = p.license_status || "none";
      const el = $("#pf-license-status"); if (el) { el.textContent = tr("pf_st_" + st); el.className = "pf-status pf-" + st; }
    },
    async saveProfile(e) {
      if (e) e.preventDefault();
      const full_name = $("#pf-name").value.trim(), phone = $("#pf-phone").value.trim(), birth_date = $("#pf-birth").value, license_class_b = $("#pf-classb").checked;
      if (!full_name) { window.toast(tr("pf_err_name")); return false; }
      if (!isAdult(birth_date)) { window.toast(tr("pf_err_adult")); return false; }
      try { await DB.saveProfile({ full_name, phone, birth_date, license_class_b }); window.toast(tr("pf_saved")); await this.openProfile(); }
      catch (err) { const m = String((err && err.message) || ""); window.toast(m.includes("not_adult") ? tr("pf_err_adult") : "Konnte nicht speichern – bitte erneut versuchen."); }
      return false;
    },
    async uploadLicense(input) {
      const f = input && input.files && input.files[0]; if (!f) return;
      if (f.size > 5 * 1024 * 1024) { window.toast("Die Datei ist zu groß (max. 5 MB)."); input.value = ""; return; }
      const p = await DB.getProfile();
      if (!p || !p.adult_confirmed_at) { window.toast(tr("t_profile_needed")); input.value = ""; return; }
      try { await DB.uploadLicense(f); window.toast(tr("pf_uploaded")); await this.openProfile(); }
      catch (err) { console.error(err); window.toast("Upload fehlgeschlagen – bitte erneut versuchen."); }
      input.value = "";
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
      const ride = (await DB.getRide(cid)) || { status: "chatting", role: convo.role || "rider", fee_status: "none" };
      const rideStatus = ride.status, isRider = ride.role === "rider";
      const rated = isRider && rideStatus === "completed" ? await DB.isRated(cid) : true;
      const btn = (cls, onclick, key) => `<button class="btn ${cls} btn-sm" onclick="${onclick}">${esc(tr(key))}</button>`;
      let statusBar;
      if (rideStatus === "completed" && !rated) statusBar = `<div class="ride-status rate">
          <span class="rs-label">How was ${esc(convo.other_name)}?</span>
          <button class="btn btn-ghost btn-sm" onclick="CD.rateDriver('up')">👍 Good</button>
          <button class="btn btn-ghost btn-sm" onclick="CD.rateDriver('down')">👎 Not great</button>
        </div>`;
      else if (rideStatus === "completed") statusBar = `<div class="ride-status done">${esc(tr("st_completed"))}</div>`;
      else if (rideStatus === "not_completed") statusBar = `<div class="ride-status done">${esc(tr("st_notdone_info"))}</div>`;
      else if (rideStatus === "booked") {
        const contact = await DB.getContact(cid);
        const telHref = (contact && contact.phone ? contact.phone : "").replace(/[^0-9+]/g, "");
        statusBar = `<div class="ride-status booked-bar">
          <div class="contact-reveal">🔓 <b>${esc(contact ? contact.name : "Contact")}</b>${contact && contact.phone ? ` · <a href="tel:${esc(telHref)}">${esc(contact.phone)}</a>` : ""}</div>
          <div class="consent-ok">✔ ${esc(tr("consent_ok"))}</div>
          ${!isRider && ride.fee_status === "due" ? `<span class="rs-hint">${esc(tr("st_fee_due"))}</span>` : ""}
          <div class="rs-after">
            <span class="rs-label">${esc(tr("chat_after", "After the ride:"))}</span>
            ${btn("btn-ghost", "CD.finishRide('completed')", "st_done")}
            ${btn("btn-ghost", "CD.finishRide('not_completed')", "st_notdone")}
          </div>
          <span class="rs-hint">${esc(tr("st_booked_hint"))}</span>
        </div>`;
      }
      else if (rideStatus === "chosen") statusBar = isRider
        ? `<div class="ride-status"><span class="rs-label">${esc(tr("st_rider_chosen"))}</span>${btn("btn-ghost", "CD.withdrawChoice()", "st_withdraw")}</div>`
        : `<div class="ride-status"><span class="rs-label">${esc(tr("st_driver_chosen"))}</span>${btn("btn-cyan", "CD.openConsent('driver')", "st_driver_confirm")}<span class="rs-hint">${esc(tr("st_driver_chat_hint"))}</span></div>`;
      else statusBar = isRider
        ? `<div class="ride-status"><span class="rs-label">${esc(tr("st_rider_chat"))}</span>${btn("btn-cyan", "CD.openConsent('rider')", "st_rider_choose")}<span class="rs-hint">${esc(tr("st_rider_choose_hint"))}</span></div>`
        : `<div class="ride-status"><span class="rs-label">${esc(tr("st_driver_chat"))}</span><span class="rs-hint">${esc(tr("st_driver_chat_hint"))}</span></div>`;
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
      if (!["booked", "completed", "not_completed"].includes(status)) {
        const r = redactContact(body);
        if (r.redacted) { body = r.clean; window.toast("📵 Kontaktdaten werden erst nach der bestätigten Vermittlung angezeigt."); }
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
