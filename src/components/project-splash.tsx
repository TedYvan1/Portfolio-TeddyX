/**
 * Splash de projet : à chaque arrivée sur une étude de cas (depuis la liste, ou d'un projet
 * à l'autre), un écran bleu plein cadre affiche le numéro et le titre, puis se replie vers le haut.
 * Tout est en CSS : le parent le rend avec `key={slug}`, donc un nouveau projet = un nouvel élément
 * = l'animation repart. Décoratif (le titre est repris dans la page) ; rien sous « animations réduites ».
 */
export function ProjectSplash({ number, title, meta }: { number: string; title: string; meta: string }) {
  const longest = Math.max(...title.split(" ").map(word => word.length), 4);
  return (
    <div aria-hidden="true" className="psplash">
      <div className="container-site w-full">
        <p className="psplash-meta mono flex justify-between gap-4 border-b-2 border-current pb-3 text-[13px] uppercase">
          <span>{number}</span>
          <span>{meta}</span>
        </p>
        {/* Taille calculée sur le mot le plus long du titre : il tient sur une ligne sans être coupé. */}
        <p className="psplash-title pop-title mt-6 !text-current [overflow-wrap:anywhere]" style={{ fontSize: `clamp(2.4rem, ${(86 / (longest * 0.78)).toFixed(2)}vw, 11rem)` }}>{title}</p>
        <span className="psplash-bar mt-8 block h-[3px] bg-current" />
      </div>
    </div>
  );
}
