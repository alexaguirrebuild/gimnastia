"use client";
import { use, useState } from "react";
import { useApp } from "@/components/AppProvider";
import { ProfileForm } from "@/components/ProfileForm";
import { Cargando, Pagina } from "@/components/ui";

export default function PerfilPage({ searchParams }: { searchParams: Promise<{ editar?: string }> }) {
  const { editar } = use(searchParams);
  const app = useApp();
  const [form, setForm] = useState<"nuevo" | "editar" | null>(editar ? "editar" : null);

  if (!app) return <Pagina titulo="Perfil"><Cargando /></Pagina>;
  const { user, d } = app;
  if (form) return <Pagina titulo={form === "nuevo" ? "Nuevo socio" : "Editar perfil"}><ProfileForm inicial={form === "editar" ? user : null} onCancel={() => setForm(null)} /></Pagina>;

  const datos: [string, string][] = [
    ["Objetivo", user.objetivo], ["Nivel", user.nivel], ["Entrena", `${user.dias} días · ${user.minutos} min`],
    ["Edad", `${user.edad} años`], ["Altura y peso", `${user.altura} cm · ${user.peso} kg`], ["Limitaciones", user.lesiones || "Ninguna"],
    ["Dieta", user.dieta], ["Alergias", [...user.alergias, user.otrasAlergias].filter(Boolean).join(", ") || "Ninguna"],
  ];
  return (
    <Pagina titulo={user.nombre} corto="Perfil" sub={d.premium ? "Socio Premium" : "Plan normal"}>
      <dl className="card divide-y divide-linea">
        {datos.map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-2.5 first:pt-0 last:pb-0"><dt className="text-suave">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>)}
      </dl>
      <button className="btn-2 w-full" onClick={() => setForm("editar")}>Editar perfil</button>
      <button className="btn-1 w-full" onClick={() => setForm("nuevo")}>Alta de un nuevo socio</button>
    </Pagina>
  );
}
