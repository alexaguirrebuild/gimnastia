import { ListaEjercicios } from "@/components/ListaEjercicios";

export default async function EntrenamientosPage({ searchParams }: { searchParams: Promise<{ casa?: string }> }) {
  return <ListaEjercicios casa={!!(await searchParams).casa} />;
}
