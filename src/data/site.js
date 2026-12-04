/* =====================================================================
   Everything editable lives here: store links, prices, scents, sets.
   ===================================================================== */

// Your Shopify store. Swap for your live domain once the password is removed.
export const STORE_URL = 'https://8dzcgw-ex.myshopify.com';

/*
  Products, variant IDs and prices come from Shopify: `npm run sync-shop` writes them to shop.json
  (see scripts/sync-shop.mjs). Each product's options are the scent names below, spelled the same.
  Until the first sync, prices fall back to the catalogue and checkout opens the store.
*/
import SHOP from './shop.json';
export const SHOP_SYNCED = !!SHOP.synced;
const HANDLES = { diffuser: 'car-diffuser', refill: 'refill-16ml', drive: 'the-drive-set', gift: 'the-gift-set', duo: 'the-two-car-duo' };
const NAMES = {};   // scent id -> name (the option value in Shopify), filled from the scent list below

/* The Shopify variant for a product in one scent (or two, for the duo): { id, price, available }, or null. */
export function variantFor(kind, scentId, scent2Id) {
  const p = SHOP.products[HANDLES[kind]]; if (!p) return null;
  const want = [NAMES[scentId], scent2Id && NAMES[scent2Id]].filter(Boolean);
  return p.variants.find((v) => want.every((w, i) => v.options[i] === w)) || null;
}
/* Is the product on sale yet? Before the first sync everything counts as available. */
export const onSale = (kind) => !SHOP_SYNCED || !!SHOP.products[HANDLES[kind]];
const priceOf = (kind, fallback) => {
  if (!SHOP_SYNCED) return fallback;
  const p = SHOP.products[HANDLES[kind]];
  return p ? Math.min(...p.variants.map((v) => v.price)) : null;
};

// Prices in rand. `null` hides the price on the site. Catalogue price until Shopify is synced.
export const DIFFUSER_PRICE = priceOf('diffuser', 89.99) ?? 89.99;

const img = (name) => new URL(`../assets/${name}.webp`, import.meta.url).href;
// Hero loops live in /public/media (8-second seamless loops, rendered from the same photograph).
const media = (name) => `./media/${name}`;
// H.264 where the browser has it (Safari, Chrome, Edge), VP9 WebM elsewhere.
const ext = typeof document !== 'undefined' && document.createElement('video').canPlayType('video/mp4; codecs="avc1.640028"') ? 'mp4' : 'webm';
const loop = (id) => ({ video: media(`${id}-plate.${ext}`), poster: media(`${id}-plate.webp`), mobile: media(`${id}-m.${ext}`), mobilePoster: media(`${id}-m.webp`) });

// every drive is framed the same way: bottle right of centre, copy on the left
const FRAMES = Object.fromEntries(['sillage', 'pierre', 'brise', 'bois', 'vanille', 'rose', 'fleur', 'iris'].map((id) => [id, [1, .7, .45]]));

const SCENT_LIST = [
  { id: 'sillage', name: 'Sillage d’Argent', family: 'him', notes: ['Citrus', 'pepper', 'cedar'],            accent: '#A9ADB3', setting: 'Brushed steel', place: 'Coast road, first light' },
  { id: 'pierre',  name: 'Pierre de Nuit',   family: 'him', notes: ['Bergamot', 'pepper', 'amberwood'],      accent: '#6B737D', setting: 'Slate',         place: 'Night road, the lights ahead' },
  { id: 'brise',   name: 'Brise Verte',      family: 'him', notes: ['Grapefruit', 'rosemary', 'vetiver'],    accent: '#8BA43F', setting: 'Green glass',   place: 'Forest pass, after rain' },
  { id: 'bois',    name: 'Bois de Minuit',   family: 'him', notes: ['Cardamom', 'iris', 'sandalwood'],       accent: '#9A6238', setting: 'Walnut',        place: 'Mountain road, blue hour' },
  { id: 'vanille', name: 'Vanille de Nuit',  family: 'her', notes: ['Orange blossom', 'jasmine', 'vanilla'], accent: '#D08A33', setting: 'Amber light',   place: 'The Karoo, sundown' },
  { id: 'rose',    name: 'Rose Velours',     family: 'her', notes: ['Rose', 'raspberry', 'white musk'],      accent: '#9B2436', setting: 'Velvet',        place: 'Dusk, as the lights come on' },
  { id: 'fleur',   name: 'Fleur Dorée',      family: 'her', notes: ['Neroli', 'orange blossom', 'tonka'],    accent: '#D9C29A', setting: 'Travertine',    place: 'Coast road, morning' },
  { id: 'iris',    name: 'Iris de Soie',     family: 'her', notes: ['Iris', 'white tea', 'sandalwood'],      accent: '#A49BD1', setting: 'Silk',          place: 'Lavender hour, soft rain' },
];
for (const s of SCENT_LIST) NAMES[s.id] = s.name;

export const SCENTS = SCENT_LIST.map((s) => ({
  ...s,
  // each car is framed a little differently: [zoom, focus x, focus y] of the 1448 x 1086 shot
  frame: FRAMES[s.id],
  scene: { img: img(`mirror-${s.id}`), img900: img(`mirror-${s.id}-900`), frame: FRAMES[s.id], ...loop(s.id) },
  img: img(`scent-${s.id}`),
  price: variantFor('diffuser', s.id)?.price ?? DIFFUSER_PRICE,
  variantId: variantFor('diffuser', s.id)?.id ?? null,
}));

export const SETS = [
  { id: 'drive',    name: 'The Drive Set',    desc: 'Diffuser, 16 ml refill and black microfibre cloth', feature: true },
  { id: 'duo',      name: 'The Two-Car Duo',  desc: 'Two diffusers, two cloths. Pick each scent.',        feature: true, pickTwo: true },
  { id: 'diffuser', name: 'The Diffuser',     desc: 'One 8 ml diffuser in your chosen scent.' },
  { id: 'refill',   name: 'The Refill',       desc: '16 ml of your chosen fragrance.' },
  { id: 'gift',     name: 'The Gift Set',     desc: 'Two diffusers, a cloth and a gift note.' },
].map((s) => ({
  ...s,
  price: priceOf(s.id, s.id === 'diffuser' ? DIFFUSER_PRICE : null),
  live: onSale(s.id),
  img: img(`set-${s.id}`), img960: img(`set-${s.id}-960`),
}));

export const MIRROR_LOOP = loop('mirror');

export const IMAGES = {
  mirror: img('mirror'),
  mirror900: img('mirror-900'),
  studio: img('studio'),
};

// Geometry of the cut-out in the rear-view mirror photo (pixels of the 1448 × 1086 original).
export const MIRROR = {
  size: [1448, 1086],
  focus: [0.62, 0.42],            // matches the <img> object-position
  rect: [950, 140, 195, 580],     // bottle cut-out
  pivot: [1047, 150],             // where the cord loops over the mirror stem
  glass: [0.082, 0.691, 0.903, 0.976],
};

export const formatPrice = (n) => (n == null ? '' : `R${n.toFixed(2)}`);

export const LINKS = {
  collection: `${STORE_URL}/collections/all`,
  cart: `${STORE_URL}/cart`,
  account: `${STORE_URL}/account`,
  search: `${STORE_URL}/search`,
  care: `${STORE_URL}/pages/care-guide`,       // TODO: create this page in Shopify, or change the link
  contact: `${STORE_URL}/pages/contact`,
  shipping: `${STORE_URL}/policies/shipping-policy`,
  returns: `${STORE_URL}/policies/refund-policy`,
  newsletter: `${STORE_URL}/contact#newsletter`,
};

/*
  A Shopify cart link for the bag: /cart/ID:QTY,ID:QTY?note=…  It fills the store's checkout.
  An item is one variant (variantId) or several (lines: [[variantId, qty], …] per item, for a set you built).
  Notes (gift messages) go on the order. If anything in the bag isn't linked yet, the store opens instead.
*/
/* Work the Shopify lines out from a bag key, for items added before the store was linked. */
function linesFromKey(key = '') {
  const [kind, a, b] = key.split(':');
  const one = (v) => (v ? [[v.id, 1]] : null);
  if (kind === 'scent') return one(variantFor('diffuser', a));
  if (kind === 'set') { const [x, y] = (b || '').split('+'); return one(variantFor(a, x, a === 'duo' ? y : undefined)); }
  if (kind === 'build') {
    const vs = a.split('+').map((id) => variantFor('diffuser', id));
    return vs.every(Boolean) ? vs.map((v) => [v.id, 1]) : null;
  }
  return null;
}

export function checkoutUrl(items) {
  const qty = new Map();
  for (const it of items) {
    const lines = it.lines || (it.variantId ? [[it.variantId, 1]] : null) || linesFromKey(it.key);
    if (!lines) return LINKS.collection;
    for (const [id, n] of lines) qty.set(id, (qty.get(id) || 0) + n * it.qty);
  }
  if (!qty.size) return LINKS.collection;
  const notes = items.filter((i) => i.note).map((i) => i.note);
  const q = notes.length ? `?note=${encodeURIComponent(notes.join('\n'))}` : '';
  return `${STORE_URL}/cart/${[...qty].map(([id, n]) => `${id}:${n}`).join(',')}${q}`;
}
