import assert from "node:assert/strict";
import test from "node:test";
import { crearAnalizador, errorPrincipal, type Lectura, type Punto } from "./pose.ts";

const rad = (g: number) => (g * Math.PI) / 180;
const vacio = () => Array.from({ length: 33 }, (): Punto => ({ x: 0, y: 0, z: 0, visibility: 1 }));

/** Figura de frente. `flex` = flexión de rodilla; el muslo gira 0.6·flex y la tibia 0.4·flex en profundidad (z). */
function cuerpo(flex: number, { tronco = 20, rodillas = 1 } = {}) {
  const p = vacio();
  for (const [i, s] of [[0, 1], [1, -1]] as const) {
    const tobillo = { x: 0.15 * s, y: 0.8, z: 0 };
    const rodilla = { x: 0.15 * s * rodillas, y: 0.8 - 0.4 * Math.cos(rad(flex * 0.4)), z: -0.4 * Math.sin(rad(flex * 0.4)) };
    const cadera = { x: 0.13 * s, y: rodilla.y - 0.4 * Math.cos(rad(flex * 0.6)), z: rodilla.z + 0.4 * Math.sin(rad(flex * 0.6)) };
    p[27 + i] = { ...tobillo, visibility: 1 }; p[25 + i] = { ...rodilla, visibility: 1 }; p[23 + i] = { ...cadera, visibility: 1 };
    p[11 + i] = { x: 0.2 * s, y: cadera.y - 0.5 * Math.cos(rad(tronco)), z: cadera.z - 0.5 * Math.sin(rad(tronco)), visibility: 1 };
  }
  return p;
}
function brazo(flexAng: number, codo = 5) {
  const p = vacio();
  p[12].visibility = 0; // solo el izquierdo
  p[11] = { x: 0.2, y: -0.5, z: 0, visibility: 1 };
  p[23] = { x: 0.2, y: 0, z: 0, visibility: 1 };
  p[13] = { x: 0.2, y: -0.5 + 0.3 * Math.cos(rad(codo)), z: -0.3 * Math.sin(rad(codo)), visibility: 1 };
  const dir = rad(codo + 180 - flexAng);
  p[15] = { x: 0.2, y: p[13].y + 0.25 * Math.cos(dir), z: p[13].z - 0.25 * Math.sin(dir), visibility: 1 };
  return p;
}
/** Recorre de→a→de en `n` fotogramas por tramo. */
function* rep(de: number, a: number, n = 20) {
  for (let i = 0; i <= n; i++) yield de + ((a - de) * i) / n;
  for (let i = 0; i <= n; i++) yield a + ((de - a) * i) / n;
  for (let i = 0; i < 10; i++) yield de;
}
function correr(tipo: "sentadilla" | "curl", frames: Iterable<Punto[]>) {
  const a = crearAnalizador(tipo);
  let t = 0; let r!: Lectura; const mensajes = new Set<string>();
  for (const f of frames) { r = a.procesar(f, (t += 33)); mensajes.add(r.mensaje); }
  return { ...r, mensajes };
}
const sentadillas = (flex: number, n: number, o = {}) => Array.from({ length: n }, () => [...rep(5, flex)].map((f) => cuerpo(f, o))).flat();
const curls = (arriba: number, n: number, codo = 5, abajo = 170) => Array.from({ length: n }, () => [...rep(abajo, arriba)].map((x) => brazo(x, codo))).flat();

test("sentadilla: cuenta y valida repeticiones profundas", () => {
  const r = correr("sentadilla", sentadillas(140, 3));
  assert.deepEqual([r.total, r.validas, r.errores], [3, 3, {}]);
  assert.ok(r.mensajes.has("Buena rep ✅"));
});
test("sentadilla: corta, rodillas hacia dentro y tronco caído", () => {
  const corta = correr("sentadilla", sentadillas(90, 2));
  assert.deepEqual([corta.total, corta.validas, errorPrincipal(corta.errores)], [2, 0, "profundidad"]);
  assert.ok(corta.mensajes.has("¡Baja más!"));
  assert.equal(errorPrincipal(correr("sentadilla", sentadillas(140, 2, { rodillas: 0.5 })).errores), "rodillas");
  assert.equal(errorPrincipal(correr("sentadilla", sentadillas(140, 2, { tronco: 65 })).errores), "tronco");
});
test("sentadilla: un gesto pequeño o un cuerpo no visible no cuentan", () => {
  assert.equal(correr("sentadilla", sentadillas(45, 3)).total, 0);
  const oculto = correr("sentadilla", sentadillas(140, 2).map((p) => p.map((x) => ({ ...x, visibility: 0.1 }))));
  assert.deepEqual([oculto.total, oculto.visible], [0, false]);
});
test("curl: rango completo, medio recorrido, codo adelantado y sin estirar", () => {
  const bien = correr("curl", curls(40, 3));
  assert.deepEqual([bien.total, bien.validas], [3, 3]);
  assert.equal(errorPrincipal(correr("curl", curls(80, 2)).errores), "rango");
  assert.equal(errorPrincipal(correr("curl", curls(40, 2, 45)).errores), "codo");
  assert.equal(errorPrincipal(correr("curl", curls(40, 3, 5, 141)).errores), "extension");
});
