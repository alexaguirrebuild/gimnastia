"use client";
import { useEffect, useState } from "react";

export function RestTimer({ segundos, onFin }: { segundos: number; onFin: () => void }) {
  const [fin, setFin] = useState(() => Date.now() + segundos * 1000);
  const [queda, setQueda] = useState(segundos);
  useEffect(() => {
    const t = setInterval(() => {
      const s = Math.ceil((fin - Date.now()) / 1000);
      setQueda(Math.max(0, s));
      if (s <= 0) { clearInterval(t); navigator.vibrate?.([200, 100, 200]); onFin(); }
    }, 250);
    return () => clearInterval(t);
  }, [fin, onFin]);
  return (
    <div className="card entra text-center">
      <p className="text-suave">Descanso</p>
      <p role="timer" className="text-6xl font-extrabold tabular-nums">{Math.floor(queda / 60)}:{String(queda % 60).padStart(2, "0")}</p>
      <div className="mt-3 flex gap-3">
        <button className="btn-2 flex-1" onClick={() => setFin(fin + 15_000)}>+15 s</button>
        <button className="btn-2 flex-1" onClick={onFin}>Saltar</button>
      </div>
    </div>
  );
}
