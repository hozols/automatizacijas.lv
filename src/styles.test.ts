import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const read = (p: string) => readFileSync(path.resolve(p), 'utf8');
const css = () => read('src/index.css');
const html = () => read('index.html');

describe('fonts', () => {
  it('self-hosts Inter latin and latin-ext and preloads them', () => {
    expect(existsSync('public/fonts/inter-latin-wght-normal.woff2')).toBe(true);
    expect(existsSync('public/fonts/inter-latin-ext-wght-normal.woff2')).toBe(true);
    expect(html()).toContain('/fonts/inter-latin-wght-normal.woff2');
    expect(html()).toContain('/fonts/inter-latin-ext-wght-normal.woff2');
    expect(css()).toMatch(/font-family: 'Inter Variable'/);
    expect(css()).toMatch(/font-family: 'Inter Fallback'[\s\S]*size-adjust/);
    expect(css()).toContain("@import '@fontsource-variable/jetbrains-mono");
  });
  it('removed the serif and Manrope', () => {
    expect(readdirSync('public/fonts').some((f) => f.includes('instrument'))).toBe(false);
    expect(css()).not.toMatch(/Instrument Serif|Manrope/);
    expect(html()).not.toMatch(/instrument-serif/);
    expect(read('tailwind.config.ts')).not.toMatch(/Instrument Serif|Manrope/);
    expect(read('package.json')).not.toMatch(/@fontsource-variable\/manrope/);
  });
});

describe('tokens', () => {
  it('uses the scale palette', () => {
    const c = css();
    for (const t of ['--background: 0 0% 100%', '--foreground: 0 0% 0%', '--card: 0 0% 95%', '--primary: 0 0% 13%', '--muted-foreground: 0 0% 34%', '--border: 0 0% 90%', '--input: 0 0% 78%', '--smoke: 0 0% 57%', '--sand: 30 20% 57%', '--forest: 149 40% 16%', '--iris: 272 17% 47%', '--slate: 208 23% 61%', '--radius: 16px']) expect(c).toContain(t);
    expect(c).not.toMatch(/56 11% 74%|notched-card|monogram/);
    expect(html()).toContain('<meta name="theme-color" content="#000000" />');
  });
  it('shapes: 8px buttons, 80rem wrap, flat sheet, accent panels', () => {
    const c = css();
    expect(c).toMatch(/\.btn \{[^}]*border-radius: 8px/);
    expect(c).toMatch(/\.wrap \{[^}]*max-width: 80rem/);
    expect(c).toMatch(/\.sheet \{[^}]*border-radius: var\(--radius\)/);
    expect(c).not.toMatch(/\.sheet \{[^}]*border: 1px/);
    for (const p of ['.panel-sand', '.panel-forest', '.panel-iris', '.panel-slate', '.case-card', '.scroll-prompt', '.mono', '.caption']) expect(c).toContain(p);
    const tw = read('tailwind.config.ts');
    expect(tw).toMatch(/'2xl': '16px'/);
    expect(tw).toMatch(/sand: 'hsl\(var\(--sand\)\)'/);
    expect(tw).not.toMatch(/0 24px 48px/);
  });
});

describe('hero', () => {
  it('is black from the first frame and has the scroll prompt', () => {
    expect(css()).toMatch(/\.hero-stage \{[^}]*background: hsl\(var\(--ink\)\)/);
    expect(css()).not.toMatch(/--p-ink/);
    expect(read('src/components/hero/HeroSection.tsx')).toContain('scroll-prompt');
    expect(read('src/components/hero/HeroSection.tsx')).not.toContain('--p-ink');
  });
});

describe('hero wordmark', () => {
  it('shrinks far enough to fit a 390px phone, in every place that sizes it', () => {
    // the brand is about 8.2em wide and its tracking opens by about 1.3em on scroll: 36px fits 358px
    expect(css()).not.toContain('clamp(3.5rem, 9vw, 7.25rem)');
    expect(css().match(/clamp\(2\.25rem, 9vw, 7\.25rem\)/g)).toHaveLength(3);
  });
  it('hides the scroll prompt below 1024px with a rule the later .scroll-prompt cannot override', () => {
    expect(css()).toMatch(/@media \(max-width: 1023px\) \{[\s\S]*?\.hero-prompt\.scroll-prompt \{\s*display: none;/);
  });
});

describe('chrome', () => {
  it('has no monogram or chalk and uses mono labels', () => {
    for (const f of ['Header', 'Logo', 'MenuOverlay', 'Footer']) expect(read(`src/components/${f}.tsx`)).not.toMatch(/monogram|band-chalk|display-2/);
    expect(read('src/components/Logo.tsx')).toContain('logo-mark');
    expect(read('src/components/Footer.tsx')).toContain('band-ink');
    expect(read('src/components/Header.tsx')).toContain('band-ink');
  });
});

describe('rooms', () => {
  it('cases are flat cards, why is a sand panel, process is a soft mist band, no italics', () => {
    expect(read('src/components/HomeCases.tsx')).toContain('sheet');
    expect(read('src/components/HomeCases.tsx')).not.toContain('italic');
    expect(read('src/components/HomeWhy.tsx')).toContain('panel-sand');
    expect(read('src/components/HomeProcess.tsx')).toContain('bg-card');
    expect(read('src/components/HomeBlueprint.tsx')).toContain('case-card');
    expect(read('src/components/HomeBlueprint.tsx')).not.toMatch(/notched-card|Scroll</);
    expect(css()).toMatch(/\.band-ink \.sheet \.btn-solid/);
  });
});

describe('weights', () => {
  it('never sets 600+ outside ui/', () => {
    const walk = (d: string): string[] =>
      readdirSync(d, { withFileTypes: true }).flatMap((e) =>
        e.isDirectory() ? (e.name === 'ui' ? [] : walk(path.join(d, e.name))) : e.name.endsWith('.tsx') ? [path.join(d, e.name)] : [],
      );
    const offenders = [...walk('src/pages'), ...walk('src/components')].filter((f) => /font-(bold|semibold|extrabold|black)\b/.test(read(f)));
    expect(offenders).toEqual([]);
  });
});

describe('objects replace the paintings', () => {
  it('no component references the Met paintings any more', () => {
    const walk = (d: string): string[] =>
      readdirSync(d, { withFileTypes: true }).flatMap((e) =>
        e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.tsx') || e.name.endsWith('.ts') ? [path.join(d, e.name)] : [],
      );
    const offenders = [...walk('src/pages'), ...walk('src/components')].filter((f) => /\/paintings\/|PAINTING_ALT|Open Access/.test(read(f)));
    expect(offenders).toEqual([]);
    expect(existsSync('public/paintings')).toBe(false);
    expect(read('src/components/page/index.tsx')).toContain('ObjectVignette');
    expect(read('src/pages/Index.tsx')).toContain('HomeBlueprint');
    expect(css()).not.toMatch(/grayscale|painting-img/);
  });
});
