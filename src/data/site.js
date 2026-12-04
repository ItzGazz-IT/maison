/* =====================================================================
   Everything editable lives here: store links, prices, scents, sets.
   ===================================================================== */

// Your Shopify store. Swap for your live domain once the password is removed.
export const STORE_URL = 'https://8dzcgw-ex.myshopify.com';

// Prices in rand. `null` hides the price on the site.
// From the Maison d’Or catalogue (provisional): 8 ml diffuser R89.99.
export const DIFFUSER_PRICE = 89.99;

// To make "Checkout" fill the Shopify cart, paste each product's variant ID
// (Shopify admin › Products › open product › the number at the end of the variant URL).
// While an ID is missing, checkout opens the store's collection page instead.

const img = (name) => new URL(`../assets/${name}.webp`, import.meta.url).href;
// Hero loops live in /public/media (8-second seamless loops, rendered from the same photograph).
const media = (name) => `./media/${name}`;
// H.264 where the browser has it (Safari, Chrome, Edge), VP9 WebM elsewhere.
const ext = typeof document !== 'undefined' && document.createElement('video').canPlayType('video/mp4; codecs="avc1.640028"') ? 'mp4' : 'webm';
const loop = (id) => ({ video: media(`${id}-plate.${ext}`), poster: media(`${id}-plate.webp`), mobile: media(`${id}-m.${ext}`), mobilePoster: media(`${id}-m.webp`) });

const FRAMES = {
  sillage: [1.10, .68, .40],
  pierre: [1.22, .72, .40],
  brise: [1.06, .66, .44],
  bois: [1.17, .70, .37],
  vanille: [1.12, .64, .45],
  rose: [1.20, .73, .42],
  fleur: [1.08, .67, .40],
  iris: [1.15, .71, .43],
};

export const SCENTS = [
  { id: 'sillage', name: 'Sillage d’Argent', family: 'him', notes: ['Citrus', 'pepper', 'cedar'],            accent: '#A9ADB3', setting: 'Brushed steel', place: 'Coast road, first light' },
  { id: 'pierre',  name: 'Pierre de Nuit',   family: 'him', notes: ['Bergamot', 'pepper', 'amberwood'],      accent: '#6B737D', setting: 'Slate',         place: 'The city, after midnight' },
  { id: 'brise',   name: 'Brise Verte',      family: 'him', notes: ['Grapefruit', 'rosemary', 'vetiver'],    accent: '#8BA43F', setting: 'Green glass',   place: 'Forest pass, after rain' },
  { id: 'bois',    name: 'Bois de Minuit',   family: 'him', notes: ['Cardamom', 'iris', 'sandalwood'],       accent: '#9A6238', setting: 'Walnut',        place: 'Mountain road, blue hour' },
  { id: 'vanille', name: 'Vanille de Nuit',  family: 'her', notes: ['Orange blossom', 'jasmine', 'vanilla'], accent: '#D08A33', setting: 'Amber light',   place: 'The Karoo, sundown' },
  { id: 'rose',    name: 'Rose Velours',     family: 'her', notes: ['Rose', 'raspberry', 'white musk'],      accent: '#9B2436', setting: 'Velvet',        place: 'Dusk, as the lights come on' },
  { id: 'fleur',   name: 'Fleur Dorée',      family: 'her', notes: ['Neroli', 'orange blossom', 'tonka'],    accent: '#D9C29A', setting: 'Travertine',    place: 'Coast road, morning' },
  { id: 'iris',    name: 'Iris de Soie',     family: 'her', notes: ['Iris', 'white tea', 'sandalwood'],      accent: '#A49BD1', setting: 'Silk',          place: 'Lavender hour, soft rain' },
].map((s) => ({
  ...s,
  // each car is framed a little differently: [zoom, focus x, focus y] of the 1448 x 1086 shot
  frame: FRAMES[s.id],
  scene: { img: img(`mirror-${s.id}`), img900: img(`mirror-${s.id}-900`), bottle: img(`mirror-${s.id}-bottle`), frame: FRAMES[s.id], ...loop(s.id) },
  img: img(`scent-${s.id}`),
  price: DIFFUSER_PRICE,
  variantId: null,
}));

export const SETS = [
  { id: 'drive',    name: 'The Drive Set',    desc: 'Diffuser, 16 ml refill and black microfibre cloth', price: null, variantId: null, feature: true },
  { id: 'duo',      name: 'The Two-Car Duo',  desc: 'Two diffusers, two cloths. Pick each scent.',        price: null, variantId: null, feature: true, pickTwo: true },
  { id: 'diffuser', name: 'The Diffuser',     desc: 'One 8 ml diffuser in your chosen scent.',            price: DIFFUSER_PRICE, variantId: null },
  { id: 'refill',   name: 'The Refill',       desc: '16 ml of your chosen fragrance.',                    price: null, variantId: null },
  { id: 'gift',     name: 'The Gift Set',     desc: 'Two diffusers, a cloth and a gift note.',            price: null, variantId: null },
].map((s) => ({ ...s, img: img(`set-${s.id}`), img960: img(`set-${s.id}-960`) }));

export const MIRROR_LOOP = loop('mirror');

export const IMAGES = {
  mirror: img('mirror'),
  mirror900: img('mirror-900'),
  mirrorBottle: img('mirror-bottle'),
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

export function checkoutUrl(items) {
  const lines = items.filter((i) => i.variantId);
  if (!items.length || lines.length !== items.length) return LINKS.collection;
  return `${STORE_URL}/cart/${lines.map((i) => `${i.variantId}:${i.qty}`).join(',')}`;
}
