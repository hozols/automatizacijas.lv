import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { blogTranslations } from '../contexts/blogTranslations';
import { BLOG_OFFER_TEXT, offerText } from '../content/blogOffers';
import { OFFER } from '../content/homeCopy';

const read = (p: string) => readFileSync(p, 'utf8');

describe('OfferCard', () => {
  const src = read('src/components/OfferCard.tsx');
  it('is a flat sheet with the offer copy and one button to the form', () => {
    expect(src).toContain('className="sheet');
    expect(src).toContain('OFFER.label');
    expect(src).toContain('offerText(slug)');
    expect(src).toContain('OFFER.cta');
    expect(src).toContain('href="#konsultacija"');
    expect(src).toContain("trackCTAClick('blog_offer_card', slug)");
    expect(src.match(/className="btn /g) ?? []).toHaveLength(1);
    expect(src).not.toMatch(/shadow|gradient|hover:scale|hover:-translate/);
  });
});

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
  it('every post has at least three sections, so every post gets the card', () => {
    const short = Object.entries(blogTranslations)
      .filter(([k, v]) => k.endsWith('.content') && (v.match(/^## /gm) ?? []).length < 3)
      .map(([k]) => k);
    expect(short).toEqual([]);
  });
});

describe('per-post offer text', () => {
  const posts = read('src/pages/BlogPost.tsx');
  it('names only real posts and follows the copy rules', () => {
    for (const [slug, text] of Object.entries(BLOG_OFFER_TEXT)) {
      expect(posts).toContain(`'${slug}': {`);
      expect(text).not.toMatch(/—|Uzzināt vairāk/);
      expect(text).toContain('Bez maksas un bez saistībām.');
    }
  });
  it('falls back to the shared offer', () => {
    expect(offerText('no-such-post')).toBe(OFFER.text);
    expect(offerText('gramatvedibas-automatizacija-celvedis')).toMatch(/^Rēķini, bankas izraksti, PVN deklarācija/);
  });
});

describe('blog text bundle', () => {
  it('is imported by the blog pages only, never by the language context every page loads', () => {
    expect(read('src/contexts/LanguageContext.tsx')).not.toContain("from './blogTranslations'");
    expect(read('src/pages/Blog.tsx')).toContain("from '@/contexts/blogTranslations'");
    expect(read('src/pages/BlogPost.tsx')).toContain("from '@/contexts/blogTranslations'");
    expect(read('src/pages/BlogPost.tsx')).toContain('tb(post.contentKey)');
  });
});
