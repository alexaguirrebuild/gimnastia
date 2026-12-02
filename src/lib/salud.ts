import { z } from "zod";

// Los Atajos de iOS pueden enviar números como texto y con coma decimal.
const num = (min: number, max: number) => z.preprocess((v) => (typeof v === "string" ? (v.trim() === "" ? undefined : Number(v.trim().replace(",", "."))) : v), z.number().min(min).max(max).optional());

export const SaludSchema = z.object({
  pasos: num(0, 100_000), fc: num(25, 220), kcal: num(0, 10_000), sueno: num(0, 24), peso: num(30, 250),
}).refine((s) => Object.values(s).some((v) => v !== undefined), "No hay ningún dato reconocible");

export type Salud = z.infer<typeof SaludSchema> & { fecha: number; ejemplo: boolean };

export function leerSalud(texto: string) {
  let json: unknown;
  try { json = JSON.parse(texto); } catch { return { error: "El texto no tiene el formato del atajo." } as const; }
  const r = SaludSchema.safeParse(json);
  return r.success ? ({ datos: r.data } as const) : ({ error: r.error.issues[0].message } as const);
}
