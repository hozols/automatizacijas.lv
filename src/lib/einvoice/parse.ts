import { emptyInvoice, emptyLine, emptyParty, UNITS } from './types';
import type { Invoice, Line, Party, PdfTotals, TextItem, VatCode } from './types';
import { parseAmount, plain, round, validIban } from './numbers';

/*
  Turns the text layer of a PDF invoice into a draft. Every Latvian accounting
  program lays its invoices out differently, so this looks for labels and for
  arithmetic (quantity x price = sum), not for fixed positions. Whatever it cannot
  find stays empty and the visitor fills it in.
*/

export interface Draft {
  invoice: Invoice;
  pdfTotals: PdfTotals;
  /* the document calls itself something other than a plain invoice */
  kind: 'invoice' | 'credit' | 'advance';
}

interface Seg {
  text: string;
  x: number;
  right: number;
}

interface Row {
  y: number;
  h: number;
  segs: Seg[];
  text: string;
}

/* Text items to rows, each row cut into segments where the gap is wider than a word space. */
export function toRows(items: TextItem[]): Row[] {
  const sorted = [...items].sort((a, b) => a.y - b.y || a.x - b.x);
  const lines: TextItem[][] = [];
  for (const it of sorted) {
    const line = lines.find((l) => Math.abs(l[0].y - it.y) < Math.min(l[0].h, it.h) * 0.45);
    if (line) line.push(it);
    else lines.push([it]);
  }
  const rows = lines
    .map((line) => {
      line.sort((a, b) => a.x - b.x);
      const segs: Seg[] = [];
      for (const it of line) {
        const last = segs[segs.length - 1];
        const gap = last ? it.x - last.right : Infinity;
        if (last && gap < it.h * 0.9) {
          last.text += (gap > it.h * 0.12 && !/\s$/.test(last.text) && !/^\s/.test(it.str) ? ' ' : '') + it.str;
          last.right = Math.max(last.right, it.x + it.w);
        } else {
          segs.push({ text: it.str, x: it.x, right: it.x + it.w });
        }
      }
      for (const s of segs) s.text = s.text.replace(/[\u00ad\u2010-\u2015\u2212]/g, '-').replace(/\s+/g, ' ').trim();
      return { y: line[0].y, h: line[0].h, segs, text: '' };
    })
    .sort((a, b) => a.y - b.y);
  // a narrow cell breaks "LV-1050" and "2026-12-01" after the hyphen: put them back together
  rows.forEach((row, r) => {
    for (const seg of row.segs) {
      for (let next = r + 1; /[\dA-Z]-$/.test(seg.text) && next < rows.length && rows[next].y - rows[next - 1].y < row.h * 1.6; next++) {
        const i = rows[next].segs.findIndex((s) => Math.abs(s.x - seg.x) < 2 && /^\d/.test(s.text));
        if (i < 0) break;
        seg.text += rows[next].segs[i].text;
        rows[next].segs.splice(i, 1);
      }
    }
  });
  for (const row of rows) row.text = row.segs.map((s) => s.text).join('  ');
  return rows.filter((row) => row.segs.length);
}

const MONTHS = ['janv', 'febr', 'mart', 'apr', 'maij', 'jūn', 'jūl', 'aug', 'sept', 'okt', 'nov', 'dec'];

const iso = (y: number, m: number, d: number): string | null => {
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCMonth() === m - 1 && date.getUTCDate() === d && y > 1999 && y < 2100 ? date.toISOString().slice(0, 10) : null;
};

export function parseDate(text: string): string | null {
  let m = text.match(/\b(\d{4})[-./](\d{1,2})[-./](\d{1,2})\b/);
  if (m) return iso(+m[1], +m[2], +m[3]);
  m = text.match(/\b(\d{1,2})[-./]\s?(\d{1,2})[-./]\s?(\d{4}|\d{2})\b/);
  if (m) return iso(m[3].length === 2 ? 2000 + +m[3] : +m[3], +m[2], +m[1]);
  const lower = text.toLowerCase();
  const month = (word: string) => MONTHS.findIndex((p) => word.startsWith(p)) + 1;
  m = lower.match(/(\d{4})\.?\s*g(?:ada|\.)?\s*(\d{1,2})\.?\s*([a-zāčēģīķļņšūž]+)/);
  if (m && month(m[3])) return iso(+m[1], month(m[3]), +m[2]);
  m = lower.match(/(\d{1,2})\.?\s*([a-zāčēģīķļņšūž]{3,})\.?,?\s*(\d{4})/);
  if (m && month(m[2])) return iso(+m[3], month(m[2]), +m[1]);
  return null;
}

/* The text that belongs to a label: the rest of its row, then whatever sits right below it. */
function valuesAfter(rows: Row[], label: RegExp): string[] {
  const out: string[] = [];
  rows.forEach((row, r) => {
    row.segs.forEach((seg, s) => {
      const m = seg.text.match(label);
      if (!m) return;
      const rest = seg.text.slice((m.index ?? 0) + m[0].length).replace(/^[\s:.\-–]+/, '');
      if (rest) out.push(rest);
      for (const next of row.segs.slice(s + 1, s + 3)) out.push(next.text);
      const below = rows[r + 1];
      if (below && below.y - row.y < row.h * 3) {
        const hit = below.segs.find((b) => b.x < seg.right && b.right > seg.x);
        if (hit) out.push(hit.text);
      }
    });
  });
  return out;
}

const firstMatch = <T>(values: string[], read: (s: string) => T | null): T | null => {
  for (const v of values) {
    const hit = read(v);
    if (hit !== null) return hit;
  }
  return null;
};

/* ---------------------------------------------------------------- parties */

const SELLER = /^(piegādātājs|pārdevējs|izpildītājs|pakalpojumu? sniedzējs|(rēķina )?izrakstītājs|(preču |preces )?nosūtītājs|supplier|seller|vendor|bill from|from)(?![a-zāčēģīķļņšūž])/i;
const BUYER = /^(pircējs|klients|maksātājs|pasūtītājs|(preču |preces |pakalpojumu? |rēķina )?saņēmējs|buyer|customer|client|bill to|invoice to)(?![a-zāčēģīķļņšūž])/i;
const REG_LABEL = /(vienotais\s+)?(reģ(istrācijas|istr)?\.?\s*(nr|no|numurs|kods)?|reg\.?\s*(no|nr)|registration\s*(no|number)|(nmr|pvn)\s*(reģ|kods|nr))/i;
const LEGAL_FORM = /(^|[\s"“„,])(SIA|AS|A\/S|IK|PS|KS|VAS|VSIA|PSIA|SE|Z\/S|ZS|UAB|OÜ|GmbH|biedrība|nodibinājums|pašvaldība|dome|ministrija|skola|vidusskola|aģentūra)(?=$|[\s"”“,.])/i;
const STREET = /(iela|ielā|prospekts|gatve|ceļš|bulvāris|šoseja|laukums|krastmala|dambis|līnija|\biel\.|\bpr\.)/i;
const NOT_NAME = /(reģ|pvn|adrese|address|banka|bank|swift|bic|iban|konts|konta|tālr|tel\.|e-pasts|e-mail|www\.|@|rēķin|invoice|datums|date|izrakstīt|LV-\d{4}|lv\d{2}[a-z]{4}|termiņ)/i;
const TABLE_WORDS = [
  /nosaukums|apraksts|pakalpojum|\bprece|preces|description|\bitem/i,
  /daudz|skaits|\bqty|quantity/i,
  /cena|price|rate/i,
  /summa|kopā|amount|total/i,
  /mērv|vienība|\bunit/i,
];

const isTableHeader = (text: string) => TABLE_WORDS.filter((w) => w.test(text)).length >= 3;

export function parseAddress(text: string): Pick<Party, 'street' | 'city' | 'postcode'> {
  const post = text.match(/LV\s?[-–]?\s?(\d{4})(?!\d)/i);
  const postcode = post ? `LV-${post[1]}` : '';
  const parts = text
    .replace(/LV\s?[-–]?\s?\d{4}(?!\d)/i, '')
    .replace(/,?\s*(Latvija|Latvia)\.?\s*$/i, '')
    .split(/[,;]/)
    .map((p) => p.trim())
    .filter((p) => p && !/^(Latvija|Latvia)$/i.test(p));
  const region = (p: string) => /(nov\.|novads|pag\.|pagasts)$/i.test(p);
  const streets = parts.filter((p) => !region(p) && (STREET.test(p) || /\d/.test(p) || /["“”„'«]/.test(p)));
  const rest = parts.filter((p) => !streets.includes(p));
  const city = rest.find((p) => !region(p)) ?? rest.find((p) => /nov/i.test(p)) ?? rest[0] ?? '';
  return { street: streets.join(', '), city, postcode };
}

const digits11 = (s: string) => s.match(/(?<![\d-])(\d{4}\s?\d{3}\s?\d{4})(?!\d)/)?.[1].replace(/\s/g, '') ?? null;

function readParty(texts: string[]): Party {
  const p = emptyParty();
  const all = texts.join('\n');
  p.vatNo = all.match(/\bLV\s?\d{11}\b/i)?.[0].replace(/\s/g, '').toUpperCase() ?? '';
  const other = all.match(/\b(LT\d{9}(?:\d{3})?|EE\d{9}|PL\d{10}|DE\d{9})\b/);
  if (!p.vatNo && other) {
    p.vatNo = other[0];
    p.country = other[0].slice(0, 2);
  }
  const withoutVat = texts.map((t) => t.replace(/\bLV\s?\d{11}\b/gi, '').replace(/\bLV\d{2}\s?[A-Z]{4}[\dA-Z\s]{13,}/g, ''));
  p.regNo =
    firstMatch(withoutVat.filter((t) => REG_LABEL.test(t)), digits11) ??
    firstMatch(withoutVat, digits11) ??
    (p.vatNo.startsWith('LV') ? p.vatNo.slice(2) : '');

  const clean = (t: string) => t.replace(/^(nosaukums|uzņēmums|name|company)\s*:?\s*/i, '').replace(/[,;:\s]+$/, '').trim();
  // "SIA Piemērs, Reģ. Nr. 4000..." keeps only the part before the first label
  const head = (t: string) => clean(t.split(/[,;]?\s*(?:vienotais\s+)?(?:reģ|pvn|juridiskā adrese|adrese)/i)[0]);
  const named = texts.map(head).filter((t) => t.length > 1 && !NOT_NAME.test(t));
  p.name = named.find((t) => LEGAL_FORM.test(t)) ?? named.find((t) => /[a-zāčēģīķļņšūž]{3}/i.test(t) && !STREET.test(t)) ?? '';

  const at = texts.findIndex((t) => /adrese|address/i.test(t));
  const post = texts.findIndex((t) => /LV\s?[-–]\s?\d{4}(?!\d)/i.test(t));
  let address = '';
  if (at >= 0) {
    address = texts[at].replace(/^.*?(adrese|address)\s*:?\s*/i, '');
    for (let i = at + 1; i <= Math.max(at + 1, post) && i < texts.length && i <= at + 3; i++) {
      if (/LV\s?[-–]\s?\d{4}/i.test(address) || NOT_NAME.test(texts[i].replace(/LV\s?[-–]\s?\d{4}/i, ''))) break;
      address += `, ${texts[i]}`;
    }
  } else if (post >= 0) {
    address = texts[post];
    const before = texts[post - 1];
    if (before && !STREET.test(address) && !NOT_NAME.test(before) && head(before) !== p.name) address = `${before}, ${address}`;
  } else {
    address = texts.find((t) => STREET.test(t) && !NOT_NAME.test(t)) ?? '';
  }
  // one-line blocks carry the name and the numbers in front of the address
  const useful = address.split(/[,;]/).filter((part) => {
    const t = part.trim();
    return t && t !== p.name && head(t) !== p.name && (/LV\s?-\s?\d{4}/i.test(t) || !(NOT_NAME.test(t) || digits11(t)));
  });
  Object.assign(p, parseAddress(useful.join(', ')));
  return p;
}

function findParties(rows: Row[]): { seller: Party; buyer: Party; sellerTexts: string[]; buyerTexts: string[] } {
  interface Head {
    role: 'seller' | 'buyer';
    row: number;
    seg: Seg;
    rest: string;
  }
  const heads: Head[] = [];
  rows.forEach((row, r) =>
    row.segs.forEach((seg) => {
      for (const [role, re] of [['seller', SELLER], ['buyer', BUYER]] as const) {
        const m = seg.text.match(re);
        if (m && !heads.some((h) => h.role === role)) {
          heads.push({ role, row: r, seg, rest: seg.text.slice(m[0].length).replace(/^[\s:/\-–]+/, '') });
        }
      }
    }),
  );
  const table = rows.findIndex((r) => isTableHeader(r.text));
  const end = table > 0 ? table : rows.length;

  const region = (h: Head): string[] => {
    const other = heads.find((o) => o !== h);
    let left = -Infinity;
    let right = Infinity;
    let last = end;
    if (other) {
      const sideBySide = Math.abs(rows[other.row].y - rows[h.row].y) < rows[h.row].h * 3 && Math.abs(other.seg.x - h.seg.x) > 60;
      if (sideBySide) {
        if (other.seg.x > h.seg.x) right = other.seg.x - 8;
        else left = h.seg.x - 8;
      } else if (other.row > h.row) {
        last = Math.min(last, other.row);
      }
    }
    const out = h.rest ? [h.rest] : [];
    for (let r = h.row; r < Math.min(last, h.row + 14); r++) {
      const cells = rows[r].segs.filter((s) => s !== h.seg && s.x >= left && s.x < right && (r > h.row || s.x > h.seg.x));
      if (!cells.length) continue;
      // a label and its value share a row: keep them together
      const joined: string[] = [];
      for (const c of cells) {
        const prev = joined[joined.length - 1];
        if (prev !== undefined && NOT_NAME.test(prev) && prev.length < 40) joined[joined.length - 1] = `${prev} ${c.text}`;
        else joined.push(c.text);
      }
      out.push(...joined);
    }
    return out;
  };

  const sellerHead = heads.find((h) => h.role === 'seller');
  const buyerHead = heads.find((h) => h.role === 'buyer');
  let sellerTexts = sellerHead ? region(sellerHead) : [];
  const buyerTexts = buyerHead ? region(buyerHead) : [];
  if (!sellerHead) {
    // no label: the seller is the letterhead, everything that is not the buyer block
    sellerTexts = rows
      .slice(0, end)
      .flatMap((r) => r.segs.map((s) => s.text))
      .filter((t) => !buyerTexts.some((b) => b === t || b.includes(t)) && !BUYER.test(t));
  }
  const seller = readParty(sellerTexts);
  const buyer = readParty(buyerTexts);
  if (!seller.regNo) {
    // many layouts print the seller's details in the footer
    for (let i = 0; i < rows.length; i++) {
      const t = rows[i].text.replace(/\bLV\d{2}\s?[A-Z]{4}[\dA-Z\s]{13,}/g, '');
      const vat = t.match(/\bLV\s?(\d{11})\b/i)?.[1];
      const reg = REG_LABEL.test(t) ? digits11(t.replace(/\bLV\s?\d{11}\b/gi, '')) ?? vat : vat;
      if (reg && reg !== buyer.regNo) {
        seller.regNo = reg;
        if (vat && !seller.vatNo) seller.vatNo = `LV${vat}`;
        const near = readParty(rows.slice(Math.max(0, i - 1), i + 2).flatMap((r) => r.segs.map((s) => s.text)));
        if (near.name && !LEGAL_FORM.test(seller.name)) seller.name = near.name;
        if (!seller.city) Object.assign(seller, { street: near.street, city: near.city, postcode: near.postcode });
        if (!seller.vatNo && near.vatNo !== buyer.vatNo) seller.vatNo = near.vatNo;
        break;
      }
    }
  }
  return { seller, buyer, sellerTexts, buyerTexts };
}

/* ------------------------------------------------------------------ lines */

const NUMBER = /[-−]?(?:\d{1,3}(?:[ \u00a0]\d{3})+|\d+)(?:[.,]\d+)*(?![\d])/g;
const TOTAL_ROW = /^(kopā|summa|starpsumma|pavisam|kopsumma|apmaksai|pvn\b|pievienotās|nodokl|atlaide kopā|subtotal|total|vat\b|ar pvn|bez pvn)/i;

const unitOf = (text: string) => UNITS.find((u) => u.match.test(text.trim()))?.code;

/* "2 gab.", "100,00 EUR", "21%", "1 234,56": a cell that holds a number and nothing else of substance */
function numericCell(text: string): { value: number; unit?: string; percent: boolean } | null {
  const m = text.match(/^(?:€|EUR)?\s*([-−]?\d[\d\s\u00a0.,]*)\s*(%|€|EUR|[a-zāčēģīķļņšūž.²³0-9]{1,10})?$/i);
  if (!m) return null;
  const value = parseAmount(m[1]);
  if (value === null) return null;
  const tail = m[2] ?? '';
  if (!tail || /^(€|EUR)$/i.test(tail)) return { value, percent: false };
  if (tail === '%') return { value, percent: true };
  const unit = unitOf(tail);
  return unit ? { value, unit, percent: false } : null;
}

interface RawLine extends Omit<Line, 'vat'> {
  net: number;
  rate?: number;
}

/* quantity x price = sum; also catches rows where the price is rounded in print */
function solve(n: number[]): { qty: number; price: number; net: number } | null {
  for (let i = 0; i < n.length; i++)
    for (let j = i + 1; j < n.length; j++)
      for (let k = j + 1; k < n.length; k++) {
        const slack = Math.max(0.011, Math.abs(n[i]) * 0.0051);
        if (n[i] !== 0 && n[k] !== 0 && Math.abs(n[i] * n[j] - n[k]) <= slack) {
          const exact = Math.abs(round(n[i] * n[j]) - n[k]) < 0.005;
          return { qty: n[i], price: exact ? n[j] : round(n[k] / n[i], 6), net: n[k] };
        }
      }
  return null;
}

function readRow(row: Row): RawLine | null {
  let segs = row.segs.filter((s) => s.text);
  // the row number in front of the description
  if (segs.length > 2 && /^\d{1,3}\.?$/.test(segs[0].text) && !numericCell(segs[1].text)) segs = segs.slice(1);

  const texts: string[] = [];
  const nums: number[] = [];
  let unit: string | undefined;
  let rate: number | undefined;
  for (const s of segs) {
    const cell = numericCell(s.text);
    if (cell?.percent) {
      if ([21, 12, 5, 0].includes(cell.value)) rate = cell.value;
    } else if (cell) {
      nums.push(cell.value);
      unit = unit ?? cell.unit;
    } else if (unitOf(s.text) && texts.length) {
      unit = unit ?? unitOf(s.text);
    } else if (!/^(€|EUR|-|–)$/i.test(s.text)) {
      texts.push(s.text);
    }
  }

  // tight tables come out as one piece of text: read the numbers off its tail
  if (nums.length < 2 && texts.length === 1) {
    const tail = texts[0].match(/^(.*?[^\d\s.,].*?)((?:\s+(?:[-−]?\d[\d.,]*|%|€|EUR|gab\.?|h|st\.?|kg|m2?|kompl\.?|mēn\.?))+)$/i);
    if (tail) {
      const tailNums = [...tail[2].matchAll(NUMBER)].map((m) => parseAmount(m[0])).filter((v): v is number => v !== null);
      if (tailNums.length >= 2) {
        texts[0] = tail[1].replace(/^\d{1,3}\.?\s+/, '');
        nums.unshift(...tailNums);
        unit = unit ?? tail[2].split(/\s+/).map(unitOf).find(Boolean);
      }
    }
  }

  const description = texts.join(' ').trim();
  if (!nums.length) return null;
  const base = { description, unit: unit ?? 'C62', rate };
  const solved = solve(nums);
  if (solved) return { ...base, quantity: plain(solved.qty), price: plain(solved.price), net: solved.net };
  if (!description) return null;
  // quantity, list price, discount, sum: the sum is what counts
  if (nums.length >= 3 && nums[0] > 0) {
    const net = nums[nums.length - 1];
    return { ...base, quantity: plain(nums[0]), price: plain(net / nums[0]), net };
  }
  const net = nums[nums.length - 1];
  return net > 0 ? { ...base, quantity: '1', price: plain(net), net } : null;
}

function findLines(rows: Row[]): RawLine[] {
  // headers often wrap, so two neighbouring rows count as one
  let start = rows.findIndex((r) => isTableHeader(r.text));
  if (start < 0) start = rows.findIndex((r, i) => rows[i + 1] && rows[i + 1].y - r.y < r.h * 2.2 && isTableHeader(`${r.text} ${rows[i + 1].text}`));
  if (start < 0) return [];

  const out: RawLine[] = [];
  let pending = '';
  let lastY = 0;
  for (const row of rows.slice(start + 1)) {
    if (TOTAL_ROW.test(row.text)) {
      if (out.length) break;
      continue; // still inside a wrapped header
    }
    // a header repeated on the next page
    if (isTableHeader(row.text)) continue;
    const line = readRow(row);
    if (line) {
      if (pending) line.description = `${pending} ${line.description}`.trim();
      pending = '';
      if (!line.description) continue;
      out.push(line);
      lastY = row.y;
    } else if (row.segs.length === 1 && !NOT_NAME.test(row.text)) {
      const last = out[out.length - 1];
      if (last && row.y - lastY < row.h * 1.9) {
        last.description += ` ${row.text}`;
        lastY = row.y;
      } else if (out.length) {
        pending = row.text;
      }
    }
  }
  return out;
}

/* ----------------------------------------------------------------- totals */

const lastAmount = (text: string): number | null => {
  const all = [...text.replace(/\d+([.,]\d+)?\s*%/g, ' ').matchAll(NUMBER)].map((m) => m[0]).filter((s) => /[.,]\d{2}$/.test(s));
  return all.length ? parseAmount(all[all.length - 1]) : null;
};

function findTotals(rows: Row[]): PdfTotals {
  const pick = (labels: RegExp[]): number | undefined => {
    for (const label of labels)
      for (const row of [...rows].reverse()) {
        const m = row.text.match(label);
        if (!m) continue;
        const v = lastAmount(row.text.slice(m.index));
        if (v !== null) return v;
      }
    return undefined;
  };
  return {
    payable: pick([
      /(summa|kopā|kopsumma|pavisam)?\s*(samaksai|apmaksai)(?!\s*līdz)/i,
      /(kopā|summa|kopsumma|pavisam)\s*,?\s*(ar|ieskaitot|t\.?\s?sk\.?)\s*pvn/i,
      /(total due|amount due|grand total|total payable)/i,
      /(kopējā summa|kopsumma|pavisam|kopā\s*\(?eur)/i,
      /^(kopā|total)(?![a-zāčēģīķļņšūž])(?!.*(bez|excl))/i,
    ]),
    net: pick([/(summa|kopā|kopsumma|vērtība)?\s*bez\s*pvn/i, /(starpsumma|subtotal|net amount|total excl)/i, /(ar pvn apliekam|apliekamā)/i]),
    vat: pick([/^(kopā\s*)?pvn(?!\s*(reģ|nr|mr|kods|maks))/i, /(pvn summa|pievienotās vērtības nodoklis|pvn\s*\(?\d{1,2}\s*%)/i, /^(vat|tax)\b(?!\s*(no|nr|reg))/i]),
  };
}

/* ------------------------------------------------------------------ whole */

const NUMBER_LABEL = /(?:avansa\s+|priekšapmaksas\s+)?(?:rēķin(?:s|a)(?:\s*[-–/]\s*(?:faktūra|pavadzīme|akts))?|pavadzīme(?:\s*[-–/]\s*rēķins)?|invoice)\s*(?:nr\.?|no\.?|numurs|number|#|№)\s*[:.]?\s*/i;

function findNumber(rows: Row[]): string {
  const read = (s: string): string | null => {
    const m = s.match(/^[:.\s]*([A-ZĀČĒĢĪĶĻŅŠŪŽ]{1,6}\s(?=\d))?([A-Z0-9ĀČĒĢĪĶĻŅŠŪŽ][\w./\-–ĀČĒĢĪĶĻŅŠŪŽāčēģīķļņšūž]*)/i);
    const v = m ? `${m[1] ?? ''}${m[2]}`.replace(/[.,]+$/, '') : '';
    return /\d/.test(v) && !/^\d{1,2}\.\d{1,2}\.\d{4}$/.test(v) ? v : null;
  };
  return firstMatch(valuesAfter(rows, NUMBER_LABEL), read) ?? firstMatch(valuesAfter(rows, /^(rēķins|invoice|nr\.?|numurs|dokumenta nr\.?)(?=[\s:]|$)/i), read) ?? '';
}

export function parseInvoice(items: TextItem[]): Draft {
  const rows = toRows(items);
  const text = rows.map((r) => r.text).join('\n');
  const inv = emptyInvoice();

  inv.number = findNumber(rows);
  const { seller, buyer, buyerTexts } = findParties(rows);
  inv.seller = seller;
  inv.buyer = buyer;

  const dueValues = valuesAfter(rows, /(ap|sa)maks(as|āt)\s*(termiņš|līdz|datums)|termiņš|due date|payment due|pay by/i);
  const due = firstMatch(dueValues, parseDate);
  const issued =
    firstMatch(valuesAfter(rows, /(rēķina|izrakstīšanas|izrakstīts|dokumenta|invoice|issue)\s*(datums|date|:)|^(datums|date|izrakstīts)/i), parseDate) ??
    firstMatch(rows.map((r) => r.text).filter((t) => !/termiņ|līdz|due|līgum/i.test(t)), parseDate);
  inv.issueDate = issued ?? '';
  const days = firstMatch(dueValues, (s) => (/^\D{0,12}(\d{1,3})\s*(kalendār\S*\s*)?(dien|days?)/i.exec(s)?.[1] ?? null));
  if (due) inv.dueDate = due;
  else if (issued && days) inv.dueDate = new Date(Date.parse(issued) + Number(days) * 864e5).toISOString().slice(0, 10);

  const ibans = [...text.matchAll(/\b[A-Z]{2}\d{2}(?:\s?[A-Z0-9]){11,30}/g)]
    // the match may run into the next word, so try shorter and shorter pieces
    .map((m) => {
      const s = m[0].replace(/\s/g, '');
      if (s.startsWith('LV')) return s.slice(0, 21);
      for (let n = s.length; n >= 15; n--) if (validIban(s.slice(0, n))) return s.slice(0, n);
      return s;
    })
    .filter(validIban);
  const buyerText = buyerTexts.join(' ').replace(/\s/g, '');
  inv.iban = ibans.find((i) => !buyerText.includes(i)) ?? ibans[0] ?? '';

  inv.buyerReference =
    firstMatch(valuesAfter(rows, /(pasūtījum[a-zāš]*|līgum[a-zāš]*|order|contract|p\.?o\.?)\s*(nr\.?|no\.?|numurs|number|#)/i), (s) => {
      const v = s.match(/^[:.\s]*([\w./\-–]*\d[\w./\-–]*)/)?.[1];
      return v ? v.replace(/[.,]+$/, '') : null;
    }) ?? '';

  const other = text.match(/\b(USD|GBP|SEK|PLN)\b/);
  if (other && !/EUR|€/.test(text)) inv.currency = other[1];

  const pdfTotals = findTotals(rows);
  const raw = findLines(rows);

  const reverse = /revers|apgrieztā (pvn|nodokļa)|reverse charge|(pvn|nodokļa) likuma? 14[123]/i.test(text);
  const rates = [...text.matchAll(/\b(21|12|5)\s?%/g)].map((m) => Number(m[1]));
  const fallback: VatCode = reverse ? 'AE' : !seller.vatNo && !pdfTotals.vat ? 'O' : rates.length ? (`S${rates[0]}` as VatCode) : 'S21';
  const toCode = (rate?: number): VatCode => {
    if (fallback === 'O' || fallback === 'AE') return fallback;
    if (rate === undefined) return fallback;
    return rate === 0 ? 'Z' : (`S${rate}` as VatCode);
  };
  let lines: Line[] = raw.map((l) => ({ description: l.description, quantity: l.quantity, unit: l.unit, price: l.price, vat: toCode(l.rate) }));

  // the table shows prices with VAT included: take the VAT out
  const sum = round(raw.reduce((s, l) => s + l.net, 0));
  const { payable, vat, net } = pdfTotals;
  if (payable !== undefined && vat && Math.abs(sum - payable) < 0.03 && Math.abs(sum - (net ?? payable - vat)) > 0.03) {
    lines = lines.map((l) => (l.vat[0] === 'S' ? { ...l, price: plain((parseAmount(l.price) ?? 0) / (1 + Number(l.vat.slice(1)) / 100)) } : l));
  }
  // no readable table: one line with the net total is still a better start than nothing
  if (!lines.length && (net ?? payable)) lines = [{ ...emptyLine(), price: plain(net ?? round((payable ?? 0) - (vat ?? 0))), vat: fallback }];
  inv.lines = lines.length ? lines : [{ ...emptyLine(), vat: fallback }];

  const kind = /kredītrēķin|credit note/i.test(text) ? 'credit' : /avansa rēķin|priekšapmaksas rēķin|proforma|pro forma/i.test(text) ? 'advance' : 'invoice';
  return { invoice: inv, pdfTotals, kind };
}
