import type { Icono } from "./icons";

export interface Seccion { href: string; titulo: string; icono: Icono; figura: [id: string, fase: "a" | "b"]; ia: boolean }

export const NORMALES: Seccion[] = [
  { href: "/reservas", titulo: "Reserva", icono: "reserva", figura: ["zancadas", "b"], ia: false },
  { href: "/entrenamientos", titulo: "Entrenamientos", icono: "pesas", figura: ["sentadilla-barra", "b"], ia: false },
  { href: "/mapa", titulo: "Gimnasio 3D", icono: "centro", figura: ["remo-trx", "b"], ia: false },
  { href: "/entrenamientos?casa=1", titulo: "Home Fitness", icono: "casa", figura: ["flexiones", "a"], ia: false },
];
export const IA: Seccion[] = [
  { href: "/hoy", titulo: "Entreno guiado", icono: "hoy", figura: ["swing", "b"], ia: true },
  { href: "/plan", titulo: "Plan con IA", icono: "plan", figura: ["press-hombro", "b"], ia: true },
  { href: "/nutricion", titulo: "Nutrición IA", icono: "nutricion", figura: ["curl-biceps", "b"], ia: true },
  { href: "/tecnica", titulo: "Técnica en vivo", icono: "camara", figura: ["sentadilla-libre", "b"], ia: true },
  { href: "/salud", titulo: "Salud y reloj", icono: "salud", figura: ["cinta-inclinada", "a"], ia: true },
];
