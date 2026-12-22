// Usage: node scripts/einvoice-e2e.mjs http://localhost:4610 [out.xml]
// PDF to e-invoice: sample PDF is read, a gap blocks the download, the XML comes out, a scan is refused,
// and no request carries invoice data.
import { readFileSync, copyFileSync } from 'node:fs';
import { chromium } from 'playwright';

const base = (process.argv[2] ?? 'http://localhost:4610').replace(/\/$/, '');
const browser = await chromium.launch();
let failures = 0;
const check = (name, ok) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}`); if (!ok) failures++; };

const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
await context.addCookies([{ name: 'cookies-accepted', value: 'true', url: base }]);
const page = await context.newPage();
const posts = [];
page.on('request', (r) => { if (r.method() !== 'GET') posts.push(r.url()); });
await page.goto(`${base}/pdf-uz-e-rekinu/`, { waitUntil: 'networkidle' });

await page.locator('input[type=file]').setInputFiles('public/rekina-paraugs.pdf');
await page.getByRole('heading', { name: 'Pārbaudiet nolasīto' }).waitFor({ timeout: 15000 });
check('reads the invoice number', (await page.getByLabel('Rēķina numurs').inputValue()) === 'PAR-2026-014');
check('reads three lines', (await page.getByLabel('Daudzums').count()) === 3);
check('masks the tool from session recordings', (await page.locator('[data-clarity-mask="True"]').count()) === 1);

await page.getByLabel('Rēķina numurs').fill('');
await page.getByRole('button', { name: 'Lejupielādēt e-rēķinu (XML)' }).click();
check('a missing field blocks the download and gets focus', await page.evaluate(() => document.activeElement?.id === 'er-number'));
await page.getByLabel('Rēķina numurs').fill('PAR-2026-014');

const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Lejupielādēt e-rēķinu (XML)' }).click()]);
const file = await download.path();
const xml = readFileSync(file, 'utf8');
if (process.argv[3]) copyFileSync(file, process.argv[3]);
check('file is named after the invoice', download.suggestedFilename() === 'e-rekins-PAR-2026-014.xml');
check('XML carries the total and the PDF', xml.includes('<cbc:PayableAmount currencyID="EUR">533.85</cbc:PayableAmount>') && xml.includes('filename="rekina-paraugs.pdf"'));
check('no invoice data left the browser', posts.every((u) => !/PAR-2026|40000000001/.test(u)) && !posts.some((u) => u.startsWith(base)));

await page.getByRole('button', { name: 'Sākt no jauna' }).click();
await page.locator('input[type=file]').setInputFiles({ name: 'x.pdf', mimeType: 'application/pdf', buffer: Buffer.from('not a pdf') });
check('a broken file gets a plain explanation', await page.getByRole('alert').filter({ hasText: 'neizdevās atvērt' }).waitFor({ timeout: 10000 }).then(() => true, () => false));

await browser.close();
if (failures) process.exit(1);
