import { SHIELD, MONOGRAM, WORDMARK, DESCRIPTOR } from '../data/logoPaths.js';

/* The supplied lockup, as outlined paths. variant: "stack" (full) or "mark" (shield + M). */
export default function Logo({ variant = 'stack', className, title = 'Maison d’Or Fragrances' }) {
  const box = variant === 'mark' ? '168 27 264 453' : '62 24 476 548';
  const inner = variant === 'mark' ? SHIELD + MONOGRAM : SHIELD + MONOGRAM + WORDMARK + DESCRIPTOR;
  return <svg className={className} viewBox={box} role="img" aria-label={title} dangerouslySetInnerHTML={{ __html: inner }} />;
}
