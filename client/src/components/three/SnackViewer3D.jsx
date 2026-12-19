import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, OrbitControls, Sparkles } from '@react-three/drei';

function SnackMesh({ preset = 'snack', accentColor = '#00D9FF' }) {
  const ref = useRef(null);

  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = state.clock.getElapsedTime() * 0.7;
  });

  return (
    <Float speed={2} rotationIntensity={0.4} floatIntensity={0.8}>
      <group ref={ref}>
        {preset === 'chips' && (
          <group>
            <mesh>
              <boxGeometry args={[1.35, 1.85, 0.45]} />
              <meshStandardMaterial color="#181230" roughness={0.3} metalness={0.5} />
            </mesh>
            <mesh position={[0, 0, 0.24]}>
              <boxGeometry args={[1.05, 1.25, 0.04]} />
              <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.1} />
            </mesh>
          </group>
        )}

        {preset === 'chocolate' && (
          <group rotation={[0.2, 0.3, 0]}>
            <mesh>
              <boxGeometry args={[1.7, 1.1, 0.28]} />
              <meshStandardMaterial color="#23123A" roughness={0.35} metalness={0.4} />
            </mesh>
            <mesh position={[0, 0, 0.16]}>
              <boxGeometry args={[1.45, 0.78, 0.04]} />
              <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.2} />
            </mesh>
          </group>
        )}

        {preset === 'biscuits' && (
          <group rotation={[0.35, 0, 0]}>
            <mesh>
              <cylinderGeometry args={[1.0, 1.0, 0.28, 32]} />
              <meshStandardMaterial color="#141C3A" roughness={0.35} metalness={0.45} />
            </mesh>
            <mesh position={[0, 0.15, 0]}>
              <torusGeometry args={[0.72, 0.06, 12, 32]} />
              <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.6} />
            </mesh>
          </group>
        )}

        {preset === 'noodles' && (
          <group>
            <mesh>
              <cylinderGeometry args={[0.82, 0.56, 1.5, 24]} />
              <meshStandardMaterial color="#17132E" roughness={0.35} metalness={0.4} />
            </mesh>
            <mesh position={[0, 0.76, 0]}>
              <cylinderGeometry args={[0.88, 0.88, 0.16, 24]} />
              <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.4} />
            </mesh>
          </group>
        )}

        {preset === 'drink' && (
          <group>
            <mesh>
              <cylinderGeometry args={[0.58, 0.58, 1.85, 28]} />
              <meshStandardMaterial color="#0D1836" roughness={0.2} metalness={0.8} />
            </mesh>
            <mesh position={[0, 0.05, 0]}>
              <cylinderGeometry args={[0.595, 0.595, 0.6, 28]} />
              <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.3} />
            </mesh>
          </group>
        )}

        {(preset === 'snack' || !['chips', 'chocolate', 'biscuits', 'noodles', 'drink'].includes(preset)) && (
          <group>
            <mesh>
              <octahedronGeometry args={[1.05, 0]} />
              <meshStandardMaterial color="#141834" roughness={0.3} metalness={0.6} />
            </mesh>
            <mesh rotation={[Math.PI / 3, 0, 0]}>
              <torusGeometry args={[1.35, 0.045, 10, 40]} />
              <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.8} />
            </mesh>
          </group>
        )}
      </group>
    </Float>
  );
}

export default function SnackViewer3D({ preset = 'snack', accentColor = '#00D9FF' }) {
  return (
    <div className="w-full h-full min-h-[260px]">
      <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0.4, 3.8], fov: 42 }} gl={{ alpha: true }}>
        <ambientLight intensity={0.85} />
        <pointLight position={[3, 3, 3]} intensity={18} color={accentColor} />
        <pointLight position={[-3, -2, 2]} intensity={12} color="#A855F7" />
        <Sparkles count={24} scale={4} size={2} speed={0.4} color={accentColor} />
        <SnackMesh preset={preset} accentColor={accentColor} />
        <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={1.2} />
      </Canvas>
    </div>
  );
}
