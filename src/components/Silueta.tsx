import { articulaciones, type Postura, type V3 } from "@/lib/figura";

/** Figura estática en SVG, vista en tres cuartos. */
export function Silueta({ postura, className }: { postura: Postura; className?: string }) {
  const j = articulaciones(postura);
  const P = ([x, y, z]: V3): [number, number] => [z * 0.85 + x * 0.5, -y + x * 0.12];
  const tramos: [V3, V3, number][] = [];
  for (const i of [1, 0]) tramos.push(
    [j.cadera[i], j.rodilla[i], 0.15], [j.rodilla[i], j.tobillo[i], 0.12], [j.tobillo[i], j.punta[i], 0.09],
    [j.hombro[i], j.codo[i], 0.1], [j.codo[i], j.mano[i], 0.085],
  );
  tramos.splice(5, 0, [j.pelvis, j.cuello, 0.26]);
  const pts = Object.values(j).flatMap((v) => (Array.isArray(v[0]) ? (v as V3[]) : [v as V3])).map(P);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const [x0, y0] = [Math.min(...xs) - 0.2, Math.min(...ys) - 0.2];
  const [cx, cy] = P(j.cabeza);
  return (
    <svg viewBox={`${x0} ${y0} ${Math.max(...xs) - x0 + 0.2} ${Math.max(...ys) - y0 + 0.12}`} className={className} aria-hidden fill="currentColor" stroke="currentColor" strokeLinecap="round">
      {tramos.map(([a, b, w], i) => { const [x1, y1] = P(a), [x2, y2] = P(b); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={w} />; })}
      <circle cx={cx} cy={cy} r={0.13} stroke="none" />
    </svg>
  );
}
