"use client";
import { createContext, use, useCallback, useEffect, useMemo, useState } from "react";
import { machines as baseMachines } from "@/lib/seed";
import type { Estado, Machine, MachineState, Plan, User, WorkoutLog } from "@/lib/types";

export async function api<T>(url: string, body?: unknown): Promise<T> {
  const res = await fetch(url, body === undefined ? { cache: "no-store" } : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "No se ha podido conectar. Inténtalo de nuevo.");
  return data as T;
}

/** Progreso del entrenamiento: sobrevive a recargas y a ir al mapa o a la cámara. */
export interface Sesion { dia: number; idx: number; cambios: Record<string, { exerciseId: string; machineId: string | null }> }
const SESION_0: Sesion = { dia: 0, idx: 0, cambios: {} };

interface Ctx {
  listo: boolean; sinConexion: boolean;
  users: User[]; user: User | null; setUserId: (id: string) => void; reloadUsers: () => Promise<void>;
  plan: Plan | null; planListo: boolean; setPlan: (userId: string, p: Plan | null) => void;
  machines: Map<string, Machine>; setEstado: (id: string, estado: Estado, userId?: string) => Promise<void>; aplicarEstados: (s: MachineState[]) => void;
  logs: WorkoutLog[]; setLogs: (l: WorkoutLog[]) => void;
  sesion: Sesion; setSesion: (s: Sesion) => void;
}
const AppCtx = createContext<Ctx | null>(null);
export const useApp = () => use(AppCtx)!;

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<User[]>([]);
  const [userId, setUserIdState] = useState<string | null>(null);
  const [datos, setDatos] = useState<{ userId: string; plan: Plan | null; logs: WorkoutLog[]; sesion: Sesion } | null>(null);
  const [states, setStates] = useState<MachineState[]>([]);
  const [sinConexion, setSinConexion] = useState(false);

  const reloadUsers = useCallback(async () => setUsers(await api<User[]>("/api/users")), []);
  const setUserId = useCallback((id: string) => { localStorage.setItem("gm-user", id); setUserIdState(id); }, []);

  useEffect(() => {
    let vivo = true;
    const cargar = async () => {
      try {
        await reloadUsers();
        if (vivo) setUserIdState(localStorage.getItem("gm-user") ?? "lucia");
      } catch { if (vivo) setTimeout(cargar, 2000); }
    };
    cargar();
    return () => { vivo = false; };
  }, [reloadUsers]);

  const user = users.find((u) => u.id === userId) ?? users[0] ?? null;
  const uid = userId && user ? user.id : null;

  useEffect(() => {
    if (!uid) return;
    let vivo = true;
    const cargar = async () => {
      try {
        const [plan, logs] = await Promise.all([api<Plan | null>(`/api/plan?userId=${uid}`), api<WorkoutLog[]>(`/api/logs?userId=${uid}`)]);
        if (!vivo) return;
        const guardada = localStorage.getItem(`gm-sesion-${uid}`);
        setDatos({ userId: uid, plan, logs, sesion: guardada ? JSON.parse(guardada) : SESION_0 });
      } catch { if (vivo) setTimeout(cargar, 2000); }
    };
    cargar();
    return () => { vivo = false; };
  }, [uid]);

  useEffect(() => {
    let vivo = true;
    let t: ReturnType<typeof setTimeout>;
    const tick = async () => {
      try {
        const s = await api<MachineState[]>("/api/machines");
        if (vivo) { setStates(s); setSinConexion(false); }
      } catch { if (vivo) setSinConexion(true); }
      if (vivo) t = setTimeout(tick, 3000);
    };
    tick();
    return () => { vivo = false; clearTimeout(t); };
  }, []);

  const machines = useMemo(() => {
    const porId = new Map(states.map((s) => [s.id, s]));
    return new Map(baseMachines.map((m): [string, Machine] =>
      [m.id, { ...m, ...(porId.get(m.id) ?? { estado: "libre", ocupadaDesde: null, ocupadaPor: null, usos: 0 }) }]));
  }, [states]);

  const setEstado = useCallback(async (id: string, estado: Estado, por?: string) => {
    const r = await api<{ machines: MachineState[] }>(`/api/machines/${id}`, { estado, userId: por });
    setStates(r.machines);
  }, []);

  const d = datos && datos.userId === uid ? datos : null;
  const setPlan = useCallback((id: string, plan: Plan | null) => {
    localStorage.removeItem(`gm-sesion-${id}`);
    setDatos((x) => ({ userId: id, plan, logs: x?.userId === id ? x.logs : [], sesion: SESION_0 }));
  }, []);
  const setLogs = useCallback((logs: WorkoutLog[]) => setDatos((x) => x && { ...x, logs }), []);
  const setSesion = useCallback((sesion: Sesion) => {
    if (uid) localStorage.setItem(`gm-sesion-${uid}`, JSON.stringify(sesion));
    setDatos((x) => x && { ...x, sesion });
  }, [uid]);

  return (
    <AppCtx value={{
      listo: !!uid, sinConexion, users, user, setUserId, reloadUsers,
      plan: d?.plan ?? null, planListo: !!d, setPlan, machines, setEstado, aplicarEstados: setStates,
      logs: d?.logs ?? [], setLogs, sesion: d?.sesion ?? SESION_0, setSesion,
    }}>
      {children}
    </AppCtx>
  );
}
