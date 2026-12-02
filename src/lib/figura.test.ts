import assert from "node:assert/strict";
import test from "node:test";
import { ANIMACIONES, articulaciones, interpolar } from "./figura.ts";
import { crearAnalizador, type Punto } from "./pose.ts";
import { exercises } from "./seed.ts";

/** Puntos de MediaPipe (y hacia abajo) a partir del maniquí. */
function comoPose(id: string, k: number) {
  const j = articulaciones(interpolar(ANIMACIONES[id].a, ANIMACIONES[id].b, k));
  const p = Array.from({ length: 33 }, (): Punto => ({ x: 0, y: 0, z: 0, visibility: 1 }));
  const pon = (i: number, pares: number[][]) => pares.forEach(([x, y, z], l) => { p[i + l] = { x, y: -y, z: -z, visibility: 1 }; });
  pon(11, j.hombro); pon(13, j.codo); pon(15, j.mano); pon(23, j.cadera); pon(25, j.rodilla); pon(27, j.tobillo);
  return p;
}

test("todos los ejercicios tienen animación y nadie se hunde en el suelo", () => {
  for (const e of exercises) {
    assert.ok(ANIMACIONES[e.id], e.id);
    for (let k = 0; k <= 1; k += 0.1) {
      const j = articulaciones(interpolar(ANIMACIONES[e.id].a, ANIMACIONES[e.id].b, k));
      for (const [n, v] of Object.entries(j)) for (const q of (Array.isArray(v[0]) ? v : [v]) as number[][]) assert.ok(q[1] > -0.1, `${e.id} ${n} y=${q[1].toFixed(2)} k=${k.toFixed(1)}`);
    }
  }
});

test("las animaciones enseñan técnica válida para el propio analizador", () => {
  for (const e of exercises) if (e.analisis) {
    const a = crearAnalizador(e.analisis);
    let t = 0, r;
    for (let rep = 0; rep < 2; rep++) for (let i = 0; i <= 80; i++) r = a.procesar(comoPose(e.id, i <= 30 ? i / 30 : i <= 60 ? 2 - i / 30 : 0), (t += 33));
    assert.deepEqual([r!.total, r!.validas, r!.errores], [2, 2, {}], e.id);
  }
});
