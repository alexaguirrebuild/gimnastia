"use client";
import { Line, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { ruta } from "@/lib/route";
import { gym, machines } from "@/lib/seed";
import type { Machine } from "@/lib/types";
import type { Vista } from "./MapView";
import { Piezas } from "./Maquina3D";

const ACENTO = "#f2b400";

// Texto en textura de canvas: no descarga fuentes, así que funciona sin red.
const texturas = new Map<string, { map: THREE.CanvasTexture; ratio: number }>();
function textura(texto: string, color: string, fondo?: string) {
  const clave = `${texto}|${color}|${fondo}`;
  const hecha = texturas.get(clave);
  if (hecha) return hecha;
  const c = document.createElement("canvas");
  const g = c.getContext("2d")!;
  const fuente = "700 48px system-ui, sans-serif";
  g.font = fuente;
  c.width = Math.ceil(g.measureText(texto).width) + 40;
  c.height = 72;
  g.font = fuente;
  if (fondo) { g.fillStyle = fondo; g.beginPath(); g.roundRect(0, 0, c.width, c.height, 24); g.fill(); }
  g.fillStyle = color;
  g.textBaseline = "middle";
  g.fillText(texto, 20, 38);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  const r = { map, ratio: c.width / c.height };
  texturas.set(clave, r);
  return r;
}

function Etiqueta({ texto, y, color, fondo, alto, x = 0, z = 0, cerca }: { texto: string; y: number; color: string; fondo: string; alto: number; x?: number; z?: number; cerca?: boolean }) {
  const { map, ratio } = textura(texto, color, fondo);
  const ref = useRef<THREE.Sprite>(null);
  useFrame(({ camera }) => { if (ref.current) ref.current.visible = !cerca || camera.position.length() < 42; }); // de lejos se solapan
  return <sprite ref={ref} position={[x, y, z]} scale={[alto * ratio, alto, 1]} renderOrder={2}><spriteMaterial map={map} depthTest={false} transparent /></sprite>;
}

function Maquina({ m, objetivo, onSelect }: { m: Machine; objetivo: boolean; onSelect: (id: string) => void }) {
  const aro = useRef<THREE.Mesh>(null);
  const color = gym.zonas.find((z) => z.id === m.zona)!.color;
  const r = Math.max(m.ancho, m.fondo) * 0.75;
  useFrame(({ clock }) => { aro.current?.scale.setScalar(1.1 + Math.sin(clock.elapsedTime * 4) * 0.1); });
  return (
    <group position={[m.x, 0, m.z]}>
      <group rotation={[0, m.rotacion, 0]}>
        <Piezas m={m} color={color} brillo={objetivo} />
        {/* zona de toque más grande que la máquina */}
        <mesh position={[0, m.alto / 2, 0]} onClick={(e) => { if (e.delta < 6) { e.stopPropagation(); onSelect(m.id); } }}><boxGeometry args={[m.ancho + 0.3, m.alto, m.fondo + 0.3]} /><meshBasicMaterial transparent opacity={0} depthWrite={false} /></mesh>
      </group>
      {objetivo && <mesh ref={aro} position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[r, r + 0.18, 40]} /><meshBasicMaterial color={ACENTO} /></mesh>}
      <Etiqueta texto={m.nombre} cerca={!objetivo} y={m.alto + (objetivo ? 0.6 : 0.4)} color={objetivo ? "#000000" : "#f3f1ea"} fondo={objetivo ? ACENTO : "rgba(0,0,0,0.78)"} alto={objetivo ? 0.45 : 0.28} />
    </group>
  );
}

function Sala() {
  const { ancho: w, fondo: d } = gym, h = 3;
  const muro = (x: number, z: number, a: number, f: number) => <mesh key={`${x},${z}`} position={[x, h / 2, z]}><boxGeometry args={[a, h, f]} /><meshStandardMaterial color="#8b8680" transparent opacity={0.28} depthWrite={false} side={THREE.DoubleSide} /></mesh>;
  return <>{muro(0, -d / 2, w, 0.1)}{muro(-w / 2, 0, 0.1, d)}{muro(w / 2, 0, 0.1, d)}{muro(-w / 4 - 0.75, d / 2, w / 2 - 1.5, 0.1)}{muro(w / 4 + 0.75, d / 2, w / 2 - 1.5, 0.1)}</>;
}

function Ruta({ puntos }: { puntos: [number, number, number][] }) {
  const ref = useRef<{ material: { dashOffset: number } } | null>(null);
  useFrame((_, dt) => { if (ref.current) ref.current.material.dashOffset -= dt * 1.2; });
  return <Line ref={ref as never} points={puntos} color={ACENTO} lineWidth={6} dashed dashSize={0.5} gapSize={0.25} />;
}

/** Lleva la cámara a la máquina (o a la vista general) y suelta el control en cuanto llega o el usuario toca. */
function Camara({ objetivo, vista, orden }: { objetivo: Machine | null; vista: Vista; orden: number }) {
  const { camera, size } = useThree();
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3; update: () => void; addEventListener: (t: string, f: () => void) => void; removeEventListener: (t: string, f: () => void) => void } | null;
  const destino = useRef<{ pos: THREE.Vector3; mira: THREE.Vector3 } | null>(null);
  const vertical = size.width < size.height;
  const x = vista === "maquina" ? objetivo?.x : undefined, z = objetivo?.z;
  useEffect(() => {
    const f = vertical ? 1.75 : 1;
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = vista === "dentro" ? 72 : 42; // por dentro, gran angular
    cam.updateProjectionMatrix();
    const d = Math.max(22, 25 / (0.75 * (size.width / size.height))); // que quepa la sala a lo ancho
    destino.current = vista === "dentro"
      ? { pos: new THREE.Vector3(gym.entrada.x, 1.7, gym.entrada.z - 2), mira: new THREE.Vector3(gym.entrada.x, 1.62, gym.entrada.z - 2.6) }
      : x !== undefined && z !== undefined
      ? { pos: new THREE.Vector3(x, 4.2 * f, z + 5 * f), mira: new THREE.Vector3(x, 0.5, z) }
      : { pos: new THREE.Vector3(0, d * 0.9, d * 0.44), mira: new THREE.Vector3(0, 0, 0.5) };
  }, [camera, x, z, vista, orden, vertical, size.width, size.height]);
  useEffect(() => {
    const soltar = () => { destino.current = null; };
    controls?.addEventListener("start", soltar);
    return () => controls?.removeEventListener("start", soltar);
  }, [controls]);
  useFrame((_, dt) => {
    const d = destino.current;
    if (!d || !controls) return;
    const k = 1 - Math.exp(-5 * dt);
    camera.position.lerp(d.pos, k);
    controls.target.lerp(d.mira, k);
    controls.update();
    if (camera.position.distanceTo(d.pos) < 0.05) destino.current = null;
  });
  return null;
}

export default function GymMap3D({ objetivo, vista, orden, conRuta, onSelect }: { objetivo: Machine | null; vista: Vista; orden: number; conRuta: boolean; onSelect: (id: string) => void }) {
  const id = objetivo?.id;
  const puntos = useMemo(() => {
    const m = conRuta && machines.find((c) => c.id === id);
    return m ? ruta(gym, machines, m).map(([x, z]): [number, number, number] => [x, 0.08, z]) : null;
  }, [id, conRuta]);
  const { entrada } = gym;
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [0, 30, 25], fov: 42 }} style={{ touchAction: "none" }}>
      <color attach="background" args={["#0b0b0d"]} />
      <Sala />
      <ambientLight intensity={1.7} />
      <directionalLight position={[8, 16, 10]} intensity={1.6} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[gym.ancho, gym.fondo]} /><meshStandardMaterial color="#4a4d57" /></mesh>
      {gym.zonas.map((z) => {
        const t = textura(z.nombre.toUpperCase(), "#ffffff");
        return (
          <group key={z.id} position={[z.x, 0, z.z]}>
            <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[z.ancho, z.fondo]} /><meshStandardMaterial color={z.color} transparent opacity={0.55} /></mesh>
            <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.95 * t.ratio, 0.95]} /><meshBasicMaterial map={t.map} transparent opacity={0.85} depthWrite={false} /></mesh>
          </group>
        );
      })}
      {machines.map((m) => <Maquina key={m.id} m={m} objetivo={m.id === id} onSelect={onSelect} />)}
      {vista !== "dentro" && <><mesh position={[entrada.x, 0.5, entrada.z]}><coneGeometry args={[0.35, 1, 20]} /><meshStandardMaterial color="#5aa9ff" emissive="#5aa9ff" emissiveIntensity={0.5} /></mesh>
      <Etiqueta texto="Entrada" x={entrada.x} z={entrada.z} y={1.6} color="#000000" fondo="#8cc4ff" alto={0.75} /></>}
      {puntos && <Ruta key={id} puntos={puntos} />}
      <OrbitControls makeDefault enableDamping maxPolarAngle={vista === "dentro" ? Math.PI / 1.8 : Math.PI / 2.2} minDistance={vista === "dentro" ? 0.6 : 1.5} maxDistance={90} />
      <Camara objetivo={objetivo} vista={vista} orden={orden} />
    </Canvas>
  );
}
