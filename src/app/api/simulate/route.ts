import { z } from "zod";
import { listMachines, simular } from "@/lib/db";

const Body = z.object({ modo: z.enum(["punta", "vaciar"]) });

export async function POST(req: Request) {
  const body = Body.safeParse(await req.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Datos no válidos" }, { status: 400 });
  simular(body.data.modo);
  return Response.json({ machines: listMachines() });
}
