import { z } from "zod";
import { generarPlan } from "@/lib/ai";
import { getPlan, getUser, savePlan } from "@/lib/db";

export const maxDuration = 90;
const Body = z.object({ userId: z.string() });

export async function GET(req: Request) {
  return Response.json(getPlan(new URL(req.url).searchParams.get("userId") ?? ""));
}

export async function POST(req: Request) {
  const body = Body.safeParse(await req.json().catch(() => null));
  const user = body.success ? getUser(body.data.userId) : null;
  if (!user) return Response.json({ error: "Usuario no encontrado" }, { status: 404 });
  const plan = await generarPlan(user);
  savePlan(user.id, plan);
  return Response.json(plan);
}
