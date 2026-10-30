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
  it('tells the visitor when a whitespace-only problem or e-mail cannot be sent', () => {
    expect(src).toMatch(/if \(!isLeadSendable\(formData\)\) \{\s*setStatus\('invalid'\);\s*return;\s*\}/);
    expect(src).toContain("status === 'invalid'");
    expect(src).toContain('FORM.invalidText');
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

describe('HomeProcess', () => {
  const src = read('src/components/HomeProcess.tsx');
  it('is the three-step soft mist band with no delivery times', () => {
    expect(src).toContain('STEPS.items');
    expect(src).toContain('bg-card');
    expect(src).not.toMatch(/bg-forest|čatbots|2-6|1-2/);
    expect(src).toContain('#konsultacija');
  });
});

describe('HomeServices (examples)', () => {
  const src = read('src/components/HomeServices.tsx');
  it('lists three lead examples on a white band and no longer lists chatbots', () => {
    expect(src).toContain('EXAMPLES.rows');
    expect(src).toContain('EXAMPLES.also');
    expect(src).not.toMatch(/chatbotu-izstrade|band-ink|ObjectVignette/);
  });
});

describe('home page order', () => {
  const src = read('src/pages/Index.tsx');
  const order = [...src.matchAll(/<(Hero|Home)(\w*) \/>/g)].map((m) => m[1] + m[2]);
  it('is hero, problems, steps, form, examples, then the kept sections', () => {
    expect(order).toEqual([
      'HeroSection', 'HomeProblems', 'HomeProcess', 'HomeLeadForm', 'HomeServices',
      'HomeBlueprint', 'HomeCases', 'HomeWhy', 'HomeIndustries', 'HomeClients', 'HomeFAQ',
    ]);
  });
});

describe('kept sections', () => {
  it('has no unverified numbers on the home page', () => {
    for (const f of ['HomeWhy', 'HomeFAQ', 'HomeProcess', 'HomeServices', 'HomeProblems']) {
      expect(read(`src/components/${f}.tsx`)).not.toMatch(/15-25|60%|€299|stundas nedēļā/);
    }
    expect(read('src/pages/Index.tsx')).not.toMatch(/15-25|€299/);
  });
  it('shows and publishes the same FAQ list', () => {
    const faq = read('src/components/HomeFAQ.tsx');
    expect(faq).toContain("from '@/content/homeCopy'");
    expect(faq).toMatch(/FAQ\.map/);
    expect(read('src/pages/Index.tsx')).toMatch(/FAQ\.map/);
  });
  it('keeps the sand panel and leaves chatbots out of the why section', () => {
    const why = read('src/components/HomeWhy.tsx');
    expect(why).toContain('panel-sand');
    expect(why).not.toMatch(/čatbot/i);
  });
});

describe('menu and footer', () => {
  it('keeps every service route, with chatbots last', () => {
    // read as text: importing MenuOverlay.tsx would pull React Router and analytics into the node test
    const block = read('src/components/MenuOverlay.tsx').match(/export const SERVICE_ROUTES = \[([\s\S]*?)\];/)![1];
    const to = [...block.matchAll(/to: '([^']+)'/g)].map((m) => m[1]);
    expect([...to].sort()).toEqual([
      '/ai-darbinieki', '/ai-platformu-izstrade', '/chatbotu-izstrade', '/datu-analize',
      '/dokumentu-automatizacija', '/gramatvedibas-automatizacija', '/majaslapu-izstrade', '/procesu-automatizacija',
    ]);
    expect(to[to.length - 1]).toBe('/chatbotu-izstrade');
  });
  it('footer tagline comes from the copy module', () => {
    expect(read('src/components/Footer.tsx')).toContain('FOOTER_TAGLINE');
  });
});
