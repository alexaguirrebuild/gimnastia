// Barra y tienda del gimnasio. Productos y precios de ejemplo: en producción vienen del TPV del centro.
export type Momento = "antes" | "despues" | "durante" | "material";
export interface Producto {
  id: string; nombre: string; detalle: string; precio: number; momento: Momento;
  kcal: number | null; proteina: number | null; contiene: string[]; forma: "batido" | "barrita" | "botella" | "bol" | "banda";
  color: string;
}

export const PRODUCTOS: Producto[] = [
  { id: "batido-whey", nombre: "Batido de proteína", detalle: "Whey con leche desnatada, 400 ml", precio: 3.5, momento: "despues", kcal: 210, proteina: 30, contiene: ["lácteos"], forma: "batido", color: "#3b6cf0" },
  { id: "batido-vegetal", nombre: "Batido de proteína vegetal", detalle: "Guisante y bebida de avena, 400 ml", precio: 3.9, momento: "despues", kcal: 230, proteina: 25, contiene: ["gluten"], forma: "batido", color: "#17a65c" },
  { id: "bol-avena", nombre: "Bol de avena y plátano", detalle: "Avena, plátano y crema de cacahuete", precio: 4.5, momento: "antes", kcal: 380, proteina: 12, contiene: ["gluten", "cacahuete"], forma: "bol", color: "#f2b400" },
  { id: "barrita", nombre: "Barrita de cacao y frutos secos", detalle: "Sin azúcares añadidos, 45 g", precio: 2.2, momento: "antes", kcal: 190, proteina: 9, contiene: ["frutos secos"], forma: "barrita", color: "#e0321f" },
  { id: "isotonica", nombre: "Bebida isotónica", detalle: "Limón, 500 ml", precio: 2, momento: "durante", kcal: 120, proteina: 0, contiene: [], forma: "botella", color: "#f2b400" },
  { id: "mini-banda", nombre: "Mini banda elástica", detalle: "Para activar glúteo antes de pierna", precio: 9, momento: "material", kcal: null, proteina: null, contiene: [], forma: "banda", color: "#e0321f" },
];
export const productoById = new Map(PRODUCTOS.map((p) => [p.id, p]));
export const euros = (n: number) => n.toLocaleString("es-ES", { style: "currency", currency: "EUR" });

/** El primer producto de ese momento que no choca con las alergias del socio. */
export function productoPara(momento: Momento, alergias: string[]): Producto | null {
  const a = alergias.map((x) => x.toLowerCase());
  return PRODUCTOS.find((p) => p.momento === momento && !p.contiene.some((c) => a.includes(c))) ?? null;
}
