import { IMAGES, LINKS } from '../data/site.js';
import Reveal from './Reveal.jsx';

const STEPS = [
  ['Set up', 'Remove the cap, take out the plastic stopper and close the cap again. Tip the bottle once so the wooden cap soaks.'],
  ['Hang securely', 'Loop the cord over the mirror stem and slide the bead up so the bottle hangs clear of the glass.'],
  ['Refill with the same scent', 'When the scent fades, refill from a 16 ml bottle. Keep each diffuser to one fragrance.'],
];

export default function Ritual() {
  return (
    <section className="ritual">
      <div className="wrap ritual-in">
        <Reveal as="h2">Thirty seconds<br />to set up.</Reveal>
        <ol>
          {STEPS.map(([t, d], i) => (
            <Reveal as="li" key={t} delay={i * 90}>
              <i aria-hidden="true">{['i', 'ii', 'iii'][i]}</i>
              <h3>{t}</h3>
              <p>{d}</p>
            </Reveal>
          ))}
        </ol>
        <a className="text-link light" href={LINKS.care}>View the care guide</a>
      </div>
      <img className="ritual-bg" src={IMAGES.mirror900} alt="" loading="lazy" />
    </section>
  );
}
