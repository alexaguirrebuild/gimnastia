import { generarPlan } from "@/lib/ai";
import { ProfileSchema } from "@/lib/profile";

export const maxDuration = 90;

// shortcut: contador en memoria por instancia, pasar a un límite compartido si el tráfico crece
const LIMITE = 8, VENTANA = 10 * 60_000;
const usos = new Map<string, number[]>();
function permitida(ip: string) {
  const ahora = Date.now();
  const recientes = (usos.get(ip) ?? []).filter((t) => ahora - t < VENTANA);
  if (recientes.length >= LIMITE) return false;
  if (usos.size > 5000) usos.clear();
  usos.set(ip, [...recientes, ahora]);
  return true;
}

/** Sin estado: recibe el perfil, devuelve el plan y no guarda nada. */
export async function POST(req: Request) {
  const body = ProfileSchema.safeParse(await req.json().catch(() => null));
  if (!body.success) return Response.json({ error: body.error.issues[0].message }, { status: 400 });
  if (!permitida(req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local")) {
    return Response.json({ error: "Has generado muchos planes seguidos. Espera unos minutos." }, { status: 429 });
  }
  return Response.json(await generarPlan(body.data));
}
