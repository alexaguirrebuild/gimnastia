"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "./AppProvider";

const TABS = [
  ["/hoy", "Hoy", "M4 9v6M8 6v12M16 6v12M20 9v6M8 12h8"],
  ["/plan", "Plan", "M5 4h14v16H5zM9 9h6M9 13h6M9 17h3"],
  ["/mapa", "Mapa", "M9 4 3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5zM9 4v13.5M15 6.5V20"],
  ["/perfil", "Perfil", "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20.5c1.5-4 4.5-5.5 8-5.5s6.5 1.5 8 5.5"],
] as const;

export function Nav() {
  const path = usePathname();
  const { sinConexion } = useApp();
  if (!TABS.some(([href]) => path.startsWith(href))) return null;
  return (
    <>
      {sinConexion && <p role="status" className="fixed inset-x-0 top-0 z-50 bg-ocupada px-4 py-2 text-center text-sm font-bold text-suelo">Sin conexión: el estado de las máquinas puede no estar al día</p>}
      <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-40 border-t border-linea bg-panel pb-[env(safe-area-inset-bottom)]">
        <ul className="mx-auto flex max-w-lg">
          {TABS.map(([href, label, d]) => {
            const on = path.startsWith(href);
            return (
              <li key={href} className="flex-1">
                <Link href={href} aria-current={on ? "page" : undefined} className={`flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold transition-colors ${on ? "text-disco" : "text-suave"}`}>
                  <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
