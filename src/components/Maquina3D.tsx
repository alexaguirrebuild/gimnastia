import { RoundedBox } from "@react-three/drei";
import type { Machine } from "@/lib/types";

// Estructura con pintura en polvo, cromados y tapizado: lo que se ve en una sala de verdad.
const NEGRO = "#2b2d34", METAL = "#d6dae2", GOMA = "#141519";
type Pieza = [w: number, h: number, d: number, x: number, y: number, z: number, color?: string, rx?: number];

/** Piezas de cada tipo de máquina, en proporción a su ancho, alto y fondo. */
function piezas(m: Machine, c: string): Pieza[] {
  const { ancho: w, alto: h, fondo: d } = m;
  const asiento: Pieza[] = [[w * 0.4, 0.1, d * 0.3, 0, 0.45, 0, c], [w * 0.38, h * 0.45, 0.1, 0, 0.5 + h * 0.2, -d * 0.18, c, -0.12], [0.12, 0.45, d * 0.6, 0, 0.22, 0]];
  const torre: Pieza[] = [[w * 0.5, h, 0.16, 0, h / 2, -d * 0.42], [w * 0.36, h * 0.5, 0.2, 0, h * 0.32, -d * 0.36, METAL]];
  switch (m.tipo) {
    case "cinta": return [[w, 0.18, d, 0, 0.09, 0], [w * 0.72, 0.02, d * 0.85, 0, 0.19, 0.05, GOMA], [0.07, h, 0.07, -w * 0.42, h / 2, -d * 0.38], [0.07, h, 0.07, w * 0.42, h / 2, -d * 0.38], [w, 0.3, 0.12, 0, h, -d * 0.38, c]];
    case "elíptica": return [[w * 0.5, 0.15, d, 0, 0.08, 0], [w * 0.5, 0.7, 0.5, 0, 0.4, -d * 0.3, c], [0.06, h, 0.06, -w * 0.35, h / 2, 0, METAL], [0.06, h, 0.06, w * 0.35, h / 2, 0, METAL], [w * 0.5, 0.25, 0.1, 0, h, -d * 0.25]];
    case "bici": return [[w * 0.7, 0.08, d, 0, 0.05, 0], [0.14, 0.75, 0.14, 0, 0.4, d * 0.2], [0.28, 0.1, 0.3, 0, 0.82, d * 0.2, c], [0.2, 0.6, 0.55, 0, 0.35, -d * 0.2, c], [0.12, h, 0.12, 0, h / 2, -d * 0.32], [w * 0.7, 0.08, 0.14, 0, h, -d * 0.3]];
    case "remo": return [[0.2, 0.1, d, 0, 0.3, 0, METAL], [w * 0.5, 0.5, 0.5, 0, 0.35, -d * 0.38, c], [0.35, 0.08, 0.3, 0, 0.42, d * 0.2], [w * 0.7, 0.28, 0.05, 0, 0.14, d * 0.45]];
    case "rack": case "smith": return [...[-1, 1].flatMap((l): Pieza[] => [[0.1, h, 0.1, l * w * 0.45, h / 2, -d * 0.4], [0.1, h, 0.1, l * w * 0.45, h / 2, d * 0.3], [0.1, 0.1, d * 0.8, l * w * 0.45, h, -0.05], [0.1, 0.1, d, l * w * 0.45, 0.05, 0], [0.08, 0.42, 0.42, l * w * 0.62, h * 0.58, d * 0.3, GOMA]]), [w, 0.1, 0.1, 0, h, -d * 0.4, c], [w * 1.35, 0.05, 0.05, 0, h * 0.58, d * 0.3, METAL]];
    case "polea": return [...torre, [w, 0.12, 0.2, 0, h, -d * 0.2, c], [0.08, 0.04, d * 0.7, 0, h * 0.95, 0, METAL], [w * 0.7, 0.04, 0.04, 0, h * 0.8, d * 0.1, METAL], ...(h < 1.6 ? asiento.slice(0, 1) : [])];
    case "banco": return [[w * 0.35, 0.12, d * 0.8, 0, 0.45, d * 0.08, c, m.id === "banco-inclinado" ? 0.4 : m.id === "banco-scott" ? -0.3 : 0], [0.1, 0.42, d * 0.6, 0, 0.21, 0], [0.08, h, 0.08, -w * 0.4, h / 2, -d * 0.36], [0.08, h, 0.08, w * 0.4, h / 2, -d * 0.36], [w * 1.15, 0.05, 0.05, 0, h, -d * 0.36, METAL], [0.07, 0.36, 0.36, -w * 0.55, h, -d * 0.36, GOMA], [0.07, 0.36, 0.36, w * 0.55, h, -d * 0.36, GOMA]];
    case "mancuernas": case "kettlebells": return [[w, 0.06, d, 0, 0.35, 0], [w, 0.06, d * 0.8, 0, h * 0.8, -0.05], [0.08, h, d, -w / 2, h / 2, 0], [0.08, h, d, w / 2, h / 2, 0], ...Array.from({ length: Math.floor(w / 0.35) }, (_, i): Pieza[] => { const x = -w / 2 + 0.25 + i * 0.35; return [[0.2, 0.16, d * 0.6, x, 0.46, 0, i % 2 ? GOMA : c], [0.18, 0.14, d * 0.5, x, h * 0.8 + 0.1, -0.05, GOMA]]; }).flat()];
    case "suspensión": return [[0.1, h, 0.1, -w / 2, h / 2, 0], [0.1, h, 0.1, w / 2, h / 2, 0], [w, 0.1, 0.1, 0, h, 0, c], [0.04, h * 0.55, 0.02, -0.15, h * 0.7, 0.1, "#ffd400"], [0.04, h * 0.55, 0.02, 0.15, h * 0.7, 0.1, "#ffd400"]];
    case "cajón": return [[w, h, d, 0, h / 2, 0, "#b98a55"]];
    case "prensa": return [[w * 0.5, 0.12, d * 0.35, 0, 0.4, d * 0.3, c], [w * 0.5, 0.9, 0.12, 0, 0.7, d * 0.45, c, 0.6], [w * 0.75, 0.75, 0.1, 0, 1.1, -d * 0.25, METAL, 0.7], [0.1, 0.1, d * 1.1, -w * 0.4, 0.8, 0, NEGRO, 0.6], [0.1, 0.1, d * 1.1, w * 0.4, 0.8, 0, NEGRO, 0.6], [w, 0.1, d, 0, 0.05, 0]];
    default: return [...torre, ...asiento, [w * 0.8, 0.06, 0.06, 0, h * 0.62, d * 0.25, METAL], [0.06, 0.06, d * 0.5, -w * 0.4, h * 0.62, 0, METAL], [0.06, 0.06, d * 0.5, w * 0.4, h * 0.62, 0, METAL]];
  }
}

/** Material según la pieza: cromado, caucho, tapizado del color de la zona o estructura. */
function Material({ c, color, brillo }: { c: string; color: string; brillo: boolean }) {
  const cromado = c === METAL, goma = c === GOMA, tapizado = c === color;
  return <meshStandardMaterial key={String(brillo)} color={c} emissive={brillo ? "#ff5a1f" : "#000000"} emissiveIntensity={brillo ? 0.18 : 0}
    roughness={cromado ? 0.22 : goma ? 0.95 : tapizado ? 0.62 : 0.42} metalness={cromado ? 0.95 : tapizado || goma ? 0 : 0.35} />;
}

export const Piezas = ({ m, color, brillo }: { m: Machine; color: string; brillo: boolean }) => piezas(m, color).map(([w, h, d, x, y, z, c = NEGRO, rx = 0], i) => {
  const r = Math.min(0.035, Math.min(w, h, d) * 0.3);
  return (
    <RoundedBox key={i} args={[w, h, d]} radius={r} smoothness={2} position={[x, y, z]} rotation={[rx, 0, 0]} castShadow receiveShadow>
      <Material c={c} color={color} brillo={brillo} />
    </RoundedBox>
  );
});
