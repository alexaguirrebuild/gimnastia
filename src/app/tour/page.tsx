import type { Metadata } from "next";
import { MapView } from "@/components/MapView";
import { gym } from "@/lib/seed";

export const metadata: Metadata = { title: `${gym.nombre} en 3D`, description: "Recorre la sala y conoce sus máquinas." };

export default function TourPage() {
  return <MapView inicial={null} publico />;
}
