// What Software Delivery shows per project (spec 4.2, 6.4). Keyed by slug, because projects.ts
// must stay free of value imports. Measured steps read status.json, fixed steps stay as written.
import type { DeliveryPlan, FixedStep, MeasuredStep } from './software-delivery';

type Sentences = MeasuredStep['sentences'];

const codeSentences: Sentences = {
  verified: 'Der Code ist öffentlich, main ist per Ruleset geschützt.',
  partial: 'Ein Teil der Repos ist nicht abrufbar.',
  deviation: 'Nicht in jedem Repo ist main per Ruleset geschützt.',
};
const checkSentences: Sentences = {
  verified: 'Alle Tests und Security-Checks auf main sind grün.',
  partial: 'Ein Teil der Checks ist nicht abrufbar.',
  deviation: 'Mindestens ein Check auf main ist rot.',
};
// The CI of the VPS platform starts the stacks and scans them, it runs no unit tests.
const platformCheckSentences: Sentences = {
  ...checkSentences,
  verified:
    'Smoke-Tests gegen die gestarteten Stacks, Trivy-Scans und Security-Checks auf main sind grün.',
};
const signedBuildSentences: Sentences = {
  verified:
    'Der Build hat eine signierte Build Provenance; SBOM des Repos und OpenSSF Scorecard sind öffentlich.',
  partial: 'Ein Teil der Nachweise liegt vor.',
  unsigned: 'Die SBOM liegt vor, die Signatur fehlt noch.',
  deviation: 'Für den aktuellen Build fehlt die Build Provenance.',
  notSetUp: 'Hier steht künftig die Signatur des Builds.',
};
const deploymentSentences: Sentences = {
  verified: 'Live läuft exakt der Commit des letzten grünen CI-Laufs.',
  partial: 'Nur für einen Teil der Dienste ist der Live-Commit nachgewiesen.',
  deviation: 'Der Live-Commit weicht vom letzten grünen CI-Lauf ab.',
  deployRunFailed: 'Der letzte Deploy-Lauf war nicht erfolgreich.',
  deployRunOnly: 'Der letzte Deploy-Lauf war erfolgreich, der Live-Commit ist nicht abrufbar.',
  notSetUp: 'Hier steht künftig der Abgleich von Live-Commit und CI.',
};
const monitoringSentences: Sentences = {
  verified: 'Uptime Kuma meldet alle Monitore als up.',
  deviation: 'Mindestens ein Monitor in Uptime Kuma ist down.',
  notSetUp: 'Hier steht künftig die Uptime.',
};
const restoreSentences: Sentences = {
  verified:
    'Ein Backup wurde in eine separate Datenbank eingespielt: Die Kerntabellen sind gefüllt, alle referenzierten Mediendateien liegen im Archiv.',
  deviation: 'Der letzte Restore-Test ist fehlgeschlagen.',
  notSetUp: 'Hier steht künftig, wann ein Backup zuletzt eingespielt wurde.',
};

function privateStep(name: string, arrowToNext?: string): FixedStep {
  return {
    name,
    arrowToNext,
    state: 'private',
    sentence:
      'Der Code ist privat. Die CI prüft Lint, Typen, Unit-Tests, Secrets und Abhängigkeiten, Einblick gebe ich gern im Gespräch.',
  };
}

export const deliveryPlans: Record<string, DeliveryPlan> = {
  videoflix: {
    statusKey: 'videoflix',
    runningLabel: 'Live in Production',
    repoLabels: {
      'PhilippKlinger/videoflix-backend': 'Backend',
      'PhilippKlinger/videoflix-frontend': 'Frontend',
      'PhilippKlinger/videoflix-deploy': 'Deploy',
    },
    steps: [
      {
        name: 'Code',
        arrowToNext: 'CI',
        sources: ['code'],
        setUp: true,
        sentences: codeSentences,
      },
      {
        name: 'Tests & Security-Checks',
        arrowToNext: 'Image',
        sources: ['checks'],
        setUp: true,
        sentences: checkSentences,
      },
      {
        name: 'Signed Build',
        arrowToNext: 'Deploy',
        sources: ['supplyChain'],
        setUp: true,
        sentences: signedBuildSentences,
      },
      {
        name: 'Deployment',
        arrowToNext: 'Betrieb',
        sources: ['live', 'deployRun'],
        setUp: true,
        sentences: deploymentSentences,
      },
      {
        name: 'Monitoring',
        arrowToNext: 'Backup',
        sources: ['stability'],
        setUp: true,
        sentences: monitoringSentences,
      },
      { name: 'Restore-Test', sources: ['restore'], setUp: true, sentences: restoreSentences },
    ],
  },
  'neuro-check-in': {
    statusKey: 'neuro-check-in',
    runningLabel: 'Website erreichbar',
    steps: [
      privateStep('Code & Tests', 'Release'),
      {
        name: 'Release im Play Store',
        state: 'verified',
        sentence: 'Die App ist öffentlich im Play Store verfügbar.',
        links: [
          {
            label: 'Im Play Store ansehen',
            url: 'https://play.google.com/store/apps/details?id=com.philippklinger.neurocheckin',
          },
        ],
      },
      { name: 'Website', sources: ['stability'], setUp: true, sentences: monitoringSentences },
    ],
  },
  // No signed build and no deployment step: the repositories build no images and the platform
  // has no version endpoint (plan VPS platform, E4).
  'vps-plattform': {
    statusKey: 'vps-plattform',
    // Only the status page has a monitor, so the label claims no more than that.
    runningLabel: 'Statusseite erreichbar',
    repoLabels: {
      'PhilippKlinger/vps-edge': 'Edge-Proxy',
      'PhilippKlinger/vps-monitoring': 'Monitoring',
    },
    steps: [
      {
        name: 'Code',
        arrowToNext: 'CI',
        sources: ['code'],
        setUp: true,
        sentences: codeSentences,
      },
      {
        name: 'CI & Security-Checks',
        arrowToNext: 'Betrieb',
        sources: ['checks'],
        setUp: true,
        sentences: platformCheckSentences,
      },
      // Own status page since 12.11. (E5), with the monitor "Statusseite" only (q11).
      { name: 'Monitoring', sources: ['stability'], setUp: true, sentences: monitoringSentences },
    ],
  },
  // Public since the MVP: code and CI are measured; the release links the page, not a version.
  buildorder: {
    statusKey: 'buildorder',
    steps: [
      {
        name: 'Code',
        arrowToNext: 'CI',
        sources: ['code'],
        setUp: true,
        sentences: codeSentences,
      },
      {
        name: 'Tests & Security-Checks',
        arrowToNext: 'Release',
        sources: ['checks'],
        setUp: true,
        sentences: checkSentences,
      },
      {
        name: 'Release',
        state: 'verified',
        sentence:
          'Releases stehen öffentlich auf GitHub, seit v1.0.0 mit signierter Build Provenance.',
        links: [
          {
            label: 'Releases ansehen',
            url: 'https://github.com/PhilippKlinger/buildorder/releases',
          },
        ],
      },
    ],
  },
  // The site itself: no own data, so a restore test does not exist instead of being "not planned".
  portfolio: {
    statusKey: 'portfolio',
    runningLabel: 'Live in Production',
    steps: [
      {
        name: 'Code',
        arrowToNext: 'CI',
        sources: ['code'],
        setUp: true,
        sentences: codeSentences,
      },
      {
        name: 'Tests & Security-Checks',
        arrowToNext: 'Build',
        sources: ['checks'],
        setUp: true,
        sentences: checkSentences,
      },
      {
        name: 'Signed Build',
        arrowToNext: 'Deploy',
        sources: ['supplyChain'],
        setUp: true,
        sentences: signedBuildSentences,
      },
      {
        name: 'Deployment',
        arrowToNext: 'Betrieb',
        sources: ['live'],
        setUp: true,
        sentences: deploymentSentences,
      },
      { name: 'Monitoring', sources: ['stability'], setUp: true, sentences: monitoringSentences },
    ],
  },
};
