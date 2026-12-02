export type ZonaId = "cardio" | "peso-libre" | "maquinas" | "funcional";
export type Musculo =
  | "cuádriceps" | "isquios" | "glúteos" | "pecho" | "espalda" | "hombro"
  | "bíceps" | "tríceps" | "core" | "cardio";
export type Estado = "libre" | "ocupada";
export type Analisis = "sentadilla" | "curl";
export type Articulacion = "rodilla" | "hombro" | "lumbar" | "muñeca";

export interface Zona { id: ZonaId; nombre: string; color: string; x: number; z: number; ancho: number; fondo: number }
export interface Gym { id: string; nombre: string; ancho: number; fondo: number; entrada: { x: number; z: number }; zonas: Zona[] }

export interface MachineBase {
  id: string; nombre: string; tipo: string; zona: ZonaId;
  x: number; z: number; rotacion: number;
  ancho: number; fondo: number; alto: number; forma: "caja" | "cilindro";
  musculos: Musculo[]; ejercicios: string[];
}
export interface MachineState { id: string; estado: Estado; ocupadaDesde: number | null; ocupadaPor: string | null; usos: number }
export type Machine = MachineBase & MachineState;

export interface Exercise {
  id: string; nombre: string; musculos: Musculo[]; machineId: string | null;
  videoUrl: string | null; pasos: string[]; errores: string[];
  analisis: Analisis | null; nivel: 1 | 2 | 3; evitarSi: Articulacion[];
}

export interface UserProfile {
  nombre: string; edad: number; sexo: "mujer" | "hombre" | "otro"; altura: number; peso: number;
  nivel: "principiante" | "intermedio" | "avanzado";
  objetivo: "perder grasa" | "ganar músculo" | "salud general" | "fuerza";
  dias: number; minutos: number; lesiones: string;
  dieta: "omnívora" | "vegetariana" | "vegana"; preferencias: string; alergias: string[]; otrasAlergias: string;
  condicionMedica: string; embarazo: boolean; relacionComida: boolean;
}
export interface User extends UserProfile { id: string }

export interface PlanEjercicio { exerciseId: string; series: number; reps: string; descansoSeg: number; machineId: string | null }
export interface PlanDia { nombre: string; foco: string; ejercicios: PlanEjercicio[] }
export interface Comida { nombre: string; plato: string; ingredientes: string[]; kcal: number }
export type Nutricion =
  | { bloqueado: true; motivos: string[] }
  | {
      bloqueado: false; kcal: number; proteina: number; carbos: number; grasa: number;
      mantenimiento: number; menu: Comida[]; compra: string[];
    }
export interface Plan { dias: PlanDia[]; nutricion: Nutricion; origen: "ia" | "local"; creado: number }

export interface WorkoutLog { id: number; userId: string; exerciseId: string; dia: number; peso: number; reps: number; fecha: number }
