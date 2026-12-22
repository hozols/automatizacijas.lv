import { OFFER } from '@/content/homeCopy';
import { offerText } from '@/content/blogOffers';
import { trackCTAClick } from '@/lib/analytics';

interface OfferCardProps {
  /* the post the card sits in, for the click event */
  slug: string;
}

/* The free proposal, a flat sheet inside a blog post. The button goes to the lead form at the end of the page. */
const OfferCard = ({ slug }: OfferCardProps) => (
  <aside className="sheet my-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
    <div className="max-w-[30em]">
      <p className="label m-0 text-muted-foreground">{OFFER.label}</p>
      <p className="m-0 mt-3 text-base leading-snug">{offerText(slug)}</p>
    </div>
    <a
      href="#konsultacija"
      onClick={() => trackCTAClick('blog_offer_card', slug)}
      className="btn btn-solid shrink-0 self-start sm:self-end"
    >
      {OFFER.cta}
    </a>
  </aside>
);

export default OfferCard;
