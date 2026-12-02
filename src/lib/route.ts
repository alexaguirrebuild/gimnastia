import type { Gym, MachineBase } from "./types.ts";

const CELDA = 0.5;
const MARGEN = 0.25;
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]] as const;

/** Ruta por el suelo desde la entrada hasta la máquina, esquivando el resto. Puntos [x, z]. */
export function ruta(gym: Gym, machines: MachineBase[], destino: MachineBase): [number, number][] {
  const cols = Math.round(gym.ancho / CELDA), filas = Math.round(gym.fondo / CELDA);
  const celda = (x: number, z: number) => Math.min(cols - 1, Math.max(0, Math.floor((x + gym.ancho / 2) / CELDA))) + cols * Math.min(filas - 1, Math.max(0, Math.floor((z + gym.fondo / 2) / CELDA)));
  const centro = (c: number): [number, number] => [((c % cols) + 0.5) * CELDA - gym.ancho / 2, (Math.floor(c / cols) + 0.5) * CELDA - gym.fondo / 2];
  const libre = (c: number) => {
    const [x, z] = centro(c);
    return machines.every((m) => {
      if (m.id === destino.id) return true;
      const girada = Math.abs(Math.sin(m.rotacion)) > 0.5;
      const w = girada ? m.fondo : m.ancho, d = girada ? m.ancho : m.fondo;
      return Math.abs(x - m.x) > w / 2 + MARGEN || Math.abs(z - m.z) > d / 2 + MARGEN;
    });
  };
  const vecino = (c: number, [dx, dz]: readonly [number, number]) => {
    const x = (c % cols) + dx, z = Math.floor(c / cols) + dz;
    return x < 0 || z < 0 || x >= cols || z >= filas ? -1 : x + cols * z;
  };

  const meta = celda(destino.x, destino.z);
  const dist = new Map([[meta, 0]]);
  for (const c of dist.keys()) for (const d of DIRS) { // el Map se recorre en orden de inserción: es la cola del BFS
    const v = vecino(c, d);
    if (v >= 0 && !dist.has(v) && libre(v)) dist.set(v, dist.get(c)! + 1);
  }

  let c = celda(gym.entrada.x, gym.entrada.z);
  const puntos: [number, number][] = [[gym.entrada.x, gym.entrada.z]];
  if (!dist.has(c)) return [...puntos, [destino.x, destino.z]];
  let dir: (typeof DIRS)[number] | null = null;
  while (c !== meta) {
    const mejora = (d: (typeof DIRS)[number]) => { const v = vecino(c, d); return dist.get(v) === dist.get(c)! - 1; };
    const sig: (typeof DIRS)[number] = dir && mejora(dir) ? dir : DIRS.find(mejora)!;
    if (sig !== dir) puntos.push(centro(c));
    dir = sig;
    c = vecino(c, sig);
  }
  return [...puntos, [destino.x, destino.z]];
}
