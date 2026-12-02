import Link from "next/link";
import { Silueta } from "@/components/Silueta";
import { Pagina, SoloPremium } from "@/components/ui";
import { ANIMACIONES } from "@/lib/figura";
import { exercises } from "@/lib/seed";

export default function TecnicaLista() {
  return (
    <SoloPremium titulo="Técnica en vivo">
      <Pagina titulo="Técnica en vivo" sub="Elige un ejercicio y colócate delante de la cámara.">
        <ul className="grid grid-cols-2 gap-3">
          {exercises.filter((e) => e.analisis).map((e) => (
            <li key={e.id}><Link href={`/tecnica/${e.id}`} className="card flex h-full flex-col gap-2"><Silueta postura={ANIMACIONES[e.id].b} className="mx-auto h-28 text-acento" /><span className="font-semibold">{e.nombre}</span></Link></li>
          ))}
        </ul>
      </Pagina>
    </SoloPremium>
  );
}
