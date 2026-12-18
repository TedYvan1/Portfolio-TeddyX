"use client";

import { useEffect, useRef } from "react";

const GLYPHS = "!<>-_/[]{}=+*^?#01";
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Lance `run` la première fois que l'élément entre à l'écran. */
function useOnceInView(ref: React.RefObject<HTMLElement | null>, run: (el: HTMLElement) => () => void) {
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    let stop = () => {};
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      stop = run(el);
    }, { threshold: 0.6 });
    observer.observe(el);
    return () => { observer.disconnect(); stop(); };
  }, [ref, run]);
}

/**
 * Texte qui se « décode » à l'arrivée à l'écran : chaque caractère passe par des symboles
 * avant de se fixer, de gauche à droite. Le texte final est rendu côté serveur (lisible sans JS).
 */
export function Scramble({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useOnceInView(ref, el => {
    let frame = 0;
    const total = 18;
    const timer = window.setInterval(() => {
      frame++;
      const fixed = Math.floor((frame / total) * text.length);
      el.textContent = text
        .split("")
        .map((char, index) => (index < fixed || char === " " ? char : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
        .join("");
      if (frame >= total) { window.clearInterval(timer); el.textContent = text; }
    }, 38);
    return () => { window.clearInterval(timer); el.textContent = text; };
  });
  return <span ref={ref} className={className}>{text}</span>;
}

/** Chiffre qui compte depuis 0 à l'arrivée à l'écran (« 2× L3 » : seul le nombre de tête compte). */
export function CountUp({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useOnceInView(ref, el => {
    const match = value.match(/^(\d+)(.*)$/);
    if (!match) return () => {};
    const target = Number(match[1]);
    const rest = match[2];
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const progress = Math.min((now - start) / 1100, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = `${Math.round(target * eased)}${rest}`;
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); el.textContent = value; };
  });
  return <span ref={ref} className={className}>{value}</span>;
}
