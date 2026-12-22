import React from 'react';
import { FAQ } from '@/content/homeCopy';

const HomeFAQ = () => {
  return (
    <section className="wrap band">
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-5">
          <p className="label m-0 text-muted-foreground">Jautājumi</p>
          <h2 className="display-2 m-0 mt-4">Biežāk uzdotie jautājumi</h2>
        </div>

        <div className="border-t border-foreground lg:col-span-7">
          {FAQ.map((faq) => (
            <details key={faq.question} className="faq border-b border-border">
              <summary className="display-3 flex cursor-pointer list-none items-baseline justify-between gap-6 py-5">
                {faq.question}
                <span aria-hidden="true" className="faq-sign shrink-0 font-sans text-2xl font-light leading-none" />
              </summary>
              <p className="m-0 pb-6 max-w-[40em] text-muted-foreground">{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HomeFAQ;
