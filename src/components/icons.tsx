const I = {
  inicio: "M4 11 12 4l8 7v9h-5v-6H9v6H4z",
  qr: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2z",
  perfil: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5c1-4 4-5.5 7.5-5.5s6.5 1.5 7.5 5.5",
  menu: "M3 6h18M3 12h18M3 18h18",
  ajustes: "M4 7h9M19 7h1M4 17h1M11 17h9M16 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM8 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  reserva: "M5 6h14v14H5zM5 10h14M9 3v4M15 3v4M9 15l2 2 4-4",
  pesas: "M4 9v6M7 6v12M17 6v12M20 9v6M7 12h10",
  centro: "M12 3 4 7v10l8 4 8-4V7zM4 7l8 4 8-4M12 11v10",
  casa: "M4 11 12 4l8 7v9H4zM8 13v4M16 13v4M8 15h8",
  hoy: "M6 4h12v17H6zM9 2h6v4H9zM9 11l1 1 2-2M9 16l1 1 2-2M14 11h2M14 16h2",
  plan: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16v4M17 18h4",
  nutricion: "M12 8c-5-3-8 1-7 6 .8 4 3 7 5 7 1 0 1-.5 2-.5s1 .5 2 .5c2 0 4.2-3 5-7 1-5-2-9-7-6zM12 8c0-3 1-4 3-5",
  camara: "M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M12 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM12 9.5v4M8.5 11.5h7M12 13.5 9.5 17M12 13.5l2.5 3.5",
  salud: "M12 20C5 15 3 11.5 4 8c1-3 5.5-4 8 0 2.5-4 7-3 8 0 1 3.5-1 7-8 12zM5 12h4l1.5-3 2.5 5 1.5-2H19",
  candado: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  cerrar: "M6 6l12 12M18 6 6 18",
} as const;
export type Icono = keyof typeof I;
export const Icon = ({ n, className = "size-6" }: { n: Icono; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={I[n]} /></svg>
);
