/**
 * Cube 3D en CSS : six faces, une par domaine, qui tourne lentement (plus vite au survol).
 * Deux faces sont pleines (bleu, noir) pour que la rotation se lise. Décoratif : les domaines
 * sont repris en texte à côté.
 */
export function Cube({ faces, size = 180 }: { faces: string[]; size?: number }) {
  const half = size / 2;
  const transforms = [
    `translateZ(${half}px)`,
    `rotateY(90deg) translateZ(${half}px)`,
    `rotateY(180deg) translateZ(${half}px)`,
    `rotateY(-90deg) translateZ(${half}px)`,
    `rotateX(90deg) translateZ(${half}px)`,
    `rotateX(-90deg) translateZ(${half}px)`,
  ];
  const fills = [null, "accent", null, "ink", null, null];
  return (
    <div aria-hidden="true" className="cube-scene" style={{ width: size, height: size }}>
      <div className="cube">
        {transforms.map((transform, index) => (
          <div
            key={transform}
            className={`cube-face ${fills[index] === "accent" ? "!border-accent !bg-accent !text-accent-foreground" : fills[index] === "ink" ? "!bg-ink !text-page" : ""}`}
            style={{ transform }}
          >
            {faces[index] ?? ""}
          </div>
        ))}
      </div>
    </div>
  );
}
