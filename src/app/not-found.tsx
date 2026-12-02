import Link from "next/link";
import { Pagina } from "@/components/ui";

export default function NotFound() {
  return <Pagina titulo="No encontramos esta página" sub="Puede que el código QR sea antiguo."><Link href="/hoy" className="btn-1 w-full">Ir a mi entrenamiento</Link></Pagina>;
}
