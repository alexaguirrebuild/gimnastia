"use client";
import { useApp } from "@/components/AppProvider";
import { Aviso, Cargando, Pagina } from "@/components/ui";
import { CLASES } from "@/lib/clases";

export default function ReservasPage() {
  const app = useApp();
  if (!app) return <Pagina titulo="Reserva"><Cargando /></Pagina>;
  const { d, user, actualizar } = app;
  const mias = d.reservas[user.id] ?? [];
  const cambiar = (id: string) => actualizar((x) => {
    const r = x.reservas[user.id] ?? [];
    return { reservas: { ...x.reservas, [user.id]: r.includes(id) ? r.filter((c) => c !== id) : [...r, id] } };
  });
  return (
    <Pagina titulo="Reserva">
      <ul className="space-y-3">
        {CLASES.map((c) => {
          const on = mias.includes(c.id);
          return (
            <li key={c.id} className="card flex items-center gap-4">
              <p className="text-xl font-extrabold tabular-nums">{c.hora}</p>
              <div className="min-w-0 flex-1"><p className="font-semibold">{c.nombre}</p><p className="text-sm text-suave">{c.sala} · {c.min} min</p></div>
              <button className={on ? "btn-2" : "btn-1"} aria-label={`${on ? "Cancelar" : "Reservar"} ${c.nombre}`} onClick={() => cambiar(c.id)}>{on ? "Cancelar" : "Reservar"}</button>
            </li>
          );
        })}
      </ul>
      <Aviso>Horario de ejemplo. Falta conectarlo al programa de reservas del gimnasio.</Aviso>
    </Pagina>
  );
}
