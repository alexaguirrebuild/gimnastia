"use client";
import { QRCodeSVG } from "qrcode.react";
import { useApp } from "@/components/AppProvider";
import { Cargando, Pagina } from "@/components/ui";
import { gym } from "@/lib/seed";

export default function AccesoPage() {
  const app = useApp();
  if (!app) return <Pagina titulo="Acceso"><Cargando /></Pagina>;
  return (
    <Pagina titulo="Acceso">
      <div className="card space-y-4 py-8 text-center">
        <p className="text-2xl font-extrabold">{app.user.nombre}</p>
        <div className="inline-block rounded-2xl bg-white p-5"><QRCodeSVG value={`${gym.id}:${app.user.id}`} size={220} /></div>
        <p className="text-sm text-suave">Código de demostración: todavía no abre los tornos.</p>
      </div>
    </Pagina>
  );
}
