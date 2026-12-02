import { notFound } from "next/navigation";
import { PoseCoach } from "@/components/PoseCoach";
import { SoloPremium } from "@/components/ui";
import { exerciseById } from "@/lib/seed";

export default async function TecnicaPage({ params }: { params: Promise<{ id: string }> }) {
  const ex = exerciseById.get((await params).id);
  if (!ex?.analisis) notFound();
  return <SoloPremium titulo="Técnica en vivo"><PoseCoach nombre={ex.nombre} tipo={ex.analisis} /></SoloPremium>;
}
