
import React from 'react';
import { Helmet } from 'react-helmet-async';
import Header from '@/components/Header';
import HeroSection from '@/components/hero/HeroSection';
import HomeClients from '@/components/HomeClients';
import HomeProblems from '@/components/HomeProblems';
import HomeBlueprint from '@/components/HomeBlueprint';
import HomeServices from '@/components/HomeServices';
import HomeCases from '@/components/HomeCases';
import HomeWhy from '@/components/HomeWhy';
import HomeProcess from '@/components/HomeProcess';
import HomeIndustries from '@/components/HomeIndustries';
import LeadForm from '@/components/LeadForm';
import HomeFAQ from '@/components/HomeFAQ';
import HomeFinalCta from '@/components/HomeFinalCta';
import Footer from '@/components/Footer';
import PageTransition from '@/components/PageTransition';
import { useScrollDepthTracking } from '@/hooks/useScrollDepthTracking';
import { FAQ, META } from '@/content/homeCopy';

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": FAQ.map((item) => ({
    "@type": "Question",
    "name": item.question,
    "acceptedAnswer": { "@type": "Answer", "text": item.answer },
  })),
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "automatizacijas.lv",
  "url": "https://automatizacijas.lv",
  "logo": "https://automatizacijas.lv/favicon.svg",
  "description": META.orgDescription,
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "Rīga",
    "addressCountry": "LV"
  },
  "contactPoint": {
    "@type": "ContactPoint",
    "telephone": "+371-20-015-830",
    "contactType": "sales",
    "email": "info@automatizacijas.lv",
    "availableLanguage": ["lv", "en"]
  },
  "sameAs": [
    "https://www.linkedin.com/company/sula-labs-io/"
  ]
};

const Index = () => {
  useScrollDepthTracking();

  return (
    <PageTransition>
      <Helmet>
        <title>{META.title}</title>
        <link
          rel="preload"
          as="image"
          href="/images/hero-typewriter.webp"
          imageSrcSet="/images/hero-typewriter-600.webp 600w, /images/hero-typewriter.webp 1200w"
          imageSizes="(min-width: 1024px) 50vw, 100vw"
        />
        <meta name="description" content={META.description} />
        <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" />
        <link rel="canonical" href="https://automatizacijas.lv/" />
        <link rel="alternate" hreflang="lv" href="https://automatizacijas.lv/" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://automatizacijas.lv/" />
        <meta property="og:title" content={META.title} />
        <meta property="og:description" content={META.description} />
        <meta property="og:image" content="https://automatizacijas.lv/og-image.jpg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content={META.ogAlt} />
        <meta property="og:site_name" content="automatizacijas.lv" />
        <meta property="og:locale" content="lv_LV" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={META.title} />
        <meta name="twitter:description" content={META.description} />
        <meta name="twitter:image" content="https://automatizacijas.lv/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(organizationSchema)}</script>
      </Helmet>
      <div className="min-h-screen flex flex-col bg-background text-foreground">
        <Header />
        <main className="flex-1">
          <HeroSection />
          <HomeProblems />
          <HomeProcess />
          <LeadForm />
          <HomeServices />
          <HomeBlueprint />
          <HomeCases />
          <HomeWhy />
          <HomeIndustries />
          <HomeClients />
          <HomeFAQ />
          <HomeFinalCta />
        </main>
        <Footer />
      </div>
    </PageTransition>
  );
};

export default Index;
