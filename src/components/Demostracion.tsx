"use client";
import dynamic from "next/dynamic";

const Maniqui3D = dynamic(() => import("./Maniqui3D"), { ssr: false, loading: () => <div className="size-full animate-pulse bg-panel" /> });

/** Vídeo del gimnasio si lo hay; si no, la animación del ejercicio. */
export function Demostracion({ id, nombre, url }: { id: string; nombre: string; url: string | null }) {
  if (url) return <video key={url} className="aspect-video w-full rounded-2xl bg-panel" src={url} controls playsInline muted loop preload="metadata" aria-label={`Vídeo: ${nombre}`} />;
  return (
    <figure>
      <div role="img" aria-label={`Animación: ${nombre}`} className="aspect-[4/3] w-full touch-pan-y overflow-hidden rounded-2xl"><Maniqui3D id={id} /></div>
      <figcaption className="mt-1.5 text-center text-sm text-suave">Arrastra para girar</figcaption>
    </figure>
  );
}
