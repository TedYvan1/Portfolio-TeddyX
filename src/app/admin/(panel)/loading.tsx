/** Pendant la lecture de la session et des données : la coquille (navigation) reste affichée, seul le contenu attend. */
export default function Loading() {
  return (
    <div className="max-w-5xl" aria-busy="true">
      <p className="sr-only">Chargement…</p>
      <div aria-hidden="true" className="skeleton h-3 w-40" />
      <div aria-hidden="true" className="skeleton mt-4 h-14 w-80 max-w-full" />
      <div aria-hidden="true" className="mt-4 h-[2px] bg-ink" />
      <div aria-hidden="true" className="mt-10 grid border-2 border-ink">
        {[0, 1, 2, 3].map(row => (
          <div key={row} className="flex items-center gap-4 border-b-2 border-ink p-4 last:border-b-0">
            <div className="skeleton h-3 w-8" />
            <div className="skeleton h-5 flex-1" />
          </div>
        ))}
      </div>
    </div>
  );
}
