import { notFound } from "next/navigation";
import { Checkin } from "@/components/Checkin";
import { CHECKIN_MIN } from "@/lib/db";
import { machineById } from "@/lib/seed";

export default async function CheckinPage({ params }: { params: Promise<{ machineId: string }> }) {
  const { machineId } = await params;
  if (!machineById.has(machineId)) notFound();
  return <Checkin machineId={machineId} minutos={CHECKIN_MIN} />;
}
