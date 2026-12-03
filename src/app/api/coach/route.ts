import { z } from "zod";
import { responderIA } from "@/lib/coachIA";
import { responderLocal } from "@/lib/coach";
import { ProfileSchema } from "@/lib/profile";
import type { Plan, User } from "@/lib/types";

export const maxDuration = 30;

// shortcut: contador en memoria por instancia, igual que /api/plan
const LIMITE = 20, VENTANA = 10 * 60_000;
const usos = new Map<string, number[]>();
function permitida(ip: string) {
  const ahora = Date.now();
  const recientes = (usos.get(ip) ?? []).filter((t) => ahora - t < VENTANA);
  if (recientes.length >= LIMITE) return false;
  if (usos.size > 5000) usos.clear();
  usos.set(ip, [...recientes, ahora]);
  return true;
}

const Body = z.object({
  pregunta: z.string().trim().min(2).max(300),
  perfil: ProfileSchema,
  plan: z.unknown().nullable(),
  dia: z.number().int().min(0).max(6),
});

/** Sin estado: recibe la pregunta y el contexto del socio, devuelve las piezas de la respuesta. */
export async function POST(req: Request) {
  const b = Body.safeParse(await req.json().catch(() => null));
  if (!b.success) return Response.json({ error: "Pregunta no válida." }, { status: 400 });
  const user = { ...b.data.perfil, id: "socio" } as User;
  const plan = (b.data.plan ?? null) as Plan | null;
  if (!permitida(req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local")) {
    return Response.json(responderLocal(b.data.pregunta, user, plan, b.data.dia));
  }
  try {
    return Response.json(await responderIA(b.data.pregunta, user, plan, b.data.dia));
  } catch (e) {
    console.error("Coach IA no disponible, se usa el motor local:", e instanceof Error ? e.message : e);
    return Response.json(responderLocal(b.data.pregunta, user, plan, b.data.dia));
  }
}
