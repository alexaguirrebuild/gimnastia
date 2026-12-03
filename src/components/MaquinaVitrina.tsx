"use client";
import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type * as THREE from "three";
import { gym } from "@/lib/seed";
import type { Machine } from "@/lib/types";
import { Piezas } from "./Maquina3D";

function Giro({ m, girar }: { m: Machine; girar: boolean }) {
  const g = useRef<THREE.Group>(null);
  useFrame((_, dt) => { if (g.current && girar) g.current.rotation.y += dt * 0.35; });
  const color = gym.zonas.find((z) => z.id === m.zona)!.color;
  return (
    <group ref={g} rotation={[0, -0.6, 0]}>
      <group rotation={[0, m.rotacion ? -m.rotacion : 0, 0]}><Piezas m={m} color={color} brillo={false} /></group>
    </group>
  );
}

/** Una máquina de la sala sobre caucho, con luz de nave: la que se pinta en la respuesta del coach y en el inicio. */
export default function MaquinaVitrina({ m, girar = true }: { m: Machine; girar?: boolean }) {
  const tam = Math.max(m.ancho, m.fondo, m.alto);
  const dist = 1.9 + tam * 1.55;
  return (
    <Canvas shadows dpr={[1, 2]} camera={{ position: [dist * 0.72, m.alto * 0.75 + 1.1, dist * 0.72], fov: 32 }} gl={{ antialias: true }} style={{ touchAction: "pan-y" }}>
      <color attach="background" args={["#141519"]} />
      <fog attach="fog" args={["#141519", dist * 1.4, dist * 3]} />
      <ambientLight intensity={0.25} />
      <directionalLight position={[3, 6, 2]} intensity={2.2} castShadow shadow-mapSize={[1024, 1024]} />
      <Environment resolution={128}>
        {/* tubos fluorescentes del techo y un rebote cálido lateral */}
        <Lightformer form="rect" intensity={3} position={[0, 5, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[8, 0.6, 1]} />
        <Lightformer form="rect" intensity={2} position={[0, 5, -3]} rotation={[Math.PI / 2, 0, 0]} scale={[8, 0.6, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#ffd27a" position={[-5, 1.5, 2]} rotation={[0, Math.PI / 2, 0]} scale={[3, 2, 1]} />
        <Lightformer form="ring" intensity={0.8} color="#9fb6ff" position={[4, 2, -3]} scale={2} />
      </Environment>
      <group position={[0, 0, 0]}>
        <Giro m={m} girar={girar} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[30, 64]} /><meshStandardMaterial color="#1b1c21" roughness={0.95} /></mesh>
        <ContactShadows position={[0, 0.005, 0]} opacity={0.75} scale={tam * 3} blur={2.4} far={2.5} />
      </group>
      <OrbitControls target={[0, m.alto * 0.45, 0]} enablePan={false} enableZoom={false} maxPolarAngle={Math.PI / 2.1} minPolarAngle={0.5} />
    </Canvas>
  );
}
