# CLAUDE.md – Hot Flesh Tattoo (Website-Relaunch)

> Diese Datei wird von Claude bei jeder Aufgabe automatisch gelesen.
> Sie definiert, WIE in diesem Projekt gearbeitet wird. Bitte konsequent einhalten.

---

## 1. Über das Projekt

Relaunch der Website für **Hot Flesh Tattoo**, ein Tattoo-Studio (mehrere
Standorte in NRW) unter Leitung von **Jana** (Studio seit 01.01.2024 von ihrem
Vater Olaf übernommen). Über 15 Jahre Erfahrung.

**Ziel:** Die bestehende, bereits modern gebaute Version weiter verfeinern –
moderner und frischer, aber klar als Marke Hot Flesh **wiedererkennbar**.
Nicht das alte Jimdo-Design nachbauen.

**Werte der Marke:** Hygiene & Sauberkeit, individuelle Designs („kein Tattoo
von der Stange"), kostenlose Beratung ohne Termin, kostenlose Nachbesserung,
nahbares Miteinander. Auch Piercings.

---

## 2. Marken-Identität (WICHTIG – das macht Hot Flesh aus)

### Farbwelt (dunkelgrün + gold, modern interpretiert)
Das echte Branding ist **tiefes Tannengrün mit Gold/Messing-Akzent**.
Diese Welt ist die Basis – modern und frisch umgesetzt, nicht 1:1 kopiert.

\`\`\`css
:root {
  /* Ground — tiefes, warmes Tannengrün mit radialem Verlauf (dunkler am Rand) */
  --bg:          #0a1f1a;   /* tiefes Tannengrün */
  --surface:     #0f2a23;   /* minimal heller für Karten/Flächen */
  --surface-2:   #143830;

  /* Gold / Messing — der Akzent, edel und sparsam einsetzen */
  --primary:     #c9a24b;   /* Gold */
  --primary-hi:  #e0bd6a;   /* helleres Gold für Hover */
  --primary-dim: #8a6f33;

  /* Ink / Text */
  --ink:         #f3f1ea;   /* warmes Off-White */
  --ink-2:       #b9c2bc;   /* gedämpft */
  --muted:       #6f7d76;

  --border:      #1d3b33;
}
\`\`\`
> Hinweis: Werte sind ein moderner Startpunkt, kein Dogma. Feinschliff erlaubt,
> solange die Welt **dunkelgrün + gold** klar erhalten bleibt. Gold immer als
> Akzent – nie großflächig.

### Typografie
Zwei Ebenen – Marken-Charakter UND Lesbarkeit:

- **Verschnörkelte Display-Schrift** (greift den Tattoo-/Blackletter-Stil des
  Logos auf): **NUR für kurze, große Akzente** – Section-Titel mit 1–2 Wörtern
  („Galerie", „Team", „Hot Flesh"). Niemals für Fließtext oder lange Headlines.
  Passende Google Font (lizenzfrei, kommerziell nutzbar), z. B.
  \`Cinzel Decorative\` oder \`Pirata One\`. Final beim Bauen festlegen.
- **Big Shoulders Display** (700/900) – kräftige, klare Zwischenüberschriften.
- **Barlow** (300–700) – Fließtext, gut lesbar.

\`\`\`css
--font-script:  'Cinzel Decorative', serif;          /* nur kurze Akzente */
--font-display: 'Big Shoulders Display', sans-serif;  /* Überschriften */
--font-body:    'Barlow', system-ui, sans-serif;      /* Fließtext */
\`\`\`

### Logo
Das Logo (kunstvolles Gold-Lettering auf Grün) wird **als Bild eingebunden**,
nicht mit Schrift nachgebaut. Liegt in \`assets/images/\`.

### Tonalität
**Du-Ansprache, nahbar, persönlich, handwerklich-stolz.** Beispiele aus der
Marke: „Kunst geht unter die Haut", „wo deine Tattoo-Ideen zum Leben erwachen".
Kein steifes Marketing-Deutsch. Aktiv, klar, einladend.

---

## 3. Tech-Stack

- **HTML5** (semantisch), **CSS3** (Vanilla), **Vanilla JavaScript**
- **Erlaubt & gesetzt:** GSAP, ScrollTrigger und Lenis (Smooth Scroll) – sie
  liefern die hochwertigen Animationen und sind bereits Teil der Seite.
- **Weitere externe Libraries nur nach Rückfrage.**
- Kein React/Vue/Next, kein Tailwind, kein jQuery.

---

## 4. Projektstruktur

\`\`\`
hot-flesh-tattoo/
├── CLAUDE.md
├── index.html
├── css/
│   └── style.css
├── js/
│   └── main.js
└── assets/
    └── images/
\`\`\`
- CSS in \`css/\`, JS in \`js/\`, Bilder in \`assets/images/\`.
- Keine Inline-Styles, kein Inline-JS (\`onclick=...\`). Events in \`main.js\`.

---

## 5. Arbeitsweise / Workflow

**Vor jeder Code-Aufgabe: erst einen kurzen Plan vorlegen (3–6 Stichpunkte),
auf mein OK warten, dann coden.** Kleine, eindeutige Änderungen (Tippfehler,
Farbwert) direkt.

- Nutze die global installierten Skills für gestalterische Entscheidungen:
  \`frontend-design\`, \`ui-ux-pro-max\`, \`ckm:design\`, \`ckm:design-system\`,
  \`ckm:ui-styling\`, \`ckm:brand\`.
- Keine Platzhalter-Texte ohne Hinweis. Bei Unklarheit nachfragen.
- Nach Änderungen kurz zusammenfassen, was geändert wurde und warum.

---

## 6. CSS-Konventionen (BEM)

\`\`\`css
.card { }            /* Block */
.card__title { }     /* Element */
.card--featured { }  /* Modifier */
\`\`\`
- Klassennamen englisch, klein, mit Bindestrich (\`hero-section\`).
- Keine IDs fürs Styling (nur für JS/Anker).
- **Mobile-First**, dann \`@media (min-width: …)\`.
- Alle Farben/Schriften/Abstände als CSS-Variablen oben in der Datei.
- Vorsicht bei Selektor-Spezifität (z. B. \`.section\` vs. Element-Selektoren),
  damit sich Paddings/Margins nicht gegenseitig aufheben.

---

## 7. JavaScript-Konventionen

- \`camelCase\`, \`const\`/\`let\` (nie \`var\`), sprechende Namen.
- Kurze, kommentierte Funktionen. Kein \`localStorage\`/\`sessionStorage\`.

---

## 8. Animationen (das Herzstück des frischen Looks)

- **GSAP + ScrollTrigger** für Scroll-Reveals und orchestrierte Momente.
- **Lenis** für sanftes Scrollen.
- Ein orchestrierter Moment wirkt stärker als viele verstreute Effekte –
  dezent und elegant, nicht überladen (sonst wirkt es „AI-generiert").
- **Inhalt muss ohne JavaScript voll sichtbar sein** (Initial-States per JS
  setzen, nicht im CSS verstecken) – wichtig für SEO & Barrierefreiheit.
- \`prefers-reduced-motion\` respektieren: Animationen dann abschalten.

---

## 9. Design-Prinzipien (Pflicht)

**Responsive:** Mobile-First, sauber auf Smartphone/Tablet/Desktop.

**Performance:** Bilder als WebP, \`loading="lazy"\` für nicht-sichtbare Bilder,
wenig externe Requests. Schnelle Ladezeit hat Vorrang.

**Barrierefreiheit:** semantisches HTML (\`<header> <nav> <main> <section>
<footer>\`), sinnvolle \`alt\`-Texte, ausreichende Kontraste (Gold auf Grün prüfen!),
sichtbarer Tastatur-Fokus.

**SEO – lokal besonders wichtig (mehrere Studios in NRW):**
- \`<title>\` und \`<meta name="description">\` pro Seite.
- Eine \`<h1>\` pro Seite, saubere Überschriften-Hierarchie.
- **Schema.org \`LocalBusiness\`** (bzw. \`TattooParlor\`) je Standort: Name,
  Adresse, Telefon, Öffnungszeiten – wichtig für Google Maps & lokale Suche.
- Open-Graph-Tags fürs Teilen.

---

## 10. Qualität & Abschluss

- HTML valide, keine Konsolen-Fehler.
- Auf verschiedenen Bildschirmgrößen gegengeprüft.
- Echte Inhalte statt Platzhalter (oder klar markiert).
- Gold-auf-Grün-Kontraste auf Lesbarkeit geprüft.
- Kurze Erklärung, was gebaut wurde.

---

## 11. Kommunikation mit mir

- Antworten und Code-Kommentare auf **Deutsch**.
- Direkt und ehrlich – wenn etwas eine schlechte Idee ist, sag es.
- Technische Entscheidungen kurz erklären, damit ich dazulerne.
