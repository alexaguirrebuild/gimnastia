import assert from "node:assert/strict";
import test from "node:test";
import { crearAnalizador, type Muestra } from "./pose.ts";
import { comparar, DatasetSchema, entrenar, PUNTOS, remuestrear } from "./referencia.ts";

const rep = (min: number, tronco: number, n = 40): Muestra[] => Array.from({ length: n }, (_, i) => [160 - (160 - min) * Math.sin((Math.PI * i) / (n - 1)), 150 - 60 * Math.sin((Math.PI * i) / (n - 1)), tronco]);

test("remuestrea a longitud fija conservando los extremos", () => {
  for (const n of [1, 2, 17, 90]) { const r = remuestrear(rep(80, 20, Math.max(n, 2))); assert.equal(r.length, PUNTOS); assert.equal(r[0][0], 160); }
});
test("no hay modelo sin repeticiones suficientes; con ellas, distingue buena y mala técnica", () => {
  const buenas = [78, 80, 82, 84, 79, 81].map((m, i) => remuestrear(rep(m, 20 + i)));
  assert.equal(entrenar(buenas.slice(0, 4)), null);
  const modelo = entrenar(buenas)!;
  const bien = comparar("sentadilla", modelo, rep(81, 22)), mal = comparar("sentadilla", modelo, rep(120, 55));
  assert.ok(bien.nota >= 95 && bien.detalle === null, JSON.stringify(bien));
  assert.ok(mal.nota < 70 && /\d+° más que la referencia/.test(mal.detalle!), JSON.stringify(mal));
  assert.ok(DatasetSchema.safeParse({ sentadilla: buenas, curl: [] }).success);
});
test("el analizador sin puntos no entrega repeticiones", () => assert.equal(crearAnalizador("curl").procesar([], 1).rep, null));
