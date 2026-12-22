import type { Invoice, Line, Party, VatCode } from './types';
import { parseAmount, round, validIban } from './numbers';

/*
  Builds a Peppol BIS Billing 3.0 invoice (UBL 2.1, EN 16931). Output is checked
  against the official CEN and Peppol Schematron rules, see docs/pdf-uz-e-rekinu.md.
*/

/* Peppol electronic address scheme of a VAT number, by country. */
const VAT_ENDPOINT: Record<string, string> = { LV: '9939', LT: '9937', EE: '9931', PL: '9945', DE: '9930' };

export const COUNTRIES = [
  { code: 'LV', label: 'Latvija' },
  { code: 'LT', label: 'Lietuva' },
  { code: 'EE', label: 'Igaunija' },
  { code: 'PL', label: 'Polija' },
  { code: 'DE', label: 'Vācija' },
];

export const vatCategory = (v: VatCode): { id: string; rate: number } =>
  v[0] === 'S' ? { id: 'S', rate: Number(v.slice(1)) } : { id: v, rate: 0 };

export const lineNet = (l: Line): number => round((parseAmount(l.quantity) ?? 0) * (parseAmount(l.price) ?? 0));

export interface VatGroup {
  code: VatCode;
  base: number;
  tax: number;
}

export function totals(lines: Line[]): { net: number; vat: number; payable: number; groups: VatGroup[] } {
  const groups: VatGroup[] = [];
  for (const l of lines) {
    const hit = groups.find((g) => g.code === l.vat);
    if (hit) hit.base = round(hit.base + lineNet(l));
    else groups.push({ code: l.vat, base: lineNet(l), tax: 0 });
  }
  for (const g of groups) g.tax = round((g.base * vatCategory(g.code).rate) / 100);
  const net = round(groups.reduce((s, g) => s + g.base, 0));
  const vat = round(groups.reduce((s, g) => s + g.tax, 0));
  return { net, vat, payable: round(net + vat), groups };
}

const compact = (s: string) => s.replace(/\s/g, '').toUpperCase();
export const isLvRegNo = (s: string) => /^\d{11}$/.test(compact(s));

function endpoint(p: Party): { scheme: string; id: string } | null {
  if (p.country === 'LV' && isLvRegNo(p.regNo)) return { scheme: '0218', id: compact(p.regNo) };
  if (p.vatNo && VAT_ENDPOINT[p.country]) return { scheme: VAT_ENDPOINT[p.country], id: compact(p.vatNo) };
  return null;
}

export interface Problem {
  /* id of the form field to fix */
  field: string;
  message: string;
}

const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));

/* Everything that would make the file fail the Peppol rules, in the visitor's words. */
export function findProblems(inv: Invoice): Problem[] {
  const out: Problem[] = [];
  const add = (field: string, message: string) => out.push({ field, message });

  if (!inv.number.trim()) add('number', 'Ierakstiet rēķina numuru.');
  if (!isDate(inv.issueDate)) add('issueDate', 'Norādiet rēķina datumu.');
  if (!isDate(inv.dueDate)) add('dueDate', 'Norādiet apmaksas termiņu.');
  if (!inv.buyerReference.trim())
    add('buyerReference', 'Ierakstiet pircēja atsauci: līguma vai pasūtījuma numuru vai kontaktpersonu.');
  if (inv.iban.trim() && !validIban(inv.iban)) add('iban', 'IBAN nav pareizs. Pārbaudiet, vai nav izlaista zīme.');
  if (!inv.iban.trim()) add('iban', 'Ierakstiet konta numuru (IBAN), uz kuru jāmaksā.');

  const usesO = inv.lines.some((l) => l.vat === 'O');
  for (const role of ['seller', 'buyer'] as const) {
    const p = inv[role];
    const who = role === 'seller' ? 'pārdevēja' : 'pircēja';
    if (!p.name.trim()) add(`${role}.name`, `Ierakstiet ${who} nosaukumu.`);
    if (p.country === 'LV' && !isLvRegNo(p.regNo))
      add(`${role}.regNo`, `Ierakstiet ${who} reģistrācijas numuru, 11 cipari.`);
    if (p.vatNo.trim()) {
      const ok = p.country === 'LV' ? /^LV\d{11}$/.test(compact(p.vatNo)) : compact(p.vatNo).startsWith(p.country) && compact(p.vatNo).length > 7;
      if (!ok) add(`${role}.vatNo`, `Pārbaudiet ${who} PVN numuru. Tas sākas ar ${p.country}${p.country === 'LV' ? ', aiz tā 11 cipari' : ''}.`);
    } else if (p.country !== 'LV') {
      add(`${role}.vatNo`, `Ierakstiet ${who} PVN numuru.`);
    }
    if (!p.city.trim()) add(`${role}.city`, `Ierakstiet ${who} pilsētu vai novadu.`);
  }

  if (!inv.lines.length) add('lines', 'Pievienojiet vismaz vienu rindu.');
  inv.lines.forEach((l, i) => {
    if (!l.description.trim()) add(`lines.${i}.description`, `${i + 1}. rindai trūkst nosaukuma.`);
    const q = parseAmount(l.quantity);
    if (q === null || q === 0) add(`lines.${i}.quantity`, `${i + 1}. rindai nav pareiza daudzuma.`);
    const price = parseAmount(l.price);
    if (price === null) add(`lines.${i}.price`, `${i + 1}. rindai nav pareizas cenas.`);
    else if (price < 0) add(`lines.${i}.price`, `${i + 1}. rindai cena nevar būt negatīva. Atlaidei ierakstiet negatīvu daudzumu.`);
  });
  if (usesO && inv.lines.some((l) => l.vat !== 'O'))
    add('lines', 'Rindas "Nav PVN maksātājs" nevar jaukt ar citām PVN likmēm.');
  if (usesO && inv.seller.vatNo.trim())
    add('seller.vatNo', 'Pārdevējam ir PVN numurs, bet rindās izvēlēts "Nav PVN maksātājs". Atstājiet vienu.');
  if (!usesO && inv.lines.length > 0 && !inv.seller.vatNo.trim())
    add('seller.vatNo', 'Ierakstiet pārdevēja PVN numuru vai rindās izvēlieties "Nav PVN maksātājs".');
  if (inv.lines.some((l) => l.vat === 'AE') && !inv.buyer.vatNo.trim())
    add('buyer.vatNo', 'Reversajam PVN vajag pircēja PVN numuru.');
  if (inv.lines.some((l) => l.vat === 'E') && !inv.exemptionReason.trim())
    add('exemptionReason', 'Ierakstiet pamatojumu, kāpēc darījums ir atbrīvots no PVN.');
  if (totals(inv.lines).payable < 0) add('lines', 'Rēķina summa ir negatīva. Kredītrēķinus šis rīks neveido.');
  return out;
}

const esc = (s: string) =>
  s
    // characters XML 1.0 does not allow
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '')
    .trim()
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

type Attrs = Record<string, string>;
const attrs = (a: Attrs = {}) => Object.entries(a).map(([k, v]) => ` ${k}="${esc(v)}"`).join('');
/* leaf element; an empty value writes nothing, because Peppol forbids empty elements */
const el = (name: string, value: string, a?: Attrs) => (value.trim() ? `<cbc:${name}${attrs(a)}>${esc(value)}</cbc:${name}>` : '');
const group = (name: string, ...children: string[]) => {
  const body = children.filter(Boolean).join('');
  return body ? `<cac:${name}>${body}</cac:${name}>` : '';
};

const taxCategory = (name: string, code: VatCode, reason = '') => {
  const c = vatCategory(code);
  const why = code === 'AE' ? ['VATEX-EU-AE', 'Reverse charge'] : code === 'O' ? ['VATEX-EU-O', 'Not subject to VAT'] : ['', code === 'E' ? reason : ''];
  const withReason = name === 'TaxCategory';
  return group(
    name,
    el('ID', c.id),
    code === 'O' ? '' : el('Percent', String(c.rate)),
    withReason ? el('TaxExemptionReasonCode', why[0]) : '',
    withReason ? el('TaxExemptionReason', why[1]) : '',
    group('TaxScheme', el('ID', 'VAT')),
  );
};

export interface Attachment {
  filename: string;
  base64: string;
}

export function buildXml(inv: Invoice, attachment?: Attachment): string {
  const sum = totals(inv.lines);
  const cur = { currencyID: inv.currency };
  const money = (name: string, n: number) => el(name, n.toFixed(2), cur);
  // an invoice outside the scope of VAT must not carry VAT numbers (BR-O-02)
  const outsideVat = inv.lines.some((l) => l.vat === 'O');

  const party = (p: Party) => {
    const ep = endpoint(p);
    return group(
      'Party',
      ep ? el('EndpointID', ep.id, { schemeID: ep.scheme }) : '',
      group('PartyName', el('Name', p.name)),
      group(
        'PostalAddress',
        el('StreetName', p.street),
        el('CityName', p.city),
        el('PostalZone', p.postcode),
        group('Country', el('IdentificationCode', p.country)),
      ),
      p.vatNo.trim() && !outsideVat
        ? group('PartyTaxScheme', el('CompanyID', compact(p.vatNo)), group('TaxScheme', el('ID', 'VAT')))
        : '',
      group(
        'PartyLegalEntity',
        el('RegistrationName', p.name),
        el('CompanyID', compact(p.regNo), p.country === 'LV' && isLvRegNo(p.regNo) ? { schemeID: '0218' } : undefined),
      ),
    );
  };

  const body = [
    el('CustomizationID', 'urn:cen.eu:en16931:2017#compliant#urn:fdc:peppol.eu:2017:poacc:billing:3.0'),
    el('ProfileID', 'urn:fdc:peppol.eu:2017:poacc:billing:01:1.0'),
    el('ID', inv.number),
    el('IssueDate', inv.issueDate),
    el('DueDate', inv.dueDate),
    el('InvoiceTypeCode', '380'),
    el('Note', inv.note),
    el('DocumentCurrencyCode', inv.currency),
    el('BuyerReference', inv.buyerReference),
    attachment
      ? group(
          'AdditionalDocumentReference',
          el('ID', inv.number),
          el('DocumentDescription', 'PDF'),
          group(
            'Attachment',
            el('EmbeddedDocumentBinaryObject', attachment.base64, { mimeCode: 'application/pdf', filename: attachment.filename }),
          ),
        )
      : '',
    group('AccountingSupplierParty', party(inv.seller)),
    group('AccountingCustomerParty', party(inv.buyer)),
    group(
      'PaymentMeans',
      el('PaymentMeansCode', '30'),
      el('PaymentID', inv.number),
      group('PayeeFinancialAccount', el('ID', compact(inv.iban)), el('Name', inv.seller.name)),
    ),
    group(
      'TaxTotal',
      money('TaxAmount', sum.vat),
      ...sum.groups.map((g) =>
        group('TaxSubtotal', money('TaxableAmount', g.base), money('TaxAmount', g.tax), taxCategory('TaxCategory', g.code, inv.exemptionReason)),
      ),
    ),
    group(
      'LegalMonetaryTotal',
      money('LineExtensionAmount', sum.net),
      money('TaxExclusiveAmount', sum.net),
      money('TaxInclusiveAmount', sum.payable),
      money('PayableAmount', sum.payable),
    ),
    ...inv.lines.map((l, i) =>
      group(
        'InvoiceLine',
        el('ID', String(i + 1)),
        el('InvoicedQuantity', String(parseAmount(l.quantity) ?? 0), { unitCode: l.unit }),
        money('LineExtensionAmount', lineNet(l)),
        group('Item', el('Name', l.description), taxCategory('ClassifiedTaxCategory', l.vat)),
        group('Price', el('PriceAmount', String(parseAmount(l.price) ?? 0), cur)),
      ),
    ),
  ];

  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"' +
    ' xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"' +
    ' xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">' +
    body.filter(Boolean).join('\n') +
    '</Invoice>\n'
  );
}
