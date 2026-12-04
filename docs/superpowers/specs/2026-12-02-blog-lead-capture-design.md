# Blog lead capture: the free proposal in every article

## Intent

Clarity, last 30 days: 269 sessions, 1.01 pages per session, one "Contact
us" event. The traffic lands on blog posts (the free AI tools list alone
has 46 views, more than the home page) and leaves. The only offer on a
post is the black CTA band after the FAQ, which links to /contact. Most
readers never reach it, and the ones who do get a second page before a
form.

The lead is a submitted form with a problem described. The offer that
earns it: we prepare a proposal for free, you commit to nothing.

## Goals

- Every blog post carries the lead form itself, not a link to one.
- The reader hears the offer before the end of the article.
- Leads from posts can be told apart from home page leads.

## Non-goals

- Per-post tailored copy (next step, once Clarity shows the card is used).
- Newsletter, downloads, or any lighter conversion than the form.
- Changes to the Formspree endpoint or the lead fields beyond the source.

## Anti-goals

- A popup, sticky bar, or anything that interrupts reading.
- A second visual language: the card is a `.sheet`, the form is the one
  from the home page, the copy follows DESIGN.md (plain verbs, no
  "Uzzināt vairāk", no invented numbers).

## Approaches considered

1. Form at the end of every post. Seen only by the ~30% who finish.
2. Form at the end plus a short card after the second section, where
   roughly 60% of readers still are. **Chosen.**
3. As 2, with a hand-written first sentence for the top five posts.
   Deferred: do it when the card has data behind it.

## Design

**The offer, in words (my proposal, edit freely):**

- Label: `Bezmaksas piedāvājums`
- Card text: `Aprakstiet, kas jūsu uzņēmumā prasa visvairāk laika.
  24 stundu laikā atsūtīsim, ko uzbūvētu un par cik. Bez maksas un bez
  saistībām.`
- Card button: `Aprakstīt problēmu` (links to `#konsultacija` on the same
  page).
- Form text, replacing the current "Pietiek ar vienu teikumu…" line on
  the home page too, since the component is shared: `Pietiek ar vienu
  teikumu. 24 stundu laikā atsūtīsim piedāvājumu: ko uzbūvētu un par
  cik. Bez maksas un bez saistībām.`

**Where it sits in a post:**

```
h1, meta line
TOC | section 1
    | section 2
    | ┌ sheet ───────────────────────────────┐
    | │ BEZMAKSAS PIEDĀVĀJUMS                │
    | │ Aprakstiet, kas … Bez saistībām.     │
    | │                  [Aprakstīt problēmu]│
    | └──────────────────────────────────────┘
    | section 3 … FAQ (accordion)
    | Atpakaļ uz blogu
Saistītie pakalpojumi (where defined)
Lead form band (ink), id="konsultacija"      <- replaces the CTA band
```

The card goes after the second `## ` section's content, before the
third heading. Posts with fewer than three sections get no card, only
the form. The card is rendered by `BlogPost`'s content renderer, so all
30 posts get it with no content edits.

**Parts:**

- `HomeLeadForm` becomes `LeadForm` with props for `source` (the
  `form_source` field and the GA4 event name) and optional copy
  overrides; the home page keeps rendering it as today. Blog posts pass
  `source: "Blogs: <slug>"` so leads say which article sent them.
- A small `OfferCard` component (label, text, button) used by the blog
  renderer; the button is a plain `<a href="#konsultacija">` with
  `trackCTAClick('blog_offer_card', slug)`.
- `BlogPost` renders the card mid-article and the form instead of
  `CtaBand`. The related links section stays above the form.
- `homeCopy.ts` gets the offer text next to `FORM`; tests that pin the
  form copy are updated with it.

**Measured by:** the GA4 form event per source, Clarity smart event on the
card button, and the pages-per-session number once the card sends people
to the form.

## Left to the builder

- Exact spacing of the card inside the 42em article column.
- Whether the card's button scrolls smoothly or jumps (follow whatever the
  hero's `#konsultacija` link does today).
