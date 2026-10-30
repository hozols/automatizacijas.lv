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

describe('HeroSection', () => {
  const src = read('src/components/hero/HeroSection.tsx');
  it('uses the approved copy and points the main button at the form', () => {
    expect(src).toContain('HERO.title');
    expect(src).toContain('href="#konsultacija"');
    expect(src).toContain('HERO_LINES[0]');
    expect(src).not.toMatch(/Kleen1|AI automatizācija uzņēmumiem/);
  });
});

describe('HomeProblems', () => {
  const src = read('src/components/HomeProblems.tsx');
  it('is an ink band of ruled rows read from the copy module', () => {
    expect(src).toContain('PROBLEMS.rows');
    expect(src).toContain('PROBLEMS.solutionLabel');
    expect(src).toContain('band band-ink');
    expect(src).toContain('border-ink-rule');
    expect(src).toContain('href="#konsultacija"');
    expect(src).not.toMatch(/font-bold|font-semibold|text-center/);
  });
});
