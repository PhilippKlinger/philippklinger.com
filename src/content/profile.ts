// Single source for personal data shown on several pages.
export const profile = {
  name: 'Philipp Klinger',
  role: 'Software Engineer · Full-Stack & DevSecOps',
  // Region instead of the village (Grill 2026-11-04).
  location: 'Raum Osnabrück',
  email: 'hello@philipp-klinger.com',
  github: 'https://github.com/PhilippKlinger',
  linkedin: 'https://www.linkedin.com/in/philipp-klinger',
  claim:
    'Ich entwickle Anwendungen und betreibe sie selbst, von CI/CD über Security-Checks bis Monitoring. Wie das läuft, zeigt diese Seite.',
  aiNote:
    'KI nutze ich als Werkzeug mit Leitplanken. Ich gebe die Richtung vor und prüfe, teste und sichere ab, was entsteht.',
};

export const navigation = [
  { label: 'Über mich', fragment: 'ueber-mich' },
  { label: 'Skills', fragment: 'skills' },
  { label: 'Projekte', fragment: 'projekte' },
  { label: 'Kontakt', fragment: 'kontakt' },
];

// Facts and titles follow the final CV; no employer names (draft 2026-11-08).
export const about = {
  motto:
    'Früher habe ich Automotive Test Systems betreut, auf denen internationale Hersteller ihre Produkte validieren. Heute entwickle ich Software und baue Pipelines, mit denen ich Anwendungen teste und absichere, bevor sie live gehen.',
  // Short titles of the CV stations, one line each on the path.
  path: ['Techniker Maschinenbau', 'Field Service Engineer', 'Software Engineer'],
  // The approved AI sentence lives here instead of the hero (Grill 2026-11-04).
  text: `Als Field Service Engineer habe ich Fehler in komplexen Prüfsystemen analysiert und behoben sowie weltweit die Inbetriebnahme neuer Anlagen unterstützt, deren Messergebnisse für die Kunden von entscheidender Bedeutung sind. Nebenbei betrieb ich zu Hause ein Homelab, und so wurde aus dem Hobby über Weiterbildungen in Full-Stack-Entwicklung und DevSecOps mein Weg in die IT. Bei meinen Anwendungen sind Tests, Security-Checks und Deployment fester Bestandteil der Arbeit. Außerdem entwickle ich eigene Projekte, darunter meine Android-App und das Claude-Code-Plugin „Buildorder“. ${profile.aiNote} Mein Ziel ist Software, die ein Team verstehen, weiterentwickeln und betreiben kann.`,
};
