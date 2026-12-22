import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { trackEvent } from '@/lib/analytics';
import { cn } from '@/lib/utils';
import { emptyInvoice, emptyLine, UNITS, VAT_OPTIONS } from '@/lib/einvoice/types';
import type { Invoice, Line, Party } from '@/lib/einvoice/types';
import { parseInvoice, type Draft } from '@/lib/einvoice/parse';
import { buildXml, COUNTRIES, findProblems, lineNet, totals, vatCategory } from '@/lib/einvoice/ubl';
import { PdfError, readPdf } from '@/lib/einvoice/pdf';

/*
  PDF in, Peppol XML out. Everything happens in this tab: the PDF and the invoice
  data are never sent anywhere, and analytics only learn that the tool was used.
  data-clarity-mask keeps the contents out of Microsoft Clarity recordings.
*/

const MAX_FILE = 15 * 1024 * 1024;
/* EDS takes 20 MB; base64 adds a third, and most invoices are far smaller than this */
const MAX_ATTACHMENT = 5 * 1024 * 1024;

const READ_ERRORS: Record<PdfError['reason'], string> = {
  scan: 'Šajā PDF ir tikai attēls, teksta tajā nav, tāpēc datus nolasīt nevar. Izmantojiet PDF, ko saglabājusi rēķinu programma, vai aizpildiet rēķinu ar roku.',
  password: 'PDF ir aizsargāts ar paroli. Saglabājiet to bez paroles un mēģiniet vēlreiz.',
  broken: 'Šo failu neizdevās atvērt. Pārbaudiet, vai tas ir PDF, un mēģiniet vēlreiz.',
};

const eur = (n: number, currency: string) => `${n.toLocaleString('lv-LV', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`;
const fieldId = (field: string) => `er-${field.replace(/\./g, '-')}`;

const toBase64 = (file: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

interface FieldProps {
  field: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  bad: Set<string>;
  hint?: string;
  type?: string;
  className?: string;
  inputMode?: 'decimal' | 'numeric' | 'text';
}

const Field = ({ field, label, value, onChange, bad, hint, type = 'text', className, inputMode }: FieldProps) => {
  const id = fieldId(field);
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <input
        id={id}
        type={type}
        inputMode={inputMode}
        value={value}
        autoComplete="off"
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={bad.has(field) || undefined}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className={cn('field', bad.has(field) && 'border-destructive')}
      />
      {hint && (
        <p id={`${id}-hint`} className="mb-0 mt-2 text-sm text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
};

const PartyFields = ({
  role,
  title,
  party,
  bad,
  onChange,
}: {
  role: 'seller' | 'buyer';
  title: string;
  party: Party;
  bad: Set<string>;
  onChange: (patch: Partial<Party>) => void;
}) => {
  const bind = (key: keyof Party) => ({
    field: `${role}.${key}`,
    value: party[key],
    bad,
    onChange: (v: string) => onChange({ [key]: v }),
  });
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="display-3 mb-5 p-0">{title}</legend>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field {...bind('name')} label="Nosaukums" className="sm:col-span-2" />
        <Field {...bind('regNo')} label="Reģistrācijas numurs" inputMode="numeric" />
        <Field {...bind('vatNo')} label="PVN numurs" />
        <Field {...bind('street')} label="Iela, māja" className="sm:col-span-2" />
        <Field {...bind('city')} label="Pilsēta vai novads" />
        <Field {...bind('postcode')} label="Pasta indekss" />
        <div>
          <label htmlFor={fieldId(`${role}.country`)} className="field-label">
            Valsts
          </label>
          <select id={fieldId(`${role}.country`)} className="field" value={party.country} onChange={(e) => onChange({ country: e.target.value })}>
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </fieldset>
  );
};

const PdfToEInvoice = () => {
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [attach, setAttach] = useState(true);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);

  const show = (inv: Invoice, d: Draft | null, f: File | null) => {
    setInvoice(inv);
    setDraft(d);
    setFile(f);
    setAttach(!!f && f.size <= MAX_ATTACHMENT);
    setDownloaded(false);
    requestAnimationFrame(() => resultHeading.current?.focus());
  };

  const open = async (f: File, source: 'file' | 'sample') => {
    setError('');
    if (f.size > MAX_FILE) {
      setError('PDF ir lielāks par 15 MB. Mēģiniet ar mazāku failu.');
      return;
    }
    setReading(true);
    try {
      const d = parseInvoice(await readPdf(await f.arrayBuffer()));
      show(d.invoice, d, f);
      trackEvent('einvoice_pdf_read', { source });
    } catch (e) {
      const reason = e instanceof PdfError ? e.reason : 'broken';
      setError(READ_ERRORS[reason]);
      trackEvent('einvoice_pdf_failed', { reason });
    } finally {
      setReading(false);
    }
  };

  const openSample = async () => {
    setError('');
    try {
      const response = await fetch('/rekina-paraugs.pdf');
      if (!response.ok) throw new Error(String(response.status));
      await open(new File([await response.blob()], 'rekina-paraugs.pdf', { type: 'application/pdf' }), 'sample');
    } catch {
      setError('Paraugu neizdevās ielādēt. Mēģiniet vēlreiz.');
    }
  };

  const reset = () => {
    setInvoice(null);
    setDraft(null);
    setFile(null);
    setError('');
  };

  if (!invoice) {
    return (
      <div className="sheet" data-clarity-mask="True">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const f = e.dataTransfer.files[0];
            if (f && !reading) void open(f, 'file');
          }}
          className={cn(
            'rounded-xl border border-dashed border-input bg-background px-6 py-12 text-center lg:py-20',
            dragging && 'border-foreground bg-muted',
          )}
        >
          <p className="display-3 m-0">{reading ? 'Nolasa rēķinu' : 'Ievelciet rēķina PDF šeit'}</p>
          <p className="mx-auto mb-0 mt-3 max-w-[32em] text-muted-foreground">
            Fails paliek jūsu datorā. To nolasa pārlūks, nekas netiek augšupielādēts.
          </p>
          <input
            ref={input}
            type="file"
            accept="application/pdf,.pdf"
            aria-label="Rēķina PDF"
            className="sr-only"
            tabIndex={-1}
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f) void open(f, 'file');
            }}
          />
          <button type="button" disabled={reading} onClick={() => input.current?.click()} className="btn btn-solid mt-8 disabled:opacity-60">
            Izvēlēties PDF
          </button>
        </div>
        {error && (
          <p role="alert" className="mb-0 mt-5 text-destructive">
            {error}
          </p>
        )}
        <p className="mb-0 mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem]">
          <button type="button" disabled={reading} onClick={() => void openSample()} className="link cursor-pointer border-0 bg-transparent p-0">
            Izmēģināt ar parauga rēķinu
          </button>
          <button type="button" disabled={reading} onClick={() => show(emptyInvoice(), null, null)} className="link cursor-pointer border-0 bg-transparent p-0">
            Aizpildīt bez PDF
          </button>
        </p>
      </div>
    );
  }

  const set = (patch: Partial<Invoice>) => {
    setInvoice({ ...invoice, ...patch });
    setDownloaded(false);
  };
  const setLine = (i: number, patch: Partial<Line>) => set({ lines: invoice.lines.map((l, n) => (n === i ? { ...l, ...patch } : l)) });

  const problems = findProblems(invoice);
  const bad = new Set(problems.map((p) => p.field));
  const sum = totals(invoice.lines);
  const printed = draft?.pdfTotals.payable;
  const mismatch = printed !== undefined && Math.abs(printed - sum.payable) > 0.004;

  const focusField = (field: string) => {
    const target = document.getElementById(fieldId(field));
    target?.focus();
    target?.scrollIntoView({ block: 'center' });
  };

  const download = async () => {
    if (problems.length) {
      focusField(problems[0].field);
      return;
    }
    const attachment = attach && file ? { filename: file.name.replace(/[^\w.-]+/g, '_'), base64: await toBase64(file) } : undefined;
    const url = URL.createObjectURL(new Blob([buildXml(invoice, attachment)], { type: 'application/xml' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `e-rekins-${invoice.number.trim().replace(/[^\w.-]+/g, '-')}.xml`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    setDownloaded(true);
    trackEvent('einvoice_xml_downloaded', { lines: invoice.lines.length });
  };

  const bind = (field: 'number' | 'issueDate' | 'dueDate' | 'buyerReference' | 'iban' | 'note' | 'exemptionReason') => ({
    field,
    value: invoice[field],
    bad,
    onChange: (v: string) => set({ [field]: v }),
  });

  return (
    <div className="sheet" data-clarity-mask="True">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 ref={resultHeading} tabIndex={-1} className="display-3 m-0 outline-none">
            {file ? 'Pārbaudiet nolasīto' : 'Aizpildiet rēķinu'}
          </h2>
          <p className="mb-0 mt-2 max-w-[38em] break-words text-muted-foreground">
            {file
              ? `${file.name}. Salīdziniet laukus ar PDF, jo automātiska nolasīšana var kļūdīties.`
              : 'Kad visi lauki ir aizpildīti, lejupielādējiet e-rēķina failu.'}
          </p>
        </div>
        <button type="button" onClick={reset} className="btn btn-line">
          Sākt no jauna
        </button>
      </div>

      {draft?.kind === 'credit' && (
        <p role="alert" className="mb-0 mt-6 text-destructive">
          Šis izskatās pēc kredītrēķina. Rīks veido tikai parastu rēķinu, tāpēc kredītrēķinu tā nesagatavojiet.
        </p>
      )}
      {draft?.kind === 'advance' && (
        <p role="alert" className="mb-0 mt-6 text-destructive">
          Šis izskatās pēc avansa rēķina. Rīks to sagatavos kā parastu rēķinu. Ja tas neder, saskaņojiet ar grāmatvedi.
        </p>
      )}

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Field {...bind('number')} label="Rēķina numurs" />
        <Field {...bind('issueDate')} label="Rēķina datums" type="date" />
        <Field {...bind('dueDate')} label="Apmaksas termiņš" type="date" />
        <div>
          <label htmlFor="er-currency" className="field-label">
            Valūta
          </label>
          <select id="er-currency" className="field" value={invoice.currency} onChange={(e) => set({ currency: e.target.value })}>
            {['EUR', 'USD', 'GBP', 'SEK', 'PLN'].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <Field
          {...bind('buyerReference')}
          label="Pircēja atsauce"
          hint="Līguma vai pasūtījuma numurs. Ja tāda nav, kontaktpersona pie pircēja."
          className="sm:col-span-2"
        />
        <Field {...bind('iban')} label="Konts, uz kuru maksāt (IBAN)" className="sm:col-span-2" />
      </div>

      <div className="mt-12 grid gap-12 lg:grid-cols-2">
        <PartyFields role="seller" title="Pārdevējs" party={invoice.seller} bad={bad} onChange={(p) => set({ seller: { ...invoice.seller, ...p } })} />
        <PartyFields role="buyer" title="Pircējs" party={invoice.buyer} bad={bad} onChange={(p) => set({ buyer: { ...invoice.buyer, ...p } })} />
      </div>

      <h3 id="er-lines" tabIndex={-1} className="display-3 mb-0 mt-12 outline-none">
        Preces un pakalpojumi
      </h3>
      <ol className="m-0 mt-5 list-none border-t border-border p-0">
        {invoice.lines.map((l, i) => (
          <li key={i} className="grid grid-cols-2 gap-4 border-b border-border py-6 sm:grid-cols-4 lg:grid-cols-12 lg:items-end">
            <Field
              field={`lines.${i}.description`}
              label="Nosaukums"
              value={l.description}
              bad={bad}
              onChange={(v) => setLine(i, { description: v })}
              className="col-span-2 sm:col-span-4 lg:col-span-12"
            />
            <Field
              field={`lines.${i}.quantity`}
              label="Daudzums"
              inputMode="decimal"
              value={l.quantity}
              bad={bad}
              onChange={(v) => setLine(i, { quantity: v })}
              className="lg:col-span-2"
            />
            <div className="lg:col-span-2">
              <label htmlFor={`er-lines-${i}-unit`} className="field-label">
                Mērvienība
              </label>
              <select id={`er-lines-${i}-unit`} className="field" value={l.unit} onChange={(e) => setLine(i, { unit: e.target.value })}>
                {UNITS.map((u) => (
                  <option key={u.code} value={u.code}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>
            <Field
              field={`lines.${i}.price`}
              label="Cena bez PVN"
              inputMode="decimal"
              value={l.price}
              bad={bad}
              onChange={(v) => setLine(i, { price: v })}
              className="lg:col-span-2"
            />
            <div className="lg:col-span-3">
              <label htmlFor={`er-lines-${i}-vat`} className="field-label">
                PVN
              </label>
              <select id={`er-lines-${i}-vat`} className="field" value={l.vat} onChange={(e) => setLine(i, { vat: e.target.value as Line['vat'] })}>
                {VAT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-span-2 flex items-center justify-between gap-4 lg:col-span-3 lg:min-h-[3rem]">
              <span className="tabular-nums">{eur(lineNet(l), invoice.currency)}</span>
              {invoice.lines.length > 1 && (
                <button
                  type="button"
                  onClick={() => set({ lines: invoice.lines.filter((_, n) => n !== i) })}
                  aria-label={`Noņemt ${i + 1}. rindu`}
                  className="link cursor-pointer border-0 bg-transparent p-0"
                >
                  Noņemt
                </button>
              )}
            </div>
          </li>
        ))}
      </ol>
      <button
        type="button"
        onClick={() => set({ lines: [...invoice.lines, { ...emptyLine(), vat: invoice.lines[invoice.lines.length - 1]?.vat ?? 'S21' }] })}
        className="btn btn-line mt-6"
      >
        Pievienot rindu
      </button>

      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <div className="grid content-start gap-5">
          {invoice.lines.some((l) => l.vat === 'E') && (
            <Field {...bind('exemptionReason')} label="Atbrīvojuma pamatojums" hint="Piemēram, PVN likuma pants, uz ko atsaucas rēķins." />
          )}
          <Field {...bind('note')} label="Piezīme pircējam (nav obligāta)" />
          {file && file.size <= MAX_ATTACHMENT && (
            <label className="flex cursor-pointer items-start gap-3">
              <input type="checkbox" checked={attach} onChange={(e) => setAttach(e.target.checked)} className="mt-1 h-4 w-4 accent-black" />
              <span>Pievienot oriģinālo PDF e-rēķina failam</span>
            </label>
          )}
        </div>
        <dl className="m-0 border-t border-border tabular-nums">
          <div className="flex justify-between gap-4 border-b border-border py-3">
            <dt>Summa bez PVN</dt>
            <dd className="m-0">{eur(sum.net, invoice.currency)}</dd>
          </div>
          {sum.groups.map((g) => (
            <div key={g.code} className="flex justify-between gap-4 border-b border-border py-3">
              <dt>{vatCategory(g.code).id === 'S' ? `PVN ${vatCategory(g.code).rate}%` : VAT_OPTIONS.find((o) => o.value === g.code)?.label}</dt>
              <dd className="m-0">{eur(g.tax, invoice.currency)}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-4 border-b border-border py-3 text-lg font-medium">
            <dt>Kopā apmaksai</dt>
            <dd className="m-0">{eur(sum.payable, invoice.currency)}</dd>
          </div>
        </dl>
      </div>

      {mismatch && (
        <p role="status" className="mb-0 mt-6 text-destructive">
          {`PDF kopsumma ir ${eur(printed, invoice.currency)}, bet no rindām sanāk ${eur(sum.payable, invoice.currency)}. Pārbaudiet daudzumus, cenas un PVN.`}
        </p>
      )}

      <div className="mt-10 border-t border-border pt-8">
        {problems.length > 0 && (
          <div className="mb-8">
            <p className="m-0 font-medium">Pirms lejupielādes vēl jāsakārto:</p>
            <ul className="m-0 mt-3 list-none space-y-2 p-0">
              {problems.map((p) => (
                <li key={p.field + p.message}>
                  <button type="button" onClick={() => focusField(p.field)} className="link cursor-pointer border-0 bg-transparent p-0 text-left">
                    {p.message}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <button type="button" onClick={() => void download()} className="btn btn-solid w-full sm:w-auto">
          Lejupielādēt e-rēķinu (XML)
        </button>
        {downloaded && (
          <div role="status" className="mt-8 max-w-[42em]">
            <p className="display-3 m-0">E-rēķina fails ir lejupielādēts</p>
            <p className="mb-0 mt-3">
              Pircējam tas vēl nav nosūtīts. Augšupielādējiet XML failu portālā{' '}
              <a href="https://latvija.gov.lv" target="_blank" rel="noopener noreferrer" className="link">
                Latvija.gov.lv
              </a>{' '}
              e-adreses sadaļā vai nosūtiet caur savu e-rēķinu operatoru.
            </p>
            <p className="mb-0 mt-3">
              Rēķinu ir daudz?{' '}
              <Link to="/contact?offer=pdf-uz-e-rekinu" className="link">
                Pieslēgsim e-rēķinus jūsu grāmatvedības programmai
              </Link>
              , un tie aizies paši.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PdfToEInvoice;
