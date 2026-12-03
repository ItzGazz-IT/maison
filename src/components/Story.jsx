import { useState } from 'react';
import { STORE_URL } from '../data/site.js';
import Reveal from './Reveal.jsx';
import Logo from './Logo.jsx';

export default function Story() {
  const [sent, setSent] = useState(false);
  return (
    <section id="story" className="story">
      <div className="wrap story-in">
        <Reveal className="story-mark"><Logo variant="mark" /></Reveal>
        <div>
          <Reveal as="h2">A finishing touch<br />for your car.</Reveal>
          <Reveal as="p" delay={80} className="lede">
            We started Maison d’Or with a simple idea: the scent inside your car should feel as considered as the rest of it.
            Founded by Gareth and Kgomotso.
          </Reveal>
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
