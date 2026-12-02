import { z } from "zod";

export const ALERGENOS = ["gluten", "lácteos", "huevo", "frutos secos", "pescado", "marisco", "soja", "legumbres"] as const;

export const ProfileSchema = z.object({
  nombre: z.string().trim().min(1, "Escribe tu nombre").max(40),
  edad: z.number().int().min(12).max(99),
  sexo: z.enum(["mujer", "hombre", "otro"]),
  altura: z.number().min(120).max(230),
  peso: z.number().min(30).max(250),
  nivel: z.enum(["principiante", "intermedio", "avanzado"]),
  objetivo: z.enum(["perder grasa", "ganar músculo", "salud general", "fuerza"]),
  dias: z.number().int().min(1).max(6),
  minutos: z.number().int().min(20).max(120),
  lesiones: z.string().max(300),
  dieta: z.enum(["omnívora", "vegetariana", "vegana"]),
  preferencias: z.string().max(300),
  alergias: z.array(z.enum(ALERGENOS)),
  otrasAlergias: z.string().max(200),
  condicionMedica: z.string().max(300),
  embarazo: z.boolean(),
  relacionComida: z.boolean(),
});
