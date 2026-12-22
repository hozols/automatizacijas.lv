import React from 'react';
import Reveal from '@/components/motion/Reveal';
import PortfolioLightbox from '@/components/PortfolioLightbox';
import { PORTFOLIO_PAGE, FEATURED, SITES, ALSO_SITES, AUTOMATIONS, imagePath } from '@/content/portfolio';

const GroupHead = ({ title, intro }: { title: string; intro: string }) => (
  <div className="grid gap-6 lg:grid-cols-12 lg:gap-14">
    <h2 className="display-2 m-0 lg:col-span-4">
      <Reveal text={title} />
    </h2>
    <p className="lede m-0 lg:col-span-8 lg:pt-2">{intro}</p>
  </div>
);

/* Three big shots of tools and platforms, the live websites as a grid, the automations as plain rows. */
const PortfolioShowcase = () => {
  return (
    <>
      <section className="bg-card border-y border-border">
        <div className="wrap py-12 lg:py-20">
          <GroupHead {...PORTFOLIO_PAGE.featured} />

          <ul className="m-0 mt-10 list-none border-t-2 border-foreground p-0 lg:mt-14">
            {FEATURED.map((project) => (
              <li
                key={project.image.slug}
                className="grid gap-6 border-b border-border py-8 lg:grid-cols-12 lg:gap-12 lg:py-12"
              >
                <div className="min-w-0 lg:col-span-8">
                  <PortfolioLightbox project={project} />
                </div>

                <div className="flex min-w-0 flex-col lg:col-span-4">
                  <p className="label m-0 text-muted-foreground">
                    {project.category} · {project.client} · {project.year}
                  </p>
                  <h3 className="display-3 m-0 mt-4">{project.title}</h3>
                  <p className="m-0 mt-4 text-muted-foreground">{project.text}</p>

                  <dl className="m-0 mt-6 border-t border-border">
                    {project.facts.map((fact) => (
                      <div key={fact.label} className="flex items-baseline gap-3 border-b border-border py-2.5">
                        <dt className="order-2 leading-snug text-muted-foreground">{fact.label}</dt>
                        <dd className="order-1 m-0 min-w-[4.5rem] shrink-0 font-medium tabular-nums">{fact.value}</dd>
                      </div>
                    ))}
                  </dl>

                  <p className="m-0 mt-auto pt-6">
                    {project.url ? (
                      <a href={project.url} target="_blank" rel="noopener noreferrer" className="link">
                        {PORTFOLIO_PAGE.openLive}
                        <span className="sr-only"> {PORTFOLIO_PAGE.newTab}</span>
                      </a>
                    ) : (
                      <span className="caption text-muted-foreground">{PORTFOLIO_PAGE.privateNote}</span>
                    )}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section>
        <div className="wrap py-12 lg:py-20">
          <GroupHead {...PORTFOLIO_PAGE.sites} />

          <ul className="m-0 mt-10 grid list-none gap-x-6 gap-y-12 p-0 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3">
            {SITES.map((site) => (
              <li key={site.image.slug}>
                <a href={site.url} target="_blank" rel="noopener noreferrer" className="group block">
                  <img
                    src={imagePath(site.image, 'small')}
                    srcSet={`${imagePath(site.image, 'small')} 800w, ${imagePath(site.image, 'full')} ${site.image.full}w`}
                    sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                    alt={site.image.alt}
                    width={site.image.full}
                    height={(site.image.full * 10) / 16}
                    loading="lazy"
                    decoding="async"
                    className="block h-auto w-full rounded-xl border border-border transition-colors group-hover:border-foreground"
                  />
                  <span className="label m-0 mt-4 block text-muted-foreground">
                    {site.client} · {site.year}
                  </span>
                  <span className="display-3 mt-2 block">{site.title}</span>
                  <span className="mt-2 block text-muted-foreground">{site.text}</span>
                  <span className="mt-3 inline-block underline decoration-1 underline-offset-4">
                    {PORTFOLIO_PAGE.openLive}
                    <span className="sr-only"> {PORTFOLIO_PAGE.newTab}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <p className="m-0 mt-10 text-muted-foreground">
            {PORTFOLIO_PAGE.sites.also}{' '}
            {ALSO_SITES.map((site) => (
              <a key={site.url} href={site.url} target="_blank" rel="noopener noreferrer" className="link">
                {site.client}, {site.title}
                <span className="sr-only"> {PORTFOLIO_PAGE.newTab}</span>
              </a>
            ))}
          </p>

          <div className="mt-16 lg:mt-24">
            <GroupHead {...PORTFOLIO_PAGE.automations} />

            <ul className="m-0 mt-10 list-none border-t border-border p-0 lg:mt-14">
              {AUTOMATIONS.map((item) => (
                <li
                  key={item.client}
                  id={item.id}
                  className="scroll-mt-24 grid gap-2 border-b border-border py-6 lg:grid-cols-12 lg:gap-12 lg:py-8"
                >
                  <p className="label m-0 text-muted-foreground lg:col-span-4">
                    {item.client} · {item.year}
                  </p>
                  <div className="lg:col-span-8">
                    <h3 className="display-3 m-0">{item.title}</h3>
                    <p className="m-0 mt-2 max-w-[40em] text-muted-foreground">{item.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
};

export default PortfolioShowcase;
