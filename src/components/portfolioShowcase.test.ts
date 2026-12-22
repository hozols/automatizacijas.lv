import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';

const read = (p: string) => readFileSync(p, 'utf8');

describe('PortfolioShowcase', () => {
  const src = read('src/components/PortfolioShowcase.tsx');
  it('reads everything from the content module and leads with the big shots', () => {
    expect(existsSync('src/components/PortfolioCarousel.tsx')).toBe(false);
    expect(src).toContain("from '@/content/portfolio'");
    expect(src).toContain('FEATURED');
    expect(src).toContain('SITES');
    expect(src).toContain('AUTOMATIONS');
    expect(src).not.toMatch(/metrics|portfolioItems/);
  });
  it('serves two sizes of every shot and links client sites safely', () => {
    expect(src).toContain('srcSet');
    expect(src).toContain('loading="lazy"');
    expect(src).toContain('rel="noopener noreferrer"');
    expect(src).toContain('target="_blank"');
  });
  it('follows the design rules', () => {
    expect(src).not.toMatch(/font-bold|font-semibold|text-center|shadow|gradient|animate-/);
    expect(src).toContain('rounded-xl');
  });
});

describe('PortfolioLightbox', () => {
  const src = read('src/components/PortfolioLightbox.tsx');
  it('opens the full shot in a dialog that has a title and a labelled trigger', () => {
    expect(src).toContain("from '@/components/ui/dialog'");
    expect(src).toContain('DialogTitle');
    expect(src).toContain('aria-label');
    expect(src).toContain('cursor-zoom-in');
    expect(src).toMatch(/max-h-\[calc\(100dvh/);
  });
});

describe('Portfolio page', () => {
  const src = read('src/pages/Portfolio.tsx');
  it('no longer promises results nobody measured', () => {
    expect(src).toContain('PORTFOLIO_PAGE');
    expect(src).toContain("from '@/components/PortfolioShowcase'");
    expect(src).not.toMatch(/80%|60\+|līdz pat|AI automatizācijas portfelis|Veiksmīgie/);
  });
});
