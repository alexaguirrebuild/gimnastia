import { norm, nutricionLocal } from "./nutrition.ts";
import { exerciseById, exercises } from "./seed.ts";
import type { Articulacion, Exercise, Machine, Plan, PlanDia, User } from "./types.ts";

const LESION: Record<Articulacion, RegExp> = {
  rodilla: /rodilla|menisco|ligamento cruzado|rotul/,
  hombro: /hombro|manguito/,
  lumbar: /lumbar|lumbago|espalda|hernia|ciatic/,
  "muñeca": /muneca|carpian/,
};
const NIVEL = { principiante: 1, intermedio: 2, avanzado: 3 } as const;

export function permitido(e: Exercise, u: User) {
  const t = norm(u.lesiones);
  return e.nivel <= NIVEL[u.nivel] && !e.evitarSi.some((a) => LESION[a].test(t));
}
export const catalogoPara = (u: User) => exercises.filter((e) => permitido(e, u));

type Slot = string[]; // candidatos por orden de preferencia
const A: Slot[] = [["sentadilla-barra", "sentadilla-goblet", "prensa"], ["press-banca", "press-pecho"], ["remo-polea"], ["peso-muerto-rumano", "curl-femoral"], ["curl-biceps"], ["plancha"]];
const B: Slot[] = [["prensa"], ["jalon"], ["press-smith", "press-hombro", "elevaciones-laterales"], ["curl-femoral"], ["triceps-polea"], ["plancha"]];
const C: Slot[] = [["sentadilla-goblet", "ext-cuadriceps", "abductores"], ["press-inclinado", "cruce-poleas"], ["remo-trx"], ["puente-gluteo"], ["curl-polea"], ["plancha"]];
const PIERNA1: Slot[] = [["sentadilla-barra", "sentadilla-goblet", "prensa"], ["peso-muerto-rumano", "curl-femoral"], ["ext-cuadriceps", "abductores"], ["abductores", "puente-gluteo"], ["plancha"]];
const TORSO1: Slot[] = [["press-banca", "press-pecho"], ["jalon"], ["press-smith", "press-hombro", "elevaciones-laterales"], ["remo-polea"], ["curl-biceps"], ["triceps-polea"]];
const PIERNA2: Slot[] = [["prensa"], ["curl-femoral"], ["zancadas", "sentadilla-goblet", "puente-gluteo"], ["swing", "puente-gluteo", "abductores"], ["plancha"]];
const TORSO2: Slot[] = [["press-inclinado", "cruce-poleas", "press-pecho"], ["remo-mancuerna", "remo-trx"], ["elevaciones-laterales"], ["face-pull"], ["curl-scott", "curl-polea"], ["triceps-polea"]];
const TIPOS: [string, string, Slot[]][] = [
  ["Cuerpo completo A", "Base de fuerza", A], ["Cuerpo completo B", "Espalda y pierna", B], ["Cuerpo completo C", "Control y estabilidad", C],
  ["Pierna 1", "Cuádriceps y glúteo", PIERNA1], ["Torso 1", "Empuje y tirón", TORSO1], ["Pierna 2", "Cadena posterior", PIERNA2], ["Torso 2", "Hombro y brazo", TORSO2],
];

const ESQUEMA = {
  "fuerza": { series: 4, reps: "5-6", descansoSeg: 150 },
  "ganar músculo": { series: 4, reps: "8-10", descansoSeg: 90 },
  "perder grasa": { series: 3, reps: "12", descansoSeg: 60 },
  "salud general": { series: 3, reps: "10-12", descansoSeg: 75 },
} as const;

/** Plan sin IA: se usa si no hay clave, si la API falla o si su respuesta no supera la validación. */
export function diasLocales(u: User): PlanDia[] {
  const tipos = u.dias <= 3 ? TIPOS.slice(0, u.dias) : [...TIPOS.slice(3), ...TIPOS.slice(1, 3)].slice(0, u.dias);
  const max = Math.min(6, Math.max(3, Math.floor(u.minutos / 9)));
  const cardio = u.objetivo === "perder grasa" || u.objetivo === "salud general";
  const ids = new Set(catalogoPara(u).map((e) => e.id));
  return tipos.map(([nombre, foco, slots]) => {
    const usados = new Set<string>();
    for (const s of slots) {
      const id = s.find((x) => ids.has(x) && !usados.has(x));
      if (id && usados.size < (cardio ? max - 1 : max)) usados.add(id);
    }
    if (cardio) usados.add("cinta-inclinada");
    return { nombre, foco, ejercicios: [...usados].map((exerciseId) => conMaquina(exerciseId, {
      ...ESQUEMA[u.objetivo], ...(u.nivel === "principiante" && { series: 3 }),
      ...(exerciseId === "plancha" && { series: 3, reps: "30 s", descansoSeg: 45 }),
      ...(exerciseId === "cinta-inclinada" && { series: 1, reps: "12 min", descansoSeg: 0 }),
    })) };
  });
}

const conMaquina = (exerciseId: string, x: { series: number; reps: string; descansoSeg: number }) =>
  ({ exerciseId, series: x.series, reps: x.reps, descansoSeg: x.descansoSeg, machineId: exerciseById.get(exerciseId)!.machineId });

const acotar = (n: number, min: number, max: number) => Math.round(Math.min(max, Math.max(min, n)));

/** Lo que devuelve la IA: solo ejercicios del catálogo permitidos para esta persona; la máquina la pone el catálogo. */
export function validarDias(dias: { nombre: string; foco: string; ejercicios: { exerciseId: string; series: number; reps: string; descansoSeg: number }[] }[], u: User): PlanDia[] {
  if (dias.length !== u.dias) throw new Error(`La IA devolvió ${dias.length} días y se pedían ${u.dias}`);
  const ids = new Set(catalogoPara(u).map((e) => e.id));
  return dias.map((d) => {
    const vistos = new Set<string>();
    const ejercicios = d.ejercicios.filter((e) => ids.has(e.exerciseId) && !vistos.has(e.exerciseId) && vistos.add(e.exerciseId)).slice(0, 8)
      .map((e) => conMaquina(e.exerciseId, { series: acotar(e.series, 1, 6), reps: e.reps.slice(0, 20), descansoSeg: acotar(e.descansoSeg, 0, 300) }));
    if (ejercicios.length < 2) throw new Error(`Día sin ejercicios válidos: ${d.nombre}`);
    return { nombre: d.nombre, foco: d.foco, ejercicios };
  });
}

export const planLocal = (u: User): Plan => ({ dias: diasLocales(u), nutricion: nutricionLocal(u), origen: "local", creado: Date.now() });

/** Máquina libre para un ejercicio; null = no necesita máquina; undefined = todas ocupadas. */
function maquinaLibre(e: Exercise, machines: Map<string, Machine>, userId: string) {
  if (!e.machineId) return null;
  return [...machines.values()].find((m) => m.ejercicios.includes(e.id) && (m.estado === "libre" || m.ocupadaPor === userId))?.id;
}

export function alternativa(exerciseId: string, machines: Map<string, Machine>, u: User, enElPlan: string[]) {
  const actual = exerciseById.get(exerciseId)!;
  const otra = maquinaLibre(actual, machines, u.id);
  if (otra !== undefined) return { exerciseId, machineId: otra };
  const puntos = (e: Exercise) =>
    (e.musculos[0] === actual.musculos[0] ? 10 : 0) + 2 * e.musculos.filter((m) => actual.musculos.includes(m)).length
    + (actual.analisis && e.analisis === actual.analisis ? 3 : 0) + (e.machineId ? 4 : 0); // antes otra máquina libre que cambiar a peso corporal
  const mejor = exercises
    .filter((e) => e.id !== exerciseId && !enElPlan.includes(e.id) && permitido(e, u) && e.musculos.some((m) => actual.musculos.includes(m)) && maquinaLibre(e, machines, u.id) !== undefined)
    .sort((a, b) => puntos(b) - puntos(a))[0];
  return mejor ? { exerciseId: mejor.id, machineId: maquinaLibre(mejor, machines, u.id) ?? null } : null;
}
