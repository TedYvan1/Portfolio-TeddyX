/** Logo : « TYK. », le point en bleu. */
export function LogoMark({ size = 20 }: { size?: number }) {
  return (
    <span aria-hidden="true" className="font-[family-name:var(--font-display)] leading-none font-black tracking-[-0.04em]" style={{ fontSize: size }}>
      TYK<span className="text-accent">.</span>
    </span>
  );
}
