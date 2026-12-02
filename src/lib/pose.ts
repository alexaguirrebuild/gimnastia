// Análisis de técnica puro (sin cámara ni DOM). Coordenadas "world" de MediaPipe: metros, y hacia abajo.
import type { Analisis } from "./types.ts";

export interface Punto { x: number; y: number; z: number; visibility?: number }
export type ErrorTecnica = "profundidad" | "rodillas" | "tronco" | "rango" | "extension" | "codo";

/** Ángulos de un fotograma: [rodilla, cadera, tronco] en sentadilla y [codo, hombro, tronco] en curl. */
export type Muestra = [number, number, number];

export const MENSAJE: Record<ErrorTecnica, string> = {
  profundidad: "¡Baja más!",
  rodillas: "Rodillas hacia fuera",
  tronco: "¡Pecho arriba!",
  rango: "Sube del todo",
  extension: "Estira el brazo abajo",
  codo: "Codo quieto, pegado al cuerpo",
};

export interface Lectura { visible: boolean; mensaje: string; tono: "ok" | "mal" | "neutro"; total: number; validas: number; errores: Partial<Record<ErrorTecnica, number>>; rep: Muestra[] | null }

// Umbrales calibrables según cámara y gimnasio.
export const U = {
  visible: 0.5, suavizado: 0.5, minRepMs: 500, minFrames: 5, msResultado: 1800,
  sentadilla: { baja: 140, sube: 155, intento: 125, margenProfundidad: 0.05, tronco: 50, rodillas: 0.7 },
  curl: { sube: 115, baja: 135, intento: 95, arriba: 60, estirado: 145, codo: 30 },
  // parte de la repetición en la que debe verse el fallo: el esqueleto tiembla y unos fotogramas sueltos no bastan
  proporcion: { rodillas: 0.5, tronco: 0.3, codo: 0.3 },
};

const grados = (r: number) => (r * 180) / Math.PI;
const resta = (a: Punto, b: Punto): Punto => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const medio = (a: Punto, b: Punto): Punto => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2 });
const largo = (a: Punto) => Math.hypot(a.x, a.y, a.z);
function entre(u: Punto, v: Punto) {
  const l = largo(u) * largo(v);
  return l ? grados(Math.acos(Math.min(1, Math.max(-1, (u.x * v.x + u.y * v.y + u.z * v.z) / l)))) : 180;
}
export const angulo = (a: Punto, b: Punto, c: Punto) => entre(resta(a, b), resta(c, b));
const visibles = (p: Punto[], ids: number[]) => ids.every((i) => (p[i]?.visibility ?? 0) >= U.visible);

export function crearAnalizador(tipo: Analisis) {
  const errores: Partial<Record<ErrorTecnica, number>> = {};
  let total = 0, validas = 0, enRep = false, suave: number | null = null;
  let inicio = 0, min = 180, hasta = 0;
  let resultado: { mensaje: string; tono: "ok" | "mal" } | null = null;
  let maxPrevio = 180, lado: 0 | 1 = 0, profunda = false;
  let sinEstirar = false;
  let muestras: Muestra[] = [], completa: Muestra[] | null = null;
  let cuenta: Partial<Record<keyof typeof U.proporcion, { n: number; mal: number }>> = {};

  const marcar = (e: keyof typeof U.proporcion, si: boolean) => { const c = (cuenta[e] ??= { n: 0, mal: 0 }); c.n++; if (si) c.mal++; return si; };
  const persiste = (e: keyof typeof U.proporcion) => { const c = cuenta[e]; return !!c && c.n >= U.minFrames && c.mal / c.n >= U.proporcion[e]; };
  const lectura = (mensaje: string, tono: Lectura["tono"], visible = true): Lectura => ({ visible, mensaje, tono, total, validas, errores: { ...errores }, rep: completa });

  function empezar(t: number, ang: number) { enRep = true; inicio = t; min = ang; profunda = false; cuenta = {}; muestras = []; }
  function terminar(t: number, fallos: ErrorTecnica[]) {
    enRep = false;
    if (t - inicio < U.minRepMs) return;
    total++;
    if (!fallos.length) completa = muestras; // solo las repeticiones sin fallos pueden ser referencia o recibir nota
    if (fallos.length) for (const f of fallos) errores[f] = (errores[f] ?? 0) + 1;
    else validas++;
    resultado = fallos.length ? { mensaje: MENSAJE[fallos[0]], tono: "mal" } : { mensaje: "Buena rep ✅", tono: "ok" };
    hasta = t + U.msResultado;
  }
  const reposo = (t: number, texto: string) => (resultado && t < hasta ? lectura(resultado.mensaje, resultado.tono) : lectura(texto, "neutro"));

  function sentadilla(p: Punto[], t: number): Lectura {
    const piernas = ([[23, 25, 27], [24, 26, 28]] as const).filter((ids) => visibles(p, [...ids]));
    if (!piernas.length || !(visibles(p, [11]) || visibles(p, [12]))) return lectura("Aléjate: que se te vea el cuerpo entero", "neutro", false);
    const bruto = piernas.reduce((s, [c, r, a]) => s + angulo(p[c], p[r], p[a]), 0) / piernas.length;
    const ang = (suave = suave === null ? bruto : suave + U.suavizado * (bruto - suave));
    const c = U.sentadilla;
    if (!enRep && ang < c.baja) empezar(t, ang);
    if (!enRep) return reposo(t, "Baja controlando");

    min = Math.min(min, ang);
    const desnivel = piernas.reduce((s, [h, r]) => s + (p[r].y - p[h].y), 0) / piernas.length; // >0: cadera por encima de la rodilla
    profunda ||= desnivel <= c.margenProfundidad;
    const tronco = entre(resta(medio(p[11], p[12]), medio(p[23], p[24])), { x: 0, y: -1, z: 0 });
    muestras.push([ang, piernas.reduce((s, [h, r]) => s + angulo(p[h - 12], p[h], p[r]), 0) / piernas.length, tronco]);
    const malTronco = marcar("tronco", tronco > c.tronco);
    const cadera = resta(p[23], p[24]);
    const deFrente = piernas.length === 2 && Math.abs(cadera.x) > 0.6 * largo(cadera); // de lado no se puede juzgar
    const malRodillas = deFrente && ang < 130 && marcar("rodillas", Math.abs(p[25].x - p[26].x) < c.rodillas * Math.abs(p[27].x - p[28].x));

    if (ang > c.sube) {
      if (min > c.intento) enRep = false; // solo ha flexionado un poco, no es una repetición
      else terminar(t, [...(profunda ? [] : ["profundidad" as const]), ...(persiste("rodillas") ? ["rodillas" as const] : []), ...(persiste("tronco") ? ["tronco" as const] : [])]);
      return reposo(t, "Baja controlando");
    }
    if (malRodillas && persiste("rodillas")) return lectura(MENSAJE.rodillas, "mal");
    if (malTronco && persiste("tronco")) return lectura(MENSAJE.tronco, "mal");
    if (profunda) return lectura("¡Ahora arriba!", "ok");
    return lectura(ang > min + 12 ? MENSAJE.profundidad : "Baja un poco más", ang > min + 12 ? "mal" : "neutro");
  }

  function curl(p: Punto[], t: number): Lectura {
    const brazos = ([[11, 13, 15, 23], [12, 14, 16, 24]] as const);
    const ve = brazos.map((ids) => visibles(p, [...ids]));
    if (enRep ? !ve[lado] : !ve[0] && !ve[1]) return lectura("Que se te vean hombro, codo y muñeca", "neutro", false);
    const angs = brazos.map(([h, c, m]) => angulo(p[h], p[c], p[m]));
    if (!enRep) {
      const nuevo = ve[0] && ve[1] ? (angs[0] <= angs[1] ? 0 : 1) : ve[0] ? 0 : 1; // sigue al brazo que se mueve
      if (nuevo !== lado) { lado = nuevo; suave = null; maxPrevio = 180; }
    }
    const [h, codo, , cad] = brazos[lado];
    const ang = (suave = suave === null ? angs[lado] : suave + U.suavizado * (angs[lado] - suave));
    const c = U.curl;
    const desvio = entre(resta(p[codo], p[h]), resta(p[cad], p[h]));
    if (!enRep && ang < c.sube) { empezar(t, ang); sinEstirar = maxPrevio < c.estirado; }
    if (!enRep) { maxPrevio = Math.max(maxPrevio, ang); return reposo(t, "Sube sin mover el codo"); }

    min = Math.min(min, ang);
    muestras.push([ang, desvio, entre(resta(p[h], p[cad]), { x: 0, y: -1, z: 0 })]);
    const malCodo = marcar("codo", desvio > c.codo);
    if (ang > c.baja) {
      if (min > c.intento) enRep = false;
      else terminar(t, [...(min > c.arriba ? ["rango" as const] : []), ...(persiste("codo") ? ["codo" as const] : []), ...(sinEstirar ? ["extension" as const] : [])]);
      maxPrevio = ang;
      return reposo(t, "Estira del todo");
    }
    if (malCodo && persiste("codo")) return lectura(MENSAJE.codo, "mal");
    if (min <= c.arriba) return lectura("Baja despacio", "ok");
    return lectura(ang > min + 15 ? MENSAJE.rango : "Sigue subiendo", ang > min + 15 ? "mal" : "neutro");
  }

  const analizar = tipo === "sentadilla" ? sentadilla : curl;
  return { procesar: (p: Punto[], t: number) => { completa = null; return analizar(p, t); } };
}

export const errorPrincipal = (e: Lectura["errores"]) =>
  (Object.entries(e) as [ErrorTecnica, number][]).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
