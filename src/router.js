import { useEffect, useState } from 'react';
import { scrollToId } from './hooks/useSmoothScroll.js';

/*
  Real addresses, one per page, so search engines see every page (and /wax-appeal/ for Wax Appeal by Heather):
    /                 home            /shop/, /shop/sets/   the shop (and a filter)
    /scent/noir/      a fragrance     /gift/, /care/        the gift set, the care guide
  /#finder is a section of the home page. Each page also has its own HTML file (scripts/prerender.mjs),
  so it loads directly and carries its own title, description and product data.
*/
export const PAGES = ['shop', 'scent', 'gift', 'care', 'wax-appeal'];

export const href = {
  home: '/',
  shop: (f) => (f && f !== 'all' ? `/shop/${f}/` : '/shop/'),
  scent: (id) => `/scent/${id}/`,
  gift: '/gift/',
  care: '/care/',
  wax: '/wax-appeal/',
  section: (id) => `/#${id}`,
};

export function parse(loc = window.location) {
  const [page, param = null] = loc.pathname.replace(/^\/+|\/+$/g, '').split('/');
  const anchor = loc.hash && loc.hash.length > 1 ? decodeURIComponent(loc.hash.slice(1)) : null;
  if (PAGES.includes(page)) return { page, param, anchor: null };
  if (page && page !== 'index.html') return { page: 'missing', param: null, anchor: null };
  return { page: 'home', param: null, anchor };
}

// Links from before real addresses (/#/scent/noir) move to the real one.
if (typeof window !== 'undefined' && window.location.hash.startsWith('#/')) {
  const p = window.location.hash.slice(2).replace(/\/+$/, '');
  window.history.replaceState(null, '', p ? `/${p}/` : '/');
}

const EVT = 'md:route';
export function navigate(to, { replace = false } = {}) {
  window.history[replace ? 'replaceState' : 'pushState'](null, '', to);
  window.dispatchEvent(new Event(EVT));
}
/* Change the address without a page change (a filter on the shop). */
export const replacePath = (to) => window.history.replaceState(null, '', to);

/* Links inside the site change the page without reloading it; a section on the same page is scrolled to. */
function onClick(e) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest('a[href]');
  if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
  const url = new URL(a.href, window.location.href);
  if (url.origin !== window.location.origin) return;
  e.preventDefault();
  const id = url.hash.slice(1);
  if (url.pathname === window.location.pathname && id && document.getElementById(id)) {
    if (window.location.hash !== url.hash) window.history.replaceState(null, '', url.pathname + url.hash);
    scrollToId(id);
    return;
  }
  navigate(url.pathname + url.search + url.hash);
}

export function useRoute() {
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const on = () => setRoute(parse());
    window.addEventListener('popstate', on);
    window.addEventListener(EVT, on);
    document.addEventListener('click', onClick);
    return () => { window.removeEventListener('popstate', on); window.removeEventListener(EVT, on); document.removeEventListener('click', onClick); };
  }, []);
  return route;
}
