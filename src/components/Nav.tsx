"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { useApp } from "./AppProvider";
import { Icon, type Icono } from "./icons";
import { IA, NORMALES } from "./secciones";

const TABS: [string, string, Icono][] = [["/", "Inicio", "inicio"], ["/acceso", "Acceso", "qr"], ["/perfil", "Perfil", "perfil"]];
const SIN_NAV = /^\/(tour|tecnica\/.+|entrenador\/.+)/;

export function Cabecera({ titulo }: { titulo: string }) {
  const menu = useRef<HTMLDialogElement>(null);
  const premium = useApp()?.d.premium;
  const cerrar = () => menu.current?.close();
  return (
    <header className="sticky top-0 z-30 bg-suelo/95">
      <div className="mx-auto grid h-16 max-w-lg grid-cols-[3rem_1fr_3rem] items-center px-2">
        <button className="grid size-12 place-items-center" aria-label="Abrir el menú" onClick={() => menu.current?.showModal()}><Icon n="menu" className="size-8" /></button>
        <p className="text-center text-lg font-semibold uppercase">{titulo}</p>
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
          <Link href="/configuracion" onClick={cerrar} className="mt-auto flex min-h-12 items-center gap-3 rounded-xl px-3 font-semibold"><Icon n="ajustes" />Configuración</Link>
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
      <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-40 bg-suelo pb-[env(safe-area-inset-bottom)]">
        <ul className="mx-auto flex max-w-lg">
          {TABS.map(([href, label, icono]) => {
            const on = path === href;
            return (
              <li key={href} className="flex-1">
                <Link href={href} aria-label={label} aria-current={on ? "page" : undefined} className={`flex min-h-16 items-center justify-center transition-colors ${icono === "qr" ? "text-acento" : on ? "text-texto" : "text-suave"}`}><Icon n={icono} className="size-8" /></Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
