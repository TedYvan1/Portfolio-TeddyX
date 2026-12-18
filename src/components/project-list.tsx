"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Reveal } from "./reveal";

export type ProjectPreview = { number: string; tech: string; cover: string | null };

/**
 * Liste de projets avec aperçu flottant : au survol d'une ligne (`data-row`), un cadre suit la souris
 * avec un léger retard et s'incline selon la vitesse ; son contenu se dévoile de bas en haut à chaque
 * changement de ligne. Souris seulement, écrans larges, et rien sous « animations réduites ».
 * Les lignes elles-mêmes glissent en place à l'arrivée à l'écran (`.reveal-row`).
 */
export function ProjectList({ previews, children }: { previews: ProjectPreview[]; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const [shown, setShown] = useState(0);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });
  const running = useRef(false);

  useEffect(() => () => { running.current = false; }, []);

  const loop = () => {
    const el = box.current;
    if (!el || !running.current) return;
    const dx = target.current.x - current.current.x;
    current.current.x += dx * 0.16;
    current.current.y += (target.current.y - current.current.y) * 0.16;
    const tilt = Math.max(-14, Math.min(14, dx * 0.06));
    el.style.transform = `translate3d(${current.current.x + 28}px, ${current.current.y}px, 0) translateY(-50%) rotate(${tilt.toFixed(2)}deg)`;
    requestAnimationFrame(loop);
  };

  const onMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    target.current = { x: event.clientX, y: event.clientY };
    if (!running.current) {
      current.current = { ...target.current };
      running.current = true;
      requestAnimationFrame(loop);
    }
    const row = (event.target as Element).closest<HTMLElement>("[data-row]");
    const index = row ? Number(row.dataset.row) : null;
    if (index !== active) {
      setActive(index);
      if (index !== null) setShown(index);
    }
  };

  const onLeave = () => {
    setActive(null);
    running.current = false;
  };

  const preview = previews[shown];

  return (
    <div onPointerMove={onMove} onPointerLeave={onLeave}>
      <Reveal>{children}</Reveal>
      {preview && (
        <div ref={box} aria-hidden="true" className={`ppreview ${active !== null ? "is-on" : ""}`}>
          <div key={shown} className="ppreview-inner">
            {preview.cover ? (
              <Image src={preview.cover} alt="" fill sizes="300px" className="object-cover" />
            ) : (
              <>
                <div className="floor" />
                <span className="mono absolute top-3 left-3 text-[11.5px] uppercase">{preview.tech}</span>
                <span className="display absolute bottom-2 left-3 text-[5.5rem] text-accent">{preview.number}</span>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
