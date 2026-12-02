import os from "node:os";
import type { NextConfig } from "next";

// Permite abrir `npm run dev` desde el móvil por la IP local.
const lan = Object.values(os.networkInterfaces()).flatMap((i) => i ?? []).filter((i) => i.family === "IPv4").map((i) => i.address);

const nextConfig: NextConfig = {
  allowedDevOrigins: lan,
  devIndicators: false,
  turbopack: { rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } } },
};

export default nextConfig;
