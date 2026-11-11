// All page content lives here, in both languages.
// Entries marked confirm:true render a small "please confirm" marker in draft mode.

export const PROFILE = {
  name: "Patrick Bedri Sarpen",
  initials: "PS",
  photo: "assets/portrait.jpg",
  photoWebp: "assets/portrait.webp",
  photoCredit: "Marco Papajewski",
  location: "Berlin, Deutschland",
  locationEn: "Berlin, Germany",
  email: "p.sarpen@icloud.com",
  phone: "",          // deliberately not published
  linkedin: "https://www.linkedin.com/in/patrick-bedri-sarpen-4449591a2/",
  website: ""
};

export const CONTENT = {
  de: {
    nav: { services: "Leistungen", work: "Projekte", career: "Werdegang", contact: "Kontakt", write: "Schreiben" },
    hero: {
      eyebrow: "Digitale Visitenkarte",
      role: "Gründer & Full-Cycle-Vertriebsexperte",
      tagline:
        "Über 20 Jahre Vertrieb, davon rund 15 im B2B. Jetzt baue ich mein eigenes Unternehmen.",
      services: "Leistungen",
      saveContact: "Kontakt speichern",
      writeEmail: "E-Mail schreiben",
      stats: [
        { value: "20+", label: "Jahre Vertrieb, davon rund 15 im B2B" },
        { value: "2", label: "eigene Projekte" },
        { value: "DE / EN / TR", label: "Sprachen" }
      ]
    },
    about: {
      label: "Über mich",
      title: "Verkaufen und bauen.",
      body: [
        "Seit 2005 bin ich im Vertrieb. Angefangen hat es am Verkaufsstand im Familienbetrieb, dann kamen Kaltakquise, die Leitung eines Teams mit zwölf Leuten und später das Enterprise-Geschäft. Erstkontakt, Pilot, Vertrag, Abschluss: Ich habe jahrelang zwischen Fachabteilung, Entscheidern und Einkauf gesessen und zwischen allen dreien übersetzt.",
        "Dazwischen hatte ich viereinhalb Jahre mein eigenes Unternehmen, den Foodtruck MOODBOWL, von der Idee bis zum laufenden Betrieb, mit eigener Kundenakquise für Events, Festivals und Caterings. Seitdem baue ich eigene Produkte. Meist für Probleme, die ich in Gesprächen immer wieder höre und für die es noch nichts Gutes gibt. Zwei davon sind live. Jetzt konzentriere ich mich ganz darauf, daraus ein eigenes Unternehmen aufzubauen.",
        "Parallel bilde ich mich eigenverantwortlich weiter. Seit Mai 2026 arbeite ich mit einem Executive Coach, dazu kommen Fortbildungen zu KI und KI-Projekte, die ich umsetze.",
        "Und mit den Händen: Ich absolviere Grundkurselemente zum Tischler. Zwei Kurse habe ich gemacht, zwei weitere folgen. Eigene Projekte bisher: ein Hocker, ein Parkettschliff und ein Hängeboden, dazu laufend viele kleinere Holzarbeiten."
      ]
    },
    career: {
      label: "Werdegang",
      title: "Stationen",
      present: "heute",
      showEarlier: "Frühere Stationen anzeigen",
      hideEarlier: "Frühere Stationen ausblenden",
      unknownEnd: "Ende offen"
    },
    projects: {
      label: "Was ich gebaut habe",
      title: "Projekte",
      open: "Öffnen",
      statusLive: "Live",
      statusBuilding: "In Entwicklung"
    },
    contact: {
      label: "Kontakt",
      title: "Sprechen wir.",
      body: "Am schnellsten per E-Mail. Oder scannen Sie den Code und haben Sie diese Seite auf dem Handy.",
      copy: "Kopieren",
      copied: "Kopiert",
      qrHint: "Diese Seite scannen",
      vcard: "Als Kontakt speichern (.vcf)"
    },
    exchange: {
      label: "Kontakt aufnehmen",
      title: "Hinterlassen Sie mir Ihre Daten.",
      intro: "Kurz anmelden, dann schreiben. Was Sie schreiben, sehen nur Sie und ich.",
      emailLabel: "Ihre E-Mail-Adresse",
      emailPlaceholder: "name@firma.de",
      sendLink: "Anmeldelink schicken",
      sendingLink: "Wird geschickt …",
      linkSent: "Link ist unterwegs.",
      linkSentBody: "Öffnen Sie die E-Mail an {email} und klicken Sie auf den Link, am besten auf diesem Gerät. Falls nichts ankommt, schauen Sie kurz im Spam-Ordner.",
      linkAgain: "Andere Adresse verwenden",
      errorEmail: "Bitte eine gültige E-Mail-Adresse eingeben.",
      errorLink: "Der Link konnte nicht verschickt werden. Bitte in einer Minute noch einmal versuchen.",
      or: "oder",
      signIn: "Mit Google anmelden",
      signOut: "Abmelden",
      signedInAs: "Angemeldet als",
      nameLabel: "Ihr Name",
      companyLabel: "Firma (optional)",
      messageLabel: "Ihre Nachricht",
      messagePlaceholder: "Worum geht es?",
      send: "Nachricht senden",
      sending: "Wird gesendet …",
      sent: "Danke, Ihre Nachricht ist bei mir angekommen.",
      yourMessages: "Ihre Nachrichten",
      noMessages: "Noch keine Nachricht von Ihnen.",
      inbox: "Posteingang",
      inboxEmpty: "Noch keine Nachrichten.",
      inboxCount: "Nachrichten insgesamt",
      privacyNote: "Nur Sie sehen Ihre eigenen Nachrichten. Ich sehe alle.",
      errorSignIn: "Die Anmeldung ist noch nicht freigeschaltet. Bitte später erneut versuchen.",
      errorSend: "Das hat nicht geklappt. Bitte noch einmal versuchen.",
      required: "Bitte Name und Nachricht ausfüllen."
    },
    footer: { rights: "Alle Rechte vorbehalten.", imprint: "Impressum", privacy: "Datenschutz" },
    draft: {
      title: "Entwurf",
      body: "Werdegang und Projekttexte sind Platzhalter, bis Patrick sie bestätigt hat."
    }
  },
  en: {
    nav: { services: "Services", work: "Projects", career: "Career", contact: "Contact", write: "Write" },
    hero: {
      eyebrow: "Digital business card",
      role: "Founder & Full-Cycle Sales Expert",
      tagline:
        "Over 20 years in sales, around 15 of them in B2B. Now I'm building my own company.",
      services: "Services (German)",
      saveContact: "Save contact",
      writeEmail: "Write an email",
      stats: [
        { value: "20+", label: "years in sales, around 15 in B2B" },
        { value: "2", label: "own projects" },
        { value: "DE / EN / TR", label: "languages" }
      ]
    },
    about: {
      label: "About",
      title: "Selling and building.",
      body: [
        "I've been in sales since 2005. It started at the family market stall, then came cold calling, leading a team of twelve and later enterprise deals. First contact, pilot, contract, close: for years I sat between the business side, the decision makers and procurement, and translated for all three.",
        "In between, I ran my own company for four and a half years: the food truck MOODBOWL, from the first idea to a working business, winning customers for events, festivals and catering. Since then I've been building my own products, usually for problems I hear about again and again in sales conversations and that nothing solves well yet. Two of them are live. Now I'm focusing fully on turning this into a company of my own.",
        "I also keep learning on my own initiative. Since May 2026 I've been working with an executive coach, and I take AI courses and build AI projects.",
        "And with my hands: I'm taking foundation course modules in carpentry (Grundkurselemente zum Tischler). Two courses are done, two more are coming. My own projects so far: a stool, sanding a parquet floor and a suspended loft floor, plus lots of smaller woodworking jobs."
      ]
    },
    career: {
      label: "Career",
      title: "Where I've been",
      present: "present",
      showEarlier: "Show earlier stations",
      hideEarlier: "Hide earlier stations",
      unknownEnd: "end date pending"
    },
    projects: {
      label: "What I've built",
      title: "Projects",
      open: "Open",
      statusLive: "Live",
      statusBuilding: "In development"
    },
    contact: {
      label: "Contact",
      title: "Let's talk.",
      body: "Email is fastest. Or scan the code to carry this page on your phone.",
      copy: "Copy",
      copied: "Copied",
      qrHint: "Scan this page",
      vcard: "Save as contact (.vcf)"
    },
    exchange: {
      label: "Get in touch",
      title: "Leave me your details.",
      intro: "Sign in briefly, then write. Only you and I can see what you write.",
      emailLabel: "Your email address",
      emailPlaceholder: "name@company.com",
      sendLink: "Send me a sign-in link",
      sendingLink: "Sending …",
      linkSent: "The link is on its way.",
      linkSentBody: "Open the email sent to {email} and click the link, ideally on this device. If nothing arrives, check your spam folder.",
      linkAgain: "Use a different address",
      errorEmail: "Please enter a valid email address.",
      errorLink: "The link could not be sent. Please try again in a minute.",
      or: "or",
      signIn: "Sign in with Google",
      signOut: "Sign out",
      signedInAs: "Signed in as",
      nameLabel: "Your name",
      companyLabel: "Company (optional)",
      messageLabel: "Your message",
      messagePlaceholder: "What is this about?",
      send: "Send message",
      sending: "Sending …",
      sent: "Thanks, your message reached me.",
      yourMessages: "Your messages",
      noMessages: "No message from you yet.",
      inbox: "Inbox",
      inboxEmpty: "No messages yet.",
      inboxCount: "messages in total",
      privacyNote: "Only you can see your own messages. I can see all of them.",
      errorSignIn: "Sign-in is not switched on yet. Please try again later.",
      errorSend: "That did not work. Please try again.",
      required: "Please fill in your name and a message."
    },
    footer: { rights: "All rights reserved.", imprint: "Imprint", privacy: "Privacy" },
    draft: {
      title: "Draft",
      body: "Career and project copy are placeholders until Patrick confirms them."
    }
  }
};

export const CAREER = [
  {
    from: "05/2026", to: null, company: { de: "Weiterbildung, eigenverantwortlich", en: "Professional development, self-directed" },
    role: { de: "Executive Coaching", en: "Executive coaching" },
    body: {
      de: "Coaching mit einem Executive Coach.",
      en: "Coaching with an executive coach."
    },
    kind: "education"
  },
  {
    from: null, to: null, period: { de: "laufend, eigenverantwortlich", en: "ongoing, self-directed" },
    company: { de: "Weiterbildung", en: "Professional development" },
    role: { de: "KI-Fortbildungen & KI-Projekte", en: "AI training & AI projects" },
    body: {
      de: "Fortbildungen zu KI und Umsetzung von KI-Projekten.",
      en: "AI training courses and hands-on AI projects."
    },
    kind: "education"
  },
  {
    from: null, to: null, period: { de: "laufend", en: "ongoing" },
    company: { de: "Handwerk", en: "Craft" },
    role: { de: "Grundkurselemente zum Tischler", en: "Foundation course modules in carpentry (Grundkurselemente zum Tischler)" },
    body: {
      de: "Zwei Kurse bisher absolviert, zwei weitere folgen. Eigene Projekte: Hocker, Parkettschliff und Hängeboden, dazu laufend viele kleinere Holzarbeiten.",
      en: "Two courses completed so far, two more to follow. Own projects: a stool, parquet floor sanding and a suspended loft floor, plus many smaller woodworking jobs along the way."
    },
    kind: "education"
  },
  {
    from: "06/2026", to: "09/2026", company: "hey circle (Reusable Packaging)",
    role: { de: "Senior Full Cycle Sales Manager", en: "Senior Full Cycle Sales Manager" },
    body: {
      de: "Mehrwegverpackungen statt Karton: der komplette Vertriebszyklus von der ersten Ansprache bis zum Abschluss.",
      en: "Reusable packaging instead of cardboard: the full sales cycle from first contact to close."
    },
    wins: {
      de: ["Monatsziel in den ersten beiden Monaten jeweils übertroffen", "Zwei große Neukunden gewonnen"],
      en: ["Beat the monthly target in each of the first two months", "Won two major new clients"]
    }
  },
  {
    from: "11/2025", to: "06/2026", company: "Eye-Able (Web Inclusion GmbH)",
    role: { de: "Enterprise Sales Manager", en: "Enterprise Sales Manager" },
    body: {
      de: "Digitale Barrierefreiheit für große Organisationen: Enterprise-Kunden von der ersten Ansprache bis zum Rollout.",
      en: "Digital accessibility for large organisations: enterprise accounts from first outreach through to rollout."
    },
    wins: {
      de: ["Teil des ersten Enterprise-Teams im Unternehmen"],
      en: ["Part of the company's first enterprise team"]
    }
  },
  {
    from: "06/2022", to: "10/2025", company: "WorkMotion Software GmbH, Berlin",
    role: { de: "Senior Account Executive", en: "Senior Account Executive" },
    body: {
      de: "Neukundengeschäft von der Ansprache bis zum Abschluss, Messen, Vertriebstrainings, Projektsteuerung, QBRs und Forecasting.",
      en: "New business from first contact to close, trade fairs, sales training, project management, QBRs and forecasting."
    },
    wins: {
      de: [
        "Größter Deal der Firmengeschichte: knapp 300.000 €, von einem Wettbewerber übernommen und gegen fünf Anbieter gewonnen. Preis gehalten, und statt eines Tests mit ein, zwei Talents kamen alle Talents.",
        "Mit diesem Deal knapp 300 % des Quartalsziels von 100.000 € erreicht",
        "Im selben Jahr 450.000 € bei 400.000 € Jahresziel abgeschlossen, also 112,5 %",
        "Nach dem Start im SMB-Segment ins Mid-Market- und Enterprise-Segment gewechselt",
        "Durchschnittliche Dealgröße rund 15.000 €, Vertriebszyklus im Schnitt rund 60 Tage"
      ],
      en: [
        "Largest deal in the company's history: almost €300,000, moved over from a competitor and won against five providers. Held the price, and instead of a test with one or two talents the client moved all of them.",
        "With that deal, reached almost 300% of the €100,000 quarterly target",
        "In the same year, closed €450,000 against a €400,000 annual target, which is 112.5%",
        "Started in the SMB segment, then moved up to mid-market and enterprise",
        "Average deal size around €15,000, average sales cycle around 60 days"
      ]
    }
  },
  {
    from: "06/2021", to: "06/2022", company: "Cameo Systems GmbH, Berlin",
    role: { de: "Sales & Recruiting Specialist", en: "Sales & Recruiting Specialist" },
    body: {
      de: "Vermittlung von IT-Fachkräften, Headhunting, Key Accounting und Netzwerkaufbau.",
      en: "Placing IT specialists, headhunting, key accounting and network building."
    },
    wins: {
      de: [
        "Mit einem kleinen Team viele Projekte und Kunden gewonnen",
        "Umsatz deutlich gesteigert"
      ],
      en: [
        "Won many projects and clients with a small team",
        "Grew revenue strongly"
      ]
    }
  },
  {
    from: "05/2019", to: "12/2023", company: "MOODBOWL, Berlin",
    role: { de: "Gründer und Geschäftsführer", en: "Founder and CEO" },
    body: {
      de: "Eigener Foodtruck von der Idee bis zum laufenden Betrieb: Einkauf und Rezepturen, Kundenakquise für Events, Festivals und Caterings, Buchhaltung, Website und Social Media.",
      en: "My own food truck from idea to running operation: purchasing and recipes, winning customers for events, festivals and catering, bookkeeping, website and social media."
    },
    wins: {
      de: [
        "Caterings für Festivals, Unternehmen und Filmproduktionen",
        "Eigenes Gewerbe erfolgreich aufgebaut und geführt"
      ],
      en: [
        "Catering for festivals, businesses and film productions",
        "Built and ran my own business successfully"
      ]
    }
  },
  {
    from: "07/2018", to: "04/2019", company: "Sabbatical",
    role: { de: "Auszeit und Reisen", en: "Time out and travel" },
    body: { de: "Zehn Monate unterwegs.", en: "Ten months on the road." },
    kind: "break"
  },
  {
    from: "11/2015", to: "06/2018", company: "DNS:NET Internet Service GmbH, Berlin",
    role: { de: "Stellvertretender Vertriebsleiter", en: "Deputy Sales Manager" },
    body: {
      de: "Vertriebsinnendienst und Neukundenberatung, dazu Personalplanung, Messen, Systemadministration und Marketing.",
      en: "Inside sales and new-customer advice, plus staff planning, trade fairs, systems administration and marketing."
    },
    wins: {
      de: [
        "Projektauftrag im Vertriebsinnendienst: Vertriebsfunnel komplett neu strukturiert",
        "Ergebnis: über 10.000 € Einsparung pro Monat",
        "Umsatzziele und Zielerreichung danach schrittweise gesteigert"
      ],
      en: [
        "Project assignment in inside sales: rebuilt the sales funnel from scratch",
        "Result: savings of more than €10,000 per month",
        "Revenue targets and target achievement raised step by step afterwards"
      ]
    },
    early: true
  },
  {
    from: "03/2015", to: "11/2015", company: "Gillanation UG, Berlin",
    role: { de: "Projektmanager Vertrieb", en: "Project Manager, Sales" },
    body: {
      de: "Marketing und Vermarktung einer Tanzplattform.",
      en: "Marketing and go-to-market for a dance platform."
    },
    early: true
  },
  {
    from: "04/2012", to: "03/2015", company: "Creditsafe Deutschland GmbH, Berlin",
    role: { de: "Teamleiter Vertrieb und Marketing", en: "Team Leader, Sales and Marketing" },
    body: {
      de: "Start in der Kaltakquise, dann Führung eines Teams von zwölf Mitarbeitenden: Zielsetzung, Trainings, Messen und Leadgenerierung.",
      en: "Started in cold outreach, then led a team of twelve: goal setting, training, trade fairs and lead generation."
    },
    wins: {
      de: [
        "Persönliche Ziele erfüllt",
        "Mehrfach als Top-Verkäufer des Monats ausgezeichnet",
        "Früh ein eigenes Team übernommen",
        "Viele Incentives gewonnen: Reisen nach Großbritannien und Dubai, Geld- und Sachpreise",
        "In gut drei Jahren nur vier Monatsziele verfehlt: ein individuelles und drei Teamziele"
      ],
      en: [
        "Met personal targets",
        "Named top seller of the month several times",
        "Took over my own team early on",
        "Won many incentives: trips to the UK and Dubai, cash and prizes",
        "Missed only four monthly targets in just over three years: one individual and three team targets"
      ]
    },
    early: true
  },
  {
    from: "10/2011", to: "03/2012", company: "Z Personaldienstleistungen GmbH, Berlin",
    role: { de: "Produktionshelfer bei Klosterfrau", en: "Production assistant at Klosterfrau" },
    body: { de: "Abfüllung und Qualitätskontrolle.", en: "Packing, filling and quality control." },
    early: true
  },
  {
    from: "10/2009", to: "06/2011", company: "OSZ Bürowirtschaft und Verwaltung, Berlin",
    role: { de: "Allgemeine Hochschulreife, Schwerpunkt Wirtschaft", en: "Abitur, focus on business" },
    body: { de: "Hochschulreife im zweiten Bildungsweg.", en: "University entrance qualification, second-chance route." },
    kind: "education", early: true
  },
  {
    from: "12/2006", to: "12/2009", company: "Tecis Finanzdienstleistungen AG",
    role: { de: "Investmentberater und Versicherungsfachmann", en: "Investment consultant and insurance specialist" },
    body: {
      de: "Beratung von Privatkunden, parallel zur Ausbildung.",
      en: "Advising private clients alongside vocational training."
    },
    early: true
  },
  {
    from: "10/2006", to: "05/2009", company: "OSZ Bürowirtschaft und Verwaltung, Berlin",
    role: { de: "Ausbildung zum Kaufmann für Bürokommunikation", en: "Apprenticeship, office management" },
    body: { de: "Abschlussnote „gut“.", en: "Graded “good”." },
    kind: "education", early: true
  },
  {
    from: "09/2005", to: "11/2006", company: "Obst- und Gemüsehandel Sarpen, Berlin",
    role: { de: "Einkauf und Verkauf", en: "Buying and selling" },
    body: {
      de: "Familienbetrieb: Einkauf im Großhandel, Verkauf am Stand. Der Anfang.",
      en: "Family business: wholesale buying, selling at the stall. Where it started."
    },
    early: true
  }
];

export const PROJECTS = [
  {
    name: "CleanDriver",
    status: "live",
    url: "https://cleandriver.eu",
    tags: ["Mobility", "Marktplatz", "Recht"],
    body: {
      de: "Ein Fahrer kommt zu Ihnen und fährt Sie in Ihrem eigenen Auto. Sie buchen ihn wie ein Taxi und müssen Ihr Auto nicht stehen lassen. Dahinter stecken Buchungsstrecke, Fahrer-Vermittlung und die rechtliche Konstruktion.",
      en: "A driver comes to you and drives you in your own car. You book it like a taxi and don't have to leave your car behind. Behind it: the booking flow, driver matching and the legal setup."
    },
    confirm: true
  },
  {
    name: "Rhythmus",
    status: "live",
    url: "https://rhythmus.app",
    tags: ["App", "Gesundheit", "Zyklus"],
    tagline: { de: "Dein Zyklus. Dein Rhythmus.", en: "Your cycle. Your rhythm." },
    body: {
      de: "Kostenlose Zyklus-App mit Periodenkalender, Ernährungs- und Trainingsplan. Zu jeder Zyklusphase steht, was die Forschung weiß, mit Quelle. Ohne Konto und ohne Werbung, die Einträge bleiben auf dem eigenen Gerät.",
      en: "A free cycle app with a period calendar, nutrition plan and training plan. For each cycle phase it shows what research knows, with sources. No account and no ads; your entries stay on your device."
    }
  }
];

export const DRAFT_MODE = false;
