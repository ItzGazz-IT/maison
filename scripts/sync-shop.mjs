/*
  Pull the live products from the Shopify store into src/data/shop.json, so the site knows each
  product's variant IDs and prices.  Run it after changing products or prices in Shopify:

      SHOP_PASSWORD=yourstorefrontpassword npm run sync-shop

  SHOP_PASSWORD is only needed while the store is password protected. Only products that are
  Active and on the Online Store are listed; drafts show as "Coming soon" on the site.
*/
import { writeFile } from 'node:fs/promises';

const STORE = 'https://8dzcgw-ex.myshopify.com';
const OUT = new URL('../src/data/shop.json', import.meta.url);

async function unlock() {
  const pw = process.env.SHOP_PASSWORD;
  if (!pw) return '';
  const res = await fetch(`${STORE}/password`, {
    method: 'POST', redirect: 'manual',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ form_type: 'storefront_password', utf8: '✓', password: pw }),
  });
  const cookies = (res.headers.getSetCookie?.() || []).map((c) => c.split(';')[0]);
  const to = res.headers.get('location') || '';
  if (res.status !== 302 || to.includes('/password')) throw new Error('The storefront password was not accepted.');
  return cookies.join('; ');
}

const cookie = await unlock();
const res = await fetch(`${STORE}/products.json?limit=250`, { headers: cookie ? { cookie } : {} });
if (!res.ok || !(res.headers.get('content-type') || '').includes('json')) {
  throw new Error(`Could not read products (HTTP ${res.status}). Is the store password set in SHOP_PASSWORD?`);
}
const { products } = await res.json();

const shop = {
  synced: new Date().toISOString(),
  products: Object.fromEntries(products.map((p) => [p.handle, {
    title: p.title,
    options: p.options.map((o) => o.name),
    variants: p.variants.map((v) => ({
      id: v.id,
      options: [v.option1, v.option2, v.option3].filter((x) => x != null),
      price: Number(v.price),
      available: v.available,
    })),
  }])),
};
await writeFile(OUT, `${JSON.stringify(shop, null, 2)}\n`);
console.log(`Synced ${products.length} products:`);
for (const p of products) console.log(`  ${p.handle}  (${p.variants.length} variants, from R${Math.min(...p.variants.map((v) => Number(v.price))).toFixed(2)})`);
