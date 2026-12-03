// El coach no contesta con párrafos: devuelve piezas (máquina, ejercicios, comida, producto, a quién acudir)
// y la app las pinta como tarjetas. Este motor local funciona sin red; la IA, si está, elige las mismas piezas.
import { norm } from "./nutrition.ts";
import { exerciseById, exercises, gym, machineById } from "./seed.ts";
import { productoPara, type Momento } from "./tienda.ts";
import type { Articulacion, Comida, Musculo, Plan, User } from "./types.ts";

export type Derivar = "entrenador" | "fisio";
export interface EjercicioSugerido { exerciseId: string; series: number; reps: string }
export interface RespuestaCoach {
  id: number; pregunta: string; texto: string;
  machineId: string | null; ejercicios: EjercicioSugerido[];
  comida: Comida | null; productoId: string | null; derivar: Derivar | null;
  origen: "ia" | "local";
}

export const EQUIPO = {
  entrenador: { nombre: "David Ortega", rol: "Entrenador de sala", oferta: "Revisión de técnica · 30 min", nota: "Incluida en tu cuota este mes", huecos: ["Hoy 18:30", "Mañana 10:00", "Jue 19:15"] },
  fisio: { nombre: "Clínica colaboradora", rol: "Fisioterapia (centro sanitario autorizado)", oferta: "Valoración · 45 min", nota: "Precio de socio", huecos: ["Mañana 12:00", "Vie 17:00", "Lun 09:30"] },
} as const;

export const SUGERENCIAS = [
  "¿Cómo se usa la prensa?",
  "¿Qué hago hoy?",
  "Me molesta la rodilla en la sentadilla",
  "¿Qué como después de entrenar?",
  "Quiero trabajar espalda",
  "Es mi primera semana y no sé por dónde empezar",
  "He dormido mal, ¿qué hago hoy?",
];

// Más específico primero: "remo en polea" antes que "remo".
const ALIAS: [RegExp, string][] = [
  [/prensa/, "prensa"], [/jalon|polea alta/, "jalon"], [/remo (en|de) polea|polea baja/, "remo-polea"],
  [/press (de )?pecho|pecho en maquina/, "press-pecho"], [/press (de )?hombro|hombro en maquina/, "press-hombro"],
  [/cruce|poleas|polea doble|face pull|triceps en polea/, "polea-doble"], [/multipower|smith/, "smith"],
  [/\brack\b|sentadilla con barra/, "rack"], [/banco inclinado|press inclinado/, "banco-inclinado"],
  [/banco plano|press (de )?banca/, "banco-plano"], [/scott/, "banco-scott"], [/kettlebell|pesa rusa/, "kettlebells"],
  [/\btrx\b/, "trx"], [/cajon/, "cajon"], [/cinta|correr/, "cinta-1"], [/bici/, "bici-1"], [/eliptica/, "eliptica-1"],
  [/remo/, "remo-1"], [/extension de cuadriceps|maquina de cuadriceps/, "ext-cuadriceps"], [/femoral/, "curl-femoral"],
  [/abductor/, "abductores"], [/mancuerna/, "mancuernas"],
];
const MUSCULOS: [RegExp, Musculo][] = [
  [/pierna|cuadricep/, "cuádriceps"], [/glute|culo/, "glúteos"], [/isquio/, "isquios"], [/espalda(?! baja)/, "espalda"],
  [/pecho/, "pecho"], [/hombro/, "hombro"], [/brazo|bicep/, "bíceps"], [/tricep/, "tríceps"], [/abdom|core|tripa/, "core"], [/cardio|resistencia|aerobic/, "cardio"],
];
const ARTICULACIONES: [RegExp, Articulacion][] = [[/rodilla/, "rodilla"], [/lumbar|espalda baja|rinon/, "lumbar"], [/hombro/, "hombro"], [/muneca/, "muñeca"]];
const RE_DOLOR = /duele|dolor|molest|lesion|tiron|pinchazo|crujid|me he hecho dano/;
const RE_MEDICO = /dolor (en el )?pecho|mareo|me mareo|tension|corazon|pecho me|asma|embaraz|diabet|medicacion|desmay/;
const RE_COMIDA = /que como|como despues|como antes|comer|comida|dieta|proteina|cena|desayun|merienda|hambre|batido|barrita|suplement|nutricion/;
const RE_BEBER = /beber|bebida|hidrat|sed|isoton/;
const RE_NUEVO = /primera (vez|semana)|no se (por donde|que hacer|usar)|perdid|nuevo|verguenza|me agobia/;
const RE_CANSADO = /dormido mal|dormi mal|dormido poco|dormi poco|sin dormir|no he dormido|cansad|agotad|sin energia|reventad/;
const RE_SIN_COMER = /no he comido|he comido poco|comido poco|sin comer|en ayunas/;
const RE_HOY = /\bhoy\b|rutina|toca|entreno|plan|que hago/;

function momentoComida(t: string): Momento {
  if (/antes|desayun|por la manana/.test(t)) return "antes";
  if (/durante/.test(t)) return "durante";
  return "despues";
}

function comidaDelPlan(plan: Plan | null, m: Momento): Comida | null {
  if (!plan || plan.nutricion.bloqueado || !plan.nutricion.menu.length) return null;
  const menu = plan.nutricion.menu;
  const buscar = m === "antes" ? /merienda|desayuno|media/i : /cena|comida/i;
  return menu.find((c) => buscar.test(c.nombre)) ?? menu[menu.length - 1];
}

const sugerir = (ids: string[], n = 3) => ids.slice(0, n).map((exerciseId) => ({ exerciseId, series: 3, reps: exerciseById.get(exerciseId)?.musculos.includes("cardio") ? "10 min" : "10-12" }));

/** Responde con piezas del catálogo de esta sala. Nunca diagnostica: el dolor se deriva a una persona. */
export function responderLocal(pregunta: string, user: User, plan: Plan | null, diaHoy = 0): RespuestaCoach {
  const t = norm(pregunta);
  const r: RespuestaCoach = { id: Date.now(), pregunta, texto: "", machineId: null, ejercicios: [], comida: null, productoId: null, derivar: null, origen: "local" };
  const frases: string[] = [];
  const dia = plan?.dias[Math.min(diaHoy, (plan?.dias.length ?? 1) - 1)];

  const maquina = ALIAS.find(([re]) => re.test(t))?.[1] ?? null;
  const musculo = MUSCULOS.find(([re]) => re.test(t))?.[1] ?? null;
  const articulacion = ARTICULACIONES.find(([re]) => re.test(t))?.[1] ?? null;
  const dolor = RE_DOLOR.test(t), medico = RE_MEDICO.test(t);

  if (medico) {
    r.derivar = "entrenador";
    frases.push("Eso no te lo puedo valorar yo: si es un síntoma, primero tu médico. Para adaptar el entreno, habla con David en sala.");
  } else if (dolor) {
    r.derivar = "fisio";
    const evitar = articulacion ?? "rodilla";
    const base = musculo && musculo !== evitar ? musculo : evitar === "hombro" ? "espalda" : "glúteos";
    const alternativas = exercises.filter((e) => !e.evitarSi.includes(evitar) && e.musculos.includes(base) && e.nivel === 1 && !(evitar === "rodilla" && e.musculos.includes("cuádriceps")) && !(evitar === "hombro" && (e.id === "jalon" || e.musculos.some((x) => x === "hombro" || x === "pecho"))));
    r.ejercicios = sugerir(alternativas.map((e) => e.id));
    r.machineId = alternativas.find((e) => e.machineId)?.machineId ?? null;
    const zona = { rodilla: "la rodilla", hombro: "el hombro", lumbar: "la zona lumbar", muñeca: "la muñeca" }[evitar];
    frases.push(`Si te molesta ${zona}, deja ese ejercicio por hoy. No te voy a diagnosticar: que te lo valore fisio. Mientras, estos no cargan ${zona}:`);
  }

  if (!dolor && !medico && maquina) {
    const m = machineById.get(maquina)!;
    r.machineId = maquina;
    r.ejercicios = sugerir(m.ejercicios);
    const zona = gym.zonas.find((z) => z.id === m.zona)!.nombre;
    frases.push(`La ${m.nombre.toLowerCase()} está en la zona de ${zona.toLowerCase()}. Gírala con el dedo y mira cómo se coloca el cuerpo.`);
  } else if (!dolor && !medico && musculo) {
    const ids = (dia?.ejercicios.map((e) => e.exerciseId) ?? []).filter((id) => exerciseById.get(id)?.musculos.includes(musculo));
    const extra = exercises.filter((e) => e.musculos.includes(musculo) && e.nivel <= (user.nivel === "principiante" ? 1 : 2)).map((e) => e.id);
    r.ejercicios = sugerir([...new Set([...ids, ...extra])]);
    r.machineId = exerciseById.get(r.ejercicios[0]?.exerciseId ?? "")?.machineId ?? null;
    frases.push(`Para ${musculo} tienes esto en tu sala, empezando por la máquina más fácil de controlar:`);
  }

  if (RE_COMIDA.test(t) || RE_BEBER.test(t)) {
    const momento = RE_BEBER.test(t) ? "durante" : momentoComida(t);
    r.comida = RE_BEBER.test(t) ? null : comidaDelPlan(plan, momento);
    const p = productoPara(momento, user.alergias);
    r.productoId = p?.id ?? null;
    const sinLacteos = user.alergias.includes("lácteos") && momento === "despues";
    frases.push(momento === "despues"
      ? `Después de entrenar: proteína y algo de hidrato en la hora siguiente.${sinLacteos ? " Te propongo la versión sin lácteos, como pusiste en tu perfil." : ""}`
      : momento === "antes" ? "Antes de entrenar, algo ligero con hidrato 60-90 minutos antes." : "Con agua vas bien. Si la sesión pasa de una hora o sudas mucho, una isotónica.");
  }

  if (RE_NUEVO.test(t)) {
    r.derivar = r.derivar ?? "entrenador";
    if (!r.ejercicios.length && dia) r.ejercicios = dia.ejercicios.slice(0, 3).map(({ exerciseId, series, reps }) => ({ exerciseId, series, reps }));
    r.machineId = r.machineId ?? dia?.ejercicios.find((e) => e.machineId)?.machineId ?? null;
    frases.push("Normal. Hoy haz solo estos tres y reserva 30 minutos con David: te enseña la sala y te ajusta las máquinas.");
  }

  // Mal día: misma sesión, más corta y más suave. Con dolor o síntomas manda lo anterior.
  const cansado = RE_CANSADO.test(t), sinComer = RE_SIN_COMER.test(t);
  if (!dolor && !medico && (cansado || sinComer)) {
    if (dia && !r.ejercicios.length) {
      r.ejercicios = dia.ejercicios.slice(0, 3).map(({ exerciseId, series, reps }) => ({ exerciseId, series: Math.max(2, series - 1), reps }));
      r.machineId = r.machineId ?? dia.ejercicios.find((e) => e.machineId)?.machineId ?? null;
    }
    if (cansado) frases.push("Hoy, versión suave: tres ejercicios y una serie menos de cada uno. Sin récords: técnica limpia y sal con energía.");
    if (sinComer) {
      r.comida = r.comida ?? comidaDelPlan(plan, "antes");
      r.productoId = r.productoId ?? productoPara("antes", user.alergias)?.id ?? null;
      frases.push("Antes de empezar, come algo ligero con hidrato; si te mareas, para y avisa en sala.");
    }
  }

  if (!frases.length || (RE_HOY.test(t) && !r.ejercicios.length)) {
    if (dia) {
      r.ejercicios = dia.ejercicios.slice(0, 4).map(({ exerciseId, series, reps }) => ({ exerciseId, series, reps }));
      r.machineId = r.machineId ?? dia.ejercicios.find((e) => e.machineId)?.machineId ?? null;
      frases.push(`Hoy toca ${dia.nombre.toLowerCase()}: ${dia.foco.toLowerCase()}. Empieza por la máquina de arriba.`);
    } else frases.push("Aún no tienes plan. Créalo en un minuto y te digo qué hacer en cada máquina.");
    if (user.objetivo === "ganar músculo" || /fuerza|musculo/.test(t)) r.productoId = r.productoId ?? productoPara("despues", user.alergias)?.id ?? null;
  }

  r.texto = frases.join(" ");
  return r;
}
