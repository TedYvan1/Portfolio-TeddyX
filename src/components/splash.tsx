"use client";

import { useCallback, useEffect } from "react";

type Strings = { command: string; steps: string[]; loading: string; skip: string };

/**
 * Écran de démarrage, une fois par session : une connexion SSH tapée au clavier, trois étapes
 * qui passent à « ok », une barre de chargement, puis le nom ; l'écran se replie vers le haut
 * et l'accueil entre en scène. Tout est en CSS (délais fixes) ; ce composant ne fait que
 * marquer la fin (`data-splash="done"` sur <html>) et permettre de passer (clic, Échap, Entrée).
 * Déjà vu, ou animations réduites : le script du thème pose `data-splash="skip"` et rien ne s'affiche.
 */
export function Splash({ name, t }: { name: string; t: Strings }) {
  const finish = useCallback(() => {
    const root = document.documentElement;
    if (root.dataset.splash) return;
    root.dataset.splash = "done";
    try { sessionStorage.setItem("splash", "1"); } catch {}
  }, []);

  useEffect(() => {
    if (document.documentElement.dataset.splash) return;
    const timer = window.setTimeout(finish, 1800);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === "Enter" || event.key === " ") finish();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [finish]);

  return (
    <div className="splash" aria-hidden="true" onClick={finish}>
      <div className="splash-grid" />
      <div className="mono relative w-[min(92vw,560px)] text-[14px] leading-[2] sm:text-[15px]">
        <p className="splash-type text-foreground"><span className="text-accent">$ </span><span className="splash-cmd" style={{ ["--chars" as string]: t.command.length }}>{t.command}</span></p>
        {t.steps.map((step, index) => (
          <p key={step} className="splash-line flex justify-between gap-4 text-muted" style={{ ["--i" as string]: index }}>
            <span>› {step}</span>
            <span className="splash-ok text-ok">ok</span>
          </p>
        ))}
        <div className="splash-line mt-3 flex items-center gap-3 text-muted" style={{ ["--i" as string]: t.steps.length }}>
          <span>{t.loading}</span>
          <span className="relative h-[3px] flex-1 overflow-hidden bg-border"><span className="splash-bar absolute inset-0 bg-accent" /></span>
        </div>
        <p className="splash-name display mt-8 text-[clamp(2.4rem,8vw,4.2rem)] leading-none text-foreground">{name}<span className="splash-caret text-accent">_</span></p>
      </div>
      <p className="mono absolute bottom-6 text-[12px] text-subtle">{t.skip}</p>
    </div>
  );
}
