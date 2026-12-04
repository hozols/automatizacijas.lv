import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import sharp from 'sharp';
import { PORTFOLIO_PAGE, FEATURED, SITES, ALSO_SITES, AUTOMATIONS, imagePath } from './portfolio';

const strings = (v: unknown): string[] =>
  typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : [];
const ALL = strings({ PORTFOLIO_PAGE, FEATURED, SITES, ALSO_SITES, AUTOMATIONS });
const withImage = [...FEATURED, ...SITES];

describe('portfolio content', () => {
  it('leads with the three tools and platforms, in this order', () => {
    expect(FEATURED.map((p) => p.image.slug)).toEqual(['solinteg', 'pardosanas-riks', 'rigaprints']);
    for (const p of FEATURED) expect(p.facts).toHaveLength(3);
  });

  it('lists six live websites as shots, a seventh as a line, and the three automations', () => {
    expect(SITES.map((p) => p.image.slug)).toEqual([
      'energygarden', 'mezos', 'dezgo', 'balanceup', 'autoremonts', 'rigami',
    ]);
    expect(SITES.length % 3).toBe(0);
    for (const p of [...SITES, ...ALSO_SITES]) expect(p.url).toMatch(/^https:\/\/[a-z0-9.-]+$/);
    expect(ALSO_SITES.map((p) => p.client)).toEqual(['BN Darbi']);
    expect(AUTOMATIONS.map((p) => p.client)).toEqual(['Kleen1', 'Signingclients.com', 'The Artisan Agency']);
  });

  it('only links pages that are public; the Rīga Prints tool is behind a login', () => {
    const riga = FEATURED.find((p) => p.image.slug === 'rigaprints');
    expect(riga?.url).toBeUndefined();
    for (const p of FEATURED.filter((f) => f.url)) expect(p.url).toMatch(/^https:\/\//);
  });

  it('has a 16:10 shot at 800 and at full width for every project that shows one', async () => {
    for (const p of withImage) {
      for (const [size, width] of [['small', 800], ['full', p.image.full]] as const) {
        const file = `public${imagePath(p.image, size)}`;
        expect(existsSync(file), file).toBe(true);
        const meta = await sharp(file).metadata();
        expect([meta.width, meta.height], file).toEqual([width, (width * 10) / 16]);
      }
    }
  });

  it('describes each screenshot', () => {
    for (const p of withImage) expect(p.image.alt.length).toBeGreaterThan(20);
  });

  it('follows the copy rules and carries no invented figures', () => {
    for (const s of ALL) {
      expect(s).not.toMatch(/—/);
      expect(s).not.toMatch(/\p{Extended_Pictographic}/u);
      expect(s).not.toMatch(/Uzzināt vairāk/);
      expect(s).not.toMatch(/[%€∞]|24\/7|ietaupīt|paātrin/i);
    }
  });

  it('keeps the page metadata inside search limits', () => {
    expect(PORTFOLIO_PAGE.meta.title.length).toBeLessThanOrEqual(60);
    expect(PORTFOLIO_PAGE.meta.description.length).toBeLessThanOrEqual(155);
  });
});
