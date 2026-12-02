import assert from "node:assert/strict";
import test from "node:test";
import { leerSalud } from "./salud.ts";

test("lee datos del atajo, también con coma decimal, y rechaza lo que no vale", () => {
  assert.deepEqual(leerSalud('{"pasos":"8421","sueno":"7,2","fc":58}').datos, { pasos: 8421, fc: 58, sueno: 7.2 });
  for (const malo of ["hola", "{}", '{"fc":900}', '{"pasos":"abc"}', '{"otro":1}', "null"]) assert.ok(leerSalud(malo).error, malo);
});
