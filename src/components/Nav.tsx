"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { useApp } from "./AppProvider";
import { Icon, type Icono } from "./icons";
import { IA, NORMALES } from "./secciones";

const TABS: [string, string, Icono][] = [["/", "Inicio", "inicio"], ["/coach", "Coach", "coach"], ["/acceso", "Acceso", "qr"], ["/perfil", "Perfil", "perfil"]];
const SIN_NAV = /^\/(tour|demo|tecnica\/.+|entrenador\/.+)/;

export function Cabecera({ titulo }: { titulo: string }) {
  const menu = useRef<HTMLDialogElement>(null);
  const premium = useApp()?.d.premium;
  const cerrar = () => menu.current?.close();
  return (
    <header className="sticky top-0 z-30 bg-suelo/90 backdrop-blur-md">
      <div className="mx-auto grid h-16 max-w-lg grid-cols-[3rem_1fr_3rem] items-center px-2">
        <button className="grid size-12 place-items-center" aria-label="Abrir el menú" onClick={() => menu.current?.showModal()}><Icon n="menu" className="size-8" /></button>
        <p className="titular text-center text-2xl">{titulo}</p>
        <Link className="grid size-12 place-items-center" aria-label="Configuración" href="/configuracion"><Icon n="ajustes" className="size-7" /></Link>
      </div>
      <dialog ref={menu} onClick={(e) => e.target === e.currentTarget && cerrar()} className="menu m-0 h-dvh max-h-none w-72 bg-panel text-texto backdrop:bg-black/70">
        <nav aria-label="Menú" className="flex h-full flex-col gap-1 overflow-y-auto p-4">
          <button className="grid size-12 place-items-center" aria-label="Cerrar el menú" onClick={cerrar}><Icon n="cerrar" /></button>
          {[...NORMALES, ...IA].map((s) => (
            <Link key={s.href} href={s.href} onClick={cerrar} className={`flex min-h-12 items-center gap-3 rounded-xl px-3 font-semibold active:bg-panel-2 ${s.ia && !premium ? "text-suave" : ""}`}>
              <Icon n={s.icono} />{s.titulo}{s.ia && !premium && <Icon n="candado" className="ml-auto size-5" />}
            </Link>
          ))}
          <Link href="/demo" onClick={cerrar} className="mt-auto flex min-h-12 items-center gap-3 rounded-xl px-3 font-semibold"><Icon n="camara" />Ver la demo en vídeo</Link>
          <Link href="/configuracion" onClick={cerrar} className="flex min-h-12 items-center gap-3 rounded-xl px-3 font-semibold"><Icon n="ajustes" />Configuración</Link>
        </nav>
      </dialog>
    </header>
  );
}

export function Nav() {
  const path = usePathname();
  const sinGuardar = useApp()?.sinGuardar;
  if (SIN_NAV.test(path)) return null;
  return (
    <>
      {sinGuardar && <p role="alert" className="fixed inset-x-0 top-0 z-50 bg-mal px-4 py-2 text-center text-sm font-bold text-suelo">No se puede guardar en este dispositivo: los cambios se perderán al cerrar</p>}
      <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-40 border-t border-linea/60 bg-suelo/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md">
        <ul className="mx-auto flex max-w-lg">
          {TABS.map(([href, label, icono]) => {
            const on = href === "/" ? path === "/" : path.startsWith(href);
            const coach = icono === "coach";
            return (
              <li key={href} className="flex-1">
                <Link href={href} aria-current={on ? "page" : undefined} className={`flex min-h-[4.5rem] flex-col items-center justify-center gap-0.5 text-xs font-semibold transition-colors ${on ? "text-texto" : "text-suave"}`}>
                  {coach
                    ? <span className={`-mt-5 grid size-14 place-items-center rounded-full border-4 border-suelo text-suelo shadow-[0_8px_20px_-6px_rgba(242,180,0,0.6)] transition-transform duration-150 ease-salida active:scale-95 ${on ? "bg-acento" : "bg-acento/90"}`}><Icon n="coach" className="size-7" /></span>
                    : <Icon n={icono} className="size-7" />}
                  <span className={coach ? "text-acento" : ""}>{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
