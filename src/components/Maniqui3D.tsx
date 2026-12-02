"use client";
import { OrbitControls } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { ANIMACIONES, articulaciones, fase, interpolar, type Articulaciones, type V3 } from "@/lib/figura";

const PIEL = "#d9a583", ROPA = "#ff5a1f", PANTALON = "#2b2f3a", METAL = "#b9bec9";
const arriba = new THREE.Vector3(0, 1, 0), A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3();

/** Coloca una cápsula o cilindro unitario (alto 1) entre dos puntos. */
function entre(m: THREE.Object3D | null | undefined, a: V3, b: V3) {
  if (!m) return;
  A.set(...a); B.set(...b); D.subVectors(B, A);
  m.position.addVectors(A, B).multiplyScalar(0.5);
  m.scale.y = D.length();
  m.quaternion.setFromUnitVectors(arriba, D.normalize());
}
const medio = (a: V3, b: V3): V3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];

// [radio arriba, radio abajo, color]: torso, y por lado muslo, tibia, pie, brazo, antebrazo
const TRAMOS: [(j: Articulaciones) => [V3, V3], number, number, string][] = [
  [(j) => [j.pelvis, j.cuello], 0.17, 0.13, ROPA],
  ...[0, 1].flatMap((i): [(j: Articulaciones) => [V3, V3], number, number, string][] => [
    [(j) => [j.rodilla[i], j.cadera[i]], 0.09, 0.065, PANTALON], [(j) => [j.tobillo[i], j.rodilla[i]], 0.062, 0.04, PANTALON], [(j) => [j.tobillo[i], j.punta[i]], 0.04, 0.05, "#f3f1ea"],
    [(j) => [j.codo[i], j.hombro[i]], 0.055, 0.042, ROPA], [(j) => [j.mano[i], j.codo[i]], 0.042, 0.03, PIEL],
  ]),
];
const BOLAS: [(j: Articulaciones) => V3, number, string][] = [
  [(j) => j.cabeza, 0.115, PIEL], [(j) => j.pelvis, 0.14, PANTALON], [(j) => j.cuello, 0.07, PIEL],
  ...[0, 1].flatMap((i): [(j: Articulaciones) => V3, number, string][] => [
    [(j) => j.hombro[i], 0.068, ROPA], [(j) => j.codo[i], 0.044, PIEL], [(j) => j.mano[i], 0.045, PIEL], [(j) => j.cadera[i], 0.1, PANTALON], [(j) => j.rodilla[i], 0.066, PANTALON],
  ]),
];

function Figura({ id, fijo }: { id: string; fijo?: number }) {
  const an = ANIMACIONES[id];
  const tramos = useRef<(THREE.Mesh | null)[]>([]);
  const bolas = useRef<(THREE.Mesh | null)[]>([]);
  const objetos = useRef<(THREE.Object3D | null)[]>([]);
  const t = useRef(0);
  useFrame((_, dt) => {
    t.current += Math.min(dt, 0.1);
    const j = articulaciones(interpolar(an.a, an.b, fijo ?? fase(t.current, an.seg ?? 1.5)));
    TRAMOS.forEach(([f], i) => entre(tramos.current[i], ...f(j)));
    BOLAS.forEach(([f], i) => bolas.current[i]?.position.set(...f(j)));
    const o = objetos.current;
    const c = medio(j.mano[0], j.mano[1]);
    const poner = (x: THREE.Object3D | null | undefined, p: V3) => x?.position.set(...p);
    if (an.sujeta === "barra") poner(o[0], c);
    else if (an.sujeta === "barraHombros") poner(o[0], [0, j.cuello[1] - 0.01, j.cuello[2] - 0.13]);
    else if (an.sujeta === "placa") poner(o[0], [0, (j.tobillo[0][1] + j.punta[0][1]) / 2, (j.tobillo[0][2] + j.punta[0][2]) / 2 + 0.05]);
    else if (an.sujeta === "mancuernas" || an.sujeta === "agarre") { poner(o[0], j.mano[0]); poner(o[1], j.mano[1]); }
    else if (an.sujeta) poner(o[0], [c[0], c[1] - (an.sujeta === "kettlebell" ? 0.1 : 0.02), c[2] + 0.02]);
    if (an.cable) {
      const [y, z, x] = an.cable;
      if (x) { entre(o[2], j.mano[0], [x, y, z]); entre(o[3], j.mano[1], [-x, y, z]); }
      else if (an.sujeta === "agarre") { entre(o[2], j.mano[0], [0, y, z]); entre(o[3], j.mano[1], [0, y, z]); }
      else entre(o[2], c, [0, y, z]);
    }
  });
  const ref = (i: number) => (e: THREE.Object3D | null) => { objetos.current[i] = e; };
  const acero = <meshStandardMaterial color={METAL} metalness={0.5} roughness={0.35} />;
  const disco = (x: number, r: number, w: number) => <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[r, r, w, 24]} /><meshStandardMaterial color="#202229" roughness={0.7} /></mesh>;
  const barra = (ancho: number, r: number) => (
    <group ref={ref(0)}>
      <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.016, 0.016, ancho, 12]} />{acero}</mesh>
      {r > 0 && [-1, 1].flatMap((l) => [disco(l * (ancho / 2 - 0.12), r, 0.05), disco(l * (ancho / 2 - 0.18), r, 0.05)])}
    </group>
  );
  const mancuerna = (i: number, lado: boolean) => <group key={i} ref={ref(i)} rotation={[0, lado ? Math.PI / 2 : 0, 0]}><mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.018, 0.018, 0.24, 10]} />{acero}</mesh>{disco(0.1, 0.06, 0.07)}{disco(-0.1, 0.06, 0.07)}</group>;
  return (
    <group>
      {TRAMOS.map(([, r1, r2, color], i) => <mesh key={i} ref={(e) => { tramos.current[i] = e; }}><cylinderGeometry args={[r1, r2, 1, 18]} /><meshStandardMaterial color={color} roughness={0.75} /></mesh>)}
      {BOLAS.map(([, r, color], i) => <mesh key={i} ref={(e) => { bolas.current[i] = e; }}><sphereGeometry args={[r, 20, 16]} /><meshStandardMaterial color={color} roughness={0.75} /></mesh>)}
      {an.cajas?.map(([w, h, d, x, y, z, g = 0], i) => <mesh key={i} position={[x, y, z]} rotation={[(g * Math.PI) / 180, 0, 0]}><boxGeometry args={[w, h, d]} /><meshStandardMaterial color="#4a4e5a" roughness={0.8} /></mesh>)}
      {(an.sujeta === "barra" || an.sujeta === "barraHombros") && barra(an.cable ? 0.7 : 1.7, an.cable ? 0 : 0.2)}
      {an.sujeta === "placa" && <group ref={ref(0)}><mesh rotation={[0.9, 0, 0]}><boxGeometry args={[0.7, 0.5, 0.06]} />{acero}</mesh></group>}
      {an.sujeta === "mancuernas" && [0, 1].map((i) => mancuerna(i, true))}
      {an.sujeta === "mancuernaPecho" && <group ref={ref(0)} rotation={[0, 0, Math.PI / 2]}><mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.02, 0.02, 0.24, 10]} />{acero}</mesh>{disco(0.1, 0.085, 0.08)}{disco(-0.1, 0.085, 0.08)}</group>}
      {an.sujeta === "kettlebell" && <group ref={ref(0)}><mesh><sphereGeometry args={[0.1, 20, 16]} /><meshStandardMaterial color="#202229" /></mesh><mesh position={[0, 0.1, 0]}><torusGeometry args={[0.055, 0.015, 10, 20]} />{acero}</mesh></group>}
      {an.sujeta === "agarre" && [0, 1].map((i) => <group key={i} ref={ref(i)}><mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.02, 0.02, 0.13, 10]} />{acero}</mesh></group>)}
      {an.cable && [2, 3].slice(0, an.cable[2] || an.sujeta === "agarre" ? 2 : 1).map((i) => <mesh key={i} ref={ref(i)}><cylinderGeometry args={[0.008, 0.008, 1, 6]} />{acero}</mesh>)}
    </group>
  );
}

export default function Maniqui3D({ id, fijo }: { id: string; fijo?: number }) {
  const mira = useMemo((): V3 => {
    const an = ANIMACIONES[id];
    const ys = [an.a, an.b].flatMap((q) => { const j = articulaciones(q); return [j.cabeza, ...j.mano, ...j.tobillo]; });
    const min = (k: 0 | 1 | 2) => Math.min(...ys.map((p) => p[k])), max = (k: 0 | 1 | 2) => Math.max(...ys.map((p) => p[k]));
    return [0, (min(1) + max(1)) / 2, (min(2) + max(2)) / 2];
  }, [id]);
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [mira[0] + 2.5, mira[1] + 0.6, mira[2] + 1.5], fov: 40 }} gl={{ preserveDrawingBuffer: fijo !== undefined }}>
      <color attach="background" args={["#1b1c21"]} />
      <hemisphereLight args={["#ffffff", "#3a3030", 1.6]} />
      <directionalLight position={[3, 5, 4]} intensity={2} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}><circleGeometry args={[1.6, 48]} /><meshStandardMaterial color="#26282f" /></mesh>
      <Figura key={id} id={id} fijo={fijo} />
      <OrbitControls target={mira} enablePan={false} enableZoom={false} maxPolarAngle={Math.PI / 2} />
    </Canvas>
  );
}
