"use client";
import { Pagina } from "@/components/ui";

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  return <Pagina titulo="Algo ha fallado" sub="Tu progreso está guardado."><button className="btn-1 w-full" onClick={reset}>Volver a intentarlo</button></Pagina>;
}
