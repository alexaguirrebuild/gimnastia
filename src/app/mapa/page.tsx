import { MapView } from "@/components/MapView";
import { machineById } from "@/lib/seed";

export default async function MapaPage({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const { m } = await searchParams;
  const id = m && machineById.has(m) ? m : null;
  return <MapView key={id} inicial={id} />;
}
