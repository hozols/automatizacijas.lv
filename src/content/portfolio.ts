/*
  Everything on the "Paveiktie darbi" page in one place. Facts come from the owner's own
  descriptions of each project; nothing here is measured or promised beyond that.
  Screenshots live in public/portfolio as <slug>-800.webp and <slug>-<full>.webp, 16:10.
  Live sites are re-shot with scripts/capture-portfolio.mjs; the two app screens
  (pardosanas-riks, rigaprints) are cropped by hand from the apps' own screenshots.
*/

export interface ProjectImage {
  slug: string;
  /* width in px of the large file, the small one is always 800 */
  full: 1440 | 1600;
  alt: string;
}

interface ProjectBase {
  client: string;
  year: string;
  category: string;
  title: string;
  text: string;
}

export interface FeaturedProject extends ProjectBase {
  image: ProjectImage;
  facts: { value: string; label: string }[];
  /* only for pages anyone can open */
  url?: string;
}

export interface SiteProject extends ProjectBase {
  image: ProjectImage;
  url: string;
}

export interface AutomationProject extends ProjectBase {
  /* the anchor on /portfolio, so a case card on the home page can point at its entry */
  id: string;
}

export const imagePath = (image: ProjectImage, size: 'small' | 'full'): string =>
  `/portfolio/${image.slug}-${size === 'small' ? 800 : image.full}.webp`;

export const PORTFOLIO_PAGE = {
  meta: {
    title: 'Paveiktie darbi | automatizacijas.lv',
    description:
      'Konkrēti projekti Latvijas uzņēmumiem: pielāgoti rīki, platformas, AI datu analīze, automatizācija un mājaslapas. Kas bija problēma un ko uzbūvējām.',
    twitterTitle: 'Paveiktie darbi',
  },
  lede: 'Rīki, platformas, datu analīze un mājaslapas, ko esam uzbūvējuši Latvijas un starptautiskiem uzņēmumiem.',
  featured: {
    title: 'Rīki, platformas un dati',
    intro: 'Trīs sistēmas, kas uzbūvētas konkrētam klientam, nevis nopirktas gatavas.',
  },
  sites: {
    title: 'Mājaslapas',
    intro: 'Dzīvās lapas, kuras var atvērt un apskatīt.',
    also: 'Arī:',
  },
  automations: {
    title: 'Automatizācija',
    intro: 'Procesi, ko sistēma tagad dara pati.',
  },
  zoom: 'Palielināt attēlu',
  openLive: 'Atvērt lapu',
  newTab: '(atveras jaunā cilnē)',
  privateNote: 'Iekšējs rīks, pieejams tikai klienta komandai.',
  cta: {
    title: 'Kas jūsu uzņēmumā būtu jāuzbūvē?',
    primary: 'Aprakstīt problēmu',
    secondary: 'Apskatīt cenas',
  },
} as const;

export const FEATURED: FeaturedProject[] = [
  {
    client: 'BN Darbi',
    year: '2026',
    category: 'Datu analīze',
    title: 'Saules elektrostaciju reāllaika displejs un API',
    text: 'Publisks displejs Babītes vidusskolai un diviem bērnudārziem: sienas TV rāda saražoto, objektā patērēto un tīklā nodoto elektroenerģiju no Solinteg stacijām. Dati ir pieejami arī kā JSON caur REST API.',
    facts: [
      { value: '3', label: 'objekti vienā sistēmā' },
      { value: '24 mēn.', label: 'datu vēsture API' },
      { value: '1×/h', label: 'datu atjaunošana' },
    ],
    url: 'https://solinteg-display.vercel.app',
    image: {
      slug: 'solinteg',
      full: 1600,
      alt: 'Solinteg displeja 3D skats: trīs ēkas ar saules enerģijas plūsmām un katras ēkas reāllaika jauda',
    },
  },
  /* Hidden for now at the owner's request; uncomment to show the entry again.
  {
    client: 'B2B pārdošanas komanda',
    year: '2026',
    category: 'AI platforma',
    title: 'Automatizēts pārdošanas rīks',
    text: 'Platforma, kas atrod jaunus klientus un ved visu pārdošanas procesu vienuviet: leadi, e-pasta un LinkedIn kampaņas, zvanu ieraksti ar AI kopsavilkumiem un autonomais pārdošanas aģents.',
    facts: [
      { value: '4', label: 'integrācijas: Apollo, Instantly, CloudTalk, HeyReach' },
      { value: 'AI', label: 'zvanu kopsavilkumi un aģents' },
      { value: 'EN / LV', label: 'saskarne' },
    ],
    image: {
      slug: 'pardosanas-riks',
      full: 1440,
      alt: 'Pārdošanas rīka panelis: leadu skaits, aktīvās kampaņas, konversija un pārdošanas piltuve pa posmiem',
    },
  },
  */
  {
    client: 'Rīga Prints',
    year: '2026',
    category: 'Iekšējais rīks',
    title: 'Kalkulāciju platforma ar AI skiču nolasīšanu',
    text: 'Ražošanas izmaksu kalkulāciju un likmju pārvaldības platforma, kas aizstāj Excel: katrai kalkulācijai apstiprināšanas plūsma, centralizēts materiālu un likmju reģistrs, maržu pārskats vadītājiem. Konstruktora PDF skices nolasa AI.',
    facts: [
      { value: 'AI', label: 'PDF skiču nolasīšana' },
      { value: 'LIAA', label: 'inovāciju vaučeris' },
      { value: '3 soļi', label: 'apstiprināšanas plūsma' },
    ],
    image: {
      slug: 'rigaprints',
      full: 1440,
      alt: 'Rīga Prints kalkulāciju saraksts ar numuriem, nosaukumiem, tipiem un statusiem',
    },
  },
];

export const SITES: SiteProject[] = [
  {
    client: 'Energygarden',
    year: '2026',
    category: 'Web izstrāde',
    title: 'E-veikals un SEO saules enerģijai',
    text: 'Mājaslapa un e-veikals saules paneļiem, siltumsūkņiem un EV uzlādei, ar kalkulatoru, projektu galeriju un blogu. SEO audits ar rīcības plānu.',
    url: 'https://energygarden.lv',
    image: { slug: 'energygarden', full: 1600, alt: 'Energygarden.lv sākumlapa: saules paneļi uz jumta un virsraksts par risinājumiem mājai un biznesam' },
  },
  {
    client: 'SIA Meži',
    year: '2026',
    category: 'Web izstrāde',
    title: 'Meža apsaimniekošanas konsultācijas',
    text: 'Mājaslapa meža apsaimniekošanas konsultācijām un meža darbu organizēšanai: pakalpojumi, cenas, kontakti un WhatsApp saziņa.',
    url: 'https://www.mezos.lv',
    image: { slug: 'mezos', full: 1600, alt: 'SIA Meži sākumlapa: tumšs fons, virsraksts un 3D meža sala' },
  },
  {
    client: 'Dezgo.lv',
    year: '2026',
    category: 'Web izstrāde',
    title: 'Kaitēkļu iznīcināšanas lapa un SEO',
    text: 'Atsevišķas dezinsekcijas un dezinfekcijas lapas, blogs un WhatsApp pieteikumi. SEO darbi lapu struktūrai, virsrakstiem un īsajiem URL.',
    url: 'https://dezgo.lv',
    image: { slug: 'dezgo', full: 1600, alt: 'Dezgo.lv sākumlapa: virsraksts par prusaku un blakšu iznīcināšanu un pogas cenas pieprasīšanai' },
  },
  {
    client: 'SIA Balance up',
    year: '2026',
    category: 'Web izstrāde',
    title: 'Grāmatvedības biroja mājaslapa',
    text: 'Vienas lapas mājaslapa grāmatvedības uzņēmumam Rīgā: pakalpojumi, cenas, komanda, kontakti un pieteikuma forma.',
    url: 'https://balanceup.lv',
    image: { slug: 'balanceup', full: 1600, alt: 'Balance up sākumlapa: virsraksts par grāmatvedību un bilances tabula' },
  },
  {
    client: 'Autoremonts.com',
    year: '2025',
    category: 'Web izstrāde',
    title: 'Autoservisa mājaslapa',
    text: 'Vizītkartes mājaslapa autoservisam ar SEO optimizāciju, kas palīdz atrast servisu, uzzināt par pakalpojumiem un sazināties.',
    url: 'https://autoremonts.com',
    image: { slug: 'autoremonts', full: 1600, alt: 'Autoremonts.com sākumlapa: autoservisa darbnīca un virsraksts par auto remontu' },
  },
  {
    client: 'Rigami',
    year: '2024',
    category: 'Portfolio',
    title: 'Komercīpašumu aģentūras lapa',
    text: 'Portfolio lapa komercīpašumu aģentūrai, ko izmanto leadu ģenerēšanai un zīmola reklāmai.',
    url: 'https://rigami.lv',
    image: { slug: 'rigami', full: 1600, alt: 'Rigami sākumlapa: Rīgas panorāma ar vecām tirdzniecības ēkām un virsraksts par komercīpašumiem' },
  },
];

/* A site that is shown as a line, not a shot: its front page is plain text and three photos. */
export const ALSO_SITES: { client: string; title: string; url: string }[] = [
  { client: 'BN Darbi', title: 'saules paneļu uzstādīšanas mājaslapa ar e-komerciju', url: 'https://bndarbi.lv' },
];

export const AUTOMATIONS: AutomationProject[] = [
  {
    id: 'kleen1',
    client: 'Kleen1',
    year: '2024',
    category: 'Automatizācija',
    title: 'Līgumu sagatavošana un izsūtīšana',
    text: 'Sistēma izveido pielāgotu līgumu katram klientam pēc komentāriem sapulces laikā, izsūta to un ieliek jaunā Google Drive mapē bez cilvēka iesaistes. Process, kas prasīja 20 minūtes, tagad aizņem 3.',
  },
  {
    id: 'signingclients',
    client: 'Signingclients.com',
    year: '2024',
    category: 'Automatizācija',
    title: 'LinkedIn rakstu sagatavošana',
    text: 'Sistēma raksta LinkedIn rakstus pēc autora balss un tēmas. No vairāk nekā 50 veidnēm MI pats izvēlas piemērotāko pēc teksta formāta.',
  },
  {
    id: 'artisan-agency',
    client: 'The Artisan Agency',
    year: '2024',
    category: 'Automatizācija',
    title: 'Klientu uzņemšana un iknedēļas materiāli',
    text: 'Sistēma uzņem jaunus klientus komandā un katru nedēļu piegādā padziļinātus materiālus, pielāgotus klienta zīmola izaugsmei.',
  },
];
