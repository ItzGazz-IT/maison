import { LINKS } from '../data/site.js';
import Logo from './Logo.jsx';
import { href } from '../router.js';
import { SCENTS } from '../data/site.js';

const COLS = [
  ['Shop', [['Everything', href.shop()], ['Sets & offers', href.shop('sets')], ['Gifts', href.shop('gifts')], ['Refills', href.shop('refills')]]],
  ['Fragrances', SCENTS.map((s) => [s.name, href.scent(s.id)])],
  ['Help', [['Care guide', href.care], ['Shipping', LINKS.shipping], ['Returns', LINKS.returns], ['Contact', LINKS.contact]]],
  ['Brand', [['Our story', href.section('story')], ['The bottle', href.section('anatomy')], ['Find your scent', href.section('finder')], ['Account', LINKS.account]]],
];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap foot-in">
        <a href="/" className="foot-brand" aria-label="Maison d’Or, home"><Logo variant="stack" /></a>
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
