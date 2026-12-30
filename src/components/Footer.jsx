import { LINKS, CONTACT, SOCIAL } from '../data/site.js';
import Logo from './Logo.jsx';
import { href } from '../router.js';
import { SCENTS } from '../data/site.js';

const COLS = [
  ['Shop', [['Everything', href.shop()], ['Sets & offers', href.shop('sets')], ['Gifts', href.shop('gifts')], ['Refills', href.shop('refills')]]],
  ['Fragrances', SCENTS.map((s) => [s.name, href.scent(s.id)])],
  ['Help', [['Care guide', href.care], ['Shipping', LINKS.shipping], ['Returns', LINKS.returns], ['Contact', LINKS.contact]]],
  ['Brand', [['Our story', href.section('story')], ['Wax Appeal by Heather', href.wax], ['The bottle', href.section('anatomy')], ['Find your scent', href.section('finder')], ['Account', LINKS.account]]],
];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap foot-in">
        <div className="foot-brand">
          <a href="/" aria-label="Maison d’Or, home"><Logo variant="stack" /></a>
          <address className="foot-contact">
            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            <a href={`tel:${CONTACT.phoneIntl}`}>{CONTACT.phone}</a>
            <a href={`https://wa.me/${CONTACT.phoneIntl.replace('+', '')}`} target="_blank" rel="noopener">WhatsApp us</a>
            {Object.entries(SOCIAL).map(([n, u]) => <a key={n} href={u} target="_blank" rel="noopener me">{n}</a>)}
          </address>
        </div>
        {COLS.map(([h, links]) => (
          <nav key={h} aria-label={h}>
            <h4>{h}</h4>
            <ul>{links.map(([t, href]) => <li key={t}><a href={href}>{t}</a></li>)}</ul>
          </nav>
        ))}
      </div>
      <div className="wrap foot-base">
        <span>© {new Date().getFullYear()} Maison d’Or Fragrances</span>
        <span>Made in South Africa</span>
      </div>
    </footer>
  );
}
