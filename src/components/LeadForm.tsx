import React, { useState } from 'react';
import { trackFormSubmission } from '@/lib/analytics';
import { browserAttribution } from '@/lib/attribution';
import { FORM } from '@/content/homeCopy';
import { HOME_LEAD_SOURCE, LEAD_FORM_ENDPOINT, buildLeadFormData, isLeadSendable, thanksText } from '@/lib/leadForm';

type Status = 'idle' | 'sending' | 'sent' | 'error' | 'invalid';

interface LeadFormProps {
  /* goes out as form_source so the inbox says which page sent the lead; the home page is the default */
  source?: string;
  /* GA4 form_submission name */
  eventName?: string;
}

const LeadForm = ({ source = HOME_LEAD_SOURCE, eventName = 'home_lead_form' }: LeadFormProps) => {
  const [formData, setFormData] = useState({ problem: '', email: '', name: '' });
  const [status, setStatus] = useState<Status>('idle');

  const update = (field: keyof typeof formData) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((data) => ({ ...data, [field]: e.target.value }));
    setStatus((s) => (s === 'invalid' ? 'idle' : s));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLeadSendable(formData)) {
      setStatus('invalid');
      return;
    }
    setStatus('sending');

    const attribution = browserAttribution();
    const body = buildLeadFormData(formData, {
      pageUrl: window.location.href,
      landingPage: attribution.landing_page,
      trafficSource: `${attribution.source} / ${attribution.medium}`,
      source,
    });

    try {
      const response = await fetch(LEAD_FORM_ENDPOINT, {
        method: 'POST',
        body,
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) throw new Error(`Form submission failed: ${response.status}`);
      trackFormSubmission(eventName, { form_source: source });
      setStatus('sent');
    } catch (error) {
      console.error('Lead form submission error:', error);
      setStatus('error');
    }
  };

  return (
    <section id="konsultacija" className="band band-ink">
      <div className="wrap grid gap-10 lg:grid-cols-12 lg:gap-14 lg:items-start">
        <div className="lg:col-span-5">
          <p className="label m-0 text-smoke">{FORM.label}</p>
          <h2 className="display-2 m-0 mt-4">{FORM.title}</h2>
          <p className="mt-5 mb-0 text-lg text-ink-muted max-w-[26em]">{FORM.text}</p>
          <p className="mt-8 mb-0 text-ink-muted">
            Var arī uzreiz zvanīt vai rakstīt:
            <br />
            <a href="tel:+37120015830" className="text-ink-foreground underline underline-offset-4">
              +371 20 015 830
            </a>
            <br />
            <a
              href="mailto:info@automatizacijas.lv"
              className="text-ink-foreground underline underline-offset-4"
            >
              info@automatizacijas.lv
            </a>
          </p>
        </div>

        <div className="sheet lg:col-span-7">
          {status === 'sent' ? (
            <div role="status" className="py-6">
              <h3 className="display-3 m-0">
                <span className="mark">{FORM.successTitle}</span>
              </h3>
              <p className="mt-4 mb-0 text-lg">{thanksText(formData.name, formData.email)}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="grid gap-6 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="lead-problem" className="field-label">
                  {FORM.problemLabel}
                </label>
                <textarea
                  id="lead-problem"
                  name="problem"
                  required
                  rows={4}
                  placeholder={FORM.problemPlaceholder}
                  value={formData.problem}
                  onChange={update('problem')}
                  className="field"
                />
              </div>

              <div>
                <label htmlFor="lead-email" className="field-label">
                  {FORM.emailLabel}
                </label>
                <input
                  id="lead-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={formData.email}
                  onChange={update('email')}
                  className="field"
                />
              </div>

              <div>
                <label htmlFor="lead-name" className="field-label">
                  {FORM.nameLabel} <span className="font-normal text-muted-foreground">{FORM.nameHint}</span>
                </label>
                <input
                  id="lead-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={formData.name}
                  onChange={update('name')}
                  className="field"
                />
              </div>

              <div className="sm:col-span-2">
                <button type="submit" disabled={status === 'sending'} className="btn btn-solid w-full sm:w-auto disabled:opacity-60">
                  {status === 'sending' ? FORM.sending : FORM.submit}
                </button>

                {status === 'invalid' && (
                  <p role="alert" className="mt-4 mb-0 text-destructive">
                    {FORM.invalidText}
                  </p>
                )}

                {status === 'error' && (
                  <p role="alert" className="mt-4 mb-0 text-destructive">
                    {FORM.errorText}
                  </p>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default LeadForm;
