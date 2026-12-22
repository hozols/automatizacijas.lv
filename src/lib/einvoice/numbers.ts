/* "1 234,56", "1,234.56", "1.234,56" and "1234.5" all mean what a Latvian reader expects. */
export function parseAmount(text: string): number | null {
  let s = text.replace(/[\s\u00a0\u202f€]|EUR/gi, '');
  if (!/^[-−]?\d[\d.,]*$/.test(s)) return null;
  s = s.replace('−', '-');
  const comma = s.lastIndexOf(',');
  const dot = s.lastIndexOf('.');
  if (comma >= 0 && dot >= 0) {
    s = comma > dot ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  } else if (comma >= 0) {
    s = s.indexOf(',') === comma ? s.replace(',', '.') : s.replace(/,/g, '');
  } else if (dot >= 0 && s.indexOf('.') !== dot) {
    s = s.replace(/\./g, '');
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/* Half away from zero, tolerant of binary noise (1.005 becomes 1.01). */
export function round(n: number, digits = 2): number {
  const f = 10 ** digits;
  const r = Math.round(Math.abs(n) * f + 1e-6) / f;
  return n < 0 && r !== 0 ? -r : r;
}

export const plain = (n: number): string => String(round(n, 6));

/* ISO 13616 checksum. */
export function validIban(iban: string): boolean {
  const s = iban.replace(/\s/g, '').toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(s)) return false;
  if (s.startsWith('LV') && s.length !== 21) return false;
  const digits = (s.slice(4) + s.slice(0, 4)).replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  let rest = 0;
  for (const d of digits) rest = (rest * 10 + Number(d)) % 97;
  return rest === 1;
}
