/* The invoice as the visitor edits it: plain strings, the way they are typed in the form. */

export interface Party {
  name: string;
  regNo: string;
  vatNo: string;
  street: string;
  city: string;
  postcode: string;
  country: string;
}

/* VAT treatment of a line. S21/S12/S5 are the Latvian rates, the rest are EN 16931 category codes. */
export type VatCode = 'S21' | 'S12' | 'S5' | 'Z' | 'AE' | 'E' | 'O';

export interface Line {
  description: string;
  quantity: string;
  unit: string;
  /* price for one unit, without VAT */
  price: string;
  vat: VatCode;
}

export interface Invoice {
  number: string;
  issueDate: string;
  dueDate: string;
  currency: string;
  buyerReference: string;
  note: string;
  iban: string;
  exemptionReason: string;
  seller: Party;
  buyer: Party;
  lines: Line[];
}

/* What the PDF itself says the totals are; compared with the totals we calculate. */
export interface PdfTotals {
  net?: number;
  vat?: number;
  payable?: number;
}

export interface TextItem {
  str: string;
  x: number;
  /* distance from the top of the document, pages stacked */
  y: number;
  w: number;
  h: number;
}

export const emptyParty = (): Party => ({ name: '', regNo: '', vatNo: '', street: '', city: '', postcode: '', country: 'LV' });
export const emptyLine = (): Line => ({ description: '', quantity: '1', unit: 'C62', price: '', vat: 'S21' });
export const emptyInvoice = (): Invoice => ({
  number: '',
  issueDate: '',
  dueDate: '',
  currency: 'EUR',
  buyerReference: '',
  note: '',
  iban: '',
  exemptionReason: '',
  seller: emptyParty(),
  buyer: emptyParty(),
  lines: [emptyLine()],
});

export const VAT_OPTIONS: { value: VatCode; label: string }[] = [
  { value: 'S21', label: '21%' },
  { value: 'S12', label: '12%' },
  { value: 'S5', label: '5%' },
  { value: 'Z', label: '0%' },
  { value: 'AE', label: 'Reversais PVN' },
  { value: 'E', label: 'Atbrīvots no PVN' },
  { value: 'O', label: 'Nav PVN maksātājs' },
];

/* UN/ECE Recommendation 20 unit codes with the spellings Latvian invoices use. */
export const UNITS: { code: string; label: string; match: RegExp }[] = [
  { code: 'C62', label: 'gab.', match: /^(gab|gb|pcs?|vien|vienība|vienības|reize|reizes)\.?$/i },
  { code: 'HUR', label: 'stunda', match: /^(h|st|std|stunda|stundas|hours?|hrs?)\.?$/i },
  { code: 'DAY', label: 'diena', match: /^(d|dn|diena|dienas|days?)\.?$/i },
  { code: 'MON', label: 'mēnesis', match: /^(mēn|men|mēnesis|mēneši|months?)\.?$/i },
  { code: 'SET', label: 'komplekts', match: /^(kompl|kpl|komplekts|komplekti|sets?)\.?$/i },
  { code: 'KGM', label: 'kg', match: /^kg\.?$/i },
  { code: 'TNE', label: 'tonna', match: /^(t|tonna|tonnas)\.?$/i },
  { code: 'LTR', label: 'litrs', match: /^(l|litrs|litri)\.?$/i },
  { code: 'MTR', label: 'm', match: /^(m|t\.?m)\.?$/i },
  { code: 'KMT', label: 'km', match: /^km\.?$/i },
  { code: 'MTK', label: 'm²', match: /^(m2|m²|kv\.?\s?m)\.?$/i },
  { code: 'MTQ', label: 'm³', match: /^(m3|m³|kub\.?\s?m)\.?$/i },
  { code: 'KWH', label: 'kWh', match: /^kwh$/i },
];
