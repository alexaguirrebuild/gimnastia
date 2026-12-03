import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import { AppProvider } from "@/components/AppProvider";
import { Bienvenida } from "@/components/Bienvenida";
import { Nav } from "@/components/Nav";
import "./globals.css";

const barlow = Barlow({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-barlow", display: "swap" });
const condensada = Barlow_Condensed({ subsets: ["latin"], weight: ["600", "800"], variable: "--font-barlow-c", display: "swap" });

export const metadata: Metadata = { title: "GimnastIA · Gimnasio Centro", description: "La app de tu gimnasio: plan, coach y máquinas en 3D." };
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0e0f11", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${barlow.variable} ${condensada.variable}`}>
      <body className="min-h-dvh antialiased">
        {/*
THESIS: la app del gimnasio es la sala en el bolsillo, no un chat ni un catálogo de tarjetas. Rechaza el dashboard de fitness neón y el chatbot de burbujas.
OWN-WORLD: suelo de caucho granulado #0e0f11, los cuatro colores de los discos olímpicos como colores de zona, cinta amarilla de suelo para la acción, Barlow Condensed 800 en caja alta, máquinas 3D con luz de nave.
STORY: el socio de 3 meses ve su semana, pregunta al coach y recibe la máquina real de su sala, qué hacer, qué comer y a quién pedir ayuda.
FIRST VIEWPORT: saludo grande, la máquina de hoy girando en 3D con el botón Empezar, y la barra del coach.
FORM: mundo fijado por el encargo (coherente con el pitch), sin tirada.
FINISH: sin revisar y sin documentar es sin terminar.
        */}
        <AppProvider>
          {children}
          <Nav />
          <Bienvenida />
        </AppProvider>
      </body>
    </html>
  );
}
