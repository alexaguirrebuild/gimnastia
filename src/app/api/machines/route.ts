import { listMachines } from "@/lib/db";

export async function GET() {
  return Response.json(listMachines(), { headers: { "Cache-Control": "no-store" } });
}
