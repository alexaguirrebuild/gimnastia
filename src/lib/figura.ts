// Maniquí articulado para animar los ejercicios. y hacia arriba, z hacia delante, metros y grados.
// Ángulos absolutos respecto a "colgando hacia abajo": 0 = abajo, 90 = delante, 180 = arriba.
export type V3 = [x: number, y: number, z: number];
type Par = number | [izq: number, der: number];
export interface Postura {
  t?: number; // inclinación del tronco: 90 boca abajo, -90 boca arriba
  m?: Par; s?: Par; pLat?: Par; // muslo, tibia y apertura lateral de piernas
  b?: Par; f?: Par; bLat?: Par; fLat?: Par; // brazo, antebrazo y sus aperturas laterales
  y?: number; z?: number; // cadera fija; sin ellas, los pies marcan el suelo y la posición
  alza?: number; // altura del apoyo (cajón, cinta)
}
export type Sujeta = "barra" | "barraHombros" | "mancuernas" | "mancuernaPecho" | "kettlebell" | "agarre" | "placa";
type Caja = [ancho: number, alto: number, fondo: number, x: number, y: number, z: number, incl?: number];
export interface Animacion { a: Postura; b: Postura; seg?: number; sujeta?: Sujeta; cable?: [y: number, z: number, x?: number]; cajas?: Caja[]; plana?: boolean }
export interface Articulaciones { cabeza: V3; cuello: V3; hombro: V3[]; codo: V3[]; mano: V3[]; cadera: V3[]; rodilla: V3[]; tobillo: V3[]; punta: V3[]; pelvis: V3 }

const L = { torso: 0.5, cabeza: 0.24, muslo: 0.44, tibia: 0.42, brazo: 0.29, antebrazo: 0.27, pie: 0.17, hombro: 0.19, cadera: 0.1, suelo: 0.07 };
const rad = (g: number) => (g * Math.PI) / 180;
const par = (p: Par | undefined, d = 0): [number, number] => (p === undefined ? [d, d] : typeof p === "number" ? [p, p] : p);
const dir = (g: number, lat: number, lado: number): V3 => [lado * Math.sin(rad(lat)), -Math.cos(rad(g)) * Math.cos(rad(lat)), Math.sin(rad(g)) * Math.cos(rad(lat))];
const mas = (p: V3, d: V3, l: number): V3 => [p[0] + d[0] * l, p[1] + d[1] * l, p[2] + d[2] * l];

export function articulaciones(q: Postura): Articulaciones {
  const t = q.t ?? 0;
  const eje: V3 = [0, Math.cos(rad(t)), Math.sin(rad(t))];
  const m = par(q.m), s = par(q.s), pl = par(q.pLat, 3), b = par(q.b), f = par(q.f), bl = par(q.bLat, 6), fl = par(q.fLat, typeof q.bLat === "number" ? q.bLat : 4);
  const lados = [1, -1];
  const montar = (pelvis: V3): Articulaciones => {
    const cuello = mas(pelvis, eje, L.torso);
    const cadera = lados.map((l): V3 => [pelvis[0] + l * L.cadera, pelvis[1], pelvis[2]]);
    const rodilla = cadera.map((c, i) => mas(c, dir(m[i], pl[i], lados[i]), L.muslo));
    const tobillo = rodilla.map((k, i) => mas(k, dir(s[i], pl[i] * 0.4, lados[i]), L.tibia));
    const punta = tobillo.map((k, i) => mas(k, dir(s[i] + (Math.abs(s[i]) > 60 || Math.abs(t) > 60 ? 80 : 90 - s[i]), 8, lados[i]), L.pie));
    const hombro = lados.map((l): V3 => [cuello[0] + l * L.hombro, cuello[1] - eje[1] * 0.04, cuello[2] - eje[2] * 0.04]);
    const codo = hombro.map((h, i) => mas(h, dir(b[i], bl[i], lados[i]), L.brazo));
    const mano = codo.map((c, i) => mas(c, dir(f[i], fl[i], lados[i]), L.antebrazo));
    return { pelvis, cuello, cabeza: mas(cuello, eje, L.cabeza), cadera, rodilla, tobillo, punta, hombro, codo, mano };
  };
  const p = montar([0, 0, 0]);
  const y = q.y ?? L.suelo + (q.alza ?? 0) - Math.min(p.tobillo[0][1], p.tobillo[1][1]);
  return montar([0, y, q.z ?? -p.tobillo[0][2]]);
}

const mezclaPar = (a: Par | undefined, b: Par | undefined, k: number, d = 0): [number, number] => {
  const x = par(a, d), y = par(b, d);
  return [x[0] + (y[0] - x[0]) * k, x[1] + (y[1] - x[1]) * k];
};
const mezclaN = (a: number | undefined, b: number | undefined, k: number) => (a === undefined || b === undefined ? a ?? b : a + (b - a) * k);

export function interpolar(a: Postura, b: Postura, k: number): Postura {
  const bl = mezclaPar(a.bLat, b.bLat, k, 6);
  return {
    t: mezclaN(a.t ?? 0, b.t ?? 0, k), m: mezclaPar(a.m, b.m, k), s: mezclaPar(a.s, b.s, k), pLat: mezclaPar(a.pLat, b.pLat, k, 3),
    b: mezclaPar(a.b, b.b, k), f: mezclaPar(a.f, b.f, k), bLat: bl, fLat: mezclaPar(a.fLat ?? a.bLat, b.fLat ?? b.bLat, k, 4),
    y: mezclaN(a.y, b.y, k), z: mezclaN(a.z, b.z, k), alza: mezclaN(a.alza, b.alza, k),
  };
}
/** Vaivén a→b→a con una pausa corta en cada extremo. */
export function fase(t: number, seg: number) {
  const u = (t / seg) % 2;
  const x = Math.min(1, Math.max(0, ((u > 1 ? 2 - u : u) - 0.08) / 0.84));
  return x * x * (3 - 2 * x);
}

const PIE: Postura = { t: 2 };
const SENT: Postura = { t: 36, m: 106, s: -30 };
const SENTADO: Postura = { t: -6, y: 0.5, z: 0, m: 88, s: 0 };
const TUMBADO: Postura = { t: -90, y: 0.56, z: 0.1, m: 70, s: -4 };
const asiento: Caja[] = [[0.45, 0.1, 0.42, 0, 0.4, 0.05], [0.42, 0.62, 0.09, 0, 0.74, -0.2, -6]];
const banco: Caja[] = [[0.34, 0.1, 1.15, 0, 0.4, -0.25], [0.1, 0.36, 0.8, 0, 0.18, -0.25]];
const TOMA = { b: -35, f: 150, bLat: 24, fLat: 14 }; // manos en la barra sobre los trapecios
const GOBLET = { b: 12, f: 138, bLat: 4, fLat: -20 };

export const ANIMACIONES: Record<string, Animacion> = {
  "sentadilla-barra": { a: { ...PIE, ...TOMA }, b: { ...SENT, ...TOMA }, sujeta: "barraHombros" },
  "sentadilla-goblet": { a: { ...PIE, ...GOBLET }, b: { ...SENT, t: 28, ...GOBLET }, sujeta: "mancuernaPecho" },
  "sentadilla-libre": { a: { ...PIE, b: 10, f: 12 }, b: { ...SENT, b: 88, f: 92 } },
  "sentadilla-smith": { a: { ...PIE, ...TOMA }, b: { ...SENT, t: 24, s: -20, m: 100, ...TOMA }, sujeta: "barraHombros", cajas: [[0.06, 2.1, 0.06, 0.95, 1.05, 0], [0.06, 2.1, 0.06, -0.95, 1.05, 0]] },
  "prensa": { a: { t: -48, y: 0.42, z: 0, m: 152, s: 72, b: 20, f: 40 }, b: { t: -48, y: 0.42, z: 0, m: 122, s: 116, b: 20, f: 40 }, sujeta: "placa", cajas: [[0.45, 0.1, 0.4, 0, 0.3, 0], [0.45, 0.8, 0.1, 0, 0.56, -0.32, -48]] },
  "ext-cuadriceps": { a: { ...SENTADO, s: -5, b: 5, f: 20 }, b: { ...SENTADO, s: 84, b: 5, f: 20 }, cajas: asiento },
  "curl-femoral": { a: { t: 90, y: 0.6, z: 0, m: -88, s: -86, b: 20, f: 80 }, b: { t: 90, y: 0.6, z: 0, m: -88, s: -172, b: 20, f: 80 }, cajas: [[0.42, 0.1, 1.2, 0, 0.45, 0.05], [0.12, 0.4, 0.9, 0, 0.2, 0.05]] },
  "abductores": { a: { ...SENTADO, pLat: 6, b: 5, f: 30 }, b: { ...SENTADO, pLat: 38, b: 5, f: 30 }, cajas: asiento },
  "peso-muerto-rumano": { a: { ...PIE, b: 4, f: 6 }, b: { t: 74, m: 26, s: -8, b: 2, f: 4 }, sujeta: "mancuernas" },
  "puente-gluteo": { a: { t: -90, y: 0.15, m: 131, s: -10, b: 88, f: 88, bLat: 10 }, b: { t: -115, y: 0.39, m: 92, s: -4, b: 70, f: 88, bLat: 10 } },
  "zancadas": { a: { ...PIE, m: [22, -22], s: [14, -34], b: 0, f: 4 }, b: { t: 4, m: [86, -14], s: [0, -86], b: 0, f: 4 }, sujeta: "mancuernas" },
  "subida-cajon": { a: { t: 14, m: [88, 0], s: [-10, 0], b: 5, f: 20 }, b: { t: 2, alza: 0.42, m: 0, s: 0, b: 5, f: 15 }, cajas: [[0.6, 0.42, 0.5, 0, 0.21, 0.05]] },
  "swing": { a: { t: 62, m: 40, s: -10, b: -24, f: -24, bLat: -18, fLat: -18 }, b: { t: -2, m: -2, s: 2, b: 84, f: 86, bLat: -18, fLat: -18 }, seg: 0.8, sujeta: "kettlebell" },
  "press-banca": { a: { ...TUMBADO, b: 178, f: 180, bLat: 12, fLat: 4 }, b: { ...TUMBADO, b: 150, f: 180, bLat: 78, fLat: 4 }, sujeta: "barra", cajas: banco },
  "press-inclinado": { a: { ...TUMBADO, t: -52, y: 0.48, b: 172, f: 178, bLat: 14, fLat: 4 }, b: { ...TUMBADO, t: -52, y: 0.48, b: 110, f: 176, bLat: 74, fLat: 4 }, sujeta: "barra", cajas: [[0.36, 0.1, 0.45, 0, 0.36, 0.1], [0.36, 0.1, 0.85, 0, 0.62, -0.38, 38]] },
  "press-pecho": { a: { ...SENTADO, b: 30, f: 88, bLat: 58, fLat: 0 }, b: { ...SENTADO, b: 84, f: 88, bLat: 16, fLat: 0 }, sujeta: "agarre", cajas: asiento },
  "cruce-poleas": { a: { t: 12, m: [16, -14], s: [6, -20], b: 78, f: 80, bLat: 76, fLat: 66 }, b: { t: 14, m: [16, -14], s: [6, -20], b: 64, f: 66, bLat: 4, fLat: -22 }, sujeta: "agarre", cable: [1.9, -0.2, 1.3] },
  "flexiones": { a: { t: 69, m: -69, s: -69, b: 0, f: 0, bLat: 8, fLat: 2 }, b: { t: 84, m: -84, s: -84, b: -96, f: 0, bLat: 34, fLat: 0 } },
  "press-smith": { a: { ...SENTADO, b: 40, f: 180, bLat: 72, fLat: 0 }, b: { ...SENTADO, b: 178, f: 180, bLat: 16, fLat: 2 }, sujeta: "barra", cajas: [...asiento, [0.06, 2.1, 0.06, 0.95, 1.05, -0.02], [0.06, 2.1, 0.06, -0.95, 1.05, -0.02]] },
  "press-hombro": { a: { ...SENTADO, b: 40, f: 180, bLat: 72, fLat: 0 }, b: { ...SENTADO, b: 178, f: 180, bLat: 16, fLat: 2 }, sujeta: "agarre", cajas: asiento },
  "elevaciones-laterales": { a: { ...PIE, b: 4, f: 10, bLat: 8, fLat: 6 }, b: { ...PIE, b: 14, f: 22, bLat: 84, fLat: 80 }, sujeta: "mancuernas" },
  "face-pull": { a: { t: -4, b: 92, f: 94, bLat: -8, fLat: -12 }, b: { t: -6, b: 86, f: 130, bLat: 76, fLat: 10 }, sujeta: "agarre", cable: [1.55, 1.4] },
  "jalon": { a: { ...SENTADO, b: 166, f: 174, bLat: 30, fLat: 12 }, b: { ...SENTADO, t: -14, b: 0, f: 166, bLat: 40, fLat: 10 }, sujeta: "barra", cable: [2.1, 0.12], cajas: [asiento[0]] },
  "remo-polea": { a: { t: 8, y: 0.38, z: 0, m: 76, s: 52, b: 66, f: 76, bLat: 2 }, b: { t: -8, y: 0.38, z: 0, m: 76, s: 52, b: -34, f: 84, bLat: 8, fLat: -4 }, sujeta: "agarre", cable: [0.72, 1.35], cajas: [[0.36, 0.1, 0.9, 0, 0.27, 0.05], [0.6, 0.5, 0.06, 0, 0.28, 0.92, 20]] },
  "remo-mancuerna": { a: { t: 70, m: [24, 20], s: [-14, -14], b: [0, 22], f: [0, 22] }, b: { t: 70, m: [24, 20], s: [-14, -14], b: [-72, 22], f: [0, 22] }, sujeta: "mancuernas", cajas: [[0.34, 0.45, 0.8, -0.3, 0.23, 0.85]] },
  "remo-trx": { a: { t: -34, m: 34, s: 34, b: 74, f: 84, bLat: 4 }, b: { t: -20, m: 20, s: 20, b: -24, f: 92, bLat: 14, fLat: 0 }, sujeta: "agarre", cable: [2.2, 0.5] },
  "triceps-polea": { a: { t: 12, b: 4, f: 112, bLat: 3, fLat: 0 }, b: { t: 12, b: 4, f: 8, bLat: 3, fLat: 0 }, sujeta: "barra", cable: [2, 0.42] },
  "curl-biceps": { a: { ...PIE, b: 2, f: 6 }, b: { ...PIE, b: 6, f: 148 }, sujeta: "mancuernas" },
  "curl-scott": { a: { ...SENTADO, t: 14, b: 48, f: 56, bLat: 2 }, b: { ...SENTADO, t: 14, b: 48, f: 170, bLat: 2 }, sujeta: "barra", cajas: [asiento[0], [0.55, 0.08, 0.5, 0, 0.8, 0.42, 42]] },
  "curl-polea": { a: { ...PIE, b: 2, f: 8 }, b: { ...PIE, b: 6, f: 146 }, sujeta: "barra", cable: [0.12, 0.6] },
  "plancha": { a: { t: 78, m: -78, s: -78, b: 0, f: 88, bLat: 4 }, b: { t: 79.5, m: -77, s: -78, b: 0, f: 88, bLat: 4 }, seg: 2.4 },
  "cinta-inclinada": { a: { t: 6, y: 1.03, z: 0, m: [24, -20], s: [12, -42], b: [-24, 24], f: [20, 60] }, b: { t: 6, y: 1.03, z: 0, m: [-20, 24], s: [-42, 12], b: [24, -24], f: [60, 20] }, seg: 0.65, cajas: [[0.7, 0.12, 1.6, 0, 0.1, 0.1], [0.7, 0.5, 0.08, 0, 1, 0.85]] },
  "bici": { a: { t: 26, y: 0.95, z: -0.1, m: [84, 34], s: [-6, -4], b: 52, f: 62 }, b: { t: 26, y: 0.95, z: -0.1, m: [34, 84], s: [-4, -6], b: 52, f: 62 }, seg: 0.6, cajas: [[0.24, 0.08, 0.28, 0, 0.86, -0.12], [0.1, 0.8, 0.1, 0, 0.44, -0.12], [0.1, 1, 0.1, 0, 0.5, 0.55], [0.2, 0.1, 1.1, 0, 0.05, 0.2]] },
  "eliptica": { a: { t: 6, y: 1.04, z: 0, m: [36, -12], s: [-12, -26], b: [0, 46], f: [60, 84] }, b: { t: 6, y: 1.04, z: 0, m: [-12, 36], s: [-26, -12], b: [46, 0], f: [84, 60] }, seg: 0.8, cajas: [[0.14, 1.3, 0.12, 0, 0.65, 0.75], [0.6, 0.12, 1.5, 0, 0.06, 0.1]] },
  "remo-ergo": { a: { t: 24, y: 0.36, m: 122, s: -18, b: 72, f: 76 }, b: { t: -16, y: 0.36, m: 84, s: 74, b: -30, f: 82 }, seg: 1.1, sujeta: "barra", cajas: [[0.16, 0.12, 2, 0, 0.18, -0.3]], cable: [0.5, 0.5] },
};
