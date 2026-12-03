import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { responderLocal, type RespuestaCoach } from "./coach";
import { exercises, gym, machines } from "./seed";
import { PRODUCTOS, productoPara } from "./tienda";
import type { Plan, User } from "./types";

const SISTEMA = `Eres el coach de sala del gimnasio "${gym.nombre}". Respondes en español, de tú, en 1-2 frases cortas.
No escribes listas ni párrafos: eliges piezas del catálogo y la app las enseña como tarjetas.
Reglas:
- Solo existen las máquinas, ejercicios y productos del catálogo, por su id exacto.
- Nunca diagnosticas. Si hay dolor o lesión: derivar = "fisio" y ejercicios que no carguen esa zona. Si hay síntomas (mareo, pecho, tensión): di que lo vea su médico y derivar = "entrenador".
- Si es nuevo o está perdido: derivar = "entrenador".
- momentoComida solo si pregunta por comer o beber. productoId solo si encaja con lo que pregunta y respeta sus alergias.
- Sin suplementos ni fármacos fuera del catálogo, sin comentarios sobre el cuerpo.`;

/** Mismas piezas que el motor local, elegidas por el modelo. Los ids se validan contra el catálogo. */
export async function responderIA(pregunta: string, user: User, plan: Plan | null, diaHoy: number): Promise<RespuestaCoach> {
  const local = responderLocal(pregunta, user, plan, diaHoy);
  if (!process.env.ANTHROPIC_API_KEY) return local;
  const mIds = machines.map((m) => m.id) as [string, ...string[]];
  const eIds = exercises.map((e) => e.id) as [string, ...string[]];
  const pIds = PRODUCTOS.map((p) => p.id) as [string, ...string[]];
  const schema = z.object({
    texto: z.string(),
    machineId: z.enum(mIds).nullable(),
    ejercicios: z.array(z.object({ exerciseId: z.enum(eIds), series: z.number(), reps: z.string() })),
    momentoComida: z.enum(["antes", "despues", "durante"]).nullable(),
    productoId: z.enum(pIds).nullable(),
    derivar: z.enum(["entrenador", "fisio"]).nullable(),
  });
  const dia = plan?.dias[Math.min(diaHoy, plan.dias.length - 1)];
  const client = new Anthropic();
  const r = await client.beta.messages.parse({
    model: "claude-sonnet-5-5",
    max_tokens: 2000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: SISTEMA,
    messages: [{ role: "user", content: JSON.stringify({
      pregunta,
      socio: { nivel: user.nivel, objetivo: user.objetivo, dieta: user.dieta, alergias: user.alergias, lesiones: user.lesiones },
      hoy: dia ? { nombre: dia.nombre, ejercicios: dia.ejercicios.map((e) => e.exerciseId) } : null,
      maquinas: machines.map((m) => ({ id: m.id, nombre: m.nombre, zona: m.zona })),
      ejercicios: exercises.map((e) => ({ id: e.id, nombre: e.nombre, musculos: e.musculos, maquina: e.machineId, evitarSi: e.evitarSi })),
      productos: PRODUCTOS.map((p) => ({ id: p.id, nombre: p.nombre, momento: p.momento, contiene: p.contiene })),
    }) }],
    output_config: { effort: "low", format: betaZodOutputFormat(schema) },
  }, { timeout: 15_000, maxRetries: 0 });
  const o = r.parsed_output;
  if (r.stop_reason !== "end_turn" || !o) return local;
  const producto = o.productoId ? PRODUCTOS.find((p) => p.id === o.productoId) : null;
  const seguro = producto && !producto.contiene.some((c) => user.alergias.includes(c)) ? producto.id : o.momentoComida ? productoPara(o.momentoComida, user.alergias)?.id ?? null : null;
  const comida = o.momentoComida && o.momentoComida !== "durante" && plan && !plan.nutricion.bloqueado
    ? plan.nutricion.menu.find((c) => (o.momentoComida === "antes" ? /merienda|desayuno/i : /cena|comida/i).test(c.nombre)) ?? null : null;
  return {
    ...local, origen: "ia", texto: o.texto, machineId: o.machineId ?? local.machineId,
    ejercicios: o.ejercicios.slice(0, 4), comida, productoId: seguro,
    // la derivación del motor local (dolor, síntomas) no la puede quitar el modelo
    derivar: local.derivar ?? o.derivar,
  };
}
