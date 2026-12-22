import { describe, it, expect } from 'vitest';
import { LEAD_FORM_ENDPOINT, buildLeadFormData, isLeadSendable, thanksText } from './leadForm';

const ctx = { pageUrl: 'https://automatizacijas.lv/', landingPage: '/', trafficSource: 'google / organic', source: 'Sākumlapas forma' };

describe('leadForm', () => {
  it('posts to the live Formspree form', () => {
    expect(LEAD_FORM_ENDPOINT).toBe('https://formspree.io/f/xjgnzaoa');
  });
  it('builds the payload with trimmed values and attribution', () => {
    const fd = buildLeadFormData({ problem: '  Rēķini ar roku ', email: ' a@b.lv ', name: 'Jānis' }, ctx);
    expect(fd.get('problem')).toBe('Rēķini ar roku');
    expect(fd.get('email')).toBe('a@b.lv');
    expect(fd.get('name')).toBe('Jānis');
    expect(fd.get('_subject')).toBe('Konsultācijas pieteikums: Sākumlapas forma');
    expect(fd.get('form_source')).toBe('Sākumlapas forma');
    expect(fd.get('page_url')).toBe(ctx.pageUrl);
    expect(fd.get('landing_page')).toBe('/');
    expect(fd.get('traffic_source')).toBe('google / organic');
  });
  it('names the blog post that sent the lead', () => {
    const fd = buildLeadFormData({ problem: 'x', email: 'a@b.lv', name: '' }, { ...ctx, source: 'Blogs: n8n-latviski' });
    expect(fd.get('form_source')).toBe('Blogs: n8n-latviski');
    expect(fd.get('_subject')).toBe('Konsultācijas pieteikums: Blogs: n8n-latviski');
  });
  it('does not post a blank name', () => {
    expect(buildLeadFormData({ problem: 'x', email: 'a@b.lv', name: '  ' }, ctx).has('name')).toBe(false);
  });
  it('refuses blank problem or e-mail', () => {
    expect(isLeadSendable({ problem: '   ', email: 'a@b.lv', name: '' })).toBe(false);
    expect(isLeadSendable({ problem: 'x', email: ' ', name: '' })).toBe(false);
    expect(isLeadSendable({ problem: 'x', email: 'a@b.lv', name: '' })).toBe(true);
  });
  it('thanks without a dangling comma when the name is empty', () => {
    expect(thanksText('', 'a@b.lv')).toBe('Paldies. Sazināsimies ar jums 24 stundu laikā uz a@b.lv.');
    expect(thanksText('Jānis', 'a@b.lv')).toBe('Paldies, Jānis. Sazināsimies ar jums 24 stundu laikā uz a@b.lv.');
  });
});
