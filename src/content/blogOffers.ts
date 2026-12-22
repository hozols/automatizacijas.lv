import { OFFER } from '@/content/homeCopy';

/* Offer card text written for one post, keyed by its slug. Posts without an entry get the shared OFFER.text.
   Each line names what that post's reader is already thinking about, so the card reads as part of the article. */
export const BLOG_OFFER_TEXT: Record<string, string> = {
  'gramatvedibas-automatizacija-celvedis':
    'Rēķini, bankas izraksti, PVN deklarācija: aprakstiet, kurš solis jūsu grāmatvedībā joprojām iet caur rokām. 24 stundu laikā atsūtīsim, ko uzbūvētu un par cik. Bez maksas un bez saistībām.',
};

export const offerText = (slug: string): string => BLOG_OFFER_TEXT[slug] ?? OFFER.text;
