import React from 'react';
import { trackCTAClick } from '@/lib/analytics';
import Reveal from '@/components/motion/Reveal';
import { PROBLEMS } from '@/content/homeCopy';

/*
  The visitor's own situation first. Ruled rows on ink: the problem in the
  client's words on the left, what gets built on the right. The wording lives
  in src/content/homeCopy.ts.
*/
const HomeProblems = () => (
  <section className="band band-ink" aria-labelledby="problems-title">
    <div className="wrap">
      <div className="flex items-baseline justify-between gap-6">
        <span className="label text-smoke">{PROBLEMS.label}</span>
        <span className="label hidden text-smoke sm:inline">{PROBLEMS.aside}</span>
      </div>
      <h2 id="problems-title" className="display-2 m-0 mt-8 max-w-[14em]">
        <Reveal text={PROBLEMS.title} />
      </h2>

      <ol className="m-0 mt-10 list-none p-0 lg:mt-14">
        {PROBLEMS.rows.map((row, i) => (
          <li
            key={row.problem}
            className="grid gap-x-8 gap-y-3 border-t border-ink-rule py-6 lg:grid-cols-12 lg:items-baseline"
          >
            <span aria-hidden="true" className="mono text-smoke lg:col-span-1">
              {String(i + 1).padStart(2, '0')}
            </span>
            <p className="m-0 text-xl lg:col-span-7">{row.problem}</p>
            <p className="m-0 lg:col-span-4">
              <span className="label block text-smoke">{PROBLEMS.solutionLabel}</span>
              <span className="display-3 mt-1 block">{row.solution}</span>
            </p>
          </li>
        ))}
      </ol>

      <div className="flex flex-col gap-5 border-t border-ink-rule pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="m-0 text-ink-muted">{PROBLEMS.lastRow}</p>
        <a
          href="#konsultacija"
          onClick={() => trackCTAClick('aprakstit_problemu', 'home_problems')}
          className="btn btn-solid"
        >
          {PROBLEMS.cta}
        </a>
      </div>
    </div>
  </section>
);

export default HomeProblems;
