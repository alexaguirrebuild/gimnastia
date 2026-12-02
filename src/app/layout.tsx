import type { Metadata, Viewport } from "next";
import { AppProvider } from "@/components/AppProvider";
import { Nav } from "@/components/Nav";
import "./globals.css";

export const metadata: Metadata = { title: "GymMate Premium", description: "El plan Premium que conoce tu gimnasio." };
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#17181c" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-dvh antialiased">
        <AppProvider>
          {children}
          <Nav />
        </AppProvider>
      </body>
    </html>
  );
}
