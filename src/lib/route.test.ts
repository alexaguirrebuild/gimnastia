import assert from "node:assert/strict";
import test from "node:test";
import { ruta } from "./route.ts";
import { gym, machines } from "./seed.ts";

test("hay ruta a todas las máquinas sin atravesar otras", () => {
  for (const m of machines) {
    const p = ruta(gym, machines, m);
    assert.ok(p.length > 2, `${m.id}: sin ruta`);
    for (let i = 1; i < p.length; i++) for (let t = 0; t <= 1; t += 0.05) {
      const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, z = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t;
      for (const o of machines) if (o.id !== m.id && !o.rotacion) assert.ok(Math.abs(x - o.x) > o.ancho / 2 || Math.abs(z - o.z) > o.fondo / 2, `${m.id} atraviesa ${o.id}`);
    }
  }
});
