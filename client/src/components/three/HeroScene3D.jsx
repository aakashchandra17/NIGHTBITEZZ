import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';

function CyberWolfMascot() {
  const groupRef = useRef(null);
  const headRef = useRef(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(t * 1.4) * 0.14 - 0.15;
    }
    if (headRef.current) {
      const targetX = state.pointer.y * 0.18;
      const targetY = state.pointer.x * 0.35;
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, -targetX, 0.06);
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, targetY, 0.06);
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.15, 0]}>
      {/* Dark Futuristic Hoodie Torso */}
      <mesh position={[0, -0.82, 0]}>
        <cylinderGeometry args={[0.62, 0.88, 1.25, 16]} />
        <meshStandardMaterial color="#101426" roughness={0.45} metalness={0.3} />
      </mesh>
      {/* Neon Purple Hoodie Collar Ring */}
      <mesh position={[0, -0.24, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.62, 0.075, 12, 32]} />
        <meshStandardMaterial
          color="#A855F7"
          emissive="#A855F7"
          emissiveIntensity={1.5}
          roughness={0.2}
        />
      </mesh>
      {/* Electric Blue Hoodie Drawstrings */}
      <mesh position={[-0.2, -0.78, 0.66]}>
        <cylinderGeometry args={[0.025, 0.025, 0.55, 8]} />
        <meshStandardMaterial color="#00D9FF" emissive="#00D9FF" emissiveIntensity={1.4} />
      </mesh>
      <mesh position={[0.2, -0.78, 0.66]}>
        <cylinderGeometry args={[0.025, 0.025, 0.55, 8]} />
        <meshStandardMaterial color="#00D9FF" emissive="#00D9FF" emissiveIntensity={1.4} />
      </mesh>
      {/* Glowing Chest Core Emblem */}
      <mesh position={[0, -0.68, 0.72]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.2, 0.2, 0.06]} />
        <meshStandardMaterial color="#00D9FF" emissive="#00D9FF" emissiveIntensity={1.8} />
      </mesh>

      {/* Head & Hood Cowl Group (tracks pointer) */}
      <group ref={headRef} position={[0, 0.36, 0]}>
        {/* Outer Hoodie Cowl */}
        <mesh>
          <dodecahedronGeometry args={[0.74, 1]} />
          <meshStandardMaterial color="#151833" roughness={0.5} metalness={0.35} />
        </mesh>

        {/* Wolf Face Plate */}
        <mesh position={[0, -0.02, 0.34]}>
          <boxGeometry args={[0.82, 0.72, 0.56]} />
          <meshStandardMaterial color="#0B1020" roughness={0.4} metalness={0.45} />
        </mesh>

        {/* Wolf Snout */}
        <mesh position={[0, -0.16, 0.68]}>
          <boxGeometry args={[0.38, 0.26, 0.34]} />
          <meshStandardMaterial color="#11172E" roughness={0.4} metalness={0.35} />
        </mesh>
        {/* Neon Nose */}
        <mesh position={[0, -0.1, 0.86]}>
          <octahedronGeometry args={[0.07, 0]} />
          <meshStandardMaterial color="#A855F7" emissive="#A855F7" emissiveIntensity={2} />
        </mesh>
        {/* Mischievous Smirk */}
        <mesh position={[0.04, -0.23, 0.85]} rotation={[0, 0, 0.12]}>
          <boxGeometry args={[0.22, 0.025, 0.03]} />
          <meshStandardMaterial color="#00D9FF" emissive="#00D9FF" emissiveIntensity={2.2} />
        </mesh>

        {/* Glowing Electric Blue Eyes */}
        <mesh position={[-0.2, 0.06, 0.63]} rotation={[0, 0, -0.14]}>
          <boxGeometry args={[0.2, 0.075, 0.05]} />
          <meshStandardMaterial color="#00D9FF" emissive="#00D9FF" emissiveIntensity={3} />
        </mesh>
        <mesh position={[0.2, 0.06, 0.63]} rotation={[0, 0, 0.14]}>
          <boxGeometry args={[0.2, 0.075, 0.05]} />
          <meshStandardMaterial color="#00D9FF" emissive="#00D9FF" emissiveIntensity={3} />
        </mesh>

        {/* Pointed Cyber Wolf Ears */}
        <group position={[-0.42, 0.72, 0.05]} rotation={[0, 0, 0.28]}>
          <mesh>
            <coneGeometry args={[0.22, 0.62, 4]} />
            <meshStandardMaterial color="#141836" roughness={0.35} metalness={0.5} />
          </mesh>
          <mesh position={[0, -0.02, 0.06]}>
            <coneGeometry args={[0.12, 0.42, 4]} />
            <meshStandardMaterial color="#A855F7" emissive="#A855F7" emissiveIntensity={1.9} />
          </mesh>
        </group>

        <group position={[0.42, 0.72, 0.05]} rotation={[0, 0, -0.28]}>
          <mesh>
            <coneGeometry args={[0.22, 0.62, 4]} />
            <meshStandardMaterial color="#141836" roughness={0.35} metalness={0.5} />
          </mesh>
          <mesh position={[0, -0.02, 0.06]}>
            <coneGeometry args={[0.12, 0.42, 4]} />
            <meshStandardMaterial color="#00D9FF" emissive="#00D9FF" emissiveIntensity={1.9} />
          </mesh>
        </group>

        {/* Gaming Headset Side Cups */}
        <mesh position={[-0.66, 0.02, 0.06]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.2, 0.2, 0.14, 16]} />
          <meshStandardMaterial color="#A855F7" emissive="#A855F7" emissiveIntensity={1.1} />
        </mesh>
        <mesh position={[0.66, 0.02, 0.06]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.2, 0.2, 0.14, 16]} />
          <meshStandardMaterial color="#00D9FF" emissive="#00D9FF" emissiveIntensity={1.1} />
        </mesh>
      </group>
    </group>
  );
}

function FloatingSnack({ position, color, kind, speed = 1.6 }) {
  const ref = useRef(null);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime();
    ref.current.rotation.y = t * 0.75 * speed;
    ref.current.rotation.z = Math.sin(t * 0.9) * 0.16;
  });

  return (
    <Float speed={speed} rotationIntensity={0.6} floatIntensity={1.1} position={position}>
      <group ref={ref}>
        {kind === 'chips' && (
          <group>
            <mesh>
              <boxGeometry args={[0.52, 0.72, 0.2]} />
              <meshStandardMaterial color="#18122E" roughness={0.3} metalness={0.5} />
            </mesh>
            <mesh position={[0, 0, 0.11]}>
              <boxGeometry args={[0.38, 0.45, 0.02]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.2} />
            </mesh>
          </group>
        )}
        {kind === 'drink' && (
          <group>
            <mesh>
              <cylinderGeometry args={[0.2, 0.2, 0.68, 20]} />
              <meshStandardMaterial color="#0C1732" roughness={0.2} metalness={0.75} />
            </mesh>
            <mesh position={[0, 0, 0]}>
              <cylinderGeometry args={[0.205, 0.205, 0.22, 20]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.4} />
            </mesh>
          </group>
        )}
        {kind === 'chocolate' && (
          <group>
            <mesh>
              <boxGeometry args={[0.64, 0.38, 0.12]} />
              <meshStandardMaterial color="#27133A" roughness={0.35} metalness={0.4} />
            </mesh>
            <mesh position={[0, 0, 0.07]}>
              <boxGeometry args={[0.54, 0.26, 0.02]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.3} />
            </mesh>
          </group>
        )}
        {kind === 'noodles' && (
          <group>
            <mesh>
              <cylinderGeometry args={[0.28, 0.2, 0.56, 16]} />
              <meshStandardMaterial color="#181430" roughness={0.35} metalness={0.35} />
            </mesh>
            <mesh position={[0, 0.28, 0]}>
              <cylinderGeometry args={[0.3, 0.3, 0.06, 16]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.5} />
            </mesh>
          </group>
        )}
      </group>
    </Float>
  );
}

function NeonMoonAndSkyline() {
  const buildings = useMemo(
    () => [
      { x: -5.4, w: 0.7, h: 2.8, c: '#A855F7' },
      { x: -4.4, w: 0.85, h: 3.6, c: '#00D9FF' },
      { x: -3.3, w: 0.65, h: 2.4, c: '#FF36C9' },
      { x: -2.2, w: 0.9, h: 4.1, c: '#A855F7' },
      { x: 2.3, w: 0.85, h: 3.8, c: '#00D9FF' },
      { x: 3.4, w: 0.75, h: 2.9, c: '#A855F7' },
      { x: 4.5, w: 0.95, h: 3.5, c: '#FF36C9' },
      { x: 5.6, w: 0.7, h: 2.5, c: '#00D9FF' },
    ],
    []
  );

  return (
    <group position={[0, -0.4, -4.6]}>
      {/* Neon Moon */}
      <group position={[2.2, 2.35, -1.5]}>
        <mesh>
          <sphereGeometry args={[1.15, 24, 24]} />
          <meshStandardMaterial
            color="#A855F7"
            emissive="#A855F7"
            emissiveIntensity={1.3}
            roughness={0.3}
          />
        </mesh>
        <mesh rotation={[0.45, 0.25, 0]}>
          <torusGeometry args={[1.52, 0.035, 10, 48]} />
          <meshStandardMaterial color="#00D9FF" emissive="#00D9FF" emissiveIntensity={2} />
        </mesh>
      </group>

      {/* Cyberpunk City Skyline */}
      {buildings.map((b, idx) => (
        <group key={idx} position={[b.x, -2.5 + b.h / 2, 0]}>
          <mesh>
            <boxGeometry args={[b.w, b.h, 0.6]} />
            <meshStandardMaterial color="#090D1F" roughness={0.6} metalness={0.4} />
          </mesh>
          <mesh position={[0, b.h / 2 - 0.06, 0.31]}>
            <boxGeometry args={[b.w * 0.82, 0.06, 0.04]} />
            <meshStandardMaterial color={b.c} emissive={b.c} emissiveIntensity={2} />
          </mesh>
          <mesh position={[0, 0, 0.31]}>
            <boxGeometry args={[0.08, b.h * 0.65, 0.04]} />
            <meshStandardMaterial color={b.c} emissive={b.c} emissiveIntensity={1.2} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function SceneRig() {
  const rigRef = useRef(null);

  useFrame((state) => {
    if (!rigRef.current) return;
    rigRef.current.rotation.y = THREE.MathUtils.lerp(
      rigRef.current.rotation.y,
      state.pointer.x * 0.14,
      0.04
    );
    rigRef.current.rotation.x = THREE.MathUtils.lerp(
      rigRef.current.rotation.x,
      -state.pointer.y * 0.08,
      0.04
    );
  });

  return (
    <group ref={rigRef}>
      <NeonMoonAndSkyline />
      <CyberWolfMascot />
      <FloatingSnack position={[-2.15, 0.85, 0.4]} color="#FF762E" kind="chips" speed={1.5} />
      <FloatingSnack position={[2.15, 0.95, 0.35]} color="#00D9FF" kind="drink" speed={1.8} />
      <FloatingSnack position={[-1.85, -0.8, 0.7]} color="#A855F7" kind="chocolate" speed={1.4} />
      <FloatingSnack position={[1.95, -0.75, 0.65]} color="#FF36C9" kind="noodles" speed={1.65} />
    </group>
  );
}

export default function HeroScene3D() {
  return (
    <div className="w-full h-full min-h-[360px]">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.3, 5.2], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={0.75} />
        <pointLight position={[3, 4, 4]} intensity={22} color="#00D9FF" />
        <pointLight position={[-3, 2, 3]} intensity={24} color="#A855F7" />
        <pointLight position={[0, -2, 3]} intensity={10} color="#FF36C9" />

        <Stars radius={40} depth={30} count={600} factor={2.5} fade speed={0.8} />
        <Sparkles count={48} scale={7} size={2.2} speed={0.45} color="#00D9FF" />
        <Sparkles count={36} scale={6} size={2.6} speed={0.35} color="#A855F7" />

        <SceneRig />
      </Canvas>
    </div>
  );
}
