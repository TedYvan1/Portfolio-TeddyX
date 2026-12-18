"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/**
 * Pose `data-in` sur l'élément la première fois qu'il entre à l'écran.
 * Le CSS (`[data-reveal]`) décrit ce qui bouge : lettres des titres, filets qui se tracent,
 * lignes qui glissent. Sans JavaScript, ou sous « animations réduites », tout est visible d'emblée.
 */
export function Reveal({ children, className, style, id, threshold = 0.2 }: { children: ReactNode; className?: string; style?: CSSProperties; id?: string; threshold?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.dataset.in = "";
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      el.dataset.in = "";
      observer.disconnect();
    }, { threshold, rootMargin: "0px 0px -8% 0px" });
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return <div ref={ref} className={className} style={style} id={id} data-reveal="">{children}</div>;
}
