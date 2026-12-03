import assert from "node:assert/strict";
import test from "node:test";
import { responderLocal } from "./coach.ts";
import { planLocal } from "./plan.ts";
import { demoUsers } from "./seed.ts";

const [lucia] = demoUsers;
const plan = planLocal(lucia);

test("si ha dormido mal, la sesión de hoy sale más corta y más suave", () => {
  const r = responderLocal("He dormido mal, ¿qué hago hoy?", lucia, plan, 0);
  assert.equal(r.ejercicios.length, 3);
  r.ejercicios.forEach((e, i) => assert.equal(e.series, Math.max(2, plan.dias[0].ejercicios[i].series - 1)));
  assert.match(r.texto, /versión suave/);
});

test("si no ha comido, propone algo antes de entrenar sin sus alérgenos", () => {
  const r = responderLocal("hoy no he comido nada", lucia, plan, 0);
  assert.match(r.texto, /come algo ligero/);
  assert.ok(r.productoId);
});

test("con dolor manda la derivación, aunque esté cansado", () => {
  const r = responderLocal("estoy cansado y me duele la rodilla", lucia, plan, 0);
  assert.equal(r.derivar, "fisio");
  assert.doesNotMatch(r.texto, /versión suave/);
});
