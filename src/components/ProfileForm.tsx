"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ALERGENOS, ProfileSchema } from "@/lib/profile";
import { planLocal } from "@/lib/plan";
import type { User, UserProfile } from "@/lib/types";
import { generarPlan, useApp } from "./AppProvider";
import { Aviso } from "./ui";

const VACIO: UserProfile = {
  nombre: "", edad: 30, sexo: "mujer", altura: 168, peso: 68, nivel: "principiante", objetivo: "perder grasa", dias: 3, minutos: 45,
  lesiones: "", dieta: "omnívora", preferencias: "", alergias: [], otrasAlergias: "", condicionMedica: "", embarazo: false, relacionComida: false,
};

function Opciones<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold text-suave">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => <button key={o} type="button" aria-pressed={o === value} onClick={() => onChange(o)} className={o === value ? "chip-on" : "chip"}>{o}</button>)}
      </div>
    </fieldset>
  );
}

const PASOS = ["Sobre ti", "Tu objetivo", "Salud y comida"];

export function ProfileForm({ inicial, onCancel }: { inicial: User | null; onCancel: () => void }) {
  const { d, actualizar } = useApp()!;
  const router = useRouter();
  const [f, setF] = useState<UserProfile>(inicial ?? VACIO);
  const [paso, setPaso] = useState(0);
  const [estado, setEstado] = useState<"edit" | "generando">("edit");
  const [error, setError] = useState("");
  const set = <K extends keyof UserProfile>(k: K, v: UserProfile[K]) => setF((x) => ({ ...x, [k]: v }));

  const num = (k: "edad" | "altura" | "peso", label: string, min: number, max: number) => (
    <label className="block flex-1 text-sm font-semibold text-suave">{label}
      <input className="campo mt-2" type="number" inputMode="decimal" required min={min} max={max} value={f[k] || ""} onChange={(e) => set(k, Number(e.target.value))} />
    </label>
  );
  const txt = (k: "lesiones" | "preferencias" | "otrasAlergias" | "condicionMedica", label: string, ph: string) => (
    <label className="block text-sm font-semibold text-suave">{label}
      <input className="campo mt-2" maxLength={200} placeholder={ph} value={f[k]} onChange={(e) => set(k, e.target.value)} />
    </label>
  );

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (paso < PASOS.length - 1) { setPaso(paso + 1); window.scrollTo(0, 0); return; }
    const ok = ProfileSchema.safeParse(f);
    if (!ok.success) { setError(ok.error.issues[0].message); return; }
    setError("");
    setEstado("generando");
    try {
      const u: User = { ...ok.data, id: inicial?.id ?? crypto.randomUUID() };
      const plan = d.premium ? await generarPlan(ok.data) : planLocal(u);
      actualizar((x) => ({
        userId: u.id, users: [...x.users.filter((y) => y.id !== u.id), u],
        planes: { ...x.planes, [u.id]: plan }, sesiones: { ...x.sesiones, [u.id]: { dia: 0, idx: 0 } },
      }));
      if (d.premium) router.push("/plan"); else onCancel();
    } catch (err) {
      setError((err as Error).message);
      setEstado("edit");
    }
  }

  if (estado === "generando") return (
    <div role="status" className="card entra space-y-4 py-10 text-center">
      <div className="mx-auto size-12 animate-spin rounded-full border-4 border-linea border-t-acento" />
      <p className="text-xl font-bold">Creando tu plan</p>
      <p className="text-suave">Elegimos entre las máquinas de este gimnasio. Puede tardar hasta un minuto.</p>
    </div>
  );

  return (
    <form onSubmit={enviar} className="space-y-5">
      <div>
        <p className="text-sm text-suave">Paso {paso + 1} de {PASOS.length}</p>
        <h2 className="text-xl font-bold">{PASOS[paso]}</h2>
        <div className="mt-2 h-1.5 rounded-full bg-panel-2"><div className="h-full origin-left rounded-full bg-acento transition-transform duration-300 ease-salida" style={{ transform: `scaleX(${(paso + 1) / PASOS.length})` }} /></div>
      </div>
      <div key={paso} className="entra space-y-5">
        {paso === 0 && <>
          <label className="block text-sm font-semibold text-suave">Nombre
            <input className="campo mt-2" required maxLength={40} autoComplete="given-name" value={f.nombre} onChange={(e) => set("nombre", e.target.value)} />
          </label>
          <Opciones label="Sexo" value={f.sexo} options={["mujer", "hombre", "otro"] as const} onChange={(v) => set("sexo", v)} />
          <div className="flex gap-3">{num("edad", "Edad", 12, 99)}{num("altura", "Altura (cm)", 120, 230)}{num("peso", "Peso (kg)", 30, 250)}</div>
        </>}
        {paso === 1 && <>
          <Opciones label="Nivel" value={f.nivel} options={["principiante", "intermedio", "avanzado"] as const} onChange={(v) => set("nivel", v)} />
          <Opciones label="Objetivo" value={f.objetivo} options={["perder grasa", "ganar músculo", "salud general", "fuerza"] as const} onChange={(v) => set("objetivo", v)} />
          <Opciones label="Días por semana" value={f.dias} options={[1, 2, 3, 4, 5, 6] as const} onChange={(v) => set("dias", v)} />
          <Opciones label="Minutos por sesión" value={f.minutos} options={[30, 45, 60, 75, 90] as const} onChange={(v) => set("minutos", v)} />
          {txt("lesiones", "Lesiones o limitaciones", "Ej.: rodilla derecha, hombro…")}
        </>}
        {paso === 2 && <>
          <Opciones label="Tipo de dieta" value={f.dieta} options={["omnívora", "vegetariana", "vegana"] as const} onChange={(v) => set("dieta", v)} />
          <fieldset>
            <legend className="mb-2 text-sm font-semibold text-suave">Alergias e intolerancias</legend>
            <div className="flex flex-wrap gap-2">
              {ALERGENOS.map((a) => {
                const on = f.alergias.includes(a);
                return <button key={a} type="button" aria-pressed={on} onClick={() => set("alergias", on ? f.alergias.filter((x) => x !== a) : [...f.alergias, a])} className={on ? "chip-on" : "chip"}>{a}</button>;
              })}
            </div>
          </fieldset>
          {txt("otrasAlergias", "Otras alergias (separadas por comas)", "Ej.: fresa, kiwi")}
          {txt("preferencias", "Preferencias alimentarias", "Ej.: poco picante, cenas ligeras")}
          {txt("condicionMedica", "Condiciones médicas o medicación", "Déjalo vacío si no tienes")}
          {([["embarazo", "Estoy embarazada o en lactancia"], ["relacionComida", "La comida o mi peso me generan angustia, atracones o restricciones"]] as const).map(([k, l]) => (
            <label key={k} className="flex min-h-12 items-center gap-3 text-sm">
              <input type="checkbox" className="size-6 shrink-0 accent-acento" checked={f[k]} onChange={(e) => set(k, e.target.checked)} />{l}
            </label>
          ))}
          <Aviso>Estos datos sirven para no darte cifras que no te convienen. El plan es orientativo y no sustituye a un profesional sanitario.</Aviso>
        </>}
      </div>
      {error && <Aviso tono="error">{error}</Aviso>}
      <div className="flex gap-3">
        <button type="button" className="btn-2" onClick={() => (paso ? setPaso(paso - 1) : onCancel())}>{paso ? "Atrás" : "Cancelar"}</button>
        <button className="btn-1 flex-1">{paso < PASOS.length - 1 ? "Continuar" : (d.premium ? "Generar mi plan" : "Guardar perfil")}</button>
      </div>
    </form>
  );
}
