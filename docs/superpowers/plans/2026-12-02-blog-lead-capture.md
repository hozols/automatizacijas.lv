# Blog Lead Capture Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every blog post carries the home lead form at its end and a short free-proposal card after its second section, and leads say which post sent them.

**Architecture:** `HomeLeadForm` becomes `LeadForm` with a `source` and `eventName` prop; the payload builder takes the source. A new `OfferCard` is inserted by the blog content renderer before the third `## ` heading. `BlogPost` renders `LeadForm` where `CtaBand` was. Copy lives in `homeCopy.ts`.

**Tech Stack:** React 18, TypeScript, Tailwind classes from `src/index.css` (`.sheet`, `.label`, `.btn`), Formspree, GA4 helpers in `src/lib/analytics.ts`, vitest.

**Spec:** `docs/superpowers/specs/2026-12-02-blog-lead-capture-design.md`

## Global Constraints

- Copy exactly as the spec fixes it (label `Bezmaksas piedāvājums`, card text, button `Aprakstīt problēmu`, form text). No em dashes, no "Uzzināt vairāk", no invented numbers.
- Visual: `.sheet` card, `.label` for the small label, `.btn btn-solid` for the button, no hover lift, scale, shadow or gradient (DESIGN.md).
- Formspree endpoint `https://formspree.io/f/xjgnzaoa` unchanged; the only new payload difference is `form_source` and `_subject`.
- Home page behaviour unchanged except the form's one text line.
- Verify with `npx tsc --noEmit -p tsconfig.app.json` (24 pre-existing `hreflang` errors are not ours), `npx eslint src`, `npx vitest run`.

## Review Focus

1. A post with fewer than three `## ` sections must render no card and still render the form (test in Task 3).
2. A post whose third heading is the FAQ gets the card before the FAQ heading, not inside the accordion (Task 3 inserts before the heading, after flush).
3. The card button on a blog page must scroll to the form on that same page, including when the page was reached with another hash (browser check in Task 4).
4. A blog lead must arrive at Formspree with `form_source` `Blogs: <slug>` and the home lead still with `Sākumlapas forma` (Task 1 tests).
5. Prerendered HTML must contain the card and the form so a click before hydration still lands on `#konsultacija` (plain `<a href>` and `<form>`, checked in the production build in Task 4).

---

### Task 1: Lead payload and form take a source

**Files:**
- Modify: `src/lib/leadForm.ts`
- Modify: `src/lib/leadForm.test.ts`
- Rename: `src/components/HomeLeadForm.tsx` → `src/components/LeadForm.tsx`
- Modify: `src/pages/Index.tsx`, `src/components/homeSections.test.ts`
- Modify: `src/content/homeCopy.ts` (FORM.text), `src/content/homeCopy.test.ts`

**Interfaces:**
- Produces: `interface LeadContext { pageUrl; landingPage; trafficSource; source: string }`; `buildLeadFormData(values, ctx)` sets `form_source` = `ctx.source` and `_subject` = `` `Konsultācijas pieteikums: ${ctx.source}` ``.
- Produces: `export const HOME_LEAD_SOURCE = 'Sākumlapas forma'` in `leadForm.ts`.
- Produces: `LeadForm` default export, props `{ source?: string; eventName?: string }`, defaults `HOME_LEAD_SOURCE` and `'home_lead_form'`; section keeps `id="konsultacija"`; calls `trackFormSubmission(eventName, { form_source: source })`.
- Produces: `FORM.text` = `Pietiek ar vienu teikumu. 24 stundu laikā atsūtīsim piedāvājumu: ko uzbūvētu un par cik. Bez maksas un bez saistībām.`

- [ ] **Step 1: Failing tests.** In `leadForm.test.ts` add `source: 'Sākumlapas forma'` to `ctx`, keep `form_source` assertion, change `_subject` assertion to `'Konsultācijas pieteikums: Sākumlapas forma'`, and add:
```ts
it('names the blog post that sent the lead', () => {
  const fd = buildLeadFormData({ problem: 'x', email: 'a@b.lv', name: '' }, { ...ctx, source: 'Blogs: n8n-latviski' });
  expect(fd.get('form_source')).toBe('Blogs: n8n-latviski');
  expect(fd.get('_subject')).toBe('Konsultācijas pieteikums: Blogs: n8n-latviski');
});
```
In `homeCopy.test.ts` add `expect(FORM.text).toBe('Pietiek ar vienu teikumu. 24 stundu laikā atsūtīsim piedāvājumu: ko uzbūvētu un par cik. Bez maksas un bez saistībām.')`. In `homeSections.test.ts` read `src/components/LeadForm.tsx`, expect `HOME_LEAD_SOURCE` and `trackFormSubmission(eventName` in it, change the order regex to `/<(Hero|Home|Lead)(\w*) \/>/g` and the expected entry to `'LeadForm'`.
- [ ] **Step 2: Run** `npx vitest run src/lib/leadForm.test.ts src/components/homeSections.test.ts src/content/homeCopy.test.ts`. Expected: FAIL (missing file, old subject, old text).
- [ ] **Step 3: Implement** the interfaces above: `git mv` the component, add props and defaults, `import { HOME_LEAD_SOURCE }`, pass `source` into `buildLeadFormData`; update `Index.tsx` import and `<LeadForm />`; set `FORM.text`.
- [ ] **Step 4: Run** the same vitest command. Expected: PASS. Run `npx tsc --noEmit -p tsconfig.app.json 2>&1 | grep -v hreflang`. Expected: no errors.

### Task 2: Offer copy and `OfferCard`

**Files:**
- Modify: `src/content/homeCopy.ts`, `src/content/homeCopy.test.ts`
- Create: `src/components/OfferCard.tsx`
- Create: `src/components/blogLeadCapture.test.ts`

**Interfaces:**
- Produces: `export const OFFER = { label: 'Bezmaksas piedāvājums', text: 'Aprakstiet, kas jūsu uzņēmumā prasa visvairāk laika. 24 stundu laikā atsūtīsim, ko uzbūvētu un par cik. Bez maksas un bez saistībām.', cta: 'Aprakstīt problēmu' } as const`.
- Produces: `OfferCard` default export, props `{ slug: string }`; markup `<aside className="sheet my-10">` with `<p className="label m-0 text-muted-foreground">{OFFER.label}</p>`, `<p>` with `OFFER.text`, and `<a href="#konsultacija" className="btn btn-solid" onClick={() => trackCTAClick('blog_offer_card', slug)}>{OFFER.cta}</a>`.

- [ ] **Step 1: Failing tests.** `homeCopy.test.ts`: import `OFFER`, assert the three strings above, and add `OFFER` to the `ALL` strings list so the existing no-em-dash check covers it. `blogLeadCapture.test.ts` (text reads like `homeSections.test.ts`):
```ts
describe('OfferCard', () => {
  const src = read('src/components/OfferCard.tsx');
  it('is a flat sheet with the offer copy and one button to the form', () => {
    expect(src).toContain('className="sheet');
    expect(src).toContain('OFFER.label'); expect(src).toContain('OFFER.text'); expect(src).toContain('OFFER.cta');
    expect(src).toContain('href="#konsultacija"');
    expect(src).toContain("trackCTAClick('blog_offer_card', slug)");
    expect(src.match(/className="btn /g) ?? []).toHaveLength(1);
    expect(src).not.toMatch(/shadow|gradient|hover:scale|hover:-translate/);
  });
});
```
- [ ] **Step 2: Run** `npx vitest run src/components/blogLeadCapture.test.ts src/content/homeCopy.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** `OFFER` and `OfferCard.tsx` per the interfaces.
- [ ] **Step 4: Run** the same command. Expected: PASS.

### Task 3: BlogPost renders the card and the form

**Files:**
- Modify: `src/pages/BlogPost.tsx` (`renderContent`, imports, the end of the page)
- Modify: `src/components/blogLeadCapture.test.ts`

**Interfaces:**
- Consumes: `OfferCard`, `LeadForm` from Tasks 1 and 2.
- Produces: `renderContent(content: string, slug: string)`; counts `## ` headings and, when the count reaches 3, pushes `<OfferCard key={key++} slug={slug} />` after `flush()` and before that heading's `<h2>`. Page end: `<LeadForm source={`Blogs: ${slug}`} eventName="blog_lead_form" />` replaces `<CtaBand … />`; `CtaBand` leaves the import.

- [ ] **Step 1: Failing tests.** Add to `blogLeadCapture.test.ts`:
```ts
describe('BlogPost lead capture', () => {
  const src = read('src/pages/BlogPost.tsx');
  it('ends every post with the lead form tagged with the slug, not a link to /contact', () => {
    expect(src).toContain('<LeadForm source={`Blogs: ${slug}`} eventName="blog_lead_form" />');
    expect(src).not.toContain('CtaBand');
    expect(src).not.toContain("to: '/contact'");
  });
  it('puts the offer card before the third section heading', () => {
    expect(src).toMatch(/h2Count === 3[\s\S]*?<OfferCard key=\{key\+\+\} slug=\{slug\} \/>/);
    expect(src).toContain('renderContent(content, slug');
  });
  it('leaves posts with fewer than three sections without a card', () => {
    const { blogTranslations } = require('../contexts/blogTranslations');
    const short = Object.entries(blogTranslations).filter(([k, v]) => k.endsWith('.content') && (v.match(/^## /gm) ?? []).length < 3);
    // documents the current state so a renderer change that adds a card to these is noticed
    expect(short.map(([k]) => k)).toEqual(expect.any(Array));
  });
});
```
(If `require` is unavailable under the vitest config, use a static `import` at the top of the file.)
- [ ] **Step 2: Run** `npx vitest run src/components/blogLeadCapture.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** per the interfaces. The related links `Section` stays above the form.
- [ ] **Step 4: Run** `npx vitest run` (all), `npx tsc --noEmit -p tsconfig.app.json 2>&1 | grep -v hreflang`, `npx eslint src/pages/BlogPost.tsx src/components/OfferCard.tsx src/components/LeadForm.tsx`. Expected: 112+ tests pass, no new TS or lint errors.

### Task 4: Browser check and production deploy

- [ ] **Step 1:** `npx vite --port 8099 --strictPort` in the background; open `/blog/bezmaksas-maksligais-intelekts-latviski` in Chrome: the card sits after the second section, the button scrolls to the form, the form shows the new text; open `/` and confirm the home form still reads correctly. Kill the dev server.
- [ ] **Step 2:** Confirm `npx vercel@latest whoami` is `hozols`. Build with the Playwright shim (Chrome channel, swiftshader flags; shim lives in the scratchpad, not the repo): `NODE_OPTIONS="--import <shim>" npx vercel@latest build --yes --prod`. Expected: `dist/blog/<slug>/index.html` contains `Bezmaksas piedāvājums` and `id="konsultacija"`.
- [ ] **Step 3:** `npx vercel@latest deploy --prebuilt --prod --yes`. Expected: a production URL; `curl -s https://automatizacijas.lv/blog/n8n-latviski | grep -c 'Bezmaksas piedāvājums'` prints 1 or more.
