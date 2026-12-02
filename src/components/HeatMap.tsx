import { gym } from "@/lib/seed";
import type { Machine } from "@/lib/types";

// Rampa secuencial de un solo tono: más claro = más uso.
const RAMPA = ["#4a3c14", "#75591a", "#a37b1f", "#d3a128", "#ffcf4d"];

export function Plano({ machines, label, color, titulo }: { machines: Machine[]; label: string; color: (m: Machine) => string; titulo: (m: Machine) => string }) {
  return (
    <svg viewBox={`${-gym.ancho / 2} ${-gym.fondo / 2} ${gym.ancho} ${gym.fondo}`} className="w-full rounded-xl bg-suelo" role="img" aria-label={label}>
      {gym.zonas.map((z) => (
        <g key={z.id}>
          <rect x={z.x - z.ancho / 2} y={z.z - z.fondo / 2} width={z.ancho} height={z.fondo} rx="0.3" className="fill-panel-2" />
          <text x={z.x} y={z.z + 0.2} textAnchor="middle" fontSize="0.6" className="fill-suave">{z.nombre}</text>
        </g>
      ))}
      {machines.map((m) => (
        <g key={m.id} tabIndex={0} className="group outline-none">
          <title>{titulo(m)}</title>
          <rect x={m.x - m.ancho / 2} y={m.z - m.fondo / 2} width={m.ancho} height={m.fondo} rx="0.15" fill={color(m)} transform={`rotate(${(-m.rotacion * 180) / Math.PI} ${m.x} ${m.z})`} className="stroke-transparent stroke-[0.12] group-hover:stroke-texto group-focus-visible:stroke-texto" />
        </g>
      ))}
    </svg>
  );
}

export function HeatMap({ machines }: { machines: Machine[] }) {
  const usos = machines.map((m) => m.usos);
  const min = Math.min(...usos), max = Math.max(...usos);
  const color = (u: number) => RAMPA[max === min ? 0 : Math.min(4, Math.floor(((u - min) / (max - min)) * 5))];
  return (
    <figure>
      <Plano machines={machines} label="Plano del gimnasio con el uso de cada máquina" color={(m) => color(m.usos)} titulo={(m) => `${m.nombre}: ${m.usos} usos`} />
      <figcaption className="mt-2 flex items-center gap-2 text-xs text-suave">
        Menos uso ({min})<span className="flex gap-0.5" aria-hidden>{RAMPA.map((c) => <span key={c} className="h-3 w-6" style={{ background: c }} />)}</span>Más uso ({max})
      </figcaption>
    </figure>
  );
}
