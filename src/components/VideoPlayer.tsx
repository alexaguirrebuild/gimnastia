export function VideoPlayer({ nombre, url }: { nombre: string; url: string | null }) {
  if (url) return <iframe key={url} className="aspect-video w-full rounded-2xl bg-panel" src={url} title={`Vídeo: ${nombre}`} loading="lazy" allow="fullscreen; encrypted-media; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />;
  return (
    <div className="grid aspect-video w-full place-items-center rounded-2xl border border-dashed border-linea bg-panel p-4 text-center">
      <div>
        <p className="font-bold">Vídeo del gimnasio en camino</p>
        <a className="mt-2 inline-block min-h-11 py-2 font-semibold text-disco underline" target="_blank" rel="noreferrer" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${nombre} técnica`)}`}>Buscar «{nombre}» en YouTube</a>
      </div>
    </div>
  );
}
