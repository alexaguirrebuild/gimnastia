"use client";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { Plano } from "@/components/HeatMap";
import { gym } from "@/lib/seed";

const VENTAJAS = [
  ["Un plan con las máquinas de aquí", "Entrenamiento y comida según tu objetivo. Nada que este gimnasio no tenga."],
  ["Te llevamos hasta la máquina", "Mapa 3D con la ruta desde la entrada."],
  ["Sin esperas", "Si tu máquina está ocupada, te damos una alternativa libre al momento."],
  ["Tu técnica, corregida", "La cámara cuenta repeticiones y te avisa de los errores. El vídeo no sale de tu móvil."],
] as const;

export default function Home() {
  const { machines, listo, users, setUserId } = useApp();
  const lista = [...machines.values()];
  const libres = lista.filter((m) => m.estado === "libre").length;
  const lucia = users.find((u) => u.id === "lucia");
  return (
    <main className="mx-auto max-w-lg px-4 pt-8 pb-12">
      <p className="font-bold text-disco">{gym.nombre} Premium</p>
      <h1 className="mt-2 text-5xl leading-[1.02] font-extrabold">El entrenador que conoce tu gimnasio</h1>
      <p className="mt-4 text-lg text-suave">Sabe qué máquinas hay, dónde están y cuáles están libres ahora mismo.</p>
      <div className="mt-6 grid gap-3">
        <Link href="/perfil?nuevo=1" className="btn-1 text-lg">Crear mi plan</Link>
        {lucia && <Link href="/hoy" className="btn-2" onClick={() => setUserId("lucia")}>Entrar como Lucía (demo)</Link>}
      </div>
      <section className="card mt-8">
        <h2 className="mb-3 text-lg font-bold">{listo ? `${libres} de ${lista.length} máquinas libres ahora` : "Consultando la sala…"}</h2>
        <Plano machines={lista} label="Plano del gimnasio con las máquinas libres y ocupadas" color={(m) => (m.estado === "libre" ? "#35c46b" : "#ff5a4f")} titulo={(m) => `${m.nombre}: ${m.estado}`} />
        <p className="mt-2 flex gap-4 text-sm text-suave"><span><span className="text-libre" aria-hidden>■</span> Libre</span><span><span className="text-ocupada" aria-hidden>■</span> Ocupada</span></p>
      </section>
      <ul className="mt-8 divide-y divide-linea">
        {VENTAJAS.map(([t, d]) => <li key={t} className="py-4"><h2 className="text-xl font-bold">{t}</h2><p className="mt-1 text-suave">{d}</p></li>)}
      </ul>
      <p className="mt-6 text-sm text-suave">Los planes son orientativos y no sustituyen a un profesional sanitario.</p>
    </main>
  );
}
