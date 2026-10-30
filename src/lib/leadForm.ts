/* Payload and guards for the home lead form, kept apart from the component so they can be tested. */

export const LEAD_FORM_ENDPOINT = 'https://formspree.io/f/xjgnzaoa';

export interface LeadValues {
  problem: string;
  email: string;
  name: string;
}

export interface LeadContext {
  pageUrl: string;
  landingPage: string;
  trafficSource: string;
}

export function buildLeadFormData(values: LeadValues, ctx: LeadContext): FormData {
  const body = new FormData();
  body.append('problem', values.problem.trim());
  body.append('email', values.email.trim());
  if (values.name.trim()) body.append('name', values.name.trim());
  body.append('_subject', 'Konsultācijas pieteikums no sākumlapas');
  body.append('form_source', 'Sākumlapas forma');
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
