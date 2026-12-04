import { useEffect, useRef, useState } from 'react';
import { STORE_URL } from '../data/site.js';
import Reveal from './Reveal.jsx';
import Logo from './Logo.jsx';
import { useInView } from '../hooks/useInView.js';
import { useScrollProgress, ramp } from '../hooks/useScrollProgress.js';
import { prefersReducedMotion } from '../hooks/useSmoothScroll.js';

const STORY = 'We started Maison d’Or with a simple idea: the scent inside your car should feel as considered as the rest of it. Founded by Gareth and Kgomotso.';

/* The story types itself out once you reach it; the full text is always there for screen readers. */
function Typed({ text }) {
  const [ref, inView] = useInView({ margin: '0px 0px -20% 0px' });
  const reduce = useRef(prefersReducedMotion()).current;
  const [n, setN] = useState(reduce ? text.length : 0);
  useEffect(() => {
    if (!inView || reduce) return;
    let i = 0;
    const id = setInterval(() => { i += 1; setN(i); if (i >= text.length) clearInterval(id); }, 26);
    return () => clearInterval(id);
  }, [inView, reduce, text]);
  return (
    <p ref={ref} className="lede typed">
      <span className="ghost" aria-hidden="true">{text}</span>
      <span className="type" aria-hidden="true">{text.slice(0, n)}<i className={`caret ${n >= text.length ? 'idle' : ''}`} /></span>
      <span className="sr">{text}</span>
    </p>
  );
}

export default function Story() {
  const [sent, setSent] = useState(false);
  const mark = useRef(null);
  // the crest draws itself in gold as it rises into view: shield lines first, then the monogram, then it fills
  const ref = useScrollProgress((p) => {
    const el = mark.current; if (!el) return;
    el.style.setProperty('--d1', ramp(p, .05, .55).toFixed(3));
    el.style.setProperty('--d2', ramp(p, .35, .8).toFixed(3));
    el.style.setProperty('--f', ramp(p, .75, 1).toFixed(3));
  }, { mode: 'through', end: .35 });
  useEffect(() => {
    mark.current?.querySelectorAll('path').forEach((p) => p.setAttribute('pathLength', '1'));
    if (prefersReducedMotion()) ['--d1', '--d2', '--f'].forEach((v) => mark.current?.style.setProperty(v, 1));
  }, []);

  return (
    <section id="story" className="story" ref={ref}>
      <div className="wrap story-in">
        <div className="story-mark draw" ref={mark}><Logo variant="mark" /></div>
        <div>
          <Reveal as="h2">A finishing touch<br />for your car.</Reveal>
          <Typed text={STORY} />
          <Reveal as="form" delay={160} className="news" action={`${STORE_URL}/contact#contact_form`} method="post" target="_blank"
                  onSubmit={() => setSent(true)}>
            <input type="hidden" name="form_type" value="customer" />
            <input type="hidden" name="utf8" value="✓" />
            <input type="hidden" name="contact[tags]" value="newsletter" />
            <label htmlFor="news-email">New scents and restocks, now and then</label>
            <div className="news-row">
              <input id="news-email" type="email" name="contact[email]" required placeholder="Email address" autoComplete="email" />
              <button className="btn">{sent ? 'Thank you' : 'Sign up'}</button>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
