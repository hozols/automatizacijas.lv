import React from 'react';
import { Link } from 'react-router-dom';
import { trackCTAClick } from '@/lib/analytics';
import Reveal from '@/components/motion/Reveal';
import Hairline from '@/components/motion/Hairline';
import { EXAMPLES } from '@/content/homeCopy';

/*
  What gets built, shown as examples after the visitor has seen their own
  problem. Three lead lines as ruled rows, then a smaller "also" line. A hash
  target is a plain anchor (the lead form is on this page); a route is a Link.
  The wording lives in src/content/homeCopy.ts.
*/
const rowClass =
  'group grid gap-x-8 gap-y-1 py-6 text-current no-underline lg:grid-cols-12 lg:items-baseline';

const HomeServices = () => (
  <section className="band">
    <div className="wrap">
      <div className="flex items-baseline justify-between gap-6">
        <span className="label text-muted-foreground">{EXAMPLES.label}</span>
        <span className="label hidden text-muted-foreground sm:inline">{EXAMPLES.aside}</span>
      </div>
      <h2 className="display-2 m-0 mt-8 max-w-[14em]">
        <Reveal text={EXAMPLES.title} />
      </h2>

      <Hairline className="mt-10 lg:mt-14" />
      <ol className="m-0 list-none p-0">
        {EXAMPLES.rows.map((row, i) => {
          const body = (
            <>
              <span className="label text-muted-foreground lg:col-span-1">0{i + 1}</span>
              <span className="display-3 lg:col-span-4">{row.title}</span>
              <span className="text-muted-foreground transition-colors group-hover:text-foreground lg:col-span-7">
                {row.desc}
              </span>
            </>
          );
          return (
            <li key={row.title} className="border-b border-border">
              {row.to.startsWith('#') ? (
                <a href={row.to} onClick={() => trackCTAClick(row.title, 'home_services')} className={rowClass}>
                  {body}
                </a>
              ) : (
                <Link to={row.to} onClick={() => trackCTAClick(row.title, 'home_services')} className={rowClass}>
                  {body}
                </Link>
              )}
            </li>
          );
        })}
      </ol>

      <p className="mt-6 mb-0 text-muted-foreground">
        {EXAMPLES.alsoLabel}{' '}
        {EXAMPLES.also.map((item, i) => (
          <React.Fragment key={item.to}>
            {i > 0 && ', '}
            <Link to={item.to} className="link">
              {item.label}
            </Link>
          </React.Fragment>
        ))}
      </p>
    </div>
  </section>
);

export default HomeServices;
