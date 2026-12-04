import type { CSSProperties } from "react";

/**
 * Feixe de luz que percorre a borda do elemento pai — versão em CSS puro do
 * "Border Beam" da Magic UI. O pai precisa de position: relative e border-radius;
 * o caminho do feixe segue o mesmo raio (por padrão, o arco da foto).
 */
export function BorderBeam({
  size = 190,
  duration = 9,
  delay = 0,
  borderWidth = 3,
  radius = "999px 999px 0 0",
  colorFrom = "var(--petrol-soft)",
  colorTo = "var(--petrol-2)",
  reverse = false,
}: {
  size?: number;
  duration?: number;
  delay?: number;
  borderWidth?: number;
  radius?: string;
  colorFrom?: string;
  colorTo?: string;
  reverse?: boolean;
}) {
  const style = {
    "--beam-size": `${size}px`,
    "--beam-duration": `${duration}s`,
    "--beam-delay": `${-delay}s`,
    "--beam-width": `${borderWidth}px`,
    "--beam-radius": radius,
    "--beam-from": colorFrom,
    "--beam-to": colorTo,
  } as CSSProperties;
  return (
    <div className="border-beam" style={style} aria-hidden="true">
      <span className={reverse ? "reverse" : undefined} />
    </div>
  );
}
