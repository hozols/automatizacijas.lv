/* Payload and guards for the lead form, kept apart from the component so they can be tested. */

export const LEAD_FORM_ENDPOINT = 'https://formspree.io/f/xjgnzaoa';
export const HOME_LEAD_SOURCE = 'Sākumlapas forma';

export interface LeadValues {
  problem: string;
  email: string;
  name: string;
}

export interface LeadContext {
  pageUrl: string;
  landingPage: string;
  trafficSource: string;
  /* which page's form sent it, e.g. "Sākumlapas forma" or "Blogs: n8n-latviski" */
  source: string;
}

export function buildLeadFormData(values: LeadValues, ctx: LeadContext): FormData {
  const body = new FormData();
  body.append('problem', values.problem.trim());
  body.append('email', values.email.trim());
  if (values.name.trim()) body.append('name', values.name.trim());
  body.append('_subject', `Konsultācijas pieteikums: ${ctx.source}`);
  body.append('form_source', ctx.source);
  body.append('page_url', ctx.pageUrl);
  body.append('landing_page', ctx.landingPage);
  body.append('traffic_source', ctx.trafficSource);
  return body;
}

export function isLeadSendable(values: LeadValues): boolean {
  return values.problem.trim() !== '' && values.email.trim() !== '';
}

export function thanksText(name: string, email: string): string {
  const who = name.trim() ? `Paldies, ${name.trim()}.` : 'Paldies.';
  return `${who} Sazināsimies ar jums 24 stundu laikā uz ${email.trim()}.`;
}
