import { useEffect, useRef, useState } from 'react';
import { formatPrice, setById } from '../data/site.js';
import { href, navigate } from '../router.js';
import { scrollToId } from '../hooks/useSmoothScroll.js';

const IMG = new URL('../assets/xmas-popup.webp', import.meta.url).href;
const KEY = 'md-xmas-popup';                       // remembers a close for a few days, per browser
const SNOOZE_DAYS = 3;
const LAST_DAY = new Date('2026-12-24T23:59:59+02:00');   // no pop-up after Christmas Eve
const DELAY_MS = 6000;

const store = {
  get() { try { return Number(localStorage.getItem(KEY)) || 0; } catch { return 0; } },
  set() { try { localStorage.setItem(KEY, String(Date.now())); } catch { /* private mode */ } },
};

/*
  A one-time Christmas lightbox for the Christmas Gift Set. It waits a few seconds (or half a page of
  scrolling), never covers the Christmas section itself, and stays away for three days once closed.
*/
export default function ChristmasPopup({ page }) {
  const set = setById('xmas');
  const [open, setOpen] = useState(false);
  const closeBtn = useRef(null);

  useEffect(() => {
    if (!set?.live || new Date() > LAST_DAY) return undefined;
    if (Date.now() - store.get() < SNOOZE_DAYS * 864e5) return undefined;
    let shown = false;
    const inView = () => {
      const s = document.getElementById('christmas') || document.getElementById('christmas-gift');
      if (!s) return false;
      const r = s.getBoundingClientRect();
      return r.top < window.innerHeight && r.bottom > 0;
    };
    const show = () => {
      if (shown || inView()) return;
      shown = true; setOpen(true);
    };
    const t = setTimeout(show, DELAY_MS);
    const onScroll = () => { if (window.scrollY > document.documentElement.scrollHeight * 0.45) show(); };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { clearTimeout(t); window.removeEventListener('scroll', onScroll); };
  }, [page]);   // eslint-disable-line react-hooks/exhaustive-deps

  const close = () => { store.set(); setOpen(false); };
  // to the Christmas section on the home page: scroll if we are there, otherwise go there first
  const go = (e) => {
    e.preventDefault(); e.stopPropagation(); close();
    if (window.location.pathname === href.home && document.getElementById('christmas')) {
      window.history.replaceState(null, '', `${href.home}#christmas`); scrollToId('christmas');
    } else navigate(`${href.home}#christmas`);
  };

  useEffect(() => {
    if (!open) return undefined;
    closeBtn.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!open) return null;
  return (
    <div className="xpop" role="dialog" aria-modal="true" aria-labelledby="xpop-title" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="xpop-box">
        <button ref={closeBtn} className="xpop-x" onClick={close} aria-label="Close">×</button>
        <img className="xpop-img" src={IMG} alt="The Maison d’Or Christmas Gift Set: two car fragrances, a black microfibre cloth and a Merry Christmas note in a black gift box" />
        <div className="xpop-copy">
          <span className="set-tag">Christmas · Limited edition</span>
          <h2 id="xpop-title">The Christmas <em>Gift Set</em></h2>
          <p>Two fragrances of your choice, a black microfibre cloth and a handwritten note, in a black gift box with gold ribbon.</p>
          <p className="xpop-price">{formatPrice(set.price)} <span>the price of two diffusers</span></p>
          <ul className="xmas-dates">
            <li><b>15 Dec</b> Order by for courier delivery before Christmas</li>
            <li><b>23 Dec</b> Order by for East Rand hand delivery</li>
          </ul>
          <div className="xpop-ctas">
            <a className="btn" href={`${href.home}#christmas`} onClick={go}>Choose your scents</a>
            <button className="text-link light" onClick={close}>Not now</button>
          </div>
        </div>
      </div>
    </div>
  );
}
