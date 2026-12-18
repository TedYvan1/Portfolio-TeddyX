/** Logo : les initiales TY dans un carré, avec le curseur ambre d'un terminal. */
export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" aria-hidden="true" className="flex-none">
      <rect x="0.5" y="0.5" width="35" height="35" rx="4" fill="var(--panel)" stroke="var(--line-strong)" />
      <text x="7" y="23" fontSize="14" fontWeight="500" fontFamily="var(--font-code), monospace" fill="var(--ink)">TY</text>
      <rect x="27" y="12" width="3" height="13" fill="var(--accent)" />
    </svg>
  );
}
