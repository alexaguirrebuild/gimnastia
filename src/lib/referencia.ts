// Modelo de técnica aprendido de repeticiones grabadas por entrenadores. Solo guarda ángulos, nunca vídeo.
import { z } from "zod";
import type { Muestra } from "./pose.ts";
import type { Analisis } from "./types.ts";

export const PUNTOS = 24; // cada repetición se remuestrea a esta longitud
export const MIN_REPS = 5; // repeticiones necesarias para entrenar
const DESV_MIN = 8; // grados: ruido propio de la cámara

const Rep = z.array(z.tuple([z.number().min(0).max(180), z.number().min(0).max(180), z.number().min(0).max(180)])).length(PUNTOS);
export const DatasetSchema = z.object({ sentadilla: z.array(Rep).max(500), curl: z.array(Rep).max(500) });
export type Dataset = z.infer<typeof DatasetSchema>;
export const VACIO: Dataset = { sentadilla: [], curl: [] };

export function remuestrear(rep: Muestra[]): Muestra[] {
  return Array.from({ length: PUNTOS }, (_, i) => {
    const x = (i * (rep.length - 1)) / (PUNTOS - 1), j = Math.floor(x), k = x - j, b = rep[Math.min(j + 1, rep.length - 1)];
    return rep[j].map((v, c) => Math.round((v + (b[c] - v) * k) * 10) / 10) as Muestra;
  });
}

export interface Modelo { media: Muestra[]; desv: Muestra[]; n: number }

/** Media y desviación de cada ángulo en cada momento de la repetición. */
export function entrenar(reps: Muestra[][]): Modelo | null {
  if (reps.length < MIN_REPS) return null;
  const media: Muestra[] = [], desv: Muestra[] = [];
  for (let i = 0; i < PUNTOS; i++) {
    const m = [0, 1, 2].map((c) => reps.reduce((s, r) => s + r[i][c], 0) / reps.length);
    media.push(m as Muestra);
    desv.push([0, 1, 2].map((c) => Math.max(DESV_MIN, Math.sqrt(reps.reduce((s, r) => s + (r[i][c] - m[c]) ** 2, 0) / reps.length))) as Muestra);
  }
  return { media, desv, n: reps.length };
}

const NOMBRES: Record<Analisis, [string, string, string]> = { sentadilla: ["Rodilla", "Cadera", "Tronco"], curl: ["Codo", "Hombro", "Tronco"] };

/** Nota 0-100 frente a la referencia y el detalle que más se aleja. */
export function comparar(tipo: Analisis, modelo: Modelo, rep: Muestra[]) {
  const r = remuestrear(rep);
  let suma = 0, peor = { z: 0, c: 0, i: 0, dif: 0 };
  r.forEach((v, i) => v.forEach((x, c) => {
    const dif = x - modelo.media[i][c], z = Math.abs(dif) / modelo.desv[i][c];
    suma += Math.min(z, 4);
    if (z > peor.z) peor = { z, c, i, dif };
  }));
  const nota = Math.round(100 - 30 * Math.max(0, Math.min(3.3, suma / (PUNTOS * 3) - 0.8)));
  const momento = peor.i < PUNTOS * 0.35 ? "al empezar" : peor.i > PUNTOS * 0.65 ? "al terminar" : "a mitad";
  const detalle = nota >= 90 || peor.z < 1.5 ? null : `${NOMBRES[tipo][peor.c]}: ${Math.round(Math.abs(peor.dif))}° ${peor.dif > 0 ? "más" : "menos"} que la referencia ${momento}`;
  return { nota: Math.max(0, nota), detalle };
}
