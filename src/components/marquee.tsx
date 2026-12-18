"use client";

import { useEffect, useRef } from "react";

/**
 * Bandeau noir qui défile en continu. Il réagit au défilement de la page : il accélère avec la
 * vitesse, change de sens quand on remonte, et s'incline légèrement. Sous « animations réduites »,
 * il reste immobile (le CSS coupe l'animation et ce script ne fait rien).
 */
export function Marquee({ items, label }: { items: string[]; label: string }) {
  const band = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const wrapper = band.current;
    const el = track.current;
    if (!wrapper || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const animation = el.getAnimations()[0];
    if (!animation) return;

    let last = window.scrollY;
    let speed = 1;
    let direction = 1;
    let skew = 0;
    let frame = 0;
    let visible = false;
    const applied = { rate: 1, skew: "0.00" };

    const tick = () => {
      frame = 0;
      const velocity = window.scrollY - last;
      last = window.scrollY;
      if (Math.abs(velocity) > 0.5) direction = velocity > 0 ? 1 : -1;
      speed += (1 + Math.min(Math.abs(velocity) * 0.18, 7) - speed) * 0.08;
      skew += (Math.max(-10, Math.min(10, velocity * 0.35)) - skew) * 0.12;
      // N'écrire dans le DOM que si quelque chose a bougé : au repos, aucun recalcul de style à chaque image.
      const rate = Math.round(speed * direction * 100) / 100;
      const skewText = (-skew).toFixed(2);
      if (rate !== applied.rate) { animation.playbackRate = rate; applied.rate = rate; }
      if (skewText !== applied.skew) {
        applied.skew = skewText;
        wrapper.style.transform = `skewY(${(-skew * 0.25).toFixed(2)}deg)`;
        el.style.setProperty("--skew", `${skewText}deg`);
      }
      if (visible) frame = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) { last = window.scrollY; frame = requestAnimationFrame(tick); }
    });
    observer.observe(wrapper);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, []);

  return (
    <section ref={band} className="marquee overflow-hidden bg-ink py-4 text-page" aria-label={label}>
      <ul ref={track} className="marquee-track">
        {[...items, ...items].map((name, index) => (
          <li key={`${name}-${index}`} aria-hidden={index >= items.length || undefined} className="mono flex items-center gap-7 pr-7 text-[clamp(1.1rem,2vw,1.4rem)] whitespace-nowrap uppercase" style={{ transform: "skewX(var(--skew, 0deg))" }}>
            {name}<span aria-hidden="true" className="text-accent">✱</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
