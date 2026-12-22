# Home page repositioning: from "AI automation" to "IT solutions for business"

Date: 2026-10-30. Status: draft for the owner's approval. Nothing here is built.
The owner has seen and liked a full-page visual mockup of this design (the
copy and band order are in the appendix); the document itself is not yet approved.

## Intent and why

automatizacijas.lv presents itself as an AI automation firm. The owner says the
business is actually an IT solutions studio and automation is one part of it.
Visitors who need a website, a custom business tool, a platform or AI data
analysis do not see themselves on the page, although those requests are what
clients ask for most. The owner wants more enquiries for **custom business
tools, platform development and AI data analysis**, and says nobody really
needs chatbots.

A second observation from the owner: many visitors do not know which solution
fits them. So the page must lead with the visitor's **problem**, not with a
list of solution types, and only then say what gets built.

Inspiration is kairolab.ai (an AI product lab, seen 2026-10-30): one offer
("you bring the problem, we ship the solution"), a three step process that
removes objections, a one-sentence call to action, and a table-style product
mock instead of icons. Take the structure and the plain wording. Do **not**
take its look: dark background, neon green accent, glow, stacked offset cards,
heavy 800 weight headlines. That look is the "generated" look the owner
rejected in 2026-09 (see DESIGN.md).

## Goals

1. A visitor who cannot name their solution recognises their own situation
   within the first screens and reaches a contact path.
2. The home page, navigation and search metadata describe an IT solutions
   studio. Custom business tools, platform development and AI data analysis
   are the lead lines; automation and websites are present but secondary.
3. One clear offer on the home page: bring a problem, we build the solution.

## Non-goals

- No new visual identity. DESIGN.md governs everything visual.
- No domain or company name change now. The owner decided the domain stays and
  will be revisited later. Do not hard-code assumptions that block a later
  rename (keep the brand name in one place where it already is).
- No page deletions, no URL changes, no redirects. The chatbot, automation,
  accounting and website pages stay live.
- This pass covers the home page, the menu, home-page metadata and structured
  data, and the home lead form. Rewriting each service page is a later pass.

## Anti-goals (a failure even if it works)

- The page looks like a template: dark SaaS, glow, pills, icon cards, centered
  section headers, entrance animations.
- Invented numbers, clients, results or delivery times. Copy rules in
  DESIGN.md apply: plain verbs, sentence case, no em dashes, no emoji.
- A quiz or interactive chooser. The owner looked at one ("tick what applies")
  and chose the plain list instead.
- Forcing the visitor to pick a service before they can describe a problem.

## What the owner decided

- Home page follows option **B**: hero "Atnesiet problēmu. Mēs uzbūvējam
  risinājumu.", a three step explanation, then a one-sentence ask.
- Directly after the hero comes a **problem section in layout C1**: hairline
  rows, the problem in the client's words on the left, what we build on the
  right, and a last row "Nekas no šī neder? Aprakstiet savu, un mēs pateiksim,
  kas tai der."
- Hero label changes from "AI automatizācija uzņēmumiem" to "IT risinājumi
  uzņēmumiem".
- Domain stays.

## Page order (home)

1. **Hero.** Label, h1, short lede, solid button "Aprakstīt problēmu" (anchors
   to the form, `#konsultacija`), line button "Skatīt paveiktos darbus"
   (`/portfolio`). Keep the existing paper and typewriter hero language.
2. **Problem rows (C1).** Four to five rows. Placeholder wording used in the
   mockups, to be replaced by the owner's real client phrasing:
   - Dati ir izkaisīti pa Excel failiem, un neviens neredz kopainu. → AI datu analīze
   - Komanda katru dienu ar roku pārkopē vienus un tos pašus datus no vienas sistēmas uz otru. → automatizācija
   - Gatavā programma der pusei mūsu darba, pārējo darām e-pastos un tabulās. → pielāgots rīks
   - Klientiem vai partneriem vajag savu piekļuvi, bet mums nav, ko viņiem dot. → platforma
3. **Three steps.** Pastāstiet, kas traucē / Mēs to uzbūvējam / Saņemat
   strādājošu risinājumu. Draft lines are in the appendix.
4. **Lead form.** Replaces the current form's long field list. The mockup showed
   one field, but a reply needs a contact, so this is the builder's baseline,
   marked as a call of the author: one text field for the problem sentence plus
   e-mail, name optional. Posts to the existing Formspree form `xjgnzaoa`,
   keeps `page_url`, landing page and traffic source fields, keeps tracking via
   `trackFormSubmission`. The current "interest" select is automation heavy and
   goes away or is replaced by the new line names.
5. **Services as examples.** Lead with custom business tools, platform
   development, AI data analysis. A smaller "Arī" line for process and document
   automation and websites. Chatbots are removed from the home page and from
   the menu's top block; the chatbot page stays reachable (services index,
   footer).
6. **Remaining sections** (cases, why, industries, clients, FAQ). Keep what
   still fits, drop or reword anything that frames the firm as automation only.

## Constraints

- DESIGN.md and `src/styles.test.ts` (fails the build on `font-bold` and
  `font-semibold`). Reuse `src/components/page/index.tsx` (`RuledList`,
  `Steps`, `Faq`, `CheckList`) and `.sheet`, `.band`, `.btn` classes.
- The site is prerendered and Helmet blocks must keep working. The Organization
  JSON-LD and the FAQPage JSON-LD stay valid.
- Forms: Formspree id `xjgnzaoa`. A labelled test submission through the live
  page proves delivery.
- Deploys: production only from the CLI, prebuilt, and only after the owner says
  "publisho". Previews go to the public alias `automatizacijas-preview.vercel.app`.
- The menu lives in `src/components/MenuOverlay.tsx` (lists at the top of the
  file). Home sections are composed in `src/pages/Index.tsx`.

## SEO and metadata

- Change the title, meta description, og and twitter tags and the Organization
  description from "AI automatizācija uzņēmumiem Latvijā" wording to the IT
  solutions wording.
- The old positioning also lives in shared places that every page renders, and
  these are in scope because they would contradict the new home page:
  the Footer tagline ("AI automatizācija uzņēmumiem Latvijā. Rīga."), the
  fallback `<title>` in `index.html`, and the static JSON-LD in `index.html`
  (an Organization block with `alternateName: "AI Automatizācija"`, an
  OfferCatalog, and a ProfessionalService block with `knowsAbout`). The
  Organization data in `Index.tsx` is a separate block; keep all of them
  consistent. Reorder the OfferCatalog so the lead lines come first, but keep
  chatbots listed because their page stays live.
- The FAQ schema is chatbot and automation heavy. Replace it with problem-led
  questions. It currently contains claims that conflict with the "no invented
  numbers" rule: "klienti vidēji ietaupa 15-25 stundas nedēļā katram darbiniekam"
  and "no €299 mēnesī". Remove or verify with the owner before keeping. The
  same unverified numbers appear in `HomeWhy` ("15-25 stundas nedēļā",
  "līdz pat 60%"); the same rule applies.
- `SEO-REPORT-2026-02-17.md` found about two ranking keywords and roughly three
  visits a month, so there is little ranking to lose, but that data is eight
  months old and should not be treated as current.

## Calls made by the author (the owner may overrule)

- The lead form has two required fields (the problem sentence and e-mail) and
  an optional name, not one field, because a reply needs a contact.
- Chatbots leave the home page and the top of the menu but their page stays.
- Identity statements in the Footer and `index.html` are in scope (see SEO).
- The problem rows live in one editable data array, so replacing the
  placeholder wording is a one-file change.
- Unverified numbers are removed from the home page and its structured data
  unless the owner confirms a source.

## Left to the builder

- Which of the seven existing wireframe objects and captions fit the new
  message, and whether the typewriter hero scene still reads well with "IT
  risinājumi". Stay inside DESIGN.md; propose, do not invent new object art.
- Exact wording of lede, step lines and button labels, within the copy rules.
- Whether to audit `HomeBlueprint`, `HomeWhy`, `HomeIndustries`, `HomeClients`
  for automation-only phrasing and reword them.
- Menu ordering inside the services list so that the three lead lines come first.

## Owner decisions on the open items (approved 2026-10-30)

Approved by the owner with these defaults:

- **Problem sentences.** The author writes them from what the owner described.
  The owner reviews that copy before anything goes to production. The rows live
  in one data array so wording is a one-file change.
- **"Pielāgoti biznesa rīki".** No new page in this pass. The line links to the
  lead form (`#konsultacija`). A dedicated page is a later step.

Still open, not blocking this pass:

- Whether to state a delivery time (see next item). None is stated for now.
- Whether to state a delivery time. kairolab.ai promises 30 days; nothing is
  promised here until the owner gives a number they can stand behind.
- The role of websites and process automation in the new picture (shown as a
  secondary "Arī" line for now).

## Appendix: draft copy and band order (as in the approved mockup)

Band rhythm: header and hero ink, problem rows ink, steps soft mist, lead form
ink with a white `.sheet`, examples white, kept sections as they are, footer ink.
The big grey wordmark "automatizacijas.lv" under the hero stays (domain stays).

- **Hero.** Label "IT risinājumi uzņēmumiem". H1 "Atnesiet problēmu. Mēs
  uzbūvējam risinājumu." Lede "Viens process, kas jūsu komandai atņem visvairāk
  laika. Mēs uzbūvējam rīku, platformu vai analīzi, kas to novērš." Buttons
  "Aprakstīt problēmu" (solid) and "Paveiktie darbi" (line). The typewriter
  scene stays; the paper text is meant to type a problem ("Excel faili ar
  roku.") and then the result ("Atskaite gatava."), replacing "Rēķini
  apstrādāti." Look at `useTypingLoop.ts` for how the text is driven.
- **Problems.** Label "Kas jums traucē?", h2 "Atpazīstat kaut ko no šī?". Rows as
  listed under Page order, each with the mono label "Mēs uzbūvējam" and the
  solution name. Last row "Nekas no šī neder? Aprakstiet savu, un mēs pateiksim,
  kas tai der." with the solid button "Aprakstīt problēmu".
- **Steps.** Label "Kā tas notiek", h2 "Viena saruna, un tad mēs būvējam."
  01 "Pastāstiet, kas traucē": "Viena saruna. Bez konkursa un garas anketas."
  02 "Mēs to uzbūvējam": "Kopā izlemjam, vai tas ir rīks, platforma vai analīze."
  03 "Saņemat strādājošu risinājumu": "Ne prototipu, bet rīku, ko komanda lieto
  no pirmās dienas."
- **Form.** Label "Konsultācija", h2 "Kas jūsu uzņēmumā ēd visvairāk laika?",
  text "Pietiek ar vienu teikumu. Atbildēsim 24 stundu laikā un pateiksim, kas
  tam der." Fields: "Kas jums traucē?" (placeholder "Piemēram, rēķinus katru
  dienu ievadām ar roku"), "E-pasts", "Vārds (nav obligāts)". Button "Nosūtīt
  problēmu". Phone and e-mail stay under the text as now.
- **Examples.** Label "Ko mēs uzbūvējam", h2 "Tas, ko parasti uzbūvējam."
  01 Pielāgoti biznesa rīki: "Iekšējie rīki jūsu procesiem, kādus neviena gatava
  programma nepiedāvā." 02 Platformu izstrāde: "Klientu un darbinieku platformas
  ar AI, uzbūvētas pēc jūsu vajadzībām." 03 AI datu analīze: "Atskaites,
  tendences un prognozes no datiem, kas jums jau ir." Then a smaller line
  "Arī: procesu automatizācija, dokumentu automatizācija, mājaslapas" with links.
- **Footer tagline.** "IT risinājumi uzņēmumiem. Rīga."
