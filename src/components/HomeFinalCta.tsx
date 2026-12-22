import React from 'react';
import { trackCTAClick } from '@/lib/analytics';
import { HERO } from '@/content/homeCopy';

/* The page ends the way it began: the same promise, the same one button. */
const HomeFinalCta = () => {
  return (
    <section className="band-ink" aria-labelledby="final-cta-title">
      <div className="wrap grid gap-8 py-14 lg:grid-cols-12 lg:items-end lg:gap-14 lg:py-20">
        <div className="lg:col-span-8">
          <h2 id="final-cta-title" className="display-2 m-0 max-w-[16em]">
            {HERO.title}
          </h2>
          <p className="m-0 mt-4 text-lg text-ink-muted">{HERO.reassurance}</p>
        </div>
        <div className="flex lg:col-span-4 lg:justify-end">
          <a
            href="#konsultacija"
            onClick={() => trackCTAClick('aprakstit_problemu', 'final_cta')}
            className="btn btn-solid"
          >
            {HERO.primaryCta}
          </a>
        </div>
      </div>
    </section>
  );
};

export default HomeFinalCta;
