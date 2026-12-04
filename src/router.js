import { useEffect, useState } from 'react';

/*
  Pages live in the address hash so they work on GitHub Pages with no server set-up:
    #/              home          #/shop, #/shop/sets   the shop (and a filter)
    #/scent/noir    a fragrance   #/gift, #/care        the gift set, the care guide
  A plain anchor (#finder, #story) is a section of the home page.
*/
export const PAGES = ['shop', 'scent', 'gift', 'care'];

export function parse(hash = window.location.hash) {
  if (!hash.startsWith('#/')) return { page: 'home', param: null, anchor: hash.slice(1) || null };
  const [page, param = null] = hash.slice(2).split(/[/?]/);
  return PAGES.includes(page) ? { page, param, anchor: null } : { page: 'home', param: null, anchor: null };
}

export function useRoute() {
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const on = () => setRoute(parse());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}

/* Change the address without a page change (a filter on the shop). */
export const replaceHash = (h) => window.history.replaceState(null, '', h);

export const href = {
  home: '#/', shop: (f) => (f && f !== 'all' ? `#/shop/${f}` : '#/shop'),
  scent: (id) => `#/scent/${id}`, gift: '#/gift', care: '#/care',
  section: (id) => `#${id}`,
};
