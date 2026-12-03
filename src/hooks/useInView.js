import { useEffect, useRef, useState } from 'react';

/* True once the element has entered the viewport (or always, with `live`, while it is in view). */
export function useInView({ margin = '0px 0px -12% 0px', live = false } = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setInView(true); if (!live) io.disconnect(); }
      else if (live) setInView(false);
    }, { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [margin, live]);
  return [ref, inView];
}
