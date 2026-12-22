import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import PageTransition from '@/components/PageTransition';
import { PageShell, Breadcrumbs, PageHero, Section, Prose, RuledList, Steps, Faq, CtaBand } from '@/components/page';
import PdfToEInvoice from '@/components/einvoice/PdfToEInvoice';

const URL = 'https://automatizacijas.lv/pdf-uz-e-rekinu';
const TITLE = 'PDF uz e-rēķinu bez maksas | automatizacijas.lv';
const DESCRIPTION =
  'Bezmaksas rīks: ievelciet rēķina PDF, pārbaudiet datus un lejupielādējiet e-rēķinu PEPPOL XML formātā. Bez reģistrācijas, fails paliek jūsu datorā.';

const faqs = [
  {
    question: 'Vai rīks tiešām ir bez maksas?',
    answer: 'Jā. Reģistrēties nevajag, un rēķinu skaits nav ierobežots. Maksas pakalpojums ir e-rēķinu pieslēgšana grāmatvedības programmai, ja negribat to darīt pa vienam.',
  },
  {
    question: 'Kur nonāk mana rēķina dati?',
    answer: 'Nekur. PDF nolasa un XML failu izveido jūsu pārlūks. Mēs neredzam ne failu, ne rēķina saturu.',
  },
  {
    question: 'Kādā formātā ir e-rēķins?',
    answer: 'XML failā pēc PEPPOL BIS Billing 3.0 specifikācijas, kas balstīta uz standartu EN 16931. Šādu formātu Latvijā prasa strukturētiem e-rēķiniem.',
  },
  {
    question: 'Kāpēc rīks nenolasa manu PDF?',
    answer: 'Visbiežāk tāpēc, ka PDF ir skenēts papīrs vai fotogrāfija un teksta tajā nav. Izmantojiet failu, ko saglabājusi rēķinu programma, vai aizpildiet laukus ar roku.',
  },
  {
    question: 'Kā e-rēķinu nosūtīt pircējam un VID?',
    answer: 'Augšupielādējiet XML failu portālā Latvija.gov.lv e-adreses sadaļā: portāls to nosūta pircējam, un kopija nonāk VID. Ja rēķinu pircējam nododat citādi, tā pati XML datne jāaugšupielādē VID EDS e-rēķinu sadaļā.',
  },
  {
    question: 'Ko rīks neprot?',
    answer: 'Kredītrēķinus, avansa ieturējumus, preču eksportu un preču piegādes uz citām ES valstīm. Pārdevējam un pircējam jābūt no Latvijas, Lietuvas, Igaunijas, Polijas vai Vācijas.',
  },
];

const appSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'PDF uz e-rēķinu',
  url: URL,
  description: DESCRIPTION,
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Any',
  inLanguage: 'lv',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
  provider: { '@type': 'Organization', name: 'automatizacijas.lv', url: 'https://automatizacijas.lv' },
};

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
};

const breadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Sākums', item: 'https://automatizacijas.lv/' },
    { '@type': 'ListItem', position: 2, name: 'PDF uz e-rēķinu', item: URL },
  ],
};

const PdfUzERekinu = () => (
  <PageTransition>
    <Helmet>
      <title>{TITLE}</title>
      <meta name="description" content={DESCRIPTION} />
      <meta name="robots" content="index, follow" />
      <link rel="canonical" href={URL} />
      <link rel="alternate" hrefLang="lv" href={URL} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={URL} />
      <meta property="og:title" content={TITLE} />
      <meta property="og:description" content={DESCRIPTION} />
      <meta property="og:image" content="https://automatizacijas.lv/og-image.jpg" />
      <meta property="og:site_name" content="automatizacijas.lv" />
      <meta property="og:locale" content="lv_LV" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={TITLE} />
      <meta name="twitter:description" content={DESCRIPTION} />
      <meta name="twitter:image" content="https://automatizacijas.lv/og-image.jpg" />
      <script type="application/ld+json">{JSON.stringify(appSchema)}</script>
      <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
      <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
    </Helmet>
    <PageShell>
      <Breadcrumbs items={[{ label: 'Sākums', to: '/' }, { label: 'PDF uz e-rēķinu' }]} />
      <PageHero
        title="PDF uz e-rēķinu"
        lede="Ievelciet rēķina PDF, pārbaudiet nolasītos datus un lejupielādējiet e-rēķinu PEPPOL XML formātā. Bez maksas un bez reģistrācijas."
      />
      <div className="wrap pb-16 lg:pb-24">
        <PdfToEInvoice />
      </div>

      <Section title="Kā tas strādā" tone="sheet">
        <Steps
          items={[
            { title: 'Ievelciet PDF', desc: 'Der rēķins, ko saglabājusi grāmatvedības vai rēķinu programma, Word vai Excel. Fails paliek jūsu datorā.' },
            { title: 'Pārbaudiet datus', desc: 'Rīks atrod pārdevēju, pircēju, datumus, rindas un PVN. Ko neatrod vai sajauc, izlabojat turpat. Ja summa atšķiras no PDF, rīks to pasaka.' },
            { title: 'Lejupielādējiet XML', desc: 'Failu augšupielādējiet Latvija.gov.lv e-adresē vai nododiet savam e-rēķinu operatoram.' },
          ]}
        />
      </Section>

      <Section title="Kam vajag e-rēķinu">
        <Prose>
          <p>
            Rēķiniem valsts un pašvaldību iestādēm jābūt strukturētiem e-rēķiniem jau tagad. No 2028. gada 1. janvāra
            tie ir obligāti arī darījumos starp uzņēmumiem. PDF, kas nosūtīts pa e-pastu, nav e-rēķins.
          </p>
          <p>
            Termiņi, kanāli un VID prasības:{' '}
            <Link to="/blog/e-rekini-latvija" className="link">
              E-rēķini Latvijā: termiņi 2026 un 2028
            </Link>
            .
          </p>
        </Prose>
      </Section>

      <Section title="Biežāk uzdotie jautājumi" tone="sheet">
        <Faq items={faqs} />
      </Section>

      <Section title="Ja rēķinu ir daudz">
        <RuledList
          items={[
            { to: '/gramatvedibas-automatizacija', title: 'Grāmatvedības automatizācija', desc: 'E-rēķini no jūsu programmas aiziet paši, dati nonāk VID laikā.' },
            { to: '/dokumentu-automatizacija', title: 'Dokumentu automatizācija', desc: 'Ienākošos PDF un e-rēķinus nolasa un ievada grāmatvedībā.' },
          ]}
        />
      </Section>

      <CtaBand
        title="E-rēķini bez failu pārlikšanas"
        text="Pieslēdzam e-rēķinus programmai, kurā jau strādājat. Pastāstiet, kura tā ir un cik rēķinu mēnesī izrakstāt."
        primary={{ to: '/contact?offer=pdf-uz-e-rekinu', label: 'Pieteikt e-rēķinu pieslēgšanu' }}
      />
    </PageShell>
  </PageTransition>
);

export default PdfUzERekinu;
