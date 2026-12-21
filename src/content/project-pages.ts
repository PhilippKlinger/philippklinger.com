// Block "Wie es gebaut ist" of the project pages (spec 16.3). What has no source stays out.

export interface ProjectPageContent {
  /** One sentence or two, then the parts in their order. */
  architecture: { summary: string; parts: string[] };
  /** Exactly one (spec 16.3, D9). */
  decisions: { title: string; reason: string; price: string }[];
  failure: { title: string; found: string; changed: string };
}

/** Keyed by slug. A project without an entry shows no block. */
export const projectPageContent: Partial<Record<string, ProjectPageContent>> = {
  videoflix: {
    architecture: {
      summary:
        'Videokonvertierung und Mailversand laufen in eigenen Workern, damit lange Jobs die API nicht blockieren. Datenbank, Redis und der Worker mit ffmpeg haben keine Route nach außen.',
      parts: ['Caddy', 'Frontend · API', 'Worker', 'Postgres · Redis'],
    },
    decisions: [
      {
        title: 'Eigenes Deploy-Repo, Images per Digest gepinnt',
        reason:
          'Jeder Commit im Deploy-Repo pinnt genau eine Kombination aus Frontend- und Backend-Image. Nur seine Pipeline hat SSH-Zugriff auf den Server, die Pipelines der App-Repos nicht.',
        price:
          'Ein drittes Repo mit eigener CI. Ein Rollback dreht keine Migrationen zurück, Schemaänderungen müssen deshalb abwärtskompatibel sein.',
      },
    ],
    failure: {
      title: 'Der Dev-Stack lief nur nach Handgriffen',
      found:
        'CRLF im Entrypoint, postgres:latest ohne feste Version und fest verdrahtetes SMTP fielen erst beim manuellen Test auf. Den vierten Fehler, einen ungültigen Mail-Absender, fand der erste Playwright-Lauf.',
      changed:
        'LF per .gitattributes, Postgres auf 18 gepinnt, Mail-Backend und Absender über Umgebungsvariablen, lokal mit Mailpit. Heute laufen die E2E-Tests in der Frontend-CI bei jedem Pull Request gegen den Compose-Stack und sind Pflicht vor dem Merge.',
    },
  },
  'neuro-check-in': {
    architecture: {
      summary:
        'Ohne Account und ohne eigenes Backend: Check-ins liegen in SQLite auf dem Gerät, Schemaänderungen laufen als versionierte Migrationen in einer Transaktion. Vor dem Versand an Sentry schwärzt ein Scrubber Notizen und Skalenwerte in den Event-Daten; Touch-, Konsolen- und Netzwerk-Breadcrumbs werden verworfen.',
      parts: ['Expo Router', 'SQLite', 'Notifications', 'Sentry'],
    },
    decisions: [
      {
        title: 'E2E auf zwei Emulator-Images',
        reason:
          'Mit dem vollen Image google_apis war die Suite auf GitHub-Runnern instabil: Taps mit 5–7 s Verzögerung, abgeschossene WebView-Renderer, Emulator offline. Mehr RAM und Kerne halfen nicht. google_atd, Googles Image für automatisierte Tests, läuft schnell und stabil.',
        price:
          'ATD hat keine System UI. Flows über das Benachrichtigungsfeld laufen deshalb in einem zweiten Job auf google_apis, mit eigenem Skript für die adb-Schritte, die Maestro nicht ausführen kann.',
      },
    ],
    failure: {
      title: 'CI grün, Bug unverändert: Notification-Einstieg ohne Zurück',
      found:
        'Beim Kaltstart über eine Erinnerung fehlte Home im Navigations-Stack, „Abbrechen“ hatte kein Ziel. Laut Gerätetest wirkte der erste Fix nicht: expo-router setzt den Anchor bei Navigation vor dem Mount nur mit withAnchor: true. Der Guard-Test prüfte per Regex den Quelltext und war schon vor dem Fix grün.',
      changed:
        'withAnchor: true beim Einstieg, abgesichert durch einen Verhaltenstest mit dem echten expo-router. Seitdem gilt: Ein Regressionstest muss den Bug reproduzieren, bevor der Fix kommt.',
    },
  },
  // Sources: compose files, CI workflows, rulesets and .trivyignore.yaml of vps-edge,
  // vps-monitoring, vps-incident-assistant and videoflix-deploy; PRs vps-edge #5 and
  // videoflix-deploy #32 with their first CI runs of 10.11.
  'vps-plattform': {
    architecture: {
      summary:
        'Caddy ist der einzige Container mit öffentlichen Ports. Uptime Kuma und der Incident-Assistent laufen ohne Root, Capabilities und Docker-Socket, das Kuma-Dashboard ist nur per SSH-Tunnel erreichbar. Die CI startet die Stacks und prüft Ports, User und Netze; Trivy scannt die Images.',
      parts: ['Caddy', 'Projekt-Stacks · Uptime Kuma', 'Incident-Assistent'],
    },
    decisions: [
      {
        title: 'Befristete Risk Acceptance statt dauerhafter Trivy-Ausnahmen',
        reason:
          'Das gepinnte Uptime-Kuma-Image enthält kritische CVEs in gebündelten Komponenten, neuere Images bringen neue kritische Funde mit. Jede Ausnahme in .trivyignore.yaml begründet, warum die Lücke hier nicht ausnutzbar ist, und hat ein Ablaufdatum.',
        price:
          'Bekannte Funde bleiben bis zum Ablaufdatum offen. Nach Ablauf wird die CI rot und erzwingt eine Neubewertung: Update oder neu begründete Verlängerung.',
      },
    ],
    failure: {
      title: 'Der erste Trivy-Lauf fand eine kritische CVE im Proxy',
      found:
        'Die neue CI blockierte am 10.11.2026 zwei Pull Requests: CVE-2026-111497 in Brotli, enthalten im gepinnten Caddy 2.11.7 und im Postgres-Image von Videoflix. Digest-Pins machen Deployments reproduzierbar, frieren aber auch bekannte Lücken ein.',
      changed:
        'Caddy 2.11.9 und ein neuer Postgres-Digest, noch vor dem Merge. Trivy scannt die Images seitdem bei jedem Pull Request und zusätzlich wöchentlich, Dependabot schlägt neue Digests per Pull Request vor. Wo ein Image noch keinen Fix enthält, gilt die befristete Risk Acceptance.',
    },
  },
  // Sources: Buildorder README (quickstart, security model), PR #15 and the practical test of the
  // first release (kit2). No version in the text.
  buildorder: {
    architecture: {
      summary:
        'Klare Trennung: Skills steuern den Agenten durch Setup, Sessions und Reviews, Deterministisches wie Repo-Erkennung und Scaffolding übernimmt eine Node.js-CLI. PreToolUse-Hooks blockieren Commits mit gefundenen Secrets und Write- und Edit-Aufrufe auf geschützte Dateien, bevor sie ausgeführt werden. Aktiv sind sie nur in Workspaces mit workspace.json.',
      parts: ['Skills', 'CLI', 'workspace.json', 'Hooks'],
    },
    decisions: [
      {
        title: 'Der Secret-Guard arbeitet fail-closed',
        reason:
          'Ist die git-Ausgabe nicht lesbar oder das Ziel-Repo nicht eindeutig, lehnt der Hook den Commit ab und nennt eine prüfbare Form. Fail-open würde genau die unklaren Fälle ungeprüft durchlassen.',
        price:
          'Manche gültigen Befehle müssen umgeschrieben werden, und ohne Node.js blockiert der Hook jeden git-Befehl des Agenten. Commits außerhalb von Claude Code sieht er nicht, dafür läuft gitleaks im Pre-commit-Hook und in der CI.',
      },
    ],
    failure: {
      title: 'Das Starter-Image fiel bei Trivy durch',
      found:
        'Im Praxistest des ersten Release meldete Trivy sieben HIGH-Findings im Django-Starter-Image: zwei im Debian-Basis-Image, fünf in den Abhängigkeiten, die pip mitbringt. Jedes neue Django-Projekt mit Container-Image wäre mit roter CI gestartet.',
      changed:
        'Die Runtime-Stage zieht Debian-Security-Updates und enthält kein pip mehr, das verkleinert auch die Angriffsfläche. Die eigene CI baut und scannt das Starter-Image jetzt selbst, damit ein alterndes Basis-Image dort auffällt und nicht erst beim Nutzer.',
    },
  },
};
