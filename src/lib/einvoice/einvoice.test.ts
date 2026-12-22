import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { parseAddress, parseDate, parseInvoice } from './parse';
import { parseAmount, round, validIban } from './numbers';
import { buildXml, findProblems, totals } from './ubl';
import { emptyInvoice, type Invoice, type Line, type TextItem } from './types';

/* Rows of [x, text]; a width of 5 per letter is close to 10pt Arial. */
const page = (...rows: [number, string][][]): TextItem[] =>
  rows.flatMap((cells, r) => cells.map(([x, str]) => ({ str, x, y: 40 + r * 16, w: str.length * 5, h: 10 })));

const party = { name: 'SIA Paraugs', regNo: '40000000001', vatNo: 'LV40000000001', street: 'Parauga iela 1', city: 'Rīga', postcode: 'LV-1010', country: 'LV' };
const line = (patch: Partial<Line> = {}): Line => ({ description: 'Darbs', quantity: '1', unit: 'C62', price: '10', vat: 'S21', ...patch });
const valid = (patch: Partial<Invoice> = {}): Invoice => ({
  ...emptyInvoice(),
  number: '1',
  issueDate: '2026-12-01',
  dueDate: '2026-12-15',
  buyerReference: 'L-1',
  iban: 'LV07HABA0000000000001',
  seller: party,
  buyer: { ...party, name: 'SIA Klients', regNo: '40000000002', vatNo: 'LV40000000002' },
  lines: [line()],
  ...patch,
});

describe('numbers', () => {
  it('reads Latvian and English amounts', () => {
    expect(['1 234,56', '1,234.56', '1.234,56', '18,5', '-3', '12 €'].map(parseAmount)).toEqual([1234.56, 1234.56, 1234.56, 18.5, -3, 12]);
    expect(parseAmount('12 gab.')).toBeNull();
  });
  it('rounds half up despite binary noise', () => {
    expect([round(1.005), round(92.652), round(-1.005)]).toEqual([1.01, 92.65, -1.01]);
  });
  it('checks the IBAN checksum', () => {
    expect(validIban('LV07 HABA 0000 0000 0000 1')).toBe(true);
    expect(validIban('LV07HABA0000000000002')).toBe(false);
  });
});

describe('dates and addresses', () => {
  it('reads the date formats invoices use', () => {
    for (const s of ['15.12.2026.', '2026-12-15', '2026. gada 15. decembris', '15. decembrī 2026', '15/12/26']) expect(parseDate(s)).toBe('2026-12-15');
    expect(parseDate('31.02.2026')).toBeNull();
  });
  it('splits addresses in either order', () => {
    expect(parseAddress('Brīvības iela 1-2, Rīga, LV-1010, Latvija')).toEqual({ street: 'Brīvības iela 1-2', city: 'Rīga', postcode: 'LV-1010' });
    expect(parseAddress('Ķekavas nov., Ķekava, Nākotnes iela 12, LV-2123')).toEqual({ street: 'Nākotnes iela 12', city: 'Ķekava', postcode: 'LV-2123' });
  });
});

describe('parseInvoice', () => {
  it('reads the sample PDF offered on the page', async () => {
    const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const doc = await pdfjs.getDocument({ data: new Uint8Array(readFileSync('public/rekina-paraugs.pdf')) }).promise;
    const p = await doc.getPage(1);
    const viewport = p.getViewport({ scale: 1 });
    const items: TextItem[] = [];
    for (const i of (await p.getTextContent()).items) {
      if (!('str' in i) || !i.str.trim()) continue;
      const [x, y] = viewport.convertToViewportPoint(i.transform[4], i.transform[5]);
      items.push({ str: i.str, x, y, w: i.width, h: i.height });
    }
    const { invoice, pdfTotals } = parseInvoice(items);
    expect(invoice).toMatchObject({
      number: 'PAR-2026-014',
      issueDate: '2026-12-15',
      dueDate: '2026-12-29',
      buyerReference: 'L-2026/08',
      seller: { name: 'SIA Paraugs Serviss', regNo: '40000000001', city: 'Rīga' },
      buyer: { name: 'SIA Piemēra Klients', regNo: '40000000002', city: 'Valmiera' },
    });
    expect(invoice.lines.map((l) => [l.quantity, l.unit, l.price, l.vat])).toEqual([
      ['6', 'HUR', '45', 'S21'],
      ['4', 'C62', '18.5', 'S21'],
      ['216', 'KMT', '0.45', 'S21'],
    ]);
    expect(findProblems(invoice)).toEqual([]);
    expect(totals(invoice.lines)).toMatchObject(pdfTotals);
  });

  it('takes the seller from the letterhead and sees a seller without VAT', () => {
    const { invoice } = parseInvoice(
      page(
        [[40, 'IK Jāņa Darbnīca'], [350, 'Rēķins Nr. 7/2026']],
        [[40, 'Reģ. nr. 40002000004'], [350, 'Datums 05.12.2026']],
        [[40, 'Meža iela 3, Cēsis, LV-4101'], [350, 'Apmaksas termiņš 10 dienas']],
        [[40, 'Klients: SIA Alfa Tests, reģ. nr. 50003000005, Brīvības gatve 200, Rīga, LV-1039']],
        [[40, 'Apraksts'], [300, 'Daudz.'], [380, 'Cena'], [460, 'Summa']],
        [[40, 'Krēslu remonts'], [300, '4 gab.'], [380, '35,00'], [460, '140,00']],
        [[40, 'Kopā: 140,00 EUR']],
      ),
    );
    expect(invoice.dueDate).toBe('2026-12-15');
    expect(invoice.seller).toMatchObject({ name: 'IK Jāņa Darbnīca', regNo: '40002000004', city: 'Cēsis' });
    expect(invoice.buyer).toMatchObject({ name: 'SIA Alfa Tests', regNo: '50003000005', street: 'Brīvības gatve 200', city: 'Rīga' });
    expect(invoice.lines).toEqual([{ description: 'Krēslu remonts', quantity: '4', unit: 'C62', price: '35', vat: 'O' }]);
  });

  it('takes VAT out of prices that include it and spreads a discount', () => {
    const table = (net: string, vat: string, total: string, ...row: [number, string][]) =>
      parseInvoice(
        page(
          [[40, 'Pārdevējs: SIA Gamma'], [300, 'PVN Nr. LV40103000008']],
          [[40, 'Prece'], [200, 'Daudzums'], [280, 'Cena'], [360, 'Atlaide'], [440, 'Summa']],
          row,
          [[40, `Summa bez PVN ${net}`]],
          [[40, `PVN 21% ${vat}`]],
          [[40, `Kopā ar PVN ${total}`]],
        ),
      ).invoice.lines[0];
    expect(table('40,00', '8,40', '48,40', [40, 'Noma'], [200, '2'], [280, '24,20'], [440, '48,40'])).toMatchObject({ quantity: '2', price: '20' });
    expect(table('90,00', '18,90', '108,90', [40, 'Darbs'], [200, '2'], [280, '50,00'], [360, '10%'], [440, '90,00'])).toMatchObject({ quantity: '2', price: '45' });
  });

  it('leaves an unreadable document empty instead of inventing data', () => {
    const { invoice } = parseInvoice(page([[40, 'Sapulces protokols par nākamā gada plāniem']]));
    expect(invoice.number).toBe('');
    expect(invoice.lines).toHaveLength(1);
    expect(invoice.lines[0].price).toBe('');
  });

  it('flags credit notes', () => {
    expect(parseInvoice(page([[40, 'Kredītrēķins Nr. 5']])).kind).toBe('credit');
  });
});

describe('findProblems', () => {
  const fields = (patch: Partial<Invoice>) => findProblems(valid(patch)).map((p) => p.field);
  it('accepts a complete invoice', () => expect(fields({})).toEqual([]));
  it('names the field to fix', () => {
    expect(fields({ number: '', iban: 'LV00', buyerReference: ' ' })).toEqual(['number', 'buyerReference', 'iban']);
    expect(fields({ lines: [line({ price: 'x' })] })).toEqual(['lines.0.price']);
    expect(fields({ lines: [line({ vat: 'O' })] })).toEqual(['seller.vatNo']);
    expect(fields({ lines: [line({ vat: 'E' })] })).toEqual(['exemptionReason']);
    expect(fields({ lines: [line({ vat: 'AE' })], buyer: { ...party, vatNo: '' } })).toEqual(['buyer.vatNo']);
  });
});

describe('buildXml', () => {
  it('escapes text, totals per rate and uses the Latvian registration number as the address', () => {
    const xml = buildXml(valid({ seller: { ...party, name: 'SIA "A & B" <x>\u0001' }, lines: [line({ quantity: '3', price: '0,333' }), line({ vat: 'S12' })] }));
    expect(xml).toContain('<cbc:RegistrationName>SIA &quot;A &amp; B&quot; &lt;x&gt;</cbc:RegistrationName>');
    expect(xml).toContain('<cbc:EndpointID schemeID="0218">40000000001</cbc:EndpointID>');
    expect(xml).toContain('<cbc:LineExtensionAmount currencyID="EUR">1.00</cbc:LineExtensionAmount>');
    expect(xml).toContain('<cbc:PayableAmount currencyID="EUR">12.41</cbc:PayableAmount>');
    expect(xml).not.toMatch(/<(c[ab]c:\w+)[^>]*><\/\1>/);
  });
  it('leaves VAT numbers out when the seller is outside VAT', () => {
    const xml = buildXml(valid({ seller: { ...party, vatNo: '' }, lines: [line({ vat: 'O' })] }));
    expect(xml).not.toContain('PartyTaxScheme');
    expect(xml).toContain('VATEX-EU-O');
  });
});
