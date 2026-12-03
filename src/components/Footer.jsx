import { LINKS } from '../data/site.js';
import Logo from './Logo.jsx';

const COLS = [
  ['Shop', [['All scents', '#collection'], ['Sets', '#sets'], ['Full store', LINKS.collection]]],
  ['Help', [['Care guide', LINKS.care], ['Shipping', LINKS.shipping], ['Returns', LINKS.returns], ['Contact', LINKS.contact]]],
  ['Brand', [['Our story', '#story'], ['The bottle', '#anatomy'], ['Account', LINKS.account]]],
];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap foot-in">
        <a href="#top" className="foot-brand" aria-label="Back to top"><Logo variant="stack" /></a>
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
