import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { DEFICIT_MAX, menuValido, motivosBloqueo, nutricionLocal, objetivosNutricion } from "./nutrition";
import { catalogoPara, diasLocales, validarDias } from "./plan";
import { gym, machineById } from "./seed";
import type { Nutricion, Plan, PlanDia, UserProfile } from "./types";

const SISTEMA_ENTRENO = `Eres el entrenador del gimnasio "${gym.nombre}". Diseñas planes semanales en español.
Reglas:
- Usa SOLO ejercicios del catálogo de este gimnasio, referenciados por su id exacto. Este gimnasio no tiene nada más.
- El número de días y la duración deben ajustarse al perfil (cuenta unos 8-9 minutos por ejercicio, 3 a 6 ejercicios por sesión).
- Respeta lesiones y limitaciones. No repitas un ejercicio el mismo día. Reparte los grupos musculares durante la semana.
- El primer ejercicio del primer día debe admitir análisis por cámara ("sentadilla" si está en el catálogo), para calibrar la técnica.
- reps es un texto corto: "10-12", "30 s" o "12 min".`;

const SISTEMA_NUTRICION = `Eres un asistente de nutrición orientativa de un gimnasio; no sustituyes a un profesional. Escribes en español.
Las calorías y macros ya están calculados y validados: no los cambies. Solo propones un menú de ejemplo de un día y su lista de la compra.
Reglas de seguridad:
- Nada de dietas extremas, déficits superiores al ${DEFICIT_MAX * 100} % ni ayunos prolongados: entre 4 y 5 comidas repartidas en el día.
- La suma de kcal del menú debe coincidir con el objetivo (margen del 5 %).
- Respeta siempre alergias, intolerancias y tipo de dieta, también en salsas y guarniciones.
- Sin suplementos ni fármacos, sin comentarios sobre el cuerpo o el peso.
- Ingredientes con cantidad, por ejemplo "arroz (80 g)".`;

const DietSchema = z.object({
  menu: z.array(z.object({ nombre: z.string(), plato: z.string(), ingredientes: z.array(z.string()), kcal: z.number() })),
  compra: z.array(z.string()),
});

async function pedir<T extends z.ZodType>(client: Anthropic, system: string, datos: unknown, schema: T): Promise<z.infer<T>> {
  const r = await client.beta.messages.parse({
    model: "claude-sonnet-5-5",
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system,
    messages: [{ role: "user", content: JSON.stringify(datos) }],
    output_config: { effort: "low", format: betaZodOutputFormat(schema) },
  }, { timeout: 60_000, maxRetries: 0 });
  if (r.stop_reason !== "end_turn" || !r.parsed_output) throw new Error(`Respuesta no utilizable (${r.stop_reason})`);
  return r.parsed_output;
}

/** A la API solo va lo necesario para el plan: ni nombre ni condiciones médicas. */
const perfilEntreno = (u: UserProfile) => ({ edad: u.edad, sexo: u.sexo, altura: u.altura, peso: u.peso, nivel: u.nivel, objetivo: u.objetivo, dias: u.dias, minutos: u.minutos, lesiones: u.lesiones });

async function entrenoIA(client: Anthropic, u: UserProfile): Promise<PlanDia[]> {
  const catalogo = catalogoPara(u);
  const ids = catalogo.map((e) => e.id) as [string, ...string[]];
  const schema = z.object({
    dias: z.array(z.object({
      nombre: z.string(), foco: z.string(),
      ejercicios: z.array(z.object({ exerciseId: z.enum(ids), series: z.number(), reps: z.string(), descansoSeg: z.number() })),
    })),
  });
  const r = await pedir(client, SISTEMA_ENTRENO, {
    perfil: perfilEntreno(u),
    catalogo: catalogo.map((e) => ({ id: e.id, nombre: e.nombre, musculos: e.musculos, maquina: e.machineId ? machineById.get(e.machineId)!.nombre : "sin máquina", analisisCamara: e.analisis })),
  }, schema);
  return validarDias(r.dias, u);
}

async function nutricionIA(client: Anthropic, u: UserProfile): Promise<Nutricion> {
  const obj = objetivosNutricion(u);
  const r = await pedir(client, SISTEMA_NUTRICION, { objetivo: u.objetivo, ...obj, dieta: u.dieta, preferencias: u.preferencias, alergias: [...u.alergias, u.otrasAlergias].filter(Boolean) }, DietSchema);
  if (!menuValido(u, r.menu, obj.kcal)) throw new Error("El menú de la IA no pasa la validación");
  return { bloqueado: false, ...obj, ...r };
}

export async function generarPlan(u: UserProfile): Promise<Plan> {
  const creado = Date.now();
  const bloqueado = motivosBloqueo(u).length > 0;
  if (!process.env.ANTHROPIC_API_KEY) return { dias: diasLocales(u), nutricion: nutricionLocal(u), origen: "local", creado };
  const client = new Anthropic();
  const [dias, nutricion] = await Promise.allSettled([entrenoIA(client, u), bloqueado ? nutricionLocal(u) : nutricionIA(client, u)]);
  for (const r of [dias, nutricion]) if (r.status === "rejected") {
    console.error("IA no disponible, se usa el plan local:", r.reason instanceof Anthropic.APIError ? `${r.reason.status} ${r.reason.message}` : r.reason);
  }
  return {
    dias: dias.status === "fulfilled" ? dias.value : diasLocales(u),
    nutricion: nutricion.status === "fulfilled" ? nutricion.value : nutricionLocal(u),
    origen: dias.status === "fulfilled" ? "ia" : "local",
    creado,
  };
}
