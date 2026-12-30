import { WAX_COUNT } from './data/wax.js';
import { FREE_DELIVERY, SCENTS, formatPrice, formatRand, scentById, setById } from './data/site.js';

/*
  One title, description and address per page. The live site sets these as you move between pages;
  scripts/prerender.mjs writes them into each page's own HTML file at build time.
*/
export const SITE = 'https://maisondor.co.za';
export const BRAND = 'Maison d’Or Fragrances';
const FREE = `Free delivery in South Africa over ${formatRand(FREE_DELIVERY)}.`;

/* A few words for each fragrance's title, from its notes. */
export const TAGLINE = {
  noir: 'Oud and leather', bleu: 'Grapefruit and cedar', intense: 'Bergamot and pepper',
  belle: 'Pear and vanilla', liberte: 'Lavender and musk', rouge: 'Saffron and amberwood',
};

export const SHOP_FILTERS = {
  all:        ['Shop car fragrances & air fresheners', `Shop Maison d’Or car fragrances: six 8 ml glass hanging diffusers, sets, gifts and refills, from ${formatPrice(SCENTS[0].price)}. ${FREE}`],
  fragrances: ['The six car fragrances', `All six Maison d’Or car fragrances in 8 ml glass diffusers with a wooden cap and cord. Three for him, three for her. ${FREE}`],
  him:        ['Car fragrances for him', 'NOIR 01, BLEU 02 and INTENSE 03: oud and leather, grapefruit and cedar, bergamot and pepper. Luxury 8 ml car diffusers.'],
  her:        ['Car fragrances for her', 'BELLE 04, LIBERTÉ 05 and ROUGE 06: pear and vanilla, lavender and musk, saffron and amberwood. Luxury 8 ml car diffusers.'],
  sets:       ['Car fragrance sets and offers', `Mix & Match Duo, Discovery Sets, the Complete Six-Fragrance Collection and Buy 2, Get 1 Free. ${FREE}`],
  gifts:      ['Car fragrance gifts for drivers', `Gifts for anyone who drives: the Signature Gift Set with a written card, the Car Kit, the New-Car Gift and the Discovery Sets. ${FREE}`],
  refills:    ['Car diffuser refills', `8 ml fragrance oil refills for your Maison d’Or diffuser, in all six scents, ${formatPrice(setById('refill').price)} each. ${FREE}`],
};

export function metaFor({ page, param }) {
  if (page === 'scent') {
    const s = scentById(param);
    if (s) return {
      path: `/scent/${s.id}/`,
      title: `${s.name} · ${TAGLINE[s.id]} car air freshener | Maison d’Or`,
      description: `${s.name} by Maison d’Or: ${s.line} An 8 ml glass car diffuser with a wooden cap, ${formatPrice(s.price)}. ${FREE}`,
    };
  }
  if (page === 'shop') {
    const k = SHOP_FILTERS[param] ? param : 'all';
    return { path: k === 'all' ? '/shop/' : `/shop/${k}/`, title: `${SHOP_FILTERS[k][0]} | Maison d’Or`, description: SHOP_FILTERS[k][1] };
  }
  if (page === 'gift') return {
    path: '/gift/', title: 'Car Fragrance Gifts & Personalised Notes | Maison d’Or',
    description: `Personalised car fragrance gifts: the Signature Gift Set with your message on an ivory card (${formatPrice(setById('gift').price)}), the Car Kit and the New-Car Gift. ${FREE}`,
  };
  if (page === 'care') return {
    path: '/care/', title: 'How to use and refill your car diffuser | Maison d’Or',
    description: 'Hang it, tip it to wet the wooden cap, and refill it when it runs low. How to get the most from your Maison d’Or car diffuser.',
  };
  if (page === 'wax-appeal') return {
    path: '/wax-appeal/', title: 'Wax Appeal by Heather · Hand-poured scented wax melts | Maison d’Or',
    description: `Hand-poured scented wax melts in ${WAX_COUNT} signature scents, and gift sets with a ceramic burner from R90 (refills R50). Romance, Fruity, Sweet Indulgence, Fresh Escape and the new citronella Summer collections, each melt moulded in the shape of its scent. Order on WhatsApp.`,
  };
  if (page === 'missing') return { path: null, title: `Page not found | ${BRAND}`, description: 'This page has moved or no longer exists.' };
  return {
    path: '/', title: `${BRAND} | Luxury car fragrances & air fresheners, South Africa`,
    description: `Luxury car perfume and air fresheners from South Africa: six scents in 8 ml glass hanging diffusers, plus sets, gifts and refills. ${FREE}`,
  };
}

/* Keep the head in step on the live site as pages change. */
export function applyMeta(route) {
  const m = metaFor(route);
  document.title = m.title;
  const set = (sel, attr, v) => { const el = document.head.querySelector(sel); if (el) el.setAttribute(attr, v); };
  set('meta[name="description"]', 'content', m.description);
  set('meta[property="og:title"]', 'content', m.title);
  set('meta[property="og:description"]', 'content', m.description);
  if (m.path) { set('link[rel="canonical"]', 'href', SITE + m.path); set('meta[property="og:url"]', 'content', SITE + m.path); }
  let robots = document.head.querySelector('meta[name="robots"]');
  if (!m.path) { if (!robots) { robots = document.createElement('meta'); robots.name = 'robots'; document.head.append(robots); } robots.content = 'noindex'; }
  else robots?.remove();
}
