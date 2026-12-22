// Texts of /impressum and /datenschutz; only verifiable facts.
// \u00a0 keeps "Art. 6" in one line and \u2060 "E-Mail". Not the non-breaking hyphen: the fonts of
// the site have no glyph for it, a fallback font would draw it.

// Current postal address (Philipp, 2026-11-04).
export const address = ['Philipp Klinger', 'Ostlandstraße 11', '49504 Lotte'];

// Label of the way back from both legal pages (S10).
export const legalBack = 'Zurück zur Startseite';

// In front of the address on both legal pages.
export const mailLabel = 'E-\u2060Mail:';

export const imprint = {
  providerHeading: 'Angaben gemäß §\u00a05 DDG',
  contactHeading: 'Kontakt',
};

export const privacy = {
  version: 'Stand: Dezember 2026',
  intro:
    'Diese Website setzt keine Cookies, nutzt keine Analyse- oder Tracking-Werkzeuge und lädt keine Inhalte von Drittanbietern. Schriften und Bilder kommen vom selben Server wie die Seite. Im Folgenden steht, welche Daten trotzdem anfallen und was mit ihnen geschieht.',
  controllerHeading: 'Verantwortlicher',
  sections: [
    {
      heading: 'Hosting und Server-Logfiles',
      paragraphs: [
        'Die Website liegt bei ALL-INKL.COM – Neue Medien Münnich, Inhaber René Münnich, Hauptstraße 68, 02742 Friedersdorf, Deutschland. Beim Aufruf der Website erfasst der Server automatisch Informationen in Server-Logdateien, die Ihr Browser übermittelt:',
      ],
      items: [
        'IP-Adresse des anfragenden Geräts',
        'Datum und Uhrzeit des Aufrufs',
        'aufgerufene Adresse und übertragene Datenmenge',
        'zuvor besuchte Seite (Referrer), falls übermittelt',
        'Browser-Typ und Betriebssystem (User-Agent)',
      ],
    },
    {
      heading: 'Zweck, Rechtsgrundlage und Speicherdauer',
      paragraphs: [
        'Die Logdateien dienen dazu, die Website auszuliefern, ihre Stabilität und Sicherheit zu gewährleisten und Missbrauch abzuwehren. Rechtsgrundlage ist mein berechtigtes Interesse an einem sicheren und stabilen Betrieb (Art.\u00a06 Abs.\u00a01 lit.\u00a0f DSGVO).',
        'Die Logdaten werden im Rahmen der üblichen Server-Logrotation des Hosters kurzfristig gespeichert und anschließend automatisch gelöscht.',
        'Mit dem Hoster besteht ein Auftragsverarbeitungsvertrag gemäß Art.\u00a028 DSGVO auf Basis der EU-Standardvertragsklauseln.',
      ],
    },
    {
      heading: 'Kontakt per E-\u2060Mail',
      paragraphs: [
        'Wenn Sie mir eine E-\u2060Mail schreiben, verarbeite ich Ihre Adresse und Ihre Nachricht, um Ihre Anfrage zu beantworten. Rechtsgrundlage ist Art.\u00a06 Abs.\u00a01 lit.\u00a0b DSGVO, wenn es um eine Anstellung oder einen Auftrag geht, sonst mein berechtigtes Interesse an der Antwort (Art.\u00a06 Abs.\u00a01 lit.\u00a0f DSGVO). Das Postfach liegt ebenfalls bei ALL-INKL.COM. Ich lösche die Nachricht, wenn die Anfrage erledigt ist und keine gesetzliche Aufbewahrungspflicht besteht.',
      ],
    },
    // The only stored value (home-scroll-restore.ts); a new one has to be named here.
    {
      heading: 'Speicherung im Browser',
      paragraphs: [
        'Die Startseite merkt sich im sessionStorage Ihres Browsers die Scrollposition, damit Sie nach dem Zurückgehen an derselben Stelle weiterlesen können. Der Wert verlässt Ihr Gerät nicht, dient nicht dem Tracking und wird gelöscht, wenn Sie den Tab schließen. Rechtsgrundlage ist §\u00a025 Abs.\u00a02 Nr.\u00a02 TDDDG: Die Speicherung ist für die von Ihnen genutzte Funktion der Seite unbedingt erforderlich.',
      ],
    },
    {
      heading: 'Links zu GitHub und LinkedIn',
      paragraphs: [
        'Die Seite verlinkt auf meine Profile bei GitHub und LinkedIn. Erst wenn Sie einen solchen Link anklicken, verlassen Sie diese Seite; ab dann gelten die Datenschutzerklärungen der jeweiligen Anbieter.',
      ],
    },
    {
      heading: 'Ihre Rechte',
      paragraphs: [
        'Sie haben das Recht auf Auskunft (Art.\u00a015 DSGVO), Berichtigung (Art.\u00a016), Löschung (Art.\u00a017), Einschränkung der Verarbeitung (Art.\u00a018), Datenübertragbarkeit (Art.\u00a020) und Widerspruch gegen Verarbeitungen auf Grundlage eines berechtigten Interesses (Art.\u00a021). Eine E-\u2060Mail an die oben genannte Adresse genügt.',
        'Außerdem können Sie sich bei einer Datenschutz-Aufsichtsbehörde beschweren, zum Beispiel bei der Landesbeauftragten für Datenschutz und Informationsfreiheit Nordrhein-Westfalen.',
      ],
    },
  ],
};
