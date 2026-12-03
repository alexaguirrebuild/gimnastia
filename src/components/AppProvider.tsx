"use client";
import { createContext, use, useCallback, useEffect, useMemo, useState } from "react";
import referenciasRepo from "@/data/referencias.json";
import { planLocal } from "@/lib/plan";
import { DatasetSchema, VACIO, type Dataset } from "@/lib/referencia";
import type { Salud } from "@/lib/salud";
import { demoUsers } from "@/lib/seed";
import type { Plan, User, UserProfile, WorkoutLog } from "@/lib/types";

export async function generarPlan(perfil: UserProfile): Promise<Plan> {
  const res = await fetch("/api/plan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(perfil) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "No se ha podido conectar. Inténtalo de nuevo.");
  return data as Plan;
}

/** Progreso del entrenamiento: sobrevive a recargas y a ir al mapa o a la cámara. */
export interface Sesion { dia: number; idx: number }
const SESION_0: Sesion = { dia: 0, idx: 0 };

/** Todo vive en el dispositivo del socio: el servidor no guarda perfiles ni datos de salud. */
interface Datos {
  userId: string; users: User[]; premium: boolean;
  planes: Record<string, Plan>; sesiones: Record<string, Sesion>; salud: Record<string, Salud>; reservas: Record<string, string[]>;
  logs: WorkoutLog[]; referencias: Dataset;
  /** true cuando el visitante ya ha pasado la bienvenida (nombre o demo). */
  bienvenida?: boolean;
}
const CLAVE = "gymmate-v3";
const inicial = (): Datos => ({
  userId: "lucia", users: demoUsers, premium: true, planes: Object.fromEntries(demoUsers.map((u) => [u.id, planLocal(u)])),
  sesiones: {}, salud: {}, reservas: {}, logs: [], referencias: VACIO,
});
function cargar(): Datos {
  try { return { ...inicial(), ...JSON.parse(localStorage.getItem(CLAVE) ?? "{}") }; } catch { return inicial(); }
}

interface Ctx { d: Datos; user: User; plan: Plan | null; sesion: Sesion; referencias: Dataset; sinGuardar: boolean; actualizar: (f: (d: Datos) => Partial<Datos>) => void; setSesion: (s: Sesion) => void }
const AppCtx = createContext<Ctx | null>(null);
/** null hasta leer los datos guardados en el dispositivo. */
export const useApp = () => use(AppCtx);

const repo = DatasetSchema.parse(referenciasRepo);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [d, setD] = useState<Datos | null>(null);
  const [sinGuardar, setSinGuardar] = useState(false);
  useEffect(() => setD(cargar()), []);
  useEffect(() => {
    if (!d) return;
    try { localStorage.setItem(CLAVE, JSON.stringify(d)); setSinGuardar(false); } catch { setSinGuardar(true); }
  }, [d]);

  const actualizar = useCallback((f: (d: Datos) => Partial<Datos>) => setD((x) => x && { ...x, ...f(x) }), []);
  const setSesion = useCallback((s: Sesion) => actualizar((x) => ({ sesiones: { ...x.sesiones, [x.userId]: s } })), [actualizar]);
  const ctx = useMemo((): Ctx | null => {
    if (!d) return null;
    const user = d.users.find((u) => u.id === d.userId) ?? d.users[0];
    const referencias = { sentadilla: [...repo.sentadilla, ...d.referencias.sentadilla], curl: [...repo.curl, ...d.referencias.curl] };
    return { d, user, plan: d.planes[user.id] ?? null, sesion: d.sesiones[user.id] ?? SESION_0, referencias, sinGuardar, actualizar, setSesion };
  }, [d, sinGuardar, actualizar, setSesion]);
  return <AppCtx value={ctx}>{children}</AppCtx>;
}
