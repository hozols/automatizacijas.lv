import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import PageTransition from '@/components/PageTransition';
import { PageShell, Breadcrumbs, PageHero, Section, Prose, RuledList, Steps, Faq, CtaBand } from '@/components/page';
import PdfToEInvoice from '@/components/einvoice/PdfToEInvoice';

const URL = 'https://automatizacijas.lv/pdf-uz-e-rekinu';
const TITLE = 'E-rēķina izveide no PDF bez maksas | automatizacijas.lv';
const DESCRIPTION =
  'Izveidojiet e-rēķinu no rēķina PDF: ievelciet failu, pārbaudiet datus un lejupielādējiet PEPPOL XML. Bez maksas, bez reģistrācijas, fails paliek jūsu datorā.';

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
    question: 'Vai PDF rēķins ir e-rēķins?',
    answer: 'Nē. E-rēķins ir XML fails, ko nolasa programma. PDF var izmantot par pamatu: rīks no tā paņem datus un sagatavo XML.',
  },
  {
    question: 'Kā e-rēķinu nosūtīt pircējam un VID?',
    answer: 'Portālā Latvija.gov.lv atveriet darba vietu Mana Latvija.lv, tajā sadaļu E-rēķini, un augšupielādējiet XML failu. Portāls to nosūta pircējam, un kopija nonāk VID. Ja rēķinu pircējam nododat citādi un e-rēķins ir obligāts, tas pats XML fails piecu darbdienu laikā jāaugšupielādē VID EDS sadaļā E-rēķini.',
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
        title="Izveidojiet e-rēķinu no PDF"
        lede="Ievelciet rēķina PDF, pārbaudiet nolasītos datus un lejupielādējiet e-rēķinu PEPPOL XML formātā. Bez maksas un bez reģistrācijas."
      />
      <div className="wrap pb-16 lg:pb-24">
        <PdfToEInvoice />
      </div>

      <Section title="Kā izveidot e-rēķinu no PDF" tone="sheet">
        <Steps
          items={[
            { title: 'Ievelciet PDF', desc: 'Der rēķins, ko saglabājusi grāmatvedības vai rēķinu programma, Word vai Excel. Fails paliek jūsu datorā.' },
            { title: 'Pārbaudiet datus', desc: 'Rīks atrod pārdevēju, pircēju, datumus, rindas un PVN. Ko neatrod vai sajauc, izlabojat turpat. Ja summa atšķiras no PDF, rīks to pasaka.' },
            { title: 'Lejupielādējiet XML', desc: 'Failu augšupielādējiet portāla Latvija.gov.lv sadaļā E-rēķini vai nododiet savam e-rēķinu operatoram.' },
          ]}
        />
      </Section>

      <Section title="Kas jānorāda e-rēķinā" intro="Tie paši dati, kas parastā rēķinā, tikai katrs savā laukā. Rīks tos paņem no PDF un parāda, kā trūkst.">
        <RuledList
          columns={2}
          items={[
            { title: 'Rēķina numurs un datumi', desc: 'Izrakstīšanas datums un apmaksas termiņš.' },
            { title: 'Pārdevējs un pircējs', desc: 'Nosaukums, reģistrācijas numurs, PVN numurs un adrese.' },
            { title: 'Rindas', desc: 'Prece vai pakalpojums, daudzums, mērvienība un cena bez PVN.' },
            { title: 'PVN un summas', desc: 'Likme katrai rindai, PVN summa un summa apmaksai. Ja PVN nav, vajag iemeslu.' },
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
            Termiņi, citi izveides veidi un VID prasības:{' '}
            <Link to="/blog/e-rekini-latvija" className="link">
              E-rēķini Latvijā: kas tie ir, termiņi un kā izveidot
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
