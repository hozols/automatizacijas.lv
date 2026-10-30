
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
import HomeLeadForm from '@/components/HomeLeadForm';
import HomeFAQ from '@/components/HomeFAQ';
import Footer from '@/components/Footer';
import PageTransition from '@/components/PageTransition';
import { useScrollDepthTracking } from '@/hooks/useScrollDepthTracking';

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Kas ir mākslīgais intelekts un kā tas var palīdzēt manam biznesam?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Mākslīgais intelekts (MI) ir tehnoloģija, kas ļauj datoriem veikt uzdevumus, kurus tradicionāli veic cilvēki — piemēram, atbildēt uz klientu jautājumiem, analizēt datus vai automatizēt atkārtojošos procesus. Biznesā MI palīdz ietaupīt laiku, samazināt izmaksas un uzlabot klientu apkalpošanu. Mūsu klienti vidēji ietaupa 15-25 stundas nedēļā katram darbiniekam."
      }
    },
    {
      "@type": "Question",
      "name": "Cik maksā AI automatizācijas ieviešana?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "AI risinājumu cenas sākas no €299 mēnesī par pamata automatizāciju. Sarežģītākiem projektiem, piemēram, pielāgotiem čatbotiem vai datu analīzes sistēmām, cenas tiek noteiktas individuāli. Piedāvājam bezmaksas konsultāciju, lai novērtētu jūsu vajadzības un sniegtu precīzu tāmi."
      }
    },
    {
      "@type": "Question",
      "name": "Cik ilgi aizņem AI risinājuma izstrāde un ieviešana?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Pamata AI čatbota ieviešana aizņem 1-2 nedēļas. Procesu automatizācijas projekti parasti ilgst 2-6 nedēļas atkarībā no sarežģītības. Pilnīgi pielāgoti risinājumi ar datu analīzi un integrācijām var aizņemt 1-3 mēnešus. Sākam ar bezmaksas konsultāciju un izstrādājam detalizētu projekta plānu."
      }
    },
    {
      "@type": "Question",
      "name": "Vai AI čatbots var strādāt latviešu valodā?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Jā, mūsu AI čatboti pilnībā atbalsta latviešu valodu. Izmantojam jaunākās valodas apstrādes tehnoloģijas, kas nodrošina dabīgu un precīzu komunikāciju latviski. Čatboti var apkalpot klientus 24/7, atbildēt uz biežāk uzdotajiem jautājumiem un novirzīt sarežģītākus pieprasījumus pie speciālistiem."
      }
    },
    {
      "@type": "Question",
      "name": "Kā sākt sadarbību ar automatizacijas.lv?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Sāciet ar bezmaksas konsultāciju — sazinieties ar mums pa tālruni +371 20 015 830, e-pastu info@automatizacijas.lv vai WhatsApp. Konsultācijā mēs novērtēsim jūsu biznesa vajadzības, piedāvāsim piemērotāko risinājumu un sniegsim orientējošu tāmi. Nav nekādu saistību — vienkārši aprunāsimies par jūsu mērķiem."
      }
    }
  ]
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "automatizacijas.lv",
  "url": "https://automatizacijas.lv",
  "logo": "https://automatizacijas.lv/favicon.svg",
  "description": "Profesionāli AI automatizācijas risinājumi uzņēmumiem Latvijā",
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
        <title>AI automatizācija uzņēmumiem Latvijā | automatizacijas.lv</title>
        <link
          rel="preload"
          as="image"
          href="/images/hero-typewriter.webp"
          imageSrcSet="/images/hero-typewriter-600.webp 600w, /images/hero-typewriter.webp 1200w"
          imageSizes="(min-width: 1024px) 50vw, 100vw"
        />
        <meta name="description" content="Rēķinu ievade, dokumentu apstrāde, atbildes klientiem: uzbūvējam AI sistēmu, kas šos darbus dara pati, un pieslēdzam to jūsu programmām." />
        <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" />
        <link rel="canonical" href="https://automatizacijas.lv/" />
        <link rel="alternate" hreflang="lv" href="https://automatizacijas.lv/" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://automatizacijas.lv/" />
        <meta property="og:title" content="AI automatizācija uzņēmumiem Latvijā | automatizacijas.lv" />
        <meta property="og:description" content="Rēķinu ievade, dokumentu apstrāde, atbildes klientiem: uzbūvējam AI sistēmu, kas šos darbus dara pati, un pieslēdzam to jūsu programmām." />
        <meta property="og:image" content="https://automatizacijas.lv/og-image.jpg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="AI Automatizācijas Pakalpojumi Latvijā" />
        <meta property="og:site_name" content="automatizacijas.lv" />
        <meta property="og:locale" content="lv_LV" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="AI automatizācija uzņēmumiem Latvijā" />
        <meta name="twitter:description" content="Rēķinu ievade, dokumentu apstrāde, atbildes klientiem: uzbūvējam AI sistēmu, kas šos darbus dara pati, un pieslēdzam to jūsu programmām." />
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
          <HomeLeadForm />
          <HomeServices />
          <HomeBlueprint />
          <HomeCases />
          <HomeWhy />
          <HomeIndustries />
          <HomeClients />
          <HomeFAQ />
        </main>
        <Footer />
      </div>
    </PageTransition>
  );
};

export default Index;
