"""Weitere FAQ-Inhalte – Teil 2: Spezialthemen."""

EXTENDED_FAQS_2 = []


def _add(cat: str, items: list[tuple[str, str]]):
    for q, a in items:
        EXTENDED_FAQS_2.append({"category": cat, "question": q, "answer": a})


# ---------------------------------------------------------------------------
# WordPress-spezifisch – 40 Fragen
# ---------------------------------------------------------------------------
_add("WordPress", [
    ("Was ist WordPress?", "Beliebtestes CMS weltweit, ~43% aller Websites. Open Source, kostenlos. Riesiges Plugin-Ökosystem."),
    ("Was ist WordPress.org vs. WordPress.com?", "WordPress.org: Self-hosted, volle Kontrolle, kostenlos. WordPress.com: Hosted-Service mit Einschränkungen."),
    ("Welche Themes empfehlt ihr?", "Astra, Kadence, GeneratePress, Hello (Elementor). Wir bauen oft Custom-Themes für Premium-Look."),
    ("Was ist Elementor?", "Beliebtester Page-Builder. Drag-and-Drop. Pro-Version mit allen Features ab 99 USD/Jahr."),
    ("Was ist Divi?", "Page-Builder von Elegant Themes. Lifetime-Lizenz möglich. Ähnlich Elementor."),
    ("Was ist Bricks Builder?", "Moderner Page-Builder mit Fokus auf Performance. Beliebt bei Profis. Lifetime ab 249 USD."),
    ("Was ist Gutenberg?", "WordPress-eigener Block-Editor. Modernisiert, aber eingeschränkter als Elementor."),
    ("Welche Plugins sind Pflicht?", "WP Rocket (Caching), Yoast SEO, Wordfence (Sicherheit), UpdraftPlus (Backup), Smush (Bilder)."),
    ("Was ist WP Rocket?", "Premium-Caching-Plugin. Einfach einzurichten, beste Performance. 49 USD/Jahr."),
    ("Was ist Yoast SEO?", "SEO-Plugin Nummer 1. Sitemap, Title-Tags, Schema, Lesbarkeit. Premium ab 99 USD/Jahr."),
    ("Was ist Rank Math?", "Yoast-Konkurrent. Mehr Features in Free-Version. Sehr beliebt."),
    ("Was ist Wordfence?", "Top Security-Plugin. Firewall, Malware-Scan, Brute-Force-Schutz. Premium ab 119 USD/Jahr."),
    ("Was ist UpdraftPlus?", "Backup-Plugin Nummer 1. Cloud-Backups (Drive, Dropbox, S3). Premium ab 70 USD/Jahr."),
    ("Was ist BackWPup?", "Free Alternative zu UpdraftPlus. Solide Funktionalität ohne Premium-Zwang."),
    ("Was ist Smush?", "Bildoptimierungs-Plugin. Komprimiert Bilder, generiert WebP. Free-Version meist ausreichend."),
    ("Was ist ShortPixel?", "Premium-Bildoptimierung. Bessere Komprimierung als Smush. Pay-per-Use."),
    ("Wie viele Plugins darf ich haben?", "Qualität wichtiger als Quantität. 15-25 ist normal. Jedes Plugin: Performance + Security-Risiko."),
    ("Wie aktualisiere ich WordPress?", "Automatisch (Standard) oder manuell. Vorher: Backup. Bei grossen Updates: Staging-Test."),
    ("Was ist Staging?", "Kopie der Live-Site zum Testen von Updates. Verhindert Live-Probleme. Wir richten es ein."),
    ("Was ist ein Child-Theme?", "Theme, das vom Parent-Theme erbt. Anpassungen gehen bei Theme-Update nicht verloren. Pflicht bei Custom-Anpassungen."),
    ("Was ist functions.php?", "PHP-Datei für Theme-Anpassungen. Code wird bei jedem Page-Load ausgeführt."),
    ("Was ist Custom Post Type?", "Eigene Inhaltstypen ausserhalb Posts/Pages (z. B. Produkte, Events). Mit Plugin oder Code."),
    ("Was ist ACF (Advanced Custom Fields)?", "Plugin für eigene Felder bei Posts/Pages. Pflicht für komplexe Sites. Pro ab 49 USD/Jahr."),
    ("Was ist Multisite?", "Mehrere WordPress-Sites mit einer Installation. Beliebt für Agenturen, Konzerne."),
    ("Was ist WP-CLI?", "Kommandozeilen-Tool für WordPress. Mass-Updates, Migration, Backup. Effizient für Profis."),
    ("Was ist die wp-config.php?", "Zentrale Konfigurations-Datei: DB-Zugangsdaten, Salts, Debug. Niemals öffentlich!"),
    ("Was ist DB-Optimierung?", "Datenbankbereinigung: alte Revisionen, Spam, Transients. Tools: WP-Optimize, Advanced Database Cleaner."),
    ("Wie schnell sollte WP laden?", "<2 Sek auf normaler Verbindung. Mit gutem Hosting + Caching erreichbar."),
    ("Was ist Managed WordPress Hosting?", "Spezialisiertes Hosting mit Auto-Updates, Backup, Sicherheit. Anbieter: Kinsta, WP Engine, Flywheel."),
    ("Was kostet Kinsta?", "Ab 35 USD/Mo (1 Site, 25k Besucher). Premium-Plan ab 115 USD/Mo. Sehr schnell."),
    ("Was kostet WP Engine?", "Ab 30 USD/Mo Startup. Komplett-Lösung mit Staging, Backup, CDN. Beliebt USA."),
    ("Was sind WordPress-Sicherheitslücken?", "Veraltete Plugins/Themes häufigster Vektor. Wir aktualisieren wöchentlich + WAF."),
    ("Wie sichere ich WordPress?", "Updates, starkes Admin-PW + 2FA, kein 'admin' Username, Wordfence, Rate-Limit, kein wp-admin extern."),
    ("Was ist xmlrpc.php?", "Alte API für externe Apps. Häufig Brute-Force-Ziel. Sollte deaktiviert werden, wenn nicht gebraucht."),
    ("Was ist REST-API?", "Moderne WordPress-API für externe Apps (Mobile, Integrationen). Standard heute."),
    ("Was ist Headless WordPress?", "WP nur als Backend, separates Frontend (Next.js, Nuxt). Beste Performance + Flexibilität."),
    ("Was ist WPGraphQL?", "GraphQL-Endpoint für WordPress. Pflicht für Headless-Setups."),
    ("Was kostet WordPress-Wartung?", "Standard: 99-299 CHF/Mo. Beinhaltet Updates, Backup, Security-Monitoring, kleine Änderungen."),
    ("Wie migriere ich zu WordPress?", "Aus HTML/PHP: manuelle Migration. Aus anderem CMS: Plugins (CMS2CMS, FG Drupal). Wir machen das für Sie."),
    ("Wie deinstalliere ich WordPress?", "Datenbank löschen, Dateien löschen, DNS-Eintrag entfernen. Vorher Daten exportieren!"),
])


# ---------------------------------------------------------------------------
# Domain & Email – 30 Fragen
# ---------------------------------------------------------------------------
_add("Email & Domain", [
    ("Wie wichtig ist eine eigene E-Mail-Domain?", "Sehr wichtig: 'name@firma.ch' wirkt 1000x professioneller als 'firma@gmail.com'. Vertrauen pur."),
    ("Was kostet eine professionelle E-Mail-Adresse?", "5-15 CHF/Mo pro Postfach (Hosting). Mit Microsoft 365: 6-22 USD/Mo, mit Google Workspace: 6-18 USD/Mo."),
    ("Was ist Microsoft 365?", "Office (Word, Excel, etc.) + E-Mail + OneDrive. Standard für KMU. Ab 6 USD/Mo pro User."),
    ("Was ist Google Workspace?", "Gmail + Drive + Docs + Meet. Modern, einfach. Ab 6 USD/Mo pro User."),
    ("Welches ist besser für Schweizer Firmen?", "Datenschutz: Microsoft 365 (EU-Hosting möglich) oder Google Workspace (EU-Hosting). Klassische Firmen: MS365, Tech-affine: Google."),
    ("Was ist Infomaniak Mail?", "CH-Hosting mit professioneller E-Mail. DSG-konform. Ab 6 CHF/Mo pro User."),
    ("Wie viele E-Mail-Postfächer brauche ich?", "Ein per Mitarbeiter + Gruppen-Aliase (info@, sales@, support@). Wir richten das ein."),
    ("Was ist ein Catch-All-Postfach?", "Empfängt alle Mails an unbekannte Adressen Ihrer Domain. Praktisch, aber Spam-Risiko."),
    ("Was ist eine Mail-Weiterleitung?", "info@ wird automatisch an persönliches Postfach weitergeleitet. Kein eigenes Postfach nötig."),
    ("Was sind E-Mail-Aliase?", "Mehrere Adressen, die ins selbe Postfach landen (z. B. max@ und max.muster@)."),
    ("Wie viele Speicher pro Postfach?", "Standard: 10-50 GB. Microsoft 365 Business: 50 GB. Premium: 100 GB+."),
    ("Was ist Webmail?", "E-Mail-Client im Browser. Roundcube, Outlook Web Access, Gmail. Praktisch für unterwegs."),
    ("Was sind IMAP/POP3?", "Protokolle zum Mail-Abruf. IMAP (modern, sync zwischen Geräten) > POP3 (alt, lokal speichern)."),
    ("Was ist SMTP?", "Protokoll zum Mail-Versand. Wir konfigurieren auch für Marketing-Tools."),
    ("Wie verhindere ich Spam?", "SPF + DKIM + DMARC korrekt setzen, Reputation aufbauen, keine gekauften Mail-Listen."),
    ("Was ist Spam-Filter?", "Server-seitig: SpamAssassin, Cloudmark. Client-seitig: Outlook, Gmail. Hochwertiges Hosting hat exzellente Filter."),
    ("Was ist Greylisting?", "Mail-Server lehnt erste Zustellung ab; spammer wiederholen nicht. 99% Spam-Reduktion. Verzögerung 10-15 Min."),
    ("Was ist Mail-Verschlüsselung?", "TLS für Transport (Standard), S/MIME oder PGP für Inhalt (selten genutzt). Wir richten ein."),
    ("Was ist DMARC-Reporting?", "Wöchentliche Reports, wer in Ihrem Namen Mails versendet. Hilft bei Spoofing-Erkennung."),
    ("Was ist eine Mail-Signatur?", "Standardisierter Text-Block am Ende jeder Mail. Wir gestalten professionell mit Logo, Kontaktdaten, Disclaimer."),
    ("Wie wichtig ist eine Mail-Signatur?", "Sehr: Branding + Pflichtangaben (Firmensitz, UID, MwSt). Konsistent über Team."),
    ("Was sind Auto-Responder?", "Automatische Antworten (Abwesenheit, Bestätigung Erhalt). Wir konfigurieren je nach Bedarf."),
    ("Was sind Mail-Vorlagen?", "Vorgefertigte Antworten für häufige Fragen. Beschleunigt Support. Outlook: Quick Steps, Gmail: Templates."),
    ("Was kostet ein Mail-Newsletter-Tool?", "Mailchimp: 0-300 USD/Mo. Brevo (Sendinblue): 0-100 EUR/Mo. ConvertKit: 9-79 USD/Mo."),
    ("Was ist Sender Reputation?", "Bewertung Ihres Servers. Hoch = Mails landen im Inbox. Niedrig = Spam-Ordner. Aufbau dauert Wochen."),
    ("Was ist eine Bounce-Rate?", "Anteil unzustellbarer Mails. Hoch = schadet Reputation. <2% gesund."),
    ("Was sind Hard- und Soft-Bounces?", "Hard: dauerhaft unzustellbar (E-Mail existiert nicht). Soft: temporär (Postfach voll). Hard sofort entfernen."),
    ("Wie wichtig ist Mobile-optimiertes Mail?", "Sehr: 50%+ Mails werden auf Handy gelesen. Single-Column, grosse CTAs, kurze Subjects."),
    ("Wann öffnen Empfänger Mails?", "Schweiz: Di-Do 9-11 Uhr und 14-16 Uhr beste Öffnungsraten. Wir testen für Ihre Liste."),
    ("Wie lange sollten Subjects sein?", "Mobile: 30-40 Zeichen sichtbar. Personalisierung erhöht Öffnungsrate um 26%."),
])


# ---------------------------------------------------------------------------
# Marketing & Content – 40 Fragen
# ---------------------------------------------------------------------------
_add("Marketing", [
    ("Was ist Content-Marketing?", "Wertvolle Inhalte erstellen, um Zielgruppe anzuziehen und zu binden. Long-Term, ROI 3-5x höher als Ads."),
    ("Was ist Inbound-Marketing?", "Kunden kommen zu Ihnen durch wertvolle Inhalte. Im Gegensatz zu klassischer Werbung (Outbound)."),
    ("Was sind Buyer Personas?", "Fiktive Idealkunden mit Demografie, Zielen, Schmerzpunkten. Basis für gezieltes Marketing."),
    ("Was ist Customer Journey?", "Weg vom ersten Kontakt bis Kauf und Wiederkauf. Touchpoints optimieren = mehr Conversion."),
    ("Was sind Funnel-Stages?", "Awareness → Consideration → Decision → Retention. Pro Stage andere Inhalte."),
    ("Was ist TOFU/MOFU/BOFU?", "Top/Middle/Bottom of Funnel. Awareness/Consideration/Decision. Content je nach Stage."),
    ("Was sind Lead Magnets?", "Kostenlose Angebote (E-Book, Webinar, Checkliste) gegen Mail-Adresse. Top für Lead-Generation."),
    ("Was ist Lead Scoring?", "Punkte für Lead-Verhalten (Site-Besuche, Downloads, E-Mails). Hoher Score = Sales-Ready."),
    ("Was ist Marketing Automation?", "Automatisierte Workflows: Welcome-Mail, Drip-Campaigns, Wiederkauf-Trigger. Tools: HubSpot, Klaviyo, ActiveCampaign."),
    ("Was ist HubSpot?", "All-in-One CRM + Marketing + Sales. Free-Plan stark, Premium ab 50 USD/Mo. Beliebt bei B2B."),
    ("Was ist Salesforce?", "Marktführer CRM. Sehr flexibel, komplex, teuer (75-300 USD/User/Mo). Für grosse Unternehmen."),
    ("Was ist ActiveCampaign?", "Marketing Automation für KMU. Sehr gute Workflows. Ab 9 USD/Mo."),
    ("Was ist Drip-Campaign?", "Sequenz von Mails über Tage/Wochen. Automatisches Nurturing. Sehr effektiv."),
    ("Was sind Webinars?", "Online-Seminare. Top für B2B-Lead-Generation, Education. Tools: Zoom Webinar, Demio, eWebinar."),
    ("Was sind Podcasts?", "Audio-Content. Wachsender Kanal, treue Zielgruppe. Tools: Riverside, Buzzsprout, Anchor."),
    ("Sollte meine Firma einen Podcast haben?", "Bei B2B mit langem Sales-Cycle: ja. Bei Mass-Market-B2C: eher nicht. Wir beraten gerne."),
    ("Was ist Video-Marketing?", "Videos auf Site, YouTube, Social. Erhöht Conversion +80%. Wachsend wichtig."),
    ("Was ist YouTube SEO?", "Optimierung für YouTube-Suche. Title, Tags, Beschreibung, Thumbnail, Watchtime. Eigene Disziplin."),
    ("Was ist TikTok-Marketing?", "Junge Zielgruppe, kreative Kurzvideos. Authentisch wirken, viral werden. Wachsend wichtig."),
    ("Was ist Instagram Reels?", "TikTok-Konkurrenz auf Instagram. Wichtig für Reichweite. Reels werden bevorzugt."),
    ("Was ist LinkedIn-Marketing?", "B2B-Plattform Nummer 1. Personal Branding + Company Page + Ads. Sehr wirksam."),
    ("Was ist Personal Branding?", "Persönliche Marke aufbauen via Inhalte, Speeches, Bücher. Erhöht Vertrauen ins Unternehmen."),
    ("Was ist Thought Leadership?", "Als Vordenker in Branche positionieren via Inhalte, Konferenzen, Forschung. Long-Term-Strategie."),
    ("Was ist PR?", "Public Relations: Medien-Beziehungen, Pressemitteilungen, Interviews. Erhöht Glaubwürdigkeit massiv."),
    ("Was ist Digital PR?", "PR online: Blogger-Outreach, Online-Magazine, Backlinks. Doppelt wertvoll für SEO."),
    ("Was ist Earned Media?", "Erwähnungen, die Sie sich erarbeiten (PR, Bewertungen). Wertvoller als Paid Media (Ads)."),
    ("Was ist Affiliate-Marketing?", "Partner verkaufen für Sie gegen Provision. Awin, Affilae, eigene Programme."),
    ("Was ist Influencer-Marketing-ROI?", "Variabel: Mikro-Influencer (1-10k Follower) oft 10x ROI. Mega-Influencer ROI schwerer messbar."),
    ("Wie finde ich passende Influencer?", "Tools: Modash, BuzzSumo, Upfluence. Auch via Hashtag-Recherche und Engagement-Analyse."),
    ("Was ist UGC (User-Generated Content)?", "Inhalte, die Kunden erstellen (Reviews, Posts mit Tag). Authentisch, kostenlos, sehr effektiv."),
    ("Wie generiere ich UGC?", "Hashtag-Kampagnen, Wettbewerbe, Reviews-Anfragen, Partnerschaften. Wir entwickeln Strategie."),
    ("Was ist Email-Marketing-ROI?", "Bester ROI im Marketing: ~36 EUR pro 1 EUR investiert. Pflicht-Kanal."),
    ("Was ist Open Rate?", "Anteil geöffneter Mails. Industrie-Durchschnitt 20-30%. Mehr = bessere Subjects/Reputation."),
    ("Was ist Click-Through-Rate (CTR) in E-Mail?", "Anteil Klicks von Geöffneten. 2-5% gut. Hängt von Content-Relevanz ab."),
    ("Was ist Unsubscribe-Rate?", "Anteil Abmeldungen pro Kampagne. <0.5% gut. >2% problematisch (relevanz prüfen)."),
    ("Was ist E-Mail-Segmentierung?", "Liste in Untergruppen aufteilen (Demografie, Verhalten). Erhöht Open-/Click-Rate dramatisch."),
    ("Was ist Personalization?", "Inhalte auf Empfänger zuschneiden. Vorname, Vorlieben, Verlauf. Erhöht Performance signifikant."),
    ("Was ist Dynamic Content?", "Mails passen Inhalte automatisch an Empfänger an. Z. B. unterschiedliche Bilder pro Geschlecht."),
    ("Was ist A/B-Testing in E-Mails?", "Zwei Varianten testen (Subject, CTA, Bilder), bessere ausspielen. Standard-Praxis."),
    ("Was ist eine Lead-Form?", "Formular zur Lead-Erfassung. Weniger Felder = mehr Conversion. 3-5 Felder optimal."),
])


# ---------------------------------------------------------------------------
# Accessibility – 25 Fragen
# ---------------------------------------------------------------------------
_add("Barrierefreiheit", [
    ("Was ist Barrierefreiheit (A11y)?", "Web-Inhalte für alle nutzbar machen, auch für Menschen mit Behinderungen. Wichtig + rechtlich oft Pflicht."),
    ("Was ist WCAG?", "Web Content Accessibility Guidelines. Internationaler Standard. Level A, AA (empfohlen), AAA (strengst)."),
    ("Was ist BehiG / Schweizer A11y-Recht?", "Behindertengleichstellungsgesetz. Behörden-Sites müssen barrierefrei sein, Privat-Sektor schwächer reguliert."),
    ("Was ist EN 301 549?", "EU-A11y-Standard für öffentliche Sektoren. Pflicht in EU. CH übernimmt teilweise."),
    ("Wie wichtig ist A11y für SEO?", "Sehr: Google bevorzugt zugängliche Sites. Semantisches HTML, ALT-Texte, gute Struktur überlappen mit SEO."),
    ("Was sind ALT-Texte?", "Beschreibender Text für Bilder. Wichtig für Screenreader und SEO. Wir setzen sie immer."),
    ("Was ist eine ARIA-Rolle?", "ARIA-Tags geben semantische Bedeutung an Elementen. Wichtig für Screenreader."),
    ("Was sind Screenreader?", "Software, die Inhalte vorliest. JAWS, NVDA (frei), VoiceOver (iOS), TalkBack (Android)."),
    ("Was ist Tastaturnavigation?", "Site komplett mit Tastatur bedienbar (Tab, Enter, Pfeile). Pflicht für A11y."),
    ("Was ist Fokus-Indikator?", "Sichtbare Markierung des fokussierten Elements. Standardmässig blauer Rahmen. Niemals deaktivieren ohne Alternative."),
    ("Wie hoch sollte der Farbkontrast sein?", "WCAG AA: 4.5:1 für Text, 3:1 für grosse Texte. Tools: WebAIM Contrast Checker."),
    ("Was sind Skip-Navigation-Links?", "'Zum Hauptinhalt springen'-Link für Tastatur-User. Erleichtert Navigation."),
    ("Was sind Form-Labels?", "Beschriftungen für Formularfelder. Pflicht für A11y und UX."),
    ("Was sind Error-Messages?", "Klare Fehlerhinweise bei Form-Validierung. Mit Screenreader-Ankündigung (aria-live)."),
    ("Was ist Captioning?", "Untertitel für Videos. Pflicht für taube/hörbeeinträchtigte Nutzer."),
    ("Was ist Audio Description?", "Audio-Beschreibung visueller Inhalte für blinde Nutzer. Pflicht für AAA-Level."),
    ("Wie teste ich A11y?", "Tools: Lighthouse, axe DevTools, WAVE. Manuelle Tests mit Screenreader, Tastatur."),
    ("Was kostet A11y-Audit?", "Standard-Audit: 1'000-2'500 CHF. Mit Behebungsempfehlungen: 3'000-6'000 CHF. Voll-Implementation: ab 8'000 CHF."),
    ("Macht A11y Site teurer?", "Bei Neubau: 5-15% Aufschlag. Nachträglich: deutlich teurer. Wir empfehlen A11y by Design."),
    ("Was sind häufige A11y-Fehler?", "Fehlende ALT-Texte, schlechter Kontrast, kein Fokus-Indikator, keine Tastaturnavigation, Captcha ohne Alternative."),
    ("Was ist reCAPTCHA-Alternative?", "hCaptcha, Cloudflare Turnstile, Friendly Captcha. Auch barrierefreier als Standard-reCAPTCHA."),
    ("Was sind dynamische Inhalte?", "Modal, Tabs, Akkordeon. Müssen ARIA-Live-Regions oder ähnliches haben."),
    ("Was ist eine A11y-Erklärung?", "Pflicht für Behörden-Sites: was ist konform, was nicht, wie melden Nutzer Probleme."),
    ("Wie wirkt sich A11y aufs Geschäft aus?", "15% der Bevölkerung haben Beeinträchtigung. Verlorene Umsätze + Image-Schaden + Klagerisiko."),
    ("Welche Branchen haben A11y-Pflicht?", "Behörden EU-weit, in CH öffentliche Sektoren, Banken/Versicherungen freiwillig stark."),
])


# Total
TOTAL_EXTENDED_FAQ_2_COUNT = len(EXTENDED_FAQS_2)
