/* =====================================================================
   Everything editable lives here: store links, prices, scents, sets.
   ===================================================================== */

// Your Shopify store, on its own address.
export const STORE_URL = 'https://shop.maisondor.co.za';   // Shopify (checkout, accounts); the site itself is maisondor.co.za

// How customers reach you (shown in the footer).
export const CONTACT = {
  email: 'hello@maisondor.co.za',
  phone: '071 641 9488',
  phoneIntl: '+27716419488',   // used for the tap-to-call and WhatsApp links
};

/* Social profiles: shown in the footer and given to Google as the brand's official accounts. */
export const SOCIAL = {
  Instagram: 'https://www.instagram.com/maisondorfragrances/',
  Facebook: 'https://www.facebook.com/1523239540867207',
};

/*
  Products, variant IDs and prices come from Shopify: `npm run sync-shop` writes them to shop.json
  (see scripts/sync-shop.mjs). Each product's options are the scent names below, spelled the same.
  Until the first sync, prices fall back to the catalogue and checkout opens the store.
*/
import SHOP from './shop.json';
export const SHOP_SYNCED = !!SHOP.synced;
const HANDLES = {
  diffuser: 'car-diffuser', refill: 'fragrance-refill', duo: 'mix-and-match-duo', discovery: 'discovery-set', six: 'complete-collection',
  gift: 'signature-gift-set', carkit: 'signature-car-kit', newcar: 'new-car-gift', b2g1: 'buy-2-get-1-free',
  xmas: 'christmas-gift-set',
};
const ORDER = ['noir', 'bleu', 'intense', 'belle', 'liberte', 'rouge'];
const NAMES = {};   // scent id -> name (the option value in Shopify), filled from the scent list below

/*
  The Shopify variant for a product: { id, price, available }, or null.
  pick: a scent id (diffuser, refill), several scent ids (duo, buy 2 get 1: "NOIR 01 + BLEU 02", in catalogue
  order), 'him' / 'her' (discovery set), or nothing (single-variant products).
*/
export function optionFor(pick) {
  if (!pick) return null;
  if (pick === 'him' || pick === 'her') return pick === 'him' ? 'For Him' : 'For Her';
  if (Array.isArray(pick)) return [...pick].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)).map((id) => NAMES[id]).join(' + ');
  return NAMES[pick];
}
export function variantFor(kind, pick) {
  const p = SHOP.products[HANDLES[kind]]; if (!p) return null;
  const want = optionFor(pick);
  return (want ? p.variants.find((v) => v.options[0] === want) : p.variants[0]) || null;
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
const media = (name) => `/media/${name}`;
// H.264 where the browser has it (Safari, Chrome, Edge), VP9 WebM elsewhere.
const ext = typeof document !== 'undefined' && document.createElement('video').canPlayType('video/mp4; codecs="avc1.640028"') ? 'mp4' : 'webm';
const loop = (id) => ({ video: media(`${id}-plate.${ext}`), poster: media(`${id}-plate.webp`), mobile: media(`${id}-m.${ext}`), mobilePoster: media(`${id}-m.webp`) });

// every drive is framed the same way: bottle right of centre, copy on the left
const FRAME = [1, .7, .45];

/*
  The six fragrances, from the Maison d’Or product catalogue. `name` is the label on the bottle and the
  option value in Shopify, so keep the two spelled the same. `notes` are top, heart and base (for the
  page's animations); `allNotes` is the full list as the catalogue gives it. `media` picks the drive
  footage and photographs for each scent.
*/
const SCENT_LIST = [
  { id: 'noir',    name: 'NOIR 01',    family: 'him', media: 'pierre',  accent: '#9A9CA3', place: 'Night road, the lights ahead',
    line: 'Dark oud and smooth leather settle into warm amber.', notes: ['Cardamom', 'oud and leather', 'amber and sandalwood'], allNotes: 'Oud, leather, sandalwood, amber and cardamom' },
  { id: 'bleu',    name: 'BLEU 02',    family: 'him', media: 'sillage', accent: '#3E63B0', place: 'Coast road, first light',
    line: 'Crisp grapefruit opens into dry woods and soft incense.', notes: ['Grapefruit', 'cedarwood and incense', 'sandalwood'], allNotes: 'Grapefruit, cedarwood, incense and sandalwood' },
  { id: 'intense', name: 'INTENSE 03', family: 'him', media: 'bois',    accent: '#A86B35', place: 'Mountain road, blue hour',
    line: 'Bright bergamot and pepper give way to a dry, ambery finish.', notes: ['Calabrian bergamot', 'pepper', 'ambroxan'], allNotes: 'Calabrian bergamot, pepper and ambroxan' },
  { id: 'belle',   name: 'BELLE 04',   family: 'her', media: 'vanille', accent: '#D99AA8', place: 'The Karoo, sundown',
    line: 'Juicy pear and soft iris lead into a sweet praline and vanilla finish.', notes: ['Pear', 'iris', 'praline and vanilla'], allNotes: 'Pear, iris, praline and vanilla' },
  { id: 'liberte', name: 'LIBERTÉ 05', family: 'her', media: 'iris',    accent: '#9583D3', place: 'Lavender hour, soft rain',
    line: 'Fresh lavender and orange blossom soften into warm vanilla and musk.', notes: ['Lavender', 'orange blossom', 'vanilla and musk'], allNotes: 'Lavender, orange blossom, vanilla and musk' },
  { id: 'rouge',   name: 'ROUGE 06',   family: 'her', media: 'rose',    accent: '#A3202F', place: 'Dusk, as the lights come on',
    line: 'Airy jasmine and saffron give way to warm amberwood and dry cedar.', notes: ['Saffron', 'jasmine', 'amberwood and cedar'], allNotes: 'Saffron, jasmine, amberwood and cedar' },
];
for (const s of SCENT_LIST) NAMES[s.id] = s.name;

export const SCENTS = SCENT_LIST.map((s) => ({
  ...s,
  frame: FRAME,
  scene: { img: img(`mirror-${s.media}`), img900: img(`mirror-${s.media}-900`), frame: FRAME, ...loop(s.media) },
  img: img(`scent-${s.media}`),
  price: variantFor('diffuser', s.id)?.price ?? DIFFUSER_PRICE,
  variantId: variantFor('diffuser', s.id)?.id ?? null,
}));
export const scentById = (id) => SCENTS.find((s) => s.id === id);

/* "Pairs well with" on each fragrance page: one for him, one for her, deep against bright. */
export const PAIRS = {
  noir:    ['rouge',   'Two after-dark scents: leather and oud beside saffron and amberwood.'],
  bleu:    ['liberte', 'Two fresh ones: grapefruit and cedar, then lavender and orange blossom.'],
  intense: ['belle',   'Pepper and bergamot for the day, pear and praline for the evening.'],
  belle:   ['intense', 'Something sweet and something bright, for the two ends of the day.'],
  liberte: ['bleu',    'A soft scent and a crisp one: lavender beside grapefruit and incense.'],
  rouge:   ['noir',    'The two deepest in the collection, for city nights.'],
};

/*
  The sets and offers, from the catalogue. Prices are the catalogue's (provisional, ZAR) until Shopify
  is synced, then Shopify's. `scent` fixes a set to one fragrance; `pick` is how many the visitor chooses.
*/
export const SETS = [
  { id: 'carkit',    name: 'Signature Car Kit',                 price: 139.99, scent: 'noir', feature: true, tag: 'The signature',
    desc: 'NOIR 01 and a black branded microfibre cloth for everyday interior care.' },
  { id: 'duo',       name: 'Mix & Match Duo',                   price: 159.99, pick: 2, feature: true, tag: 'Save R19.99',
    desc: 'Any two scents, matching pairs included. Two 8 ml diffusers in a slim black box with gold ribbon.' },
  { id: 'discovery', name: 'Discovery Set',                     price: 239.99, editions: true,
    desc: 'Three 8 ml diffusers in a black presentation box: the For Him or the For Her trio.' },
  { id: 'six',       name: 'Complete Six-Fragrance Collection', price: 449.99,
    desc: 'Six 8 ml diffusers, one of each fragrance, in a black presentation box.' },
  { id: 'refill',    name: 'Fragrance Refill',                  price: 49.99, pick: 1,
    desc: '8 ml of fragrance oil to top up your diffuser. Sealed, in a small black carton.' },
  { id: 'newcar',    name: 'The New-Car Gift',                  price: 109.99, scent: 'noir',
    desc: 'NOIR 01 with a congratulations card, for dealerships and detailers handing over the keys.' },
  { id: 'gift',      name: 'Signature Gift Set',                price: 119.99, scent: 'noir',
    desc: 'NOIR 01 in a gift box with a fitted insert and an ivory scent card for your message.' },
  { id: 'xmas',      name: 'The Christmas Gift Set',            price: 179.99, pick: 2, tag: 'Christmas',
    desc: 'Two 8 ml diffusers of your choice, a black microfibre cloth and a handwritten note, in a black gift box with gold ribbon.' },
  { id: 'b2g1',      name: 'Buy 2, Get 1 Free',                 price: 179.98, pick: 3, promo: true,
    desc: 'Three 8 ml diffusers for the price of two. Save R89.99. Limited time.' },
].map((s) => ({
  ...s,
  price: priceOf(s.id, s.price),
  live: onSale(s.id),
  img: img(`set-${s.id === 'b2g1' ? 'discovery' : s.id}`), img960: img(`set-${s.id === 'b2g1' ? 'discovery' : s.id}-960`),   // the buy-2-get-1 photo is the builder's empty cloth, so its tile shows three
}));
export const setById = (id) => SETS.find((s) => s.id === id);

/* Offers paused over Christmas so the Christmas Gift Set leads; they come back by themselves on 26 December. */
const PAUSED_UNTIL = new Date('2026-12-26T00:00:00+02:00');
export const isPaused = (id) => ['duo', 'b2g1'].includes(id) && new Date() < PAUSED_UNTIL;
export const DISCOVERY = { him: ['noir', 'bleu', 'intense'], her: ['belle', 'liberte', 'rouge'] };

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

// Shopify shipping (South Africa): standard R100, free from R770; express R150. Keep in step with Shopify.
export const FREE_DELIVERY = 770;
export const formatRand = (n) => `R${Math.round(n)}`;

export const formatPrice = (n) => (n == null ? '' : `R${n.toFixed(2)}`);

export const LINKS = {
  collection: `${STORE_URL}/collections/all`,
  cart: `${STORE_URL}/cart`,
  account: `${STORE_URL}/account`,
  search: `${STORE_URL}/search`,
  care: '/care/',
  contact: `${STORE_URL}/pages/contact`,
  shipping: `${STORE_URL}/policies/shipping-policy`,
  returns: `${STORE_URL}/policies/refund-policy`,
  newsletter: `${STORE_URL}/contact#newsletter`,
};

/*
  A Shopify cart link for the bag: /cart/ID:QTY,ID:QTY?note=…  It fills the store's checkout.
  Each bag item says what it is (kind) and which scents (pick); the variant is looked up here, so it is
  always the current one. Notes (gift messages) go on the order. If anything in the bag isn't on sale
  in Shopify yet, the store opens instead.
*/
const campaignKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id'];
const campaign = typeof window === 'undefined' ? new URLSearchParams() : new URLSearchParams(window.location.search);

export function checkoutUrl(items) {
  const qty = new Map();
  for (const it of items) {
    const v = it.kind && variantFor(it.kind, it.pick);
    if (!v) return LINKS.collection;
    qty.set(v.id, (qty.get(v.id) || 0) + it.qty);
  }
  if (!qty.size) return LINKS.collection;
  const notes = items.filter((i) => i.note).map((i) => i.note);
  const url = new URL(`${STORE_URL}/cart/${[...qty].map(([id, n]) => `${id}:${n}`).join(',')}`);
  if (notes.length) url.searchParams.set('note', notes.join('\n'));
  for (const key of campaignKeys) {
    const value = campaign.get(key);
    if (value && /^[\w.-]{1,120}$/.test(value)) url.searchParams.set(key, value);
  }
  return url.href;
}

/* A bag item for a product: kind (see HANDLES), pick (scent id, ids, or 'him' / 'her'), extra fields. */
export function bagItem(kind, pick, extra = {}) {
  const set = SETS.find((s) => s.id === kind);
  const v = variantFor(kind, pick);
  const ids = Array.isArray(pick) ? pick : pick && pick !== 'him' && pick !== 'her' ? [pick] : [];
  const base = kind === 'diffuser'
    ? { name: NAMES[pick], detail: '8 ml diffuser', img: SCENTS.find((s) => s.id === pick)?.img, price: v?.price ?? DIFFUSER_PRICE }
    : { name: set.name, detail: optionFor(pick) || set.desc.split('.')[0], img: set.img960, price: v?.price ?? set.price };
  return { key: `${kind}:${ids.length ? [...ids].sort().join('+') : pick || ''}`, kind, pick, ...base, ...extra };
}
