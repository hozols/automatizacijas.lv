/*
  All copy for the repositioned home page and its metadata, in one place so the
  wording can be reviewed and changed without touching components. The problem
  rows are a draft in the owner's voice; the owner reviews them before they ship.
*/

export const HERO = {
  label: 'IT risinājumi uzņēmumiem',
  title: 'Atnesiet problēmu. Mēs uzbūvējam risinājumu.',
  lede: 'Viens process, kas jūsu komandai atņem visvairāk laika. Mēs uzbūvējam rīku, platformu vai analīzi, kas to novērš.',
  primaryCta: 'Aprakstīt problēmu',
  secondaryCta: 'Paveiktie darbi',
  reassurance: 'Konsultācija ir bezmaksas un bez saistībām.',
  proofLabel: 'Strādājam ar',
  proof: ['BN Darbi', 'Rīga Prints', 'Kleen1', 'Energygarden'],
} as const;

export const PROBLEMS = {
  label: 'Kas jums traucē?',
  aside: 'Četras situācijas, kas atkārtojas',
  title: 'Atpazīstat kaut ko no šī?',
  solutionLabel: 'Mēs uzbūvējam',
  rows: [
    { problem: 'Dati ir izkaisīti pa Excel failiem, un neviens neredz kopainu.', solution: 'AI datu analīzi' },
    { problem: 'Komanda katru dienu ar roku pārkopē vienus un tos pašus datus no vienas sistēmas uz otru.', solution: 'automatizāciju' },
    { problem: 'Gatavā programma der pusei mūsu darba, pārējo darām e-pastos un tabulās.', solution: 'pielāgotu rīku' },
    { problem: 'Klientiem vai partneriem vajag savu piekļuvi, bet mums nav, ko viņiem dot.', solution: 'platformu' },
  ],
  lastRow: 'Nekas no šī neder? Aprakstiet savu, un mēs pateiksim, kas tai der.',
  cta: 'Aprakstīt problēmu',
} as const;

export const STEPS = {
  label: 'Kā tas notiek',
  title: 'Viena saruna, un tad mēs būvējam.',
  items: [
    { title: 'Pastāstiet, kas traucē', desc: 'Viena saruna. Bez konkursa un garas anketas.' },
    { title: 'Mēs to uzbūvējam', desc: 'Kopā izlemjam, vai tas ir rīks, platforma vai analīze.' },
    { title: 'Saņemat strādājošu risinājumu', desc: 'Ne prototipu, bet rīku, ko komanda lieto no pirmās dienas.' },
  ],
  cta: 'Aprakstīt problēmu',
} as const;

export const FORM = {
  label: 'Konsultācija',
  title: 'Kas jūsu uzņēmumā ēd visvairāk laika?',
  text: 'Pietiek ar vienu teikumu. 24 stundu laikā atsūtīsim piedāvājumu: ko uzbūvētu un par cik. Bez maksas un bez saistībām.',
  problemLabel: 'Kas jums traucē?',
  problemPlaceholder: 'Piemēram, rēķinus katru dienu ievadām ar roku',
  emailLabel: 'E-pasts',
  nameLabel: 'Vārds',
  nameHint: '(nav obligāts)',
  submit: 'Nosūtīt problēmu',
  sending: 'Sūta problēmu',
  errorText:
    'Pieteikums netika nosūtīts. Pārbaudiet interneta savienojumu un mēģiniet vēlreiz vai rakstiet uz info@automatizacijas.lv.',
  successTitle: 'Pieteikums saņemts',
  invalidText: 'Aprakstiet problēmu un norādiet e-pastu.',
} as const;

/* The free proposal, offered inside blog posts; the form text above makes the same promise. */
export const OFFER = {
  label: 'Bezmaksas piedāvājums',
  text: 'Aprakstiet, kas jūsu uzņēmumā prasa visvairāk laika. 24 stundu laikā atsūtīsim, ko uzbūvētu un par cik. Bez maksas un bez saistībām.',
  cta: 'Aprakstīt problēmu',
} as const;

export const EXAMPLES = {
  label: 'Ko mēs uzbūvējam',
  aside: 'Piemēri',
  title: 'Tas, ko parasti uzbūvējam.',
  rows: [
    { title: 'Pielāgoti biznesa rīki', desc: 'Iekšējie rīki jūsu procesiem, kādus neviena gatava programma nepiedāvā.', to: '#konsultacija' },
    { title: 'Platformu izstrāde', desc: 'Klientu un darbinieku platformas ar AI, uzbūvētas pēc jūsu vajadzībām.', to: '/ai-platformu-izstrade' },
    { title: 'AI datu analīze', desc: 'Atskaites, tendences un prognozes no datiem, kas jums jau ir.', to: '/datu-analize' },
  ],
  alsoLabel: 'Arī:',
  also: [
    { label: 'procesu automatizācija', to: '/procesu-automatizacija' },
    { label: 'dokumentu automatizācija', to: '/dokumentu-automatizacija' },
    { label: 'mājaslapas', to: '/majaslapu-izstrade' },
  ],
} as const;

export const FAQ = [
  {
    question: 'Kā sākt, ja nezinu, kāds risinājums man vajadzīgs?',
    answer:
      'Aprakstiet problēmu vienā teikumā. Mēs pateiksim, vai tai der pielāgots rīks, platforma, datu analīze vai automatizācija. Konsultācija ir bezmaksas un bez saistībām.',
  },
  {
    question: 'Ko jūs uzbūvējat?',
    answer:
      'Pielāgotus biznesa rīkus, klientu un darbinieku platformas, AI datu analīzi, procesu un dokumentu automatizāciju un mājaslapas.',
  },
  {
    question: 'Kāpēc pielāgots rīks, ja ir gatavas programmas?',
    answer:
      'Gatavā programma bieži der daļai darba, un pārējo komanda dara e-pastos un tabulās. Pielāgots rīks seko jūsu procesam, nevis otrādi.',
  },
  {
    question: 'Cik tas maksā?',
    answer: 'Cena ir atkarīga no uzdevuma. Pēc īsas sarunas sniedzam tāmi, un konsultācija ir bezmaksas.',
  },
  {
    question: 'Kā sākt sadarbību ar automatizacijas.lv?',
    answer:
      'Sāciet ar bezmaksas konsultāciju. Sazinieties ar mums pa tālruni +371 20 015 830, e-pastu info@automatizacijas.lv vai WhatsApp. Konsultācijā mēs novērtēsim jūsu biznesa vajadzības, piedāvāsim piemērotāko risinājumu un sniegsim orientējošu tāmi. Nav nekādu saistību, vienkārši aprunāsimies par jūsu mērķiem.',
  },
] as const;

export const META = {
  title: 'IT risinājumi uzņēmumiem Latvijā | automatizacijas.lv',
  description:
    'Atnesiet problēmu, un mēs uzbūvējam risinājumu: pielāgotus biznesa rīkus, platformas un AI datu analīzi. Arī automatizācija un mājaslapas.',
  ogAlt: 'IT risinājumi uzņēmumiem Latvijā',
  orgDescription:
    'IT risinājumi uzņēmumiem Latvijā: pielāgoti biznesa rīki, platformu izstrāde, AI datu analīze, automatizācija un mājaslapas.',
} as const;

export const FOOTER_TAGLINE = 'IT risinājumi uzņēmumiem. Rīga.';
