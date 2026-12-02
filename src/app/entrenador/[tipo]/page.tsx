import { notFound } from "next/navigation";
import { PoseCoach } from "@/components/PoseCoach";

export default async function GrabarPage({ params }: { params: Promise<{ tipo: string }> }) {
  const { tipo } = await params;
  if (tipo !== "sentadilla" && tipo !== "curl") notFound();
  return <PoseCoach nombre={tipo === "curl" ? "Curl de bíceps" : "Sentadilla"} tipo={tipo} grabar />;
}
