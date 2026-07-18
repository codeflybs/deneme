import { v4 as uuidv4 } from 'uuid';

export const defaultHomepageSections = [
  {
    id: 'section-hero',
    type: 'hero',
    title: 'Premium urbane Mobilität neu definiert',
    subtitle: 'VOLTRIDE Enterprise Experience',
    order: 0,
    enabled: true,
    status: 'published',
    publishedAt: new Date(),
    content: {
      slides: [
        {
          id: 'hero-slide-001',
          title: 'Mobilität, die inspiriert',
          subtitle: 'Design. Performance. Nachhaltigkeit.',
          description: 'Unsere Fahrzeuge verbinden Schweizer Premium-Qualität mit digitaler Intelligenz für ein Fahrerlebnis auf höchstem Niveau.',
          image: 'https://images.unsplash.com/photo-1656420731611-ffae337fab6a',
          ctaPrimary: { text: 'Modelle entdecken', link: '#produkte' },
          ctaSecondary: { text: 'Beratung anfragen', link: '#kontakt' },
          badges: ['Bestseller', 'Neu'],
          stats: [
            { label: 'Reichweite', value: '250 km' },
            { label: 'Leistung', value: '11 kW' },
            { label: 'Ladezeit', value: '45 min' },
          ],
        },
        {
          id: 'hero-slide-002',
          title: 'Enterprise-Level Service',
          subtitle: '24/7 Support & Premium-Pflege',
          description: 'Ein Netzwerk aus Fachpartnern, digitale Wartung und persönliche Betreuung für jeden Standort.',
          image: 'https://images.unsplash.com/photo-1607091083645-31f4e28dc9af',
          ctaPrimary: { text: 'Service entdecken', link: '#services' },
          ctaSecondary: { text: 'Unsere Standorte', link: '#filialen' },
          badges: ['24/7', 'Netzwerk'],
          stats: [
            { label: 'Partner', value: '120+' },
            { label: 'Standorte', value: '20' },
            { label: 'Zufriedenheit', value: '98%' },
          ],
        },
      ],
    },
  },
  {
    id: 'section-stats',
    type: 'stats',
    title: 'Unsere Kennzahlen',
    subtitle: 'Enterprise Performance im Überblick',
    order: 1,
    enabled: true,
    status: 'published',
    publishedAt: new Date(),
    content: {
      items: [
        { icon: 'Users', label: 'Zufriedene Kunden', value: '15.000+' },
        { icon: 'Battery', label: 'Reichweite', value: '250 km' },
        { icon: 'Award', label: 'Modelle verfügbar', value: '50+' },
        { icon: 'Shield', label: 'Kundenzufriedenheit', value: '98%' },
      ],
    },
  },
  {
    id: 'section-categories',
    type: 'categories',
    title: 'Unsere Produktwelten',
    subtitle: 'Von E-Scootern bis Ladeflotten',
    order: 2,
    enabled: true,
    status: 'published',
    publishedAt: new Date(),
    content: {
      description: 'Flexible Produktwelten für urbane Mobilität, Business Flotten und moderne Pendler.',
    },
  },
  {
    id: 'section-products',
    type: 'products',
    title: 'Top Produkte',
    subtitle: 'Ausgewählte Modelle für Ihr Business',
    order: 3,
    enabled: true,
    status: 'published',
    content: {
      mode: 'manual',
      productIds: ['prod-001', 'prod-002', 'prod-004', 'prod-005'],
      layout: 'grid',
      limit: 6,
    },
  },
  {
    id: 'section-services',
    type: 'services',
    title: 'Unsere Services',
    subtitle: 'Luxuriöse Service-Module für moderne Unternehmen',
    order: 4,
    enabled: true,
    status: 'published',
    content: {
      description: 'Von Wartung über Flottenmanagement bis Supportpaketen — alles zentral verfügbar.',
    },
  },
  {
    id: 'section-testimonials',
    type: 'testimonials',
    title: 'Referenzen',
    subtitle: 'Kunden, die uns vertrauen',
    order: 5,
    enabled: true,
    status: 'published',
    content: {
      description: 'Erfahren Sie, wie unsere Premium-Mobilitätslösungen täglich genutzt werden.',
    },
  },
  {
    id: 'section-cta',
    type: 'cta',
    title: 'Bereit für die nächste Generation der Mobilität?',
    subtitle: 'Wir begleiten Sie auf dem Weg zur elektrischen Flotte.',
    order: 6,
    enabled: true,
    status: 'published',
    content: {
      backgroundImage: 'https://images.unsplash.com/photo-1566262258598-53deb7089bf8',
      primary: { text: 'Jetzt Beratung anfordern', link: '#kontakt' },
      secondary: { text: 'Produkte ansehen', link: '#produkte' },
    },
  },
  {
    id: 'section-contact',
    type: 'contact',
    title: 'Kontaktieren Sie uns',
    subtitle: 'Schnelle Antworten, persönliche Betreuung',
    order: 7,
    enabled: true,
    status: 'published',
    content: {
      description: 'Unser Team ist 24/7 erreichbar — digital, telefonisch oder vor Ort.',
    },
  },
  {
    id: 'section-newsletter',
    type: 'newsletter',
    title: 'Newsletter abonnieren',
    subtitle: 'Exklusive Angebote und Produktneuheiten',
    order: 8,
    enabled: true,
    status: 'published',
    content: {
      description: 'Erhalten Sie besondere Angebote, Einladungen und Produkt-Updates direkt in Ihr Postfach.',
      buttonText: 'Jetzt abonnieren',
    },
  },
];

export const defaultServices = [
  {
    id: 'service-001',
    title: 'Premium Flottenpflege',
    subtitle: 'Rundum-Service für Ihre Fahrzeuge',
    description: 'Wartung, Software-Updates und Leasing-Betreuung mit einem einzigen Ansprechpartner.',
    icon: 'Shield',
    image: 'https://images.unsplash.com/photo-1515990468517-6a6c78b8e70d',
    badge: 'Enterprise',
    background: 'gradient',
    order: 0,
    enabled: true,
    status: 'published',
    link: '#kontakt',
  },
  {
    id: 'service-002',
    title: 'Intelligentes Flottenmanagement',
    subtitle: 'Telematik und Reporting',
    description: 'Überwachen Sie Verbrauch, Standort und Wartungsintervalle in einem Premium-Dashboard.',
    icon: 'Globe',
    image: 'https://images.unsplash.com/photo-1557804506-669a67965ba0',
    badge: 'Smart',
    background: 'soft',
    order: 1,
    enabled: true,
    status: 'published',
    link: '#services',
  },
  {
    id: 'service-003',
    title: 'Persönlicher Support',
    subtitle: '24/7 Assistance & Beratung',
    description: 'Dedicated Account Manager, technische Hotline und schnelle Störungsbehebung.',
    icon: 'Headphones',
    image: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72',
    badge: 'Support',
    background: 'glass',
    order: 2,
    enabled: true,
    status: 'published',
    link: '#kontakt',
  },
];

export const defaultBranches = [
  {
    id: 'branch-001',
    name: 'Zürich Headquarters',
    manager: 'Anna Meier',
    email: 'zurich@voltride.ch',
    phone: '+41 44 123 45 70',
    mobile: '+41 79 123 45 70',
    emergency: '+41 44 123 45 71',
    street: 'Bahnhofstrasse 42',
    zip: '8001',
    city: 'Zürich',
    country: 'Schweiz',
    latitude: 47.378177, 
    longitude: 8.540192,
    googleMaps: 'https://maps.google.com/?q=Bahnhofstrasse+42+Zürich',
    appleMaps: 'https://maps.apple.com/?q=Bahnhofstrasse+42+Zürich',
    openstreetmap: 'https://www.openstreetmap.org/search?query=Bahnhofstrasse%2042%20Zürich',
    openingHours: 'Mo-Fr: 08:00 - 18:00',
    holidayHours: 'Sa: 09:00 - 14:00',
    parking: 'Kundenparkplätze vorhanden',
    images: ['https://images.unsplash.com/photo-1522098543979-ffc7f79d92df'],
    description: 'Premium-Campus mit Showroom, Service-Center und Event-Räumen.',
    order: 0,
    enabled: true,
    status: 'published',
  },
  {
    id: 'branch-002',
    name: 'Bern Service Hub',
    manager: 'Luca Steiner',
    email: 'bern@voltride.ch',
    phone: '+41 31 123 45 70',
    mobile: '+41 79 123 45 71',
    emergency: '+41 31 123 45 71',
    street: 'Gempenstrasse 16',
    zip: '3007',
    city: 'Bern',
    country: 'Schweiz',
    latitude: 46.951082,
    longitude: 7.444608,
    googleMaps: 'https://maps.google.com/?q=Gempenstrasse+16+Bern',
    appleMaps: 'https://maps.apple.com/?q=Gempenstrasse+16+Bern',
    openstreetmap: 'https://www.openstreetmap.org/search?query=Gempenstrasse%2016%20Bern',
    openingHours: 'Mo-Fr: 08:00 - 18:00',
    holidayHours: 'Sa: 09:00 - 13:00',
    parking: 'Ladestationen für Kunden',
    images: ['https://images.unsplash.com/photo-1500530855697-b586d89ba3ee'],
    description: 'Regionaler Service-Hub für Wartung und Austauschfahrzeuge.',
    order: 1,
    enabled: true,
    status: 'published',
  },
];

export const defaultFaqs = [
  {
    id: 'faq-001',
    question: 'Wie schnell kann ich eine Probefahrt buchen?',
    answer: 'Probefahrten sind in der Regel innerhalb von 24 Stunden möglich. Buchen Sie direkt über das Kontaktformular oder per Telefon.',
    category: 'Bestellung',
    tags: ['Probefahrt', 'Support'],
    order: 0,
    enabled: true,
    status: 'published',
    views: 1820,
    helpful: 412,
    notHelpful: 14,
    createdAt: new Date(),
  },
  {
    id: 'faq-002',
    question: 'Welche Garantie bietet VOLTRIDE?',
    answer: 'Unsere Fahrzeuge kommen standardmässig mit 3 Jahren Garantie inklusive Batterieüberprüfung und Mobilitätschutz.',
    category: 'Service',
    tags: ['Garantie', 'Support'],
    order: 1,
    enabled: true,
    status: 'published',
    views: 1460,
    helpful: 382,
    notHelpful: 22,
    createdAt: new Date(),
  },
  {
    id: 'faq-003',
    question: 'Wie funktioniert das Flottenmanagement?',
    answer: 'Unser Flottenmanagement bietet Echtzeit-Tracking, Wartungsplanung und individuelle Reporting-Dashboards für Ihr Unternehmen.',
    category: 'Flotten',
    tags: ['Flottenmanagement', 'Telematik'],
    order: 2,
    enabled: true,
    status: 'published',
    views: 980,
    helpful: 214,
    notHelpful: 8,
    createdAt: new Date(),
  },
];

export const defaultContactSettings = {
  id: 'contact-settings',
  companyName: 'VOLTRIDE GmbH',
  legalName: 'VOLTRIDE Mobility AG',
  taxNumber: 'CHE-123.456.789',
  vatNumber: 'CHE-987.654.321 MWST',
  commercialRegister: 'HRB 123456',
  phone: '+41 44 123 45 67',
  mobile: '+41 79 123 45 67',
  whatsapp: '+41 79 123 45 67',
  emergencyNumber: '+41 44 123 45 71',
  supportEmail: 'support@voltride.ch',
  salesEmail: 'sales@voltride.ch',
  generalEmail: 'info@voltride.ch',
  website: 'https://www.voltride.ch',
  businessHours: 'Mo-Fr 08:00 - 18:00',
  holidayHours: 'Sa 09:00 - 14:00',
  social: {
    facebook: 'https://facebook.com/voltride',
    instagram: 'https://instagram.com/voltride',
    tiktok: 'https://tiktok.com/@voltride',
    linkedIn: 'https://linkedin.com/company/voltride',
    youtube: 'https://youtube.com/voltride',
    pinterest: 'https://pinterest.com/voltride',
    threads: 'https://www.threads.net/@voltride',
    x: 'https://x.com/voltride',
    telegram: 'https://t.me/voltride',
    signal: 'https://signal.group/#CjQKIA...',
    discord: 'https://discord.gg/voltride',
  },
  createdAt: new Date(),
  updatedAt: new Date(),
};

export const defaultSeoSettings = {
  id: 'seo-settings',
  metaTitle: 'VOLTRIDE – Premium Enterprise Mobilität',
  metaDescription: 'VOLTRIDE bietet premium E-Scooter, E-Motorräder, Flottenmanagement und Services für Unternehmen mit modernster digitaler Experience.',
  keywords: 'E-Scooter, E-Motorrad, Flottenmanagement, Premium Service, Enterprise Mobility',
  canonicalUrl: 'https://www.voltride.ch',
  openGraph: {
    title: 'VOLTRIDE – Premium Enterprise Mobilität',
    description: 'Digitale Mobilität für Unternehmen. E-Scooter, E-Motorräder, Service und Flottenmanagement.',
    image: 'https://images.unsplash.com/photo-1566262258598-53deb7089bf8',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'VOLTRIDE – Premium Enterprise Mobilität',
    description: 'Digitale Mobilität für Unternehmen. E-Scooter, E-Motorräder, Service und Flottenmanagement.',
  },
  structuredData: {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'VOLTRIDE GmbH',
    url: 'https://www.voltride.ch',
    logo: 'https://www.voltride.ch/logo.png',
    contactPoint: [{ '@type': 'ContactPoint', telephone: '+41 44 123 45 67', contactType: 'customer service', availableLanguage: ['German', 'English'] }],
  },
  createdAt: new Date(),
  updatedAt: new Date(),
};

export async function seedCmsCollections(db) {
  await db.collection('homepage_sections').createIndex({ id: 1 }, { unique: true });
  await db.collection('services').createIndex({ id: 1 }, { unique: true });
  await db.collection('branches').createIndex({ id: 1 }, { unique: true });
  await db.collection('faqs').createIndex({ id: 1 }, { unique: true });
  await db.collection('contact_settings').createIndex({ id: 1 }, { unique: true });
  await db.collection('seo_settings').createIndex({ id: 1 }, { unique: true });

  const homepageCount = await db.collection('homepage_sections').countDocuments();
  if (homepageCount === 0) {
    await db.collection('homepage_sections').insertMany(defaultHomepageSections.map((section, idx) => ({ ...section, createdAt: new Date(), updatedAt: new Date(), order: section.order ?? idx })));
  }

  const serviceCount = await db.collection('services').countDocuments();
  if (serviceCount === 0) {
    await db.collection('services').insertMany(defaultServices.map((service) => ({ ...service, createdAt: new Date(), updatedAt: new Date() })));
  }

  const branchCount = await db.collection('branches').countDocuments();
  if (branchCount === 0) {
    await db.collection('branches').insertMany(defaultBranches.map((branch) => ({ ...branch, createdAt: new Date(), updatedAt: new Date() })));
  }

  const faqCount = await db.collection('faqs').countDocuments();
  if (faqCount === 0) {
    await db.collection('faqs').insertMany(defaultFaqs.map((faq) => ({ ...faq, createdAt: new Date(), updatedAt: new Date() })));
  }

  const contactSettingsCount = await db.collection('contact_settings').countDocuments();
  if (contactSettingsCount === 0) {
    await db.collection('contact_settings').insertOne({ ...defaultContactSettings, createdAt: new Date(), updatedAt: new Date() });
  }

  const seoSettingsCount = await db.collection('seo_settings').countDocuments();
  if (seoSettingsCount === 0) {
    await db.collection('seo_settings').insertOne({ ...defaultSeoSettings, createdAt: new Date(), updatedAt: new Date() });
  }
}
