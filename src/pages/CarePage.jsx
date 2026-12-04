import Ritual from '../components/Ritual.jsx';
import Reveal from '../components/Reveal.jsx';
import { href } from '../router.js';

const TIPS = [
  ['Keep it hanging', 'Let the bottle hang free of the windscreen and dashboard, so it can swing without knocking the glass.'],
  ['Mind the oil', 'Fragrance oil can mark leather, plastic and paint. If a drop lands, wipe it off straight away with a dry cloth.'],
  ['Out of the heat', 'On very hot days, or when the car stands in the sun, take it down and keep it upright in the glovebox.'],
  ['One scent per bottle', 'Refill each diffuser with the same fragrance it came with, so the wooden cap stays true to it.'],
  ['Stronger or softer', 'Tip the bottle once to soak the cap when you want more scent. Leave it be for a softer cabin.'],
  ['Keep away from children', 'Store refills upright, sealed and out of reach. Not for use on the skin.'],
];

/* Set-up, played by your scroll, then the things worth knowing. */
export default function CarePage() {
  return (
    <div className="care-page">
      <header className="care-head wrap">
        <p className="eyebrow">Care guide</p>
        <h1>Looking after<br /><em>your diffuser.</em></h1>
        <p className="lede">Scroll to watch it set up, step by step. Then a few things worth knowing.</p>
      </header>
      <Ritual />
      <section className="care-tips">
        <div className="wrap">
          <ol className="tips">
            {TIPS.map(([t, d], i) => (
              <Reveal as="li" key={t} delay={(i % 3) * 80}>
                <i>{String(i + 1).padStart(2, '0')}</i>
                <h3 className="serif">{t}</h3>
                <p>{d}</p>
              </Reveal>
            ))}
          </ol>
          <p className="sec-more"><a className="btn" href={href.shop('refills')}>Shop refills</a></p>
        </div>
      </section>
    </div>
  );
}
