import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { planLocal } from "./plan.ts";
import { demoUsers, machineById, machines } from "./seed.ts";
import type { MachineState, Plan, User, WorkoutLog } from "./types.ts";

const g = globalThis as unknown as { gymDb?: Database.Database };

function db() {
  if (g.gymDb) return g.gymDb;
  const dir = path.join(process.cwd(), "data");
  fs.mkdirSync(dir, { recursive: true });
  const d = new Database(path.join(dir, "gymmate.db"));
  d.pragma("journal_mode = WAL");
  d.exec(`
    CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS plans (userId TEXT PRIMARY KEY, data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS machines (id TEXT PRIMARY KEY, estado TEXT NOT NULL DEFAULT 'libre', ocupadaDesde INTEGER, ocupadaPor TEXT, caduca INTEGER, usos INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS logs (id INTEGER PRIMARY KEY, userId TEXT NOT NULL, exerciseId TEXT NOT NULL, dia INTEGER NOT NULL, peso REAL NOT NULL, reps INTEGER NOT NULL, fecha INTEGER NOT NULL);
  `);
  d.transaction(() => {
    const m = d.prepare("INSERT OR IGNORE INTO machines (id, usos) VALUES (?, ?)");
    machines.forEach((x, i) => m.run(x.id, 8 + ((i * 37) % 60))); // usos de ejemplo para el mapa de calor
    const u = d.prepare("INSERT OR IGNORE INTO users (id, data) VALUES (?, ?)");
    const p = d.prepare("INSERT OR IGNORE INTO plans (userId, data) VALUES (?, ?)");
    for (const x of demoUsers) if (u.run(x.id, JSON.stringify(x)).changes) p.run(x.id, JSON.stringify(planLocal(x))); // la demo no depende de la red
  }).immediate();
  return (g.gymDb = d);
}

const parse = <T,>(r: unknown) => (r ? (JSON.parse((r as { data: string }).data) as T) : null);

export const listUsers = () => (db().prepare("SELECT data FROM users ORDER BY rowid").all() as unknown[]).map((r) => parse<User>(r)!);
export const getUser = (id: string) => parse<User>(db().prepare("SELECT data FROM users WHERE id = ?").get(id));
export const saveUser = (u: User) => db().prepare("INSERT INTO users (id, data) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data").run(u.id, JSON.stringify(u));

export const getPlan = (userId: string) => parse<Plan>(db().prepare("SELECT data FROM plans WHERE userId = ?").get(userId));
export const savePlan = (userId: string, p: Plan) => db().prepare("INSERT INTO plans (userId, data) VALUES (?, ?) ON CONFLICT(userId) DO UPDATE SET data = excluded.data").run(userId, JSON.stringify(p));

export function listMachines(): MachineState[] {
  db().prepare("UPDATE machines SET estado = 'libre', ocupadaDesde = NULL, ocupadaPor = NULL, caduca = NULL WHERE caduca < ?").run(Date.now());
  return db().prepare("SELECT id, estado, ocupadaDesde, ocupadaPor, usos FROM machines").all() as MachineState[];
}

export const CHECKIN_MIN = 10;

/** Check-in de un socio: falla si la máquina la tiene otra persona. */
export function ocupar(id: string, userId: string | null): boolean {
  listMachines();
  const now = Date.now();
  if (!userId) return db().prepare("UPDATE machines SET estado = 'ocupada', ocupadaDesde = ?, ocupadaPor = NULL, caduca = NULL, usos = usos + 1 WHERE id = ? AND estado = 'libre'").run(now, id).changes > 0;
  return db().prepare(`UPDATE machines SET usos = usos + (estado = 'libre'), estado = 'ocupada', ocupadaDesde = coalesce(ocupadaDesde, ?), ocupadaPor = ?, caduca = ?
    WHERE id = ? AND (estado = 'libre' OR ocupadaPor = ?)`).run(now, userId, now + CHECKIN_MIN * 60_000, id, userId).changes > 0;
}

/** Sin userId libera siempre (admin); con userId, solo si la ocupa esa persona. */
export const liberar = (id: string, userId: string | null) =>
  db().prepare("UPDATE machines SET estado = 'libre', ocupadaDesde = NULL, ocupadaPor = NULL, caduca = NULL WHERE id = ? AND (? IS NULL OR ocupadaPor = ?)").run(id, userId, userId).changes > 0;

export function simular(modo: "punta" | "vaciar") {
  db().transaction(() => {
    for (const id of machineById.keys()) {
      if (modo === "vaciar" || Math.random() >= 0.6) liberar(id, null);
      else ocupar(id, null);
    }
  }).immediate();
}

export const addLog = (l: Omit<WorkoutLog, "id">) => db().prepare("INSERT INTO logs (userId, exerciseId, dia, peso, reps, fecha) VALUES (@userId, @exerciseId, @dia, @peso, @reps, @fecha)").run(l);
export const listLogs = (userId: string) => db().prepare("SELECT * FROM logs WHERE userId = ? ORDER BY id DESC LIMIT 300").all(userId) as WorkoutLog[];
export const deletePlan = (userId: string) => db().prepare("DELETE FROM plans WHERE userId = ?").run(userId);
