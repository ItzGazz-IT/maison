import { useEffect, useRef, useState } from 'react';

/*
  Cabin sound, off until the visitor asks for it. Made live in the browser (no audio files):
  the low rumble of tyres on tarmac, a soft engine drone, wind along the glass, and rain on the
  windscreen when the hero is showing a wet drive. Quieter once you scroll past the hero.
*/
const RAINY = new Set(['mirror', 'liberte']);   // the drives with rain on the glass

function build() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const sr = ctx.sampleRate;
  const buf = (secs, fill) => { const b = ctx.createBuffer(1, sr * secs, sr); fill(b.getChannelData(0)); return b; };
  const loop = (b) => { const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.start(); return s; };
  const master = ctx.createGain(); master.gain.value = 0;
  const comp = ctx.createDynamicsCompressor(); master.connect(comp).connect(ctx.destination);

  // tyres on tarmac: brown noise, low-passed
  const brown = buf(6, (d) => { let l = 0; for (let i = 0; i < d.length; i++) { l = (l + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = l * 3.5; } });
  const road = loop(brown); const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 300;
  const roadG = ctx.createGain(); roadG.gain.value = .9; road.connect(lp).connect(roadG).connect(master);

  // engine: two soft tones, slowly breathing
  const eng = ctx.createGain(); eng.gain.value = .035; const elp = ctx.createBiquadFilter(); elp.type = 'lowpass'; elp.frequency.value = 160;
  [44, 88].forEach((f, i) => { const o = ctx.createOscillator(); o.type = i ? 'sine' : 'triangle'; o.frequency.value = f; o.connect(elp); o.start(); });
  elp.connect(eng).connect(master);
  const lfo = ctx.createOscillator(); lfo.frequency.value = .11; const lfoG = ctx.createGain(); lfoG.gain.value = .012; lfo.connect(lfoG).connect(eng.gain); lfo.start();

  // wind along the glass: white noise through a wide band
  const white = buf(4, (d) => { for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; });
  const wind = loop(white); const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = .6;
  const windG = ctx.createGain(); windG.gain.value = .03; wind.connect(bp).connect(windG).connect(master);
  const wl = ctx.createOscillator(); wl.frequency.value = .07; const wlG = ctx.createGain(); wlG.gain.value = .015; wl.connect(wlG).connect(windG.gain); wl.start();

  // rain: sparse droplets plus a fine hiss
  const drops = buf(5, (d) => {
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * .04;
    for (let n = 0; n < 900; n++) { const at = Math.floor(Math.random() * (d.length - 400)); const a = .2 + Math.random() * .6; for (let k = 0; k < 400; k++) d[at + k] += a * Math.exp(-k / 40) * (Math.random() * 2 - 1); }
  });
  const rain = loop(drops); const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1800;
  const rainG = ctx.createGain(); rainG.gain.value = 0; rain.connect(hp).connect(rainG).connect(master);

  return { ctx, master, rainG };
}

export default function Ambience() {
  const [on, setOn] = useState(false);
  const a = useRef(null);
  const scene = useRef('mirror');
  const level = () => .32 * (1 - .55 * Math.min(1, window.scrollY / window.innerHeight));

  useEffect(() => {
    const onScene = (e) => {
      scene.current = e.detail;
      const g = a.current; if (!g) return;
      g.rainG.gain.setTargetAtTime(RAINY.has(e.detail) ? .5 : 0, g.ctx.currentTime, .8);
    };
    const onScroll = () => { const g = a.current; if (g && on) g.master.gain.setTargetAtTime(level(), g.ctx.currentTime, .3); };
    window.addEventListener('md:scene', onScene);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('md:scene', onScene); window.removeEventListener('scroll', onScroll); };
  }, [on]);
  useEffect(() => () => { a.current?.ctx.close(); }, []);

  const toggle = () => {
    if (!a.current) {
      try { a.current = build(); } catch { return; }
      a.current.rainG.gain.value = RAINY.has(scene.current) ? .5 : 0;
    }
    const g = a.current; const next = !on;
    if (next) g.ctx.resume();
    g.master.gain.setTargetAtTime(next ? level() : 0, g.ctx.currentTime, next ? .8 : .25);
    if (!next) setTimeout(() => { if (a.current && g.master.gain.value < .01) g.ctx.suspend(); }, 1500);
    setOn(next);
  };

  return (
    <button className={`ambience ${on ? 'on' : ''}`} onClick={toggle} aria-pressed={on} aria-label={on ? 'Turn the cabin sound off' : 'Turn the cabin sound on'}>
      <span className="bars" aria-hidden="true"><i /><i /><i /><i /></span>
      <span className="txt">{on ? 'Sound on' : 'Sound'}</span>
    </button>
  );
}
