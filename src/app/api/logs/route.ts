import { z } from "zod";
import { addLog, getUser, listLogs } from "@/lib/db";
import { exerciseById } from "@/lib/seed";

const Body = z.object({
  userId: z.string(), exerciseId: z.string().refine((id) => exerciseById.has(id)),
  dia: z.number().int().min(0).max(6), peso: z.number().min(0).max(1000), reps: z.number().int().min(1).max(3600),
});

export async function GET(req: Request) {
  return Response.json(listLogs(new URL(req.url).searchParams.get("userId") ?? ""));
}

export async function POST(req: Request) {
  const body = Body.safeParse(await req.json().catch(() => null));
  if (!body.success || !getUser(body.data.userId)) return Response.json({ error: "Datos no válidos" }, { status: 400 });
  addLog({ ...body.data, fecha: Date.now() });
  return Response.json(listLogs(body.data.userId));
}
