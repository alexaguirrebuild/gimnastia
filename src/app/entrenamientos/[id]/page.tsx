import Link from "next/link";
import { notFound } from "next/navigation";
import { FichaEjercicio } from "@/components/FichaEjercicio";
import { Pagina } from "@/components/ui";
import { exerciseById } from "@/lib/seed";

export default async function EjercicioPage({ params }: { params: Promise<{ id: string }> }) {
  const ex = exerciseById.get((await params).id);
  if (!ex) notFound();
  return (
    <Pagina titulo={ex.nombre} corto="Ejercicio" sub={ex.musculos.join(", ")}>
      <FichaEjercicio ex={ex} />
      {ex.machineId && <Link href={`/mapa?m=${ex.machineId}`} className="btn-2 w-full">Ver la máquina en 3D</Link>}
      <Link href="/entrenamientos" className="btn w-full text-suave">Todos los ejercicios</Link>
    </Pagina>
  );
}
