"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial } from "@react-three/drei";
import type { Mesh } from "three";

function Blob() {
  const mesh = useRef<Mesh>(null);

  useFrame((state, delta) => {
    const m = mesh.current;
    if (!m) return;
    m.rotation.y += (state.pointer.x * 0.8 - m.rotation.y) * 0.05;
    m.rotation.x += (-state.pointer.y * 0.8 - m.rotation.x) * 0.05;
    m.rotation.z += delta * 0.1;
  });

  return (
    <Float speed={1.5} rotationIntensity={0.3} floatIntensity={1}>
      <mesh ref={mesh} scale={2.1}>
        <icosahedronGeometry args={[1, 8]} />
        <MeshDistortMaterial
          color="#6f7cff"
          distort={0.45}
          speed={2}
          roughness={0.15}
          metalness={0.6}
        />
      </mesh>
    </Float>
  );
}

export default function HeroScene() {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  // Stop rendering while the hero is scrolled out of view (saves battery/GPU).
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting)
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="h-full w-full">
      <Canvas
        frameloop={visible ? "always" : "never"}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 6], fov: 45 }}
        eventSource={document.body as HTMLElement}
        eventPrefix="client"
        className="!pointer-events-none"
      >
        <ambientLight intensity={0.4} />
        <directionalLight position={[3, 4, 5]} intensity={2.5} />
        <pointLight position={[-4, -2, -3]} color="#ff8fd8" intensity={20} />
        <group position={[2.2, 0, 0]}>
          <Blob />
        </group>
      </Canvas>
    </div>
  );
}
