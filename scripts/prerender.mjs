/*
  After `vite build`: give every page its own HTML file, so each address loads directly and search
  engines and link previews see that page's title, description, words and product data.

    dist/index.html, dist/shop/index.html, dist/scent/noir/index.html, …
    dist/404.html      for addresses that don't exist (the site shows "Page not found")
    dist/sitemap.xml   every page, for Google and Bing
    dist/robots.txt    points to the sitemap

  Titles and descriptions come from src/seo.js, which the live site uses too, so the two never disagree.
*/
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');

// Load the site's own data and SEO text through Vite (it understands the JSON and asset imports).
const vite = await createServer({ root, logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom', optimizeDeps: { disabled: true } });
const { SCENTS, SETS, PAIRS, DISCOVERY, FREE_DELIVERY, CONTACT, SOCIAL, formatPrice, formatRand, scentById, setById, variantFor } = await vite.ssrLoadModule('/src/data/site.js');
const { SITE, BRAND, TAGLINE, SHOP_FILTERS, metaFor } = await vite.ssrLoadModule('/src/seo.js');
const { WAX, WAX_COLLECTIONS, WAX_COUNT, WAX_GIFTS, WAX_BURNER_NOTE, waxOrder } = await vite.ssrLoadModule('/src/data/wax.js');
await vite.close();

// Built images carry a hash in their name (scent-pierre-AbC123xy.webp): find each one's published address.
const built = readdirSync(join(dist, 'assets'));
const asset = (url) => {
  const name = basename(new URL(url).pathname).replace(/\.webp$/, '');
  const file = built.find((f) => f.startsWith(`${name}-`) && f.endsWith('.webp') && f.length === name.length + 14);
  if (!file) throw new Error(`No built image for ${name}`);
  return `/assets/${file}`;
};
const abs = (p) => SITE + p;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ld = (o) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...o }).replace(/</g, '\\u003c')}</script>`;
const FAMILY = { him: 'For him', her: 'For her' };
const FREE = `Free delivery in South Africa over ${formatRand(FREE_DELIVERY)}.`;
const TODAY = new Date().toISOString().slice(0, 10);

/* ---------- Structured data (schema.org) ---------- */
const EAST_RAND = ['Germiston', 'Boksburg', 'Benoni', 'Kempton Park', 'Edenvale', 'Alberton', 'Brakpan', 'Springs'];
const ORG = {
  '@type': 'OnlineStore', '@id': `${SITE}/#org`, name: BRAND, alternateName: 'Maison d’Or', url: `${SITE}/`,
  logo: `${SITE}/apple-touch-icon.png`, image: `${SITE}/share.jpg`,
  description: 'Luxury car fragrances, car perfume and car air fresheners in 8 ml glass hanging diffusers, made in South Africa. Delivered nationwide, with hand delivery on the East Rand.',
  email: CONTACT.email, telephone: CONTACT.phoneIntl,
  founder: [{ '@type': 'Person', name: 'Gareth' }, { '@type': 'Person', name: 'Kgomotso' }],
  address: { '@type': 'PostalAddress', addressLocality: 'Germiston', addressRegion: 'Gauteng', postalCode: '1401', addressCountry: 'ZA' },
  areaServed: [{ '@type': 'Country', name: 'South Africa' }, ...EAST_RAND.map((name) => ({ '@type': 'City', name }))],
  contactPoint: [{ '@type': 'ContactPoint', contactType: 'customer service', email: CONTACT.email, telephone: CONTACT.phoneIntl, areaServed: 'ZA', availableLanguage: ['en'] }],
  sameAs: Object.values(SOCIAL),
  knowsAbout: ['Car fragrances', 'Car air fresheners', 'Car perfume', 'Hanging car diffusers'],
};
const WEBSITE = { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: BRAND, inLanguage: 'en-ZA', publisher: { '@id': `${SITE}/#org` } };
const crumbs = (...items) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [['Home', '/'], ...items].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(path) })),
});
const offer = (price, available, path) => ({
  '@type': 'Offer', url: abs(path), price: price.toFixed(2), priceCurrency: 'ZAR',
  availability: `https://schema.org/${available === false ? 'OutOfStock' : 'InStock'}`,
  itemCondition: 'https://schema.org/NewCondition', seller: { '@type': 'Organization', name: BRAND, url: `${SITE}/` },
  shippingDetails: {
    '@type': 'OfferShippingDetails', shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'ZA' },
    shippingRate: { '@type': 'MonetaryAmount', value: price >= FREE_DELIVERY ? '0.00' : '100.00', currency: 'ZAR' },
  },
});
const scentProduct = (s) => ({
  '@type': 'Product', '@id': `${abs(`/scent/${s.id}/`)}#product`,
  name: `${s.name} Car Diffuser`, description: `${s.line} Notes: ${s.allNotes}. 8 ml of fragrance in a glass hanging diffuser with a wooden cap and cord.`,
  image: [abs(asset(s.img)), abs(asset(s.scene.img))], brand: { '@type': 'Brand', name: BRAND },
  category: 'Car air fresheners', audience: { '@type': 'PeopleAudience', suggestedGender: s.family === 'him' ? 'male' : 'female' },
  ...(s.variantId ? { sku: String(s.variantId) } : {}),
  offers: offer(s.price, variantFor('diffuser', s.id)?.available, `/scent/${s.id}/`),
});
const scentList = (list) => ({
  '@type': 'ItemList', itemListElement: list.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/scent/${s.id}/`), name: s.name })),
});

/* ---------- The words on each page ---------- */
const NAV = `<nav aria-label="Main"><a href="/">Home</a><a href="/shop/">Shop</a><a href="/shop/fragrances/">Fragrances</a><a href="/shop/sets/">Sets</a><a href="/gift/">Gifts</a><a href="/shop/refills/">Refills</a><a href="/wax-appeal/">Wax Appeal by Heather</a><a href="/care/">Care guide</a><a href="/#finder">Find your scent</a><a href="/#story">Our story</a></nav>`;
const FOOT = `<footer><p>${esc(BRAND)} · Luxury car fragrances from South Africa. ${esc(FREE)} Standard delivery R100, express R150.</p>
<p>Fragrances: ${SCENTS.map((s) => `<a href="/scent/${s.id}/">${esc(s.name)}</a>`).join(' · ')}</p>
<p><a href="https://shop.maisondor.co.za/pages/contact">Contact</a> · <a href="https://shop.maisondor.co.za/policies/shipping-policy">Shipping</a> · <a href="https://shop.maisondor.co.za/policies/refund-policy">Returns</a></p></footer>`;
const scentCard = (s) => `<li><a href="/scent/${s.id}/"><img src="${asset(s.img)}" alt="${esc(`${s.name} car diffuser, ${TAGLINE[s.id].toLowerCase()}`)}" loading="lazy" /></a>
<h3><a href="/scent/${s.id}/">${esc(s.name)}</a></h3><p>${esc(FAMILY[s.family])} · ${esc(TAGLINE[s.id])}. ${esc(s.line)} ${esc(formatPrice(s.price))}</p></li>`;
const setCard = (x, link = '/shop/sets/') => `<li><a href="${link}"><img src="${asset(x.img960)}" alt="${esc(x.name)}" loading="lazy" /></a>
<h3>${esc(x.name)}</h3><p>${esc(x.desc)} ${esc(formatPrice(x.price))}</p></li>`;
const page = (body) => `<div class="pre">${NAV}${body}${FOOT}</div>`;

const live = (ids) => ids.map(setById).filter((x) => x && x.live);
const SECTIONS = {
  fragrances: (list = SCENTS) => `<h2>The fragrances</h2><ul>${list.map(scentCard).join('')}</ul>`,
  sets: () => `<h2>Sets and offers</h2><ul>${live(['duo', 'discovery', 'six', 'b2g1', 'carkit']).map((x) => setCard(x)).join('')}</ul>`,
  gifts: () => `<h2>Gifts</h2><ul>${live(['gift', 'carkit', 'newcar']).map((x) => setCard(x, x.id === 'gift' ? '/gift/' : '/shop/gifts/')).join('')}</ul>`,
  refills: () => `<h2>Refills</h2><p>${esc(setById('refill').desc)} ${esc(formatPrice(setById('refill').price))} in each of the six fragrances. Refill each diffuser with the scent it came with.</p>
<ul class="plain">${SCENTS.map((s) => `<li><a href="/scent/${s.id}/">${esc(s.name)}</a> refill, 8 ml</li>`).join('')}</ul>`,
};

/* ---------- Every page ---------- */
const ROUTES = [];
const add = (route, extra) => ROUTES.push({ ...metaFor(route), ...extra });

add({ page: 'home' }, {
  image: '/share.jpg', imageAlt: 'A Maison d’Or diffuser hanging from a car’s rear-view mirror at dusk', priority: '1.0',
  ld: [ORG, WEBSITE, scentList(SCENTS)],
  body: page(`<h1>A scent for the drive.</h1>
<p>Luxury car fragrances, car perfume and car air fresheners from South Africa.</p>
<p>Maison d’Or makes luxury fragrances for the car: six scents in 8 ml glass diffusers with a wooden cap and cord, made to hang from your rear-view mirror. Three for him, three for her, from ${esc(formatPrice(SCENTS[0].price))}. ${esc(FREE)}</p>
${SECTIONS.fragrances()}
<h2>Find your scent</h2><p>Answer three questions about how you drive and we’ll point you to the fragrance for it.</p>
<h2>The bottle</h2><p>Heavy, clear and refillable glass holding 8 ml of fragrance, a wooden cap that carries the scent, and a cord that loops over the mirror stem.</p>
${SECTIONS.sets()}
<h2>Our story</h2><p>We started Maison d’Or with a simple idea: the scent inside your car should feel as considered as the rest of it. Founded by Gareth and Kgomotso in Germiston, Gauteng.</p>
<h2>Delivery across South Africa</h2><p>We courier our car air fresheners to every province: standard delivery R100, express R150, free over ${esc(formatRand(FREE_DELIVERY))}. On the East Rand we hand-deliver for R75 to ${EAST_RAND.join(', ')} and nearby suburbs.</p>`),
});

for (const k of Object.keys(SHOP_FILTERS)) {
  const list = k === 'him' || k === 'her' ? SCENTS.filter((s) => s.family === k) : SCENTS;
  const body = k === 'all' ? [SECTIONS.fragrances(), SECTIONS.sets(), SECTIONS.gifts(), SECTIONS.refills()].join('')
    : k === 'him' || k === 'her' || k === 'fragrances' ? SECTIONS.fragrances(list) : SECTIONS[k]();
  const trail = k === 'all' ? [['Shop', '/shop/']] : [['Shop', '/shop/'], [SHOP_FILTERS[k][0], `/shop/${k}/`]];
  add({ page: 'shop', param: k }, {
    image: asset(setById('six').img), priority: k === 'all' ? '0.9' : '0.7',
    ld: [crumbs(...trail), ...(k === 'sets' || k === 'gifts' || k === 'refills' ? [] : [scentList(list)])],
    body: page(`<p>Maison d’Or · the shop</p><h1>${esc(SHOP_FILTERS[k][0])}</h1><p>${esc(SHOP_FILTERS[k][1])}</p>${body}`),
  });
}

for (const s of SCENTS) {
  const [pairId, why] = PAIRS[s.id];
  const pair = scentById(pairId);
  const sets = Object.entries(DISCOVERY).find(([, ids]) => ids.includes(s.id));
  add({ page: 'scent', param: s.id }, {
    image: asset(s.img), imageAlt: `${s.name} car diffuser by Maison d’Or`, type: 'product', priority: '0.8',
    product: s,
    ld: [scentProduct(s), crumbs(['Shop', '/shop/'], [FAMILY[s.family], `/shop/${s.family}/`], [s.name, `/scent/${s.id}/`])],
    body: page(`<p><a href="/shop/">Shop</a> / <a href="/shop/${s.family}/">${esc(FAMILY[s.family])}</a></p>
<h1>${esc(s.name)}</h1>
<img src="${asset(s.scene.img900)}" alt="${esc(`${s.name} hanging from a rear-view mirror: ${s.place.toLowerCase()}`)}" width="900" loading="eager" />
<p><strong>${esc(s.place)}.</strong> ${esc(s.line)}</p>
<p>${esc(formatPrice(s.price))} · 8 ml glass diffuser with a wooden cap and cord · ${esc(FREE)}</p>
<h2>The notes</h2><ul class="plain"><li>Top: ${esc(s.notes[0])}</li><li>Heart: ${esc(s.notes[1])}</li><li>Base: ${esc(s.notes[2])}</li></ul>
<p>All notes: ${esc(s.allNotes)}.</p>
<h2>Pairs well with ${esc(pair.name)}</h2><p>${esc(why)} <a href="/scent/${pair.id}/">Discover ${esc(pair.name)}</a>.</p>
<h2>Also in</h2><ul class="plain"><li><a href="/shop/refills/">The ${esc(s.name)} 8 ml refill</a></li><li><a href="/shop/sets/">The Mix &amp; Match Duo</a></li>
<li><a href="/shop/sets/">The ${esc(FAMILY[sets[0]])} Discovery Set</a></li><li><a href="/shop/sets/">The Complete Six-Fragrance Collection</a></li></ul>
<h2>How to use it</h2><p>Remove the cap, take out the stopper and close the cap again. Tip the bottle once so the wooden cap soaks, then hang it from the mirror stem. <a href="/care/">Read the care guide</a>.</p>`),
  });
}

const gift = setById('gift');
add({ page: 'gift' }, {
  image: asset(gift.img), imageAlt: 'The Maison d’Or Signature Gift Set with its ivory scent card', type: 'product', priority: '0.8',
  product: { price: gift.price },
  ld: [{
    '@type': 'Product', '@id': `${SITE}/gift/#product`, name: gift.name, description: gift.desc, image: [abs(asset(gift.img))],
    brand: { '@type': 'Brand', name: BRAND }, category: 'Car air fresheners', offers: offer(gift.price, variantFor('gift')?.available, '/gift/'),
  }, crumbs(['Gifts', '/gift/'])],
  body: page(`<h1>Car fragrance gift sets</h1>
<img src="${asset(gift.img960)}" alt="The Signature Gift Set: a diffuser in a gift box with gold ribbon and an ivory card" loading="eager" />
<p>The ${esc(gift.name)}: ${esc(gift.desc)} Write your message and we print it on the card. ${esc(formatPrice(gift.price))}. ${esc(FREE)}</p>
<h2>More to give</h2><ul>${live(['carkit', 'newcar', 'discovery']).map((x) => setCard(x)).join('')}</ul>`),
});

add({ page: 'care' }, {
  image: asset(setById('refill').img), priority: '0.6',
  ld: [crumbs(['Care guide', '/care/'])],
  body: page(`<h1>Looking after your diffuser.</h1>
<h2>Setting it up</h2><ol>
<li><strong>Set up.</strong> Remove the cap, take out the plastic stopper and close the cap again. Tip the bottle once so the wooden cap soaks.</li>
<li><strong>Hang securely.</strong> Loop the cord over the mirror stem and slide the bead up so the bottle hangs clear of the glass.</li>
<li><strong>Refill with the same scent.</strong> When it fades, top it up with an 8 ml refill of the same fragrance. Keep each diffuser to one scent.</li></ol>
<h2>Worth knowing</h2><ol>
<li><strong>Keep it hanging.</strong> Let the bottle hang free of the windscreen and dashboard, so it can swing without knocking the glass.</li>
<li><strong>Mind the oil.</strong> Fragrance oil can mark leather, plastic and paint. If a drop lands, wipe it off straight away with a dry cloth.</li>
<li><strong>Out of the heat.</strong> On very hot days, or when the car stands in the sun, take it down and keep it upright in the glovebox.</li>
<li><strong>One scent per bottle.</strong> Refill each diffuser with the same fragrance it came with, so the wooden cap stays true to it.</li>
<li><strong>Stronger or softer.</strong> Tip the bottle once to soak the cap when you want more scent. Leave it be for a softer cabin.</li>
<li><strong>Keep away from children.</strong> Store refills upright, sealed and out of reach. Not for use on the skin.</li></ol>
<p><a href="/shop/refills/">Shop refills</a></p>`),
});

add({ page: 'wax-appeal' }, {
  image: asset(WAX.hero), imageAlt: 'Wax Appeal by Heather: a glowing wax burner with rose, heart, star and shell wax melts', priority: '0.8',
  ld: [{
    '@type': 'ItemList', name: 'Wax Appeal by Heather: signature fragrance catalogue',
    itemListElement: WAX_COLLECTIONS.flatMap((c) => c.scents).map((s, i) => ({
      '@type': 'ListItem', position: i + 1,
      item: { '@type': 'Product', name: `${s.name} wax melts`, description: `${s.scent} scented wax melts, hand-poured and moulded as ${s.shape.toLowerCase()}.`, brand: { '@type': 'Brand', name: 'Wax Appeal by Heather' }, category: 'Wax melts', image: abs(asset(s.img)) },
    })),
  }, ...WAX_GIFTS.map((g) => ({
    '@type': 'Product', '@id': `${SITE}/wax-appeal/#${g.id}`, name: `${g.name} · Wax Appeal by Heather`, description: `${g.line} Includes: ${g.includes.join(', ')}.`,
    image: [abs(asset(g.img))], brand: { '@type': 'Brand', name: 'Wax Appeal by Heather' }, category: 'Wax melt gift sets',
    offers: (({ shippingDetails, ...o }) => ({ ...o, url: `https://shop.maisondor.co.za/products/wax-${g.id}` }))(offer(g.price, true, '/wax-appeal/')),   // Heather arranges delivery herself
  })), crumbs(['Wax Appeal by Heather', '/wax-appeal/'])],
  body: page(`<p>A new addition to the house</p><h1>Wax Appeal by Heather</h1>
<img src="${asset(WAX.hero960)}" alt="Heather’s ceramic wax burner glowing with a tealight, with rose, heart, star, shell and bow wax melts" loading="eager" />
<p>Hand-poured scented wax melts in ${WAX_COUNT} signature scents and ${WAX_COLLECTIONS.length} collections, including the new citronella Summer Collection. Each melt is moulded in the shape of its scent. ${esc(WAX.tagline)}</p>
<h2>The Gift Collection</h2><ul>${WAX_GIFTS.map((g) => `<li><img src="${asset(g.img800)}" alt="${esc(g.name)}: ${esc(g.includes.join(', ').toLowerCase())}" loading="lazy" /><h3>${esc(g.name)}: R${g.price}</h3><p>${esc(g.line)} Includes: ${esc(g.includes.join(', '))}.</p></li>`).join('')}</ul><p>${esc(WAX_BURNER_NOTE)}</p>
${WAX_COLLECTIONS.map((c) => `<h2>${esc(c.name)}</h2><p>${esc(c.line)}</p>
<img src="${asset(c.img800)}" alt="${esc(c.name)} wax melts" loading="lazy" />
<ul class="plain">${c.scents.map((s) => `<li><strong>${esc(s.name)}</strong>: ${esc(s.scent)}, shaped as ${esc(s.shape.toLowerCase())}</li>`).join('')}</ul>`).join('')}
<h2>How to use wax melts</h2><ol><li>Place one or two melts in the dish of a wax melt burner.</li><li>Light a tealight beneath the dish; the scent fills the room within about fifteen minutes.</li><li>Let the wax set and warm it again another evening, until the scent fades.</li></ol>
<p>Scented wax melts are not edible. For use in a suitable wax melt burner. Never leave a lit tealight unattended.</p>
<p><a href="${waxOrder()}">Order Wax Appeal wax melts on WhatsApp</a></p>`),
});

/* ---------- Write the files ---------- */
const shell = readFileSync(join(dist, 'index.html'), 'utf8');
if (!shell.includes('<!--seo-->') || !shell.includes('<!--content-->')) throw new Error('index.html is missing the <!--seo--> or <!--content--> marker');

function render(r) {
  const url = r.path ? abs(r.path) : null;
  const img = abs(r.image || '/share.jpg');
  let html = shell
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(r.title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(r.description)}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(r.title)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(r.description)}`)
    .replace(/(<meta property="og:type" content=")[^"]*/, `$1${r.type || 'website'}`);
  if (r.image && r.image !== '/share.jpg') {
    html = html.replace(/(<meta property="og:image" content=")[^"]*/, `$1${img}`)
      .replace(/\s*<meta property="og:image:(width|height)"[^>]*>/g, '')
      .replace(/(<meta property="og:image:alt" content=")[^"]*/, `$1${esc(r.imageAlt || r.title)}`);
  }
  if (url) html = html.replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`).replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`);
  else html = html.replace(/\s*<link rel="canonical"[^>]*>/, '').replace(/\s*<meta property="og:url"[^>]*>/, '')
    .replace(/<meta name="robots" content="[^"]*"/, '<meta name="robots" content="noindex"');
  const extra = [
    `<meta name="twitter:title" content="${esc(r.title)}" />`,
    `<meta name="twitter:description" content="${esc(r.description)}" />`,
    `<meta name="twitter:image" content="${img}" />`,
    ...(r.product ? [`<meta property="product:price:amount" content="${r.product.price.toFixed(2)}" />`, '<meta property="product:price:currency" content="ZAR" />'] : []),
    ...(r.ld || []).map(ld),
  ].join('\n    ');
  return html.replace('<!--seo-->', extra).replace('<!--content-->', r.body || '');
}

for (const r of ROUTES) {
  const dir = join(dist, r.path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), render(r));
}
writeFileSync(join(dist, '404.html'), render({
  ...metaFor({ page: 'missing' }), ld: [],
  body: page('<h1>Page not found</h1><p>This page has moved or no longer exists. The six fragrances, the sets and the gifts are all in <a href="/shop/">the shop</a>.</p>'),
}));

writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${ROUTES.map((r) => `  <url><loc>${abs(r.path)}</loc><lastmod>${TODAY}</lastmod><priority>${r.priority}</priority>${r.image ? `<image:image><image:loc>${abs(r.image)}</image:loc></image:image>` : ''}</url>`).join('\n')}
</urlset>
`);
writeFileSync(join(dist, 'robots.txt'), `User-agent: *
Allow: /

Sitemap: ${SITE}/sitemap.xml
`);

console.log(`prerender: ${ROUTES.length} pages, 404.html, sitemap.xml, robots.txt`);
