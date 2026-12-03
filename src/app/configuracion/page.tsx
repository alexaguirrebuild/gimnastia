"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useApp } from "@/components/AppProvider";
import { Cargando, Pagina } from "@/components/ui";

export default function ConfiguracionPage() {
  const app = useApp();
  const [origen, setOrigen] = useState("");
  const [copiado, setCopiado] = useState(false);
  useEffect(() => setOrigen(location.origin), []);
  if (!app) return <Pagina titulo="Configuración"><Cargando /></Pagina>;
  const { d, user, actualizar } = app;
  const codigo = `<iframe src="${origen}/tour" title="Recorrido 3D del gimnasio" width="100%" height="640" style="border:0" loading="lazy"></iframe>`;
  return (
    <Pagina titulo="Configuración">
      <section className="card space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div><h2 className="text-xl font-bold">Plan Premium</h2><p className="text-sm text-suave">{d.premium ? "Funciones con IA activadas." : "Estás en el plan normal."}</p></div>
          <button role="switch" aria-checked={d.premium} aria-label="Plan Premium" onClick={() => actualizar((x) => ({ premium: !x.premium }))} className={`flex h-9 w-16 shrink-0 rounded-full p-1 transition-colors ${d.premium ? "bg-acento" : "bg-linea"}`}>
            <span className={`size-7 rounded-full bg-white transition-transform duration-200 ease-salida ${d.premium ? "translate-x-7" : ""}`} />
          </button>
        </div>
        <p className="text-sm text-suave">En el prototipo se activa sin pago.</p>
      </section>
      <section className="card space-y-3">
        <h2 className="text-xl font-bold">Cuenta</h2>
        <label className="block text-sm font-semibold text-suave">Usuario de la demo
          <select className="campo mt-2" value={user.id} onChange={(e) => actualizar(() => ({ userId: e.target.value }))}>{d.users.map((u) => <option key={u.id} value={u.id}>{u.nombre} ({u.nivel})</option>)}</select>
        </label>
        <Link href="/perfil" className="btn-2 w-full">Editar mi perfil</Link>
        <button className="btn-2 w-full" onClick={() => actualizar(() => ({ bienvenida: false }))}>Volver a la bienvenida</button>
        <p className="text-sm text-suave">Tus datos se guardan solo en este dispositivo.</p>
      </section>
      <section className="card space-y-3">
        <h2 className="text-xl font-bold">Para el gimnasio</h2>
        <p className="text-sm text-suave">Pega este código en la web del gimnasio para enseñar la sala en 3D.</p>
        <textarea readOnly aria-label="Código para la web" className="campo h-28 font-mono text-xs" value={codigo} onFocus={(e) => e.target.select()} />
        <div className="flex gap-3">
          <button className="btn-2 flex-1" onClick={() => navigator.clipboard.writeText(codigo).then(() => setCopiado(true), () => setCopiado(false))}>{copiado ? "Copiado" : "Copiar código"}</button>
          <Link href="/tour" className="btn-2 flex-1">Ver recorrido</Link>
        </div>
        <Link href="/entrenador" className="btn-2 w-full">Entrenar la técnica de referencia</Link>
      </section>
    </Pagina>
  );
}
