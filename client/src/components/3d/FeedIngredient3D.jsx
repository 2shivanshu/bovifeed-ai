import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

/**
 * 3D Corn Cob with golden kernels and husk
 */
function CornCob3D({ scale = 1 }) {
  const groupRef = useRef();

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.6;
      groupRef.current.rotation.x = Math.sin(t * 0.4) * 0.15;
    }
  });

  // Generate rows of golden maize kernels
  const kernels = React.useMemo(() => {
    const arr = [];
    const rows = 12;
    const around = 10;
    for (let r = 0; r < rows; r++) {
      const y = (r - rows / 2) * 0.16;
      const radius = 0.38 - Math.abs(y) * 0.1;
      for (let a = 0; a < around; a++) {
        const theta = (a / around) * Math.PI * 2 + (r % 2 === 0 ? 0.1 : 0);
        const x = Math.cos(theta) * radius;
        const z = Math.sin(theta) * radius;
        arr.push({ x, y, z, id: `${r}-${a}` });
      }
    }
    return arr;
  }, []);

  return (
    <group ref={groupRef} scale={scale}>
      {/* Central Cob Core */}
      <mesh>
        <cylinderGeometry args={[0.3, 0.28, 2.2, 12]} />
        <meshStandardMaterial color="#EAB308" roughness={0.4} />
      </mesh>

      {/* Kernels */}
      {kernels.map((k) => (
        <mesh key={k.id} position={[k.x, k.y, k.z]}>
          <sphereGeometry args={[0.075, 8, 8]} />
          <meshStandardMaterial color="#FACC15" roughness={0.3} metalness={0.1} />
        </mesh>
      ))}

      {/* Green Husk leaves at base */}
      <mesh position={[0, -1.1, 0.2]} rotation={[0.4, 0, 0.2]}>
        <coneGeometry args={[0.35, 1.2, 5]} />
        <meshStandardMaterial color="#4D7C0F" roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[-0.2, -1.1, -0.1]} rotation={[-0.3, 0, -0.4]}>
        <coneGeometry args={[0.35, 1.2, 5]} />
        <meshStandardMaterial color="#65A30D" roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/**
 * 3D Feed Pellet / Silage Clump
 */
function FeedPellet3D({ scale = 1 }) {
  const groupRef = useRef();

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.5;
      groupRef.current.rotation.z = Math.cos(t * 0.5) * 0.2;
    }
  });

  return (
    <group ref={groupRef} scale={scale}>
      {/* Pressed Cylinder Pellet */}
      <mesh castShadow>
        <cylinderGeometry args={[0.5, 0.5, 1.6, 16]} />
        <meshStandardMaterial color="#78350F" roughness={0.8} />
      </mesh>
      {/* Golden Bran specks */}
      <mesh position={[0.51, 0.2, 0.1]} scale={0.06}>
        <sphereGeometry args={[1, 6, 6]} />
        <meshStandardMaterial color="#F59E0B" />
      </mesh>
      <mesh position={[-0.51, -0.3, -0.1]} scale={0.06}>
        <sphereGeometry args={[1, 6, 6]} />
        <meshStandardMaterial color="#F59E0B" />
      </mesh>
      <mesh position={[0.2, 0.81, 0.2]} scale={0.07}>
        <sphereGeometry args={[1, 6, 6]} />
        <meshStandardMaterial color="#D97706" />
      </mesh>
    </group>
  );
}

export default function FeedIngredient3D({
  type = 'corn',
  height = '240px',
  interactive = true,
  title
}) {
  return (
    <div className="relative w-full rounded-2xl overflow-hidden glass-card p-1" style={{ height }}>
      {title && (
        <div className="absolute top-3 left-4 z-10 flex items-center space-x-2">
          <span className="h-2 w-2 rounded-full bg-agri-primary animate-pulse"></span>
          <span className="text-xs font-bold text-agri-primary uppercase tracking-wider">
            {title}
          </span>
        </div>
      )}

      <Canvas camera={{ position: [0, 0, 3.2], fov: 45 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.9} />
        <directionalLight position={[4, 6, 4]} intensity={1.5} color="#FFFBEB" />
        <directionalLight position={[-4, -4, -2]} intensity={0.5} color="#84CC16" />

        <Float speed={2} rotationIntensity={0.8} floatIntensity={1}>
          {type === 'corn' ? <CornCob3D /> : <FeedPellet3D />}
        </Float>

        {interactive && <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={1.2} />}
      </Canvas>
    </div>
  );
}
