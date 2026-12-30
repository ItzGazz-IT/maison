import { useEffect, useState } from 'react';
import Logo from './Logo.jsx';
import { useStore } from '../store.jsx';
import { FREE_DELIVERY, LINKS, formatRand } from '../data/site.js';

const Icon = {
  search: <svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>,
  user: <svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" /><path d="M4.5 20.5c1.2-4 4-5.5 7.5-5.5s6.3 1.5 7.5 5.5" /></svg>,
  bag: <svg viewBox="0 0 24 24"><path d="M5 8h14l-1.2 12.5H6.2z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></svg>,
};

// [label, link, the page it belongs to]
const MENU = [['Shop', '/shop/', 'shop'], ['Find yours', '/#finder'], ['Gifts', '/gift/', 'gift'], ['Wax Appeal', '/wax-appeal/', 'wax-appeal'], ['Care', '/care/', 'care'], ['Our story', '/#story']];

export default function Nav({ page }) {
  const { count, setBagOpen, flash } = useStore();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const [bump, setBump] = useState(false);

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => { if (!flash) return; setBump(true); const t = setTimeout(() => setBump(false), 600); return () => clearTimeout(t); }, [flash]);
  useEffect(() => { document.body.classList.toggle('lock', open); }, [open]);
  useEffect(() => { setOpen(false); }, [page]);

  return (
    <>
      <div className="announce" id="top">Free delivery over {formatRand(FREE_DELIVERY)} in South Africa · Six fragrances for the car</div>
      <header className={`nav ${solid ? 'solid' : ''} ${open ? 'menu-open' : ''}`}>
        <nav className="nav-left" aria-label="Primary">
          <button className="burger" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}><i /><i /></button>
          <ul>{MENU.map(([t, h, pg]) => <li key={h}><a href={h} className={pg && pg === page ? 'on' : ''} aria-current={pg && pg === page ? 'page' : undefined}>{t}</a></li>)}</ul>
        </nav>
        <a className="brand" href="/" aria-label="Maison d’Or Fragrances, home"><Logo /></a>
        <div className="nav-right">
          <a className="icon hide-sm" href={LINKS.search} aria-label="Search">{Icon.search}</a>
          <a className="icon hide-sm" href={LINKS.account} aria-label="Account">{Icon.user}</a>
          <button className={`icon bag ${bump ? 'bump' : ''}`} onClick={() => setBagOpen(true)} aria-label={`Bag, ${count} item${count === 1 ? '' : 's'}`}>
            {Icon.bag}{count > 0 && <span className="count">{count}</span>}
          </button>
        </div>
      </header>
      <div className={`mobile-menu ${open ? 'open' : ''}`} aria-hidden={!open}>
        <ul>{MENU.map(([t, h], i) => <li key={h} style={{ transitionDelay: `${80 + i * 60}ms` }}><a href={h} onClick={() => setOpen(false)}>{t}</a></li>)}</ul>
        <p><a href={LINKS.account}>Account</a> · <a href={LINKS.contact}>Contact</a></p>
      </div>
    </>
  );
}
