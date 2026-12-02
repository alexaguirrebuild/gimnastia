import { z } from "zod";
import { deletePlan, listUsers, saveUser } from "@/lib/db";
import { ProfileSchema } from "@/lib/profile";

const Body = ProfileSchema.extend({ id: z.string().optional() });

export async function GET() {
  return Response.json(listUsers());
}

export async function POST(req: Request) {
  const body = Body.safeParse(await req.json().catch(() => null));
  if (!body.success) return Response.json({ error: body.error.issues[0].message }, { status: 400 });
  const user = { ...body.data, id: body.data.id ?? crypto.randomUUID() };
  saveUser(user);
  deletePlan(user.id); // el plan anterior ya no vale para el perfil nuevo
  return Response.json(user);
}
