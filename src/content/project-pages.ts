// Block "Wie es gebaut ist" of the project pages (spec 16.3). What has no source stays out.

export interface ProjectPageContent {
  architecture: string;
  /** The parts of the architecture in their order. */
  parts: string[];
  /** Exactly one (spec 16.3, D9), with its trade-off. */
  decision: string;
  failure: string;
}

/** Keyed by slug. A project without an entry shows no block. */
export const projectPageContent: Partial<Record<string, ProjectPageContent>> = {
  videoflix: {
    architecture:
      'Videokonvertierung und Mailversand laufen in eigenen Workern, damit lange Jobs die API nicht blockieren. Datenbank, Redis und der Worker mit ffmpeg haben keine Route nach außen.',
    parts: ['Caddy', 'Frontend', 'API', 'Worker', 'Postgres', 'Redis'],
    decision:
      'Ein eigenes Deploy-Repo pinnt die Images per Digest. Jeder Commit steht für genau eine Kombination aus Frontend und Backend, und nur seine Pipeline hat SSH-Zugriff auf den Server. Trade-off: ein drittes Repo mit eigener CI, und ein Rollback dreht keine Migrationen zurück.',
    failure:
      'Der Dev-Stack lief nur nach Handgriffen: CRLF im Entrypoint, Postgres ohne feste Version, fest verdrahtetes SMTP. Heute ist Postgres auf 18 gepinnt, und Mail läuft über Umgebungsvariablen. Die E2E-Tests laufen in der Frontend-CI bei jedem Pull Request gegen den Compose-Stack und sind Pflicht vor dem Merge.',
  },
  'neuro-check-in': {
    architecture:
      'Ohne Account und ohne eigenes Backend: Check-ins liegen in SQLite auf dem Gerät, Schemaänderungen laufen als versionierte Migrationen. Vor dem Versand an Sentry schwärzt ein Scrubber Notizen und Skalenwerte in den Event-Daten.',
    parts: ['Expo Router', 'SQLite', 'Notifications', 'Sentry'],
    decision:
      'Die E2E-Tests laufen auf zwei Emulator-Images. Mit dem vollen Image google_apis war die Suite auf GitHub-Runnern instabil, mit google_atd läuft sie schnell und stabil. Trade-off: ATD hat keine System UI, Flows über das Benachrichtigungsfeld brauchen deshalb einen zweiten Job.',
    failure:
      'Beim Kaltstart über eine Erinnerung hatte „Abbrechen“ kein Ziel. Der erste Fix wirkte laut Gerätetest nicht, obwohl die CI grün war: Der Test prüfte nur den Quelltext, nicht das Verhalten. Heute sichert ein Verhaltenstest mit dem echten expo-router den Einstieg ab, und ein Regressionstest muss den Bug reproduzieren, bevor der Fix kommt.',
  },
  // Sources: compose files, CI workflows, rulesets and .trivyignore.yaml of vps-edge,
  // vps-monitoring, vps-incident-assistant and videoflix-deploy; PRs vps-edge #5 and
  // videoflix-deploy #32 with their first CI runs of 10.11.
  'vps-plattform': {
    architecture:
      'Caddy ist der einzige Container mit öffentlichen Ports. Uptime Kuma und der Incident-Assistent laufen ohne Root, Capabilities und Docker-Socket. Die CI startet die Stacks und prüft Ports, User und Netze.',
    parts: ['Caddy', 'Projekt-Stacks', 'Uptime Kuma', 'Incident-Assistent'],
    decision:
      'Ausnahmen für Trivy-Funde sind befristet. Jede begründet, warum die Lücke hier nicht ausnutzbar ist, und hat ein Ablaufdatum. Trade-off: Bekannte Funde, etwa im Uptime-Kuma-Image, bleiben bis dahin offen. Läuft eine Ausnahme ohne Neubewertung ab, wird die CI rot.',
    failure:
      'Die neue CI blockierte am 10.11.2026 zwei Pull Requests wegen einer kritischen CVE in Brotli, enthalten im gepinnten Caddy- und im Postgres-Image. Beide Images wurden noch vor dem Merge aktualisiert. Trivy scannt seitdem bei jedem Pull Request und wöchentlich, Dependabot schlägt neue Digests vor.',
  },
  // Sources: Buildorder README (quickstart, security model), PR #15 and the practical test of the
  // first release (kit2). No version in the text.
  buildorder: {
    architecture:
      'Skills steuern den Agenten durch Setup, Sessions und Reviews, Repo-Erkennung und Scaffolding übernimmt eine Node.js-CLI. Hooks blockieren Commits mit gefundenen Secrets und Write- und Edit-Aufrufe auf geschützte Dateien, bevor sie ausgeführt werden.',
    parts: ['Skills', 'CLI', 'workspace.json', 'Hooks'],
    decision:
      'Der Secret-Guard arbeitet fail-closed: Ist die git-Ausgabe nicht lesbar oder das Ziel-Repo nicht eindeutig, lehnt der Hook den Commit ab. Trade-off: Manche gültigen Befehle müssen umgeschrieben werden, und Commits außerhalb von Claude Code sieht er nicht. Dafür läuft gitleaks im Pre-commit-Hook und in der CI.',
    failure:
      'Im Praxistest des ersten Release meldete Trivy sieben HIGH-Findings im Django-Starter-Image, neue Django-Projekte mit Container wären mit roter CI gestartet. Die Runtime-Stage zieht jetzt Debian-Security-Updates und enthält kein pip mehr. Die eigene CI baut und scannt das Image selbst, damit neue Lücken dort auffallen und nicht erst beim Nutzer.',
  },
};
