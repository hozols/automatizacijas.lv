import React from 'react';
import { trackCTAClick } from '@/lib/analytics';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import Reveal from '@/components/motion/Reveal';
import Hex from '@/components/motion/Hex';
import { STEPS } from '@/content/homeCopy';

/* Three steps on the soft mist band. The wording lives in src/content/homeCopy.ts. */
const HomeProcess = () => {
  const [listRef, progress] = useScrollProgress<HTMLOListElement>();
  return (
    <section className="band bg-card">
      <div className="wrap">
        <p className="label m-0 text-muted-foreground">{STEPS.label}</p>
        <h2 className="display-2 m-0 mt-4 max-w-[14em]">
          <Reveal text={STEPS.title} />
        </h2>

        <ol
          ref={listRef}
          className="progress-rule list-none p-0 m-0 mt-10 lg:mt-14 grid gap-x-8 sm:grid-cols-3"
          style={{ '--progress': progress } as React.CSSProperties}
        >
          {STEPS.items.map((step, i) => (
            <li key={step.title} className="border-t border-border pb-8 pt-5">
              <span className="flex items-center gap-3">
                <Hex filled className="text-foreground" />
                <span aria-hidden="true" className="display text-5xl leading-none">
                  {i + 1}
                </span>
              </span>
              <h3 className="mb-2 mt-5 text-lg leading-snug">{step.title}</h3>
              <p className="m-0 text-muted-foreground">{step.desc}</p>
            </li>
          ))}
        </ol>

        <p className="mt-4 mb-0 max-w-[38em] text-lg">
          <a
            href="#konsultacija"
            onClick={() => trackCTAClick('aprakstit_problemu', 'home_process')}
            className="link"
          >
            {STEPS.cta}
          </a>
        </p>
      </div>
    </section>
  );
};

export default HomeProcess;
