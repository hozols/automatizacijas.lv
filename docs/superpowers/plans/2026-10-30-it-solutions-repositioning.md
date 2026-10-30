# IT solutions repositioning: home page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the home page from "AI automation" into "IT solutions for business": problem first, then what we build, with all new copy in one tested module.

**Architecture:** All new home copy lives in `src/content/homeCopy.ts` (pure data, tested in node). The lead form's payload logic moves to `src/lib/leadForm.ts` (pure, tested). Components stay thin and read from those modules. Existing section files keep their names because `src/styles.test.ts` and `Index.tsx` reference them; `HomeProblems.tsx` is the only new component.

**Tech Stack:** React 18, TypeScript, Vite, Tailwind, react-helmet-async, vitest (node environment, no DOM).

**Spec:** `docs/superpowers/specs/2026-10-30-it-solutions-repositioning-design.md` (read it and `DESIGN.md` first; the Appendix holds the approved copy).

## Global Constraints

- DESIGN.md governs every visual. `src/styles.test.ts` fails on `font-bold` and `font-semibold`. Weights 400 and 500, sentence case, no italics.
- Reuse `src/components/page/index.tsx`, `.sheet`, `.band`, `.btn`, `.label`, `.display-2`. No gradients, glows, pills, icon cards, entrance animations, centered section headers.
- Copy rules: plain verbs, concrete nouns, sentence case. No em dashes, no emoji, no "Uzzināt vairāk". No invented numbers, clients, results or delivery times.
- Domain and brand name "automatizacijas.lv" stay unchanged.
- No page deletions, no URL changes, no redirects. Chatbot, automation, accounting and website pages stay live and reachable.
- No new page for "pielāgoti biznesa rīki": that line links to `#konsultacija`.
- The form posts to Formspree `https://formspree.io/f/xjgnzaoa` and keeps `page_url`, `landing_page`, `traffic_source`.
- The site is prerendered; Helmet and all JSON-LD must stay valid JSON.
- The problem-row wording is the author's draft; the owner reviews it before production.
- Production deploys only from the CLI, prebuilt, and only after the owner says "publisho". The preview alias is public: ask the owner before deploying a preview.
- Tests: `npm test` (vitest, node). There is no DOM, so component tests are source-text assertions in the style of `src/styles.test.ts`; logic tests import pure modules.
- Commit messages end with `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`. Work on branch `it-solutions-repositioning`, not `main`.

## Review Focus

1. A lead form submitted with a blank or whitespace-only problem or e-mail must not be sent. Test: `isLeadSendable` (Task 2).
2. A visitor who leaves the optional name empty must not see "Paldies, ." and the `name` field must not be posted blank. Test: `thanksText` and `buildLeadFormData` (Task 2).
3. The reduced-motion and no-3D fallback image bakes a typed line into the paper. It must show the new first line, and the image alt must match it. Test: alt derives from `HERO_LINES[0]` (Task 3); manual image check in Task 3.
4. The visible FAQ and the FAQPage JSON-LD must be the same list, or search engines see a mismatch. Test: both import `FAQ` (Task 8).
5. Reordering the menu must not drop or duplicate a service route. Test: the set of `SERVICE_ROUTES` targets is unchanged, chatbots no longer first (Task 7).

## File Structure

- Create `src/content/homeCopy.ts`, `src/content/homeCopy.test.ts`: all new home copy and metadata strings.
- Create `src/lib/leadForm.ts`, `src/lib/leadForm.test.ts`: form payload and guards.
- Create `src/components/HomeProblems.tsx`: the problem rows.
- Create `src/components/homeSections.test.ts`: source-text assertions for the home sections and page order.
- Create `src/staticSeo.test.ts`: assertions on `index.html`.
- Modify `src/components/hero/typingMachine.ts`, `HeroSection.tsx`; `src/components/HomeProcess.tsx`, `HomeServices.tsx`, `HomeLeadForm.tsx`, `HomeWhy.tsx`, `HomeFAQ.tsx`, `Footer.tsx`, `MenuOverlay.tsx`; `src/pages/Index.tsx`; `index.html`; `src/styles.test.ts` (two assertions); `.gitignore`.
- Regenerate `public/images/hero-typewriter.webp` and `hero-typewriter-600.webp`.

---

### Task 1: Copy module

**Files:**
- Create: `src/content/homeCopy.ts`, `src/content/homeCopy.test.ts`
- Modify: `.gitignore` (add `.superpowers/`)

**Interfaces:**
- Produces (all `as const` objects unless noted; string values are the spec's Page order and Appendix text verbatim):
  - `HERO: { label, title, lede, primaryCta, secondaryCta }`
  - `PROBLEMS: { label, aside, title, rows: { problem: string; solution: string }[], lastRow: string, cta: string }` where `solution` is the accusative noun phrase ("AI datu analīzi", "automatizāciju", "pielāgotu rīku", "platformu") and `aside` is "Četras situācijas, kas atkārtojas"
  - `STEPS: { label, title, items: { title: string; desc: string }[], cta: string }` with `cta` "Aprakstīt problēmu"
  - `FORM: { label, title, text, problemLabel, problemPlaceholder, emailLabel, nameLabel, nameHint, submit, sending, errorText, successTitle }`. `errorText` is the existing sentence from `HomeLeadForm.tsx` unchanged; `nameHint` is "(nav obligāts)"; `submit` "Nosūtīt problēmu"; `sending` "Sūta problēmu"; `successTitle` "Pieteikums saņemts"
  - `EXAMPLES: { label, aside, title, rows: { title: string; desc: string; to: string }[], alsoLabel: string, also: { label: string; to: string }[] }`. Row targets: `#konsultacija`, `/ai-platformu-izstrade`, `/datu-analize`. `also`: `/procesu-automatizacija`, `/dokumentu-automatizacija`, `/majaslapu-izstrade`. `aside` is "Piemēri"; `alsoLabel` "Arī:"
  - `FAQ: { question: string; answer: string }[]` (five items, below)
  - `META: { title, description, ogAlt, orgDescription }`
  - `FOOTER_TAGLINE: string` = "IT risinājumi uzņēmumiem. Rīga."

**Values not fixed by the spec:**
- `META.title` "IT risinājumi uzņēmumiem Latvijā | automatizacijas.lv"; `META.description` "Atnesiet problēmu, un mēs uzbūvējam risinājumu: pielāgotus biznesa rīkus, platformas un AI datu analīzi. Arī automatizācija un mājaslapas."; `META.ogAlt` "IT risinājumi uzņēmumiem Latvijā"; `META.orgDescription` "IT risinājumi uzņēmumiem Latvijā: pielāgoti biznesa rīki, platformu izstrāde, AI datu analīze, automatizācija un mājaslapas."
- `FAQ` questions, in order: "Kā sākt, ja nezinu, kāds risinājums man vajadzīgs?", "Ko jūs uzbūvējat?", "Kāpēc pielāgots rīks, ja ir gatavas programmas?", "Cik tas maksā?", "Kā sākt sadarbību ar automatizacijas.lv?". The last answer is the current one from `HomeFAQ.tsx` unchanged. The others are one to three plain sentences with no numbers; the price answer says the price depends on the task and a quote follows a short conversation.

- [ ] **Step 1: Create the branch and ignore the tooling folder.** Run `git checkout -b it-solutions-repositioning`; append `.superpowers/` under the `# tooling` block in `.gitignore`.

- [ ] **Step 2: Write the failing test** in `src/content/homeCopy.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { HERO, PROBLEMS, STEPS, FORM, EXAMPLES, FAQ, META, FOOTER_TAGLINE } from './homeCopy';

const strings = (v: unknown): string[] =>
  typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : [];
const ALL = strings({ HERO, PROBLEMS, STEPS, FORM, EXAMPLES, FAQ, META, FOOTER_TAGLINE });

describe('homeCopy', () => {
  it('hero says what the owner approved', () => {
    expect(HERO.label).toBe('IT risinājumi uzņēmumiem');
    expect(HERO.title).toBe('Atnesiet problēmu. Mēs uzbūvējam risinājumu.');
    expect(HERO.primaryCta).toBe('Aprakstīt problēmu');
    expect(HERO.secondaryCta).toBe('Paveiktie darbi');
  });
  it('has four problem rows and the catch-all row', () => {
    expect(PROBLEMS.rows.map((r) => r.solution)).toEqual(['AI datu analīzi', 'automatizāciju', 'pielāgotu rīku', 'platformu']);
    expect(PROBLEMS.lastRow).toBe('Nekas no šī neder? Aprakstiet savu, un mēs pateiksim, kas tai der.');
  });
  it('has three steps and the three lead examples in order', () => {
    expect(STEPS.items).toHaveLength(3);
    expect(EXAMPLES.rows.map((r) => r.title)).toEqual(['Pielāgoti biznesa rīki', 'Platformu izstrāde', 'AI datu analīze']);
    expect(EXAMPLES.rows[0].to).toBe('#konsultacija');
  });
  it('follows the copy rules', () => {
    for (const s of ALL) {
      expect(s).not.toMatch(/—/);
      expect(s).not.toMatch(/\p{Extended_Pictographic}/u);
      expect(s).not.toMatch(/Uzzināt vairāk/);
      expect(s).not.toMatch(/[%€]|stundas nedēļā|\d+\s*(dien|nedēļ|mēnes|min)/i);
    }
  });
  it('keeps metadata inside search limits and the FAQ at five questions', () => {
    expect(META.title.length).toBeLessThanOrEqual(60);
    expect(META.description.length).toBeLessThanOrEqual(155);
    expect(FAQ).toHaveLength(5);
  });
});
```

- [ ] **Step 3: Run `npx vitest run src/content/homeCopy.test.ts`.** Expected: FAIL, cannot resolve `./homeCopy`.
- [ ] **Step 4: Implement `src/content/homeCopy.ts`** with the exports above.
- [ ] **Step 5: Run the same command.** Expected: 5 passed.
- [ ] **Step 6: Commit** `feat: add home copy module for the IT solutions positioning`.

---

### Task 2: Lead form logic and component

**Files:**
- Create: `src/lib/leadForm.ts`, `src/lib/leadForm.test.ts`
- Modify: `src/components/HomeLeadForm.tsx`

**Interfaces:**
- Consumes: `FORM` from `@/content/homeCopy`; `browserAttribution` from `@/lib/attribution`; `trackFormSubmission` from `@/lib/analytics`.
- Produces in `leadForm.ts`:
  - `export const LEAD_FORM_ENDPOINT = 'https://formspree.io/f/xjgnzaoa'`
  - `export interface LeadValues { problem: string; email: string; name: string }`
  - `export interface LeadContext { pageUrl: string; landingPage: string; trafficSource: string }`
  - `export function buildLeadFormData(values: LeadValues, ctx: LeadContext): FormData`
  - `export function isLeadSendable(values: LeadValues): boolean`
  - `export function thanksText(name: string, email: string): string`

- [ ] **Step 1: Write the failing tests** in `src/lib/leadForm.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { LEAD_FORM_ENDPOINT, buildLeadFormData, isLeadSendable, thanksText } from './leadForm';

const ctx = { pageUrl: 'https://automatizacijas.lv/', landingPage: '/', trafficSource: 'google / organic' };

describe('leadForm', () => {
  it('posts to the live Formspree form', () => {
    expect(LEAD_FORM_ENDPOINT).toBe('https://formspree.io/f/xjgnzaoa');
  });
  it('builds the payload with trimmed values and attribution', () => {
    const fd = buildLeadFormData({ problem: '  Rēķini ar roku ', email: ' a@b.lv ', name: 'Jānis' }, ctx);
    expect(fd.get('problem')).toBe('Rēķini ar roku');
    expect(fd.get('email')).toBe('a@b.lv');
    expect(fd.get('name')).toBe('Jānis');
    expect(fd.get('_subject')).toBe('Konsultācijas pieteikums no sākumlapas');
    expect(fd.get('form_source')).toBe('Sākumlapas forma');
    expect(fd.get('page_url')).toBe(ctx.pageUrl);
    expect(fd.get('landing_page')).toBe('/');
    expect(fd.get('traffic_source')).toBe('google / organic');
  });
  it('does not post a blank name', () => {
    expect(buildLeadFormData({ problem: 'x', email: 'a@b.lv', name: '  ' }, ctx).has('name')).toBe(false);
  });
  it('refuses blank problem or e-mail', () => {
    expect(isLeadSendable({ problem: '   ', email: 'a@b.lv', name: '' })).toBe(false);
    expect(isLeadSendable({ problem: 'x', email: ' ', name: '' })).toBe(false);
    expect(isLeadSendable({ problem: 'x', email: 'a@b.lv', name: '' })).toBe(true);
  });
  it('thanks without a dangling comma when the name is empty', () => {
    expect(thanksText('', 'a@b.lv')).toBe('Paldies. Sazināsimies ar jums 24 stundu laikā uz a@b.lv.');
    expect(thanksText('Jānis', 'a@b.lv')).toBe('Paldies, Jānis. Sazināsimies ar jums 24 stundu laikā uz a@b.lv.');
  });
});
```

- [ ] **Step 2: Run `npx vitest run src/lib/leadForm.test.ts`.** Expected: FAIL, cannot resolve `./leadForm`.
- [ ] **Step 3: Implement `leadForm.ts`.** Plain functions over `FormData`; `isLeadSendable` trims both fields.
- [ ] **Step 4: Run the same command.** Expected: 5 passed.
- [ ] **Step 5: Rewrite `HomeLeadForm.tsx`** to the spec's form: keep `<section id="konsultacija" className="band band-ink">`, the left column (label, title, text from `FORM`, then the existing phone and e-mail block) and the right `.sheet`. Fields: a required `<textarea className="field">` named `problem`, a required e-mail input, an optional name input; the company and interest fields go away. Submit through `buildLeadFormData` to `LEAD_FORM_ENDPOINT`, guard with `isLeadSendable` before sending, keep `trackFormSubmission('home_lead_form')`, the `sending`/`sent`/`error` states and their layout, and show `thanksText`. Add to `homeSections.test.ts` (create it in this task with only this block; later tasks add blocks):

```ts
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
const read = (p: string) => readFileSync(p, 'utf8');

describe('HomeLeadForm', () => {
  const src = read('src/components/HomeLeadForm.tsx');
  it('is the target of the hero and example links', () => {
    expect(src).toContain('id="konsultacija"');
    expect(src).toContain('buildLeadFormData');
    expect(src).not.toMatch(/INTERESTS|lead-interest|lead-company/);
  });
});
```

- [ ] **Step 6: Run `npm test`, then `npm run lint`.** Expected: all pass, no lint errors.
- [ ] **Step 7: Commit** `feat: home lead form takes a problem sentence and an e-mail`.

---

### Task 3: Typewriter lines and hero

**Files:**
- Modify: `src/components/hero/typingMachine.ts:8-13`, `src/components/hero/HeroSection.tsx`, `src/components/hero/typingMachine.test.ts`
- Regenerate: `public/images/hero-typewriter.webp`, `public/images/hero-typewriter-600.webp`

**Interfaces:**
- Consumes: `HERO` from `@/content/homeCopy`; `HERO_LINES` from `./typingMachine`.
- Produces: `HERO_LINES` = `['Excel faili ar roku.', 'Atskaite gatava.', 'Kopēts ar roku.', 'Rīks to dara pats.']` (a problem, then its result, twice). `HeroSection` default export unchanged.

- [ ] **Step 1: Add the failing test** to `typingMachine.test.ts`:

```ts
describe('HERO_LINES', () => {
  it('types a problem, then its result, and fits the paper', () => {
    expect(HERO_LINES.slice(0, 2)).toEqual(['Excel faili ar roku.', 'Atskaite gatava.']);
    for (const l of HERO_LINES) {
      expect(l).toBe(l.normalize('NFC'));
      expect(l.endsWith('.')).toBe(true);
      expect(l.length).toBeLessThanOrEqual(22);
    }
  });
});
```

- [ ] **Step 2: Run `npx vitest run src/components/hero/typingMachine.test.ts`.** Expected: the new test FAILS, the others pass.
- [ ] **Step 3: Change `HERO_LINES`** to the four lines above (keep the NFC `map`).
- [ ] **Step 4: Update `HeroSection.tsx`:** label and `h1` from `HERO`; replace the "Kleen1 · līgums..." paragraph with `HERO.lede` (`className="m-0 mt-5 max-w-[34em] text-ink-muted"`; the Kleen1 case stays in `HomeCases`); primary CTA becomes `<a href="#konsultacija" className="btn btn-solid" onClick={() => trackCTAClick('aprakstit_problemu', 'hero')}>`; secondary stays `Link to="/portfolio"` with `HERO.secondaryCta`. Make `IMAGE_ALT` = `` `Rakstāmmašīna, kas raksta: ${HERO_LINES[0].replace(/\.$/, '').toLowerCase()}` ``.
- [ ] **Step 5: Add to `homeSections.test.ts`:**

```ts
describe('HeroSection', () => {
  const src = read('src/components/hero/HeroSection.tsx');
  it('uses the approved copy and points the main button at the form', () => {
    expect(src).toContain('HERO.title');
    expect(src).toContain('href="#konsultacija"');
    expect(src).toContain('HERO_LINES[0]');
    expect(src).not.toMatch(/Kleen1|AI automatizācija uzņēmumiem/);
  });
});
```

- [ ] **Step 6: Run `npm test`.** Expected: all pass.
- [ ] **Step 7: Regenerate the fallback images.** Terminal A: `npm run dev` (port 8080). Terminal B: `npm run hero:capture -- http://localhost:8080`. Expected output: `wrote public/images/hero-typewriter.webp and hero-typewriter-600.webp`. Open `public/images/hero-typewriter-600.webp` and confirm the paper shows "Excel faili ar roku." If the capture fails, report the error rather than editing the script.
- [ ] **Step 8: Commit** `feat: hero asks for the problem; typewriter types problem then result`.

---

### Task 4: Problem rows

**Files:**
- Create: `src/components/HomeProblems.tsx`
- Modify: `src/components/homeSections.test.ts`

**Interfaces:**
- Consumes: `PROBLEMS` from `@/content/homeCopy`; `Reveal` from `@/components/motion/Reveal`; `trackCTAClick`.
- Produces: `export default HomeProblems: React.FC` (no props).

- [ ] **Step 1: Add the failing test:**

```ts
describe('HomeProblems', () => {
  const src = read('src/components/HomeProblems.tsx');
  it('is an ink band of ruled rows read from the copy module', () => {
    expect(src).toContain('PROBLEMS.rows');
    expect(src).toContain('band band-ink');
    expect(src).toContain('border-ink-rule');
    expect(src).toContain('href="#konsultacija"');
    expect(src).not.toMatch(/font-bold|font-semibold|text-center/);
  });
});
```

- [ ] **Step 2: Run `npx vitest run src/components/homeSections.test.ts`.** Expected: FAIL, ENOENT for `HomeProblems.tsx`.
- [ ] **Step 3: Implement `HomeProblems`.** A `<section className="band band-ink" aria-labelledby="problems-title">` with a `.wrap`; a flex row of two `.label text-smoke` spans (`label`, `aside`); a left-aligned `h2.display-2` (`id="problems-title"`, `<Reveal text={PROBLEMS.title} />`); an `<ol>` whose items are hairline rows (`border-t border-ink-rule`) on a 12-column grid: mono number, the problem text, and on the right a `.label text-smoke` "Mēs uzbūvējam" over the `solution` in `text-ink-foreground`; a closing row with `lastRow` and the `btn btn-solid` anchor to `#konsultacija` (`trackCTAClick('aprakstit_problemu', 'home_problems')`). Rows come from one array only.
- [ ] **Step 4: Run the test file.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: add HomeProblems rows`.

---

### Task 5: Three steps

**Files:**
- Modify: `src/components/HomeProcess.tsx`, `src/styles.test.ts:72`, `src/components/homeSections.test.ts`

**Interfaces:**
- Consumes: `STEPS`; keeps `useScrollProgress`, `Reveal`, `Hex`.
- Produces: `HomeProcess` default export unchanged (no props).

- [ ] **Step 1: Add the failing test:**

```ts
describe('HomeProcess', () => {
  const src = read('src/components/HomeProcess.tsx');
  it('is the three-step soft mist band with no delivery times', () => {
    expect(src).toContain('STEPS.items');
    expect(src).toContain('bg-card');
    expect(src).not.toMatch(/bg-forest|čatbots|2-6|1-2/);
    expect(src).toContain('#konsultacija');
  });
});
```

- [ ] **Step 2: Run the test file.** Expected: the new test FAILS.
- [ ] **Step 3: Rework `HomeProcess.tsx`:** replace the local `steps` with `STEPS.items`; section becomes `band bg-card` with foreground colors (`text-muted-foreground` for labels and body, `border-border` rules, `Hex` colored `text-foreground`); grid `sm:grid-cols-3`; heading from `STEPS.title`; delete the paragraph about čatbot and automation durations and end with an `a.link` to `#konsultacija` labelled `STEPS.cta` (`trackCTAClick('aprakstit_problemu', 'home_process')`).
- [ ] **Step 4: Update `src/styles.test.ts:72`.** Change the assertion that `HomeProcess.tsx` contains `bg-forest` to `bg-card`, and the test title from "process is forest" to "process is a soft mist band". This follows the approved mockup.
- [ ] **Step 5: Run `npm test`.** Expected: all pass.
- [ ] **Step 6: Commit** `feat: home process becomes three steps on a soft mist band`.

---

### Task 6: Examples band

**Files:**
- Modify: `src/components/HomeServices.tsx`, `src/styles.test.ts:99`, `src/components/homeSections.test.ts`

**Interfaces:**
- Consumes: `EXAMPLES`; `Reveal`; `Link`.
- Produces: `HomeServices` default export unchanged (no props). It renders hash targets with `<a>` and route targets with `<Link>`.

- [ ] **Step 1: Add the failing test:**

```ts
describe('HomeServices (examples)', () => {
  const src = read('src/components/HomeServices.tsx');
  it('lists three lead examples on a white band and no longer lists chatbots', () => {
    expect(src).toContain('EXAMPLES.rows');
    expect(src).toContain('EXAMPLES.also');
    expect(src).not.toMatch(/chatbotu-izstrade|band-ink|ObjectVignette/);
  });
});
```

- [ ] **Step 2: Run the test file.** Expected: the new test FAILS.
- [ ] **Step 3: Rewrite `HomeServices.tsx`:** a plain white `.band` (no ink); label row (`label`, `aside`), left-aligned `h2.display-2`; three hairline rows (mono number, `.display-3` title, `text-muted-foreground` description) each wrapped as a link to its `to`; then a smaller line with `alsoLabel` and the `also` links using `.link`. Remove the hover state and the vignette logic.
- [ ] **Step 4: Update `src/styles.test.ts:99`.** Drop the assertion that `HomeServices.tsx` contains `ObjectVignette` (the wireframe objects stay in `HomeBlueprint` and `PageHero`, lines 100-101 still assert them).
- [ ] **Step 5: Run `npm test`.** Expected: all pass.
- [ ] **Step 6: Commit** `feat: services band becomes three lead examples`.

---

### Task 7: Page order, menu, footer

**Files:**
- Modify: `src/pages/Index.tsx` (JSX order), `src/components/MenuOverlay.tsx:19-28`, `src/components/Footer.tsx:37`, `src/components/homeSections.test.ts`

**Interfaces:**
- Consumes: `FOOTER_TAGLINE`; `HomeProblems` default export.
- Produces: `SERVICE_ROUTES` with the same eight targets, in this order: `/ai-platformu-izstrade`, `/datu-analize`, `/procesu-automatizacija`, `/dokumentu-automatizacija`, `/gramatvedibas-automatizacija`, `/majaslapu-izstrade`, `/ai-darbinieki`, `/chatbotu-izstrade`.

- [ ] **Step 1: Add the failing tests:**

```ts
describe('home page order', () => {
  const src = read('src/pages/Index.tsx');
  const order = [...src.matchAll(/<(Hero|Home)(\w*) \/>/g)].map((m) => m[1] + m[2]);
  it('is hero, problems, steps, form, examples, then the kept sections', () => {
    expect(order).toEqual(['HeroSection', 'HomeProblems', 'HomeProcess', 'HomeLeadForm', 'HomeServices', 'HomeBlueprint', 'HomeCases', 'HomeWhy', 'HomeIndustries', 'HomeClients', 'HomeFAQ']);
  });
});

describe('menu and footer', () => {
  it('keeps every service route, with chatbots last', () => {
    // read as text: importing MenuOverlay.tsx would pull React Router and analytics into the node test
    const block = read('src/components/MenuOverlay.tsx').match(/export const SERVICE_ROUTES = \[([\s\S]*?)\];/)![1];
    const to = [...block.matchAll(/to: '([^']+)'/g)].map((m) => m[1]);
    expect([...to].sort()).toEqual(['/ai-darbinieki', '/ai-platformu-izstrade', '/chatbotu-izstrade', '/datu-analize', '/dokumentu-automatizacija', '/gramatvedibas-automatizacija', '/majaslapu-izstrade', '/procesu-automatizacija']);
    expect(to[to.length - 1]).toBe('/chatbotu-izstrade');
  });
  it('footer tagline comes from the copy module', () => {
    expect(read('src/components/Footer.tsx')).toContain('FOOTER_TAGLINE');
  });
});
```

(`Index.tsx` renders `<HeroSection />` etc.; adjust the regex only if the final JSX differs, keeping the asserted order.)

- [ ] **Step 2: Run the test file.** Expected: both new blocks FAIL.
- [ ] **Step 3: Implement:** import and place `HomeProblems` in `Index.tsx` in the asserted order; reorder `SERVICE_ROUTES`; replace the Footer sentence with `{FOOTER_TAGLINE}`.
- [ ] **Step 4: Run `npm test`.** Expected: all pass.
- [ ] **Step 5: Commit** `feat: reorder home sections, menu services and footer tagline`.

---

### Task 8: Kept sections and FAQ

**Files:**
- Modify: `src/components/HomeWhy.tsx`, `src/components/HomeFAQ.tsx`, `src/pages/Index.tsx` (faqSchema), `src/components/homeSections.test.ts`
- Audit (read, edit only if it frames the firm as automation only): `HomeBlueprint.tsx`, `HomeCases.tsx`, `HomeIndustries.tsx`, `HomeClients.tsx`

**Interfaces:**
- Consumes: `FAQ`.
- Produces: `HomeFAQ` and `faqSchema` both built from `FAQ`.

- [ ] **Step 1: Add the failing tests:**

```ts
describe('kept sections', () => {
  it('has no unverified numbers on the home page', () => {
    for (const f of ['HomeWhy', 'HomeFAQ', 'HomeProcess', 'HomeServices', 'HomeProblems']) {
      expect(read(`src/components/${f}.tsx`)).not.toMatch(/15-25|60%|€299|stundas nedēļā/);
    }
    expect(read('src/pages/Index.tsx')).not.toMatch(/15-25|€299/);
  });
  it('shows and publishes the same FAQ list', () => {
    expect(read('src/components/HomeFAQ.tsx')).toContain('FAQ');
    expect(read('src/pages/Index.tsx')).toMatch(/FAQ\.map/);
    expect(read('src/components/HomeWhy.tsx')).toContain('panel-sand');
  });
});
```

- [ ] **Step 2: Run the test file.** Expected: both FAIL.
- [ ] **Step 3: Implement:** `HomeFAQ` maps `FAQ`; `faqSchema.mainEntity` is `FAQ.map(...)` into `Question`/`Answer` objects. Rewrite `HomeWhy` copy to IT-solutions framing: keep the sand panel, the heading and the three-paragraph shape, remove both numeric claims, and say plainly what the studio builds; plain-text copy only, no new numbers. Read the four audit files and reword any sentence that says the firm only does AI automation; leave anything that is just a case or client name.
- [ ] **Step 4: Run `npm test`.** Expected: all pass.
- [ ] **Step 5: Commit** `feat: reframe kept home sections, FAQ shared with its schema`.

---

### Task 9: Metadata and static structured data

**Files:**
- Modify: `src/pages/Index.tsx` (Helmet, `organizationSchema`), `index.html`
- Create: `src/staticSeo.test.ts`

**Interfaces:**
- Consumes: `META`.
- Produces: `index.html` JSON-LD blocks that parse as JSON and agree with `META`.

- [ ] **Step 1: Write the failing test** `src/staticSeo.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { META } from './content/homeCopy';

const html = readFileSync('index.html', 'utf8');
const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const type = (t: string) => blocks.find((b) => b['@type'] === t);
const offerNames = (b: any) => b.hasOfferCatalog.itemListElement.map((o: any) => o.itemOffered.name);

describe('index.html', () => {
  it('uses the new title', () => {
    expect(html).toContain(`<title>${META.title}</title>`);
  });
  it('describes an IT solutions firm in every entity block', () => {
    const org = type('Organization');
    expect(org.description).toBe(META.orgDescription);
    expect(org.alternateName).toBeUndefined();
    expect(type('WebSite').description).toBe(META.orgDescription);
    expect(type('ProfessionalService').description).toBe(META.orgDescription);
  });
  it('lists the lead offers first and keeps chatbots', () => {
    for (const b of [type('Organization'), type('ProfessionalService')]) {
      expect(offerNames(b).slice(0, 3)).toEqual(['Pielāgoti biznesa rīki', 'Platformu izstrāde', 'AI datu analīze']);
      expect(offerNames(b)).toContain('AI Čatboti');
    }
    expect(type('ProfessionalService').knowsAbout.slice(0, 3)).toEqual(['Pielāgoti biznesa rīki', 'Platformu izstrāde', 'AI datu analīze']);
  });
});
```

- [ ] **Step 2: Run `npx vitest run src/staticSeo.test.ts`.** Expected: FAIL on the title and descriptions.
- [ ] **Step 3: Edit `index.html`:** `<title>` to `META.title`; remove `alternateName`; set the three `description` fields to `META.orgDescription`; rename the catalogs "AI Services" and "AI Pakalpojumi" to "IT services" and "IT pakalpojumi"; insert the three lead offers (with a one-line plain description each, no numbers) before the existing offers in both catalogs; set `knowsAbout` to `["Pielāgoti biznesa rīki", "Platformu izstrāde", "AI datu analīze", "Procesu automatizācija", "Mākslīgais intelekts", "Čatboti", "Web izstrāde"]`.
- [ ] **Step 4: Update `Index.tsx`:** every Helmet title, description, og and twitter field reads from `META` (`og:image:alt` from `META.ogAlt`); `organizationSchema.description` is `META.orgDescription`.
- [ ] **Step 5: Run `npm test`.** Expected: all pass.
- [ ] **Step 6: Commit** `feat: IT solutions metadata and structured data`.

---

### Task 10: Whole-site verification

**Files:** none (report only; fix regressions in the owning task's files).

- [ ] **Step 1: Run `npm test && npm run lint`.** Expected: all tests pass, no lint errors.
- [ ] **Step 2: Run `npm run build`.** Expected: ends with `prerendered N routes` and no error.
- [ ] **Step 3: Run `npm run check:hydration`.** Expected: exits 0.
- [ ] **Step 4: Look at it.** `npm run preview`, open the home page at 1280 px and 390 px wide and compare each band with the approved mockup (hero, problems, steps, form, examples). Confirm `/#konsultacija` and the hero button both scroll to the form, and that `/chatbotu-izstrade` and the other service pages still load.
- [ ] **Step 5: Send a labelled test submission** through the local page and confirm it arrives in the Formspree form `xjgnzaoa` (only with the owner watching the form).
- [ ] **Step 6: Report to the owner.** Include the problem-row wording for review and the open items (delivery time, a "pielāgoti rīki" page). Do not deploy anything without asking; a preview alias is public, production needs "publisho".
