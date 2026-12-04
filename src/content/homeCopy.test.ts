import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { HERO, PROBLEMS, STEPS, FORM, OFFER, EXAMPLES, FAQ, META, FOOTER_TAGLINE } from './homeCopy';

const strings = (v: unknown): string[] =>
  typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : [];
const ALL = strings({ HERO, PROBLEMS, STEPS, FORM, OFFER, EXAMPLES, FAQ, META, FOOTER_TAGLINE });

describe('homeCopy', () => {
  it('hero says what the owner approved', () => {
    expect(HERO.label).toBe('IT risinājumi uzņēmumiem');
    expect(HERO.title).toBe('Atnesiet problēmu. Mēs uzbūvējam risinājumu.');
    expect(HERO.primaryCta).toBe('Aprakstīt problēmu');
    expect(HERO.secondaryCta).toBe('Paveiktie darbi');
  });
  it('reassures and names real clients on the first screen', () => {
    expect(HERO.reassurance).toBe('Konsultācija ir bezmaksas un bez saistībām.');
    expect(HERO.proofLabel).toBe('Strādājam ar');
    expect(HERO.proof).toHaveLength(4);
    // the proof is only ever a subset of the clients the ticker already names
    const ticker = readFileSync('src/components/HomeClients.tsx', 'utf8');
    for (const name of HERO.proof) expect(ticker).toContain(`'${name}'`);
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
  it('makes the free, no-commitment proposal offer on the form and in the blog card', () => {
    expect(FORM.text).toBe(
      'Pietiek ar vienu teikumu. 24 stundu laikā atsūtīsim piedāvājumu: ko uzbūvētu un par cik. Bez maksas un bez saistībām.'
    );
    expect(OFFER.label).toBe('Bezmaksas piedāvājums');
    expect(OFFER.text).toBe(
      'Aprakstiet, kas jūsu uzņēmumā prasa visvairāk laika. 24 stundu laikā atsūtīsim, ko uzbūvētu un par cik. Bez maksas un bez saistībām.'
    );
    expect(OFFER.cta).toBe('Aprakstīt problēmu');
  });
  it('has a message for a form that cannot be sent', () => {
    expect(FORM.invalidText).toBe('Aprakstiet problēmu un norādiet e-pastu.');
  });
  it('keeps metadata inside search limits and the FAQ at five questions', () => {
    expect(META.title.length).toBeLessThanOrEqual(60);
    expect(META.description.length).toBeLessThanOrEqual(155);
    expect(FAQ).toHaveLength(5);
  });
});
