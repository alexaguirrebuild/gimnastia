import { z } from "zod";
import { liberar, listMachines, ocupar } from "@/lib/db";
import { machineById } from "@/lib/seed";

const Body = z.object({ estado: z.enum(["libre", "ocupada"]), userId: z.string().optional() });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = Body.safeParse(await req.json().catch(() => null));
  if (!machineById.has(id)) return Response.json({ error: "Máquina no encontrada" }, { status: 404 });
  if (!body.success) return Response.json({ error: "Datos no válidos" }, { status: 400 });
  const { estado, userId = null } = body.data;
  const ok = estado === "ocupada" ? ocupar(id, userId) : liberar(id, userId);
  if (!ok && estado === "ocupada" && userId) return Response.json({ error: "Otra persona está usando esta máquina" }, { status: 409 });
  return Response.json({ ok, machines: listMachines() });
}
