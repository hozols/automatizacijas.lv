import React from 'react';
import Reveal from '@/components/motion/Reveal';

/* An editorial colour field: the sand wash, obsidian text, no card chrome. */
const HomeWhy = () => {
  return (
    <section className="wrap pb-6 lg:pb-10">
      <div className="panel panel-sand grid gap-8 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-5">
          <p className="label m-0 opacity-70">Konteksts</p>
          <h2 className="display-2 m-0 mt-4">
            <Reveal text="Kāpēc tieši tagad" />
          </h2>
        </div>

        <div className="max-w-[40em] space-y-5 text-[1.0625rem] leading-relaxed lg:col-span-7">
          <p className="m-0">
            Daudziem uzņēmumiem Latvijā darbs joprojām notiek Excel failos, e-pastos un programmās, kas savā
            starpā nesadarbojas. <strong>Mākslīgais intelekts</strong> un mūsdienu izstrādes rīki ļauj uzbūvēt
            tieši tādu risinājumu, kāds vajadzīgs, nevis pielāgot procesu gatavai programmai.
          </p>
          <p className="m-0">
            Tas der gan nelielam e-komercijas veikalam, gan ražošanas uzņēmumam: no iekšējā rīka vienam
            procesam līdz platformai klientiem un darbiniekiem, no atskaitēm līdz datu analīzei, kas parāda,
            kas uzņēmumā notiek.
          </p>
          <p className="m-0">
            <strong>automatizacijas.lv</strong> uzbūvē pielāgotus biznesa rīkus, platformas un AI datu analīzi,
            un pievieno automatizāciju un mājaslapas tur, kur tās vajag. Sāciet ar problēmu, un kopā izlemsim,
            kas tai der.
          </p>
        </div>
      </div>
    </section>
  );
};

export default HomeWhy;
