"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";
import { planLocal } from "@/lib/plan";
import { demoUsers, gym } from "@/lib/seed";
import { useApp } from "./AppProvider";

/** Id del socio que crea cada visitante con su nombre. El perfil base es el de la demo (principiante, 3 días). */
export const SOCIO = "socio";
const MAX = 24;
const limpiar = (s: string) => s.replace(/\s+/g, " ").trim().slice(0, MAX);

/**
 * Lo primero que ve quien entra por el QR: probar la app con su nombre o ver la demo en vídeo.
 * Tapa toda la app hasta que pasa; en /demo no sale para que el vídeo se vea limpio.
 */
export function Bienvenida() {
  const app = useApp();
  const path = usePathname();
  const router = useRouter();
  const [paso, setPaso] = useState<"inicio" | "nombre" | "pase">("inicio");
  const [nombre, setNombre] = useState("");
  const [error, setError] = useState("");
  if (!app || app.d.bienvenida || path.startsWith("/demo") || path.startsWith("/tour")) return null;
  const { user, actualizar } = app;

  function crear(e: React.FormEvent) {
    e.preventDefault();
    const n = limpiar(nombre);
    if (n.length < 2) return setError("Escribe tu nombre (mínimo 2 letras).");
    const u = { ...demoUsers[0], id: SOCIO, nombre: n };
    actualizar((x) => ({ users: [u, ...x.users.filter((y) => y.id !== SOCIO)], userId: SOCIO, planes: { ...x.planes, [SOCIO]: planLocal(u) }, sesiones: { ...x.sesiones, [SOCIO]: { dia: 0, idx: 0 } } }));
    setPaso("pase");
  }
  function entrar() {
    actualizar(() => ({ bienvenida: true }));
    router.push("/");
  }

  return (
    <div role="dialog" aria-modal="true" aria-label="Bienvenida a GimnastIA" className="fixed inset-0 z-[60] overflow-y-auto bg-suelo">
      <div className="mx-auto flex min-h-dvh max-w-lg flex-col px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(2.5rem,env(safe-area-inset-top))]">
        <p className="titular text-2xl">GIMNAST<span className="text-acento">IA</span></p>

        {paso === "inicio" && (
          <div className="entra flex flex-1 flex-col">
            <h1 className="titular mt-auto text-6xl leading-[0.9]">Tu gimnasio, <span className="text-acento">en el bolsillo</span></h1>
            <p className="mt-4 text-lg text-suave">Un plan con las máquinas de tu sala, un coach que te enseña cada máquina en 3D y te corrige la técnica con la cámara.</p>
            <div className="mt-8 grid gap-3">
              <button className="btn-1 min-h-14 text-lg" onClick={() => setPaso("nombre")}>Probar la app</button>
              <Link href="/demo" className="btn-2 min-h-14 text-lg">Ver la demo en vídeo · 1 min</Link>
            </div>
            <p className="mt-4 text-center text-xs text-suave">Prototipo para el hackathon AI BOOST. Tus datos se quedan en este móvil.</p>
          </div>
        )}

        {paso === "nombre" && (
          <form onSubmit={crear} className="entra flex flex-1 flex-col" noValidate>
            <h1 className="titular mt-auto text-5xl leading-[0.95]">¿Cómo te llamas?</h1>
            <p className="mt-3 text-suave">Te hacemos la rutina de hoy a tu nombre, con las máquinas del {gym.nombre}.</p>
            <label className="mt-6 block text-sm font-semibold text-suave" htmlFor="nombre">Tu nombre</label>
            <input id="nombre" className="campo mt-2 min-h-14 text-xl" autoFocus autoComplete="given-name" enterKeyHint="go" maxLength={MAX} value={nombre}
              onChange={(e) => { setNombre(e.target.value); setError(""); }} aria-invalid={!!error} aria-describedby={error ? "nombre-error" : undefined} placeholder="Ej.: Javi" />
            {error && <p id="nombre-error" role="alert" className="mt-2 text-sm font-semibold text-mal">{error}</p>}
            <div className="mt-6 grid gap-3">
              <button type="submit" className="btn-1 min-h-14 text-lg">Crear mi rutina</button>
              <button type="button" className="btn-2 min-h-12" onClick={() => setPaso("inicio")}>Atrás</button>
            </div>
          </form>
        )}

        {paso === "pase" && (
          <div className="entra flex flex-1 flex-col">
            <h1 className="titular mt-6 text-5xl leading-[0.95]">Listo, <span className="text-acento">{user.nombre}</span></h1>
            <p className="mt-2 text-suave">Este es tu pase del gimnasio y tu rutina de hoy ya está hecha.</p>
            <div className="card mt-6 space-y-4 py-7 text-center">
              <p className="text-2xl font-extrabold">{user.nombre}</p>
              <div className="inline-block rounded-2xl bg-white p-4"><QRCodeSVG value={`${gym.id}:${user.id}`} size={200} /></div>
              <p className="text-sm text-suave">Pase de demostración: todavía no abre los tornos.</p>
            </div>
            <div className="mt-auto grid gap-3 pt-6">
              <button className="btn-1 min-h-14 text-lg" onClick={entrar}>Ver mi rutina</button>
              <Link href="/demo" className="btn-2 min-h-12">Ver la demo en vídeo</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
