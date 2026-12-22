// Usage: node scripts/capture-portfolio.mjs [slug ...]
// Re-shoots the live client sites at 1600x1000 (16:10) into public/portfolio/<slug>-800.webp and <slug>-1600.webp.
// Screens that sit behind a login are not here; they are cropped from the app's own screenshots by hand.
import { chromium } from 'playwright';
import sharp from 'sharp';

const SITES = {
  solinteg: { url: 'https://solinteg-display.vercel.app/3d', settle: 7000 },
  energygarden: { url: 'https://energygarden.lv' },
  mezos: { url: 'https://www.mezos.lv', settle: 12000 },
  dezgo: { url: 'https://dezgo.lv' },
  balanceup: { url: 'https://balanceup.lv' },
  autoremonts: { url: 'https://autoremonts.com' },
  rigami: { url: 'https://rigami.lv', settle: 6000 },
};

const wanted = process.argv.slice(2);
const slugs = wanted.length ? wanted : Object.keys(SITES);
const browser = await chromium.launch({
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});

for (const slug of slugs) {
  const site = SITES[slug];
  if (!site) throw new Error(`unknown slug: ${slug}`);
  const context = await browser.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1, locale: 'lv-LV' });
  const page = await context.newPage();
  await page.goto(site.url, { waitUntil: 'load', timeout: 45000 });
  await page.waitForTimeout(site.settle ?? 4000);
  // decline non-essential cookies so the banner is not in the shot
  const decline = page.getByRole('button', { name: /^(atteikties|noraidīt)$/i });
  if (await decline.count()) {
    await decline.first().click();
    await page.waitForTimeout(800);
  }
  const png = await page.screenshot({ type: 'png' });
  await context.close();
  await sharp(png).webp({ quality: 80 }).toFile(`public/portfolio/${slug}-1600.webp`);
  await sharp(png).resize(800, 500).webp({ quality: 80 }).toFile(`public/portfolio/${slug}-800.webp`);
  console.log('wrote', slug);
}
await browser.close();
