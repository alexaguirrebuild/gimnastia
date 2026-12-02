import assert from "node:assert/strict";
import test from "node:test";
import { incompatible, menuValido, motivosBloqueo, nutricionLocal, objetivosNutricion } from "./nutrition.ts";
import { alternativa, catalogoPara, planLocal, validarDias } from "./plan.ts";
import { demoUsers, exerciseById, gym, machineById, machines } from "./seed.ts";
import { ALERGENOS } from "./profile.ts";
import type { Machine, User } from "./types.ts";

const [lucia, marcos] = demoUsers;
const vivas = (ocupadas: string[], por: string | null = null) =>
  new Map(machines.map((m): [string, Machine] => [m.id, { ...m, estado: ocupadas.includes(m.id) ? "ocupada" : "libre", ocupadaDesde: null, ocupadaPor: ocupadas.includes(m.id) ? por : null, usos: 0 }]));

test("el catálogo es coherente y las máquinas caben en su zona", () => {
  for (const e of exerciseById.values()) if (e.machineId) assert.ok(machineById.has(e.machineId), e.id);
  for (const m of machines) {
    assert.ok(m.ejercicios.length, `${m.id} sin ejercicios`);
    const z = gym.zonas.find((q) => q.id === m.zona)!;
    assert.ok(Math.abs(m.x - z.x) + m.ancho / 2 <= z.ancho / 2 && Math.abs(m.z - z.z) + m.fondo / 2 <= z.fondo / 2, `${m.id} fuera de zona`);
  }
});

test("el plan local respeta días, nivel, lesiones y catálogo en todas las combinaciones", () => {
  for (const u of demoUsers) for (let dias = 1; dias <= 6; dias++) for (const lesiones of ["", "rodilla, hombro y espalda"]) for (const nivel of ["principiante", "avanzado"] as const) {
    const x: User = { ...u, dias, lesiones, nivel };
    const ok = new Set(catalogoPara(x).map((e) => e.id));
    const p = planLocal(x);
    assert.equal(p.dias.length, dias);
    for (const d of p.dias) { assert.ok(d.ejercicios.length >= 2); for (const e of d.ejercicios) assert.ok(ok.has(e.exerciseId), e.exerciseId); }
  }
  assert.equal(exerciseById.get(planLocal(lucia).dias[0].ejercicios[0].exerciseId)!.analisis, "sentadilla");
});

test("la respuesta de la IA se filtra contra el catálogo", () => {
  const ej = (exerciseId: string) => ({ exerciseId, series: 99, reps: "10", descansoSeg: -5 });
  const dias = Array.from({ length: 3 }, () => ({ nombre: "x", foco: "y", ejercicios: [ej("prensa"), ej("inventado"), ej("sentadilla-barra"), ej("jalon")] }));
  const r = validarDias(dias, lucia);
  assert.deepEqual(r[0].ejercicios.map((e) => e.exerciseId), ["prensa", "jalon"]); // inventado y nivel 2 fuera
  assert.deepEqual([r[0].ejercicios[0].series, r[0].ejercicios[0].descansoSeg, r[0].ejercicios[0].machineId], [6, 0, "prensa"]);
  assert.throws(() => validarDias(dias.slice(1), lucia));
});

test("nutrición: déficit moderado y nunca por debajo de los mínimos", () => {
  for (const sexo of ["mujer", "hombre", "otro"] as const) for (const peso of [45, 60, 90, 120]) for (const edad of [18, 45, 80]) {
    const o = objetivosNutricion({ ...lucia, sexo, peso, edad, objetivo: "perder grasa" });
    assert.ok(o.kcal >= o.mantenimiento * 0.8 && o.kcal >= { mujer: 1200, hombre: 1500, otro: 1400 }[sexo] && o.carbos > 0);
    assert.ok(Math.abs(o.proteina * 4 + o.grasa * 9 + o.carbos * 4 - o.kcal) < 15);
  }
});

test("nutrición: casos que se derivan a un profesional", () => {
  assert.deepEqual(motivosBloqueo(lucia), []);
  assert.deepEqual(motivosBloqueo({ ...lucia, condicionMedica: "Ninguna" }), []);
  const casos: Partial<User>[] = [{ edad: 17 }, { embarazo: true }, { condicionMedica: "asma" }, { relacionComida: true }, { preferencias: "a veces vomito después de comer" }, { lesiones: "Estoy en lactancia" }, { preferencias: "soy diabética" }, { peso: 45, altura: 170 }];
  for (const c of casos) assert.equal(nutricionLocal({ ...lucia, ...c }).bloqueado, true, JSON.stringify(c));
});

test("alergias y dieta", () => {
  assert.ok(incompatible({ ...lucia, alergias: ["lácteos"] }, "Yogur con fruta"));
  assert.ok(!incompatible({ ...lucia, alergias: ["gluten"] }, "pan sin gluten"));
  assert.ok(incompatible({ ...lucia, otrasAlergias: "fresas" }, "una fresa"));
  assert.ok(incompatible({ ...lucia, dieta: "vegana" }, "queso fresco"));
  const n = nutricionLocal({ ...lucia, dieta: "vegana", alergias: [...ALERGENOS] });
  assert.ok(!n.bloqueado && n.menu.length === 4 && n.menu.every((c) => !/pollo|huevo|yogur|avena|lentejas/i.test(c.ingredientes.join())));
  const local = nutricionLocal(marcos);
  assert.ok(!local.bloqueado && menuValido(marcos, local.menu, local.kcal));
  assert.ok(!local.bloqueado && !menuValido(marcos, local.menu.slice(0, 2), local.kcal));
});

test("alternativa: otra unidad, mismo músculo, y la tuya no cuenta como ocupada", () => {
  assert.deepEqual(alternativa("cinta-inclinada", vivas(["cinta-1"]), lucia, []), { exerciseId: "cinta-inclinada", machineId: "cinta-2" });
  const alt = alternativa("sentadilla-goblet", vivas(["mancuernas"]), lucia, ["sentadilla-goblet"])!;
  assert.deepEqual(alt, { exerciseId: "sentadilla-smith", machineId: "smith" });
  assert.deepEqual(alternativa("prensa", vivas(["prensa"], lucia.id), lucia, []), { exerciseId: "prensa", machineId: "prensa" });
  const todo = alternativa("prensa", vivas(machines.map((m) => m.id)), lucia, []);
  assert.equal(todo?.machineId, null);
});
