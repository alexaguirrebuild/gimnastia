import { Demostracion } from "./Demostracion";
import type { Exercise } from "@/lib/types";

export const FichaEjercicio = ({ ex }: { ex: Exercise }) => (
  <>
    <Demostracion id={ex.id} nombre={ex.nombre} url={ex.videoUrl} />
    <section className="card">
      <h3 className="font-bold">Cómo se hace</h3>
      <ol className="mt-2 list-decimal space-y-1.5 pl-5">{ex.pasos.map((p) => <li key={p}>{p}</li>)}</ol>
      <h3 className="mt-4 font-bold">Errores comunes</h3>
      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-suave">{ex.errores.map((p) => <li key={p}>{p}</li>)}</ul>
    </section>
  </>
);
