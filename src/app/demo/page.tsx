import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Demo · GimnastIA", description: "GimnastIA en un minuto." };

const VIMEO = "https://player.vimeo.com/video/1252437080?autopause=0&title=0&byline=0&portrait=0";

export default function DemoPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))]">
      <div className="flex items-center justify-between gap-4">
        <p className="titular text-2xl">GIMNAST<span className="text-acento">IA</span></p>
        <Link href="/" className="btn-2 min-h-11 px-4 text-sm">Volver a la app</Link>
      </div>
      <h1 className="titular mt-8 text-5xl leading-[0.95]">La demo en <span className="text-acento">1 minuto</span></h1>
      <p className="mt-2 text-suave">Por qué se va el socio nuevo y cómo GimnastIA lo retiene.</p>
      <div className="relative mt-6 aspect-video w-full overflow-hidden rounded-2xl bg-panel">
        <iframe src={VIMEO} title="Demo de GimnastIA" className="absolute inset-0 size-full" allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
      </div>
      <Link href="/" className="btn-1 mt-8 min-h-14 text-lg">Probar la app</Link>
    </main>
  );
}
