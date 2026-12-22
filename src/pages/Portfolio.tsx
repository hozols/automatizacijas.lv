import React from 'react';
import { Helmet } from 'react-helmet-async';
import PortfolioShowcase from '@/components/PortfolioShowcase';
import PageTransition from '@/components/PageTransition';
import { PageShell, Breadcrumbs, PageHero, CtaBand } from '@/components/page';
import { PORTFOLIO_PAGE } from '@/content/portfolio';

const PortfolioPage = () => {
  const { meta } = PORTFOLIO_PAGE;
  return (
    <PageTransition>
      <Helmet>
        <title>{meta.title}</title>
        <meta name="description" content={meta.description}/>
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://automatizacijas.lv/portfolio" />
        <link rel="alternate" hreflang="lv" href="https://automatizacijas.lv/portfolio" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://automatizacijas.lv/portfolio" />
        <meta property="og:title" content={meta.title} />
        <meta property="og:description" content={meta.description} />
        <meta property="og:image" content="https://automatizacijas.lv/og-image.jpg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:site_name" content="automatizacijas.lv" />
        <meta property="og:locale" content="lv_LV" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={meta.twitterTitle} />
        <meta name="twitter:description" content={meta.description} />
        <meta name="twitter:image" content="https://automatizacijas.lv/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "Sākums", "item": "https://automatizacijas.lv/" },
            { "@type": "ListItem", "position": 2, "name": "Projekti", "item": "https://automatizacijas.lv/portfolio" }
          ]
        })}</script>
      </Helmet>
      <PageShell>
        <Breadcrumbs items={[{ label: 'Sākums', to: '/' }, { label: 'Projekti' }]} />

        <PageHero vignette="desk-lamp" title="Paveiktie darbi" lede={PORTFOLIO_PAGE.lede} />

        <PortfolioShowcase />

        <CtaBand
          title={PORTFOLIO_PAGE.cta.title}
          primary={{ to: '/contact', label: PORTFOLIO_PAGE.cta.primary }}
          secondary={{ to: '/pricing', label: PORTFOLIO_PAGE.cta.secondary }}
        />
      </PageShell>
    </PageTransition>
  );
};

export default PortfolioPage;
