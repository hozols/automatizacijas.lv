import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { META } from './content/homeCopy';

const html = readFileSync('index.html', 'utf8');
interface LdBlock {
  '@type': string;
  description?: string;
  alternateName?: string;
  knowsAbout?: string[];
  hasOfferCatalog?: { itemListElement: { itemOffered: { name: string } }[] };
}
const blocks: LdBlock[] = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const type = (t: string): LdBlock => blocks.find((b) => b['@type'] === t)!;
const offerNames = (b: LdBlock): string[] => b.hasOfferCatalog!.itemListElement.map((o) => o.itemOffered.name);
const LEAD = ['Pielāgoti biznesa rīki', 'Platformu izstrāde', 'AI datu analīze'];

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
  it('lists the lead offers first, once each, and keeps chatbots', () => {
    for (const b of [type('Organization'), type('ProfessionalService')]) {
      const names = offerNames(b);
      expect(names.slice(0, 3)).toEqual(LEAD);
      expect(new Set(names).size).toBe(names.length);
      expect(names).toContain('AI Čatboti');
    }
    expect(type('ProfessionalService').knowsAbout!.slice(0, 3)).toEqual(LEAD);
  });
});

describe('site.webmanifest', () => {
  const manifest = JSON.parse(readFileSync('public/site.webmanifest', 'utf8'));
  it('carries the IT solutions identity, not the automation one', () => {
    expect(manifest.short_name).toBe('automatizacijas.lv');
    expect(manifest.description).toBe(META.orgDescription);
    expect(manifest.name).toMatch(/IT risinājumi/);
    expect(JSON.stringify(manifest)).not.toMatch(/AI Automatizācija|AI automatizācijas|AI Risinājumi/);
  });
});

describe('Index.tsx metadata', () => {
  const src = readFileSync('src/pages/Index.tsx', 'utf8');
  it('reads every title, description and entity text from the copy module', () => {
    for (const key of ['META.title', 'META.description', 'META.ogAlt', 'META.orgDescription']) expect(src).toContain(key);
    expect(src).not.toMatch(/AI automatizācija uzņēmumiem|AI automatizācijas risinājumi|Rēķinu ievade, dokumentu apstrāde/);
  });
});
