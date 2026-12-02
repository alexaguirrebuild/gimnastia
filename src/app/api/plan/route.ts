import { getPlan } from "@/lib/db";

export async function GET(req: Request) {
  return Response.json(getPlan(new URL(req.url).searchParams.get("userId") ?? ""));
}
