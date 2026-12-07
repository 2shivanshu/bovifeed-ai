import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

/**
 * 3D AgriBot Assistant Drone
 */
function AgriBotMesh({ isThinking = false }) {
  const botRef = useRef();
  const rotorRef = useRef();
  const eyeRef = useRef();

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    // Hover bob
    if (botRef.current) {
      botRef.current.position.y = Math.sin(t * 2) * 0.1;
      botRef.current.rotation.y = Math.sin(t * 0.8) * 0.25;
      botRef.current.rotation.z = Math.cos(t * 1.5) * 0.05;
    }

    // High speed propeller / rotor spinning
    if (rotorRef.current) {
      rotorRef.current.rotation.y += 0.35;
    }

    // Eye pulsing when thinking vs idle
    if (eyeRef.current) {
      const pulseSpeed = isThinking ? 6 : 2;
      const intensity = 0.8 + Math.sin(t * pulseSpeed) * 0.4;
      eyeRef.current.scale.set(intensity, intensity, intensity);
    }
  });

  return (
    <group ref={botRef}>
      {/* Spherical Main Body */}
      <mesh castShadow>
        <sphereGeometry args={[0.7, 32, 32]} />
        <meshStandardMaterial
          color="#123D2A" // Deep Forest Green
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>

      {/* Decorative Agri Accent Ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.75, 0.05, 16, 32]} />
        <meshStandardMaterial color="#B7DB78" roughness={0.3} metalness={0.6} />
      </mesh>

      {/* Visor / Optical Eye Base */}
      <mesh position={[0, 0.1, 0.55]}>
        <boxGeometry args={[0.65, 0.28, 0.25]} />
        <meshStandardMaterial color="#0A140F" roughness={0.1} />
      </mesh>

      {/* Glowing AI Visor Eye */}
      <group ref={eyeRef} position={[0, 0.1, 0.68]}>
        <mesh>
          <capsuleGeometry args={[0.07, 0.32, 8, 16]} />
          <meshBasicMaterial color={isThinking ? '#FACC15' : '#B7DB78'} />
        </mesh>
      </group>

      {/* Top Antenna & Propeller Rotor Mast */}
      <mesh position={[0, 0.8, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.3, 8]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Rotating Rotor Blades */}
      <group ref={rotorRef} position={[0, 0.95, 0]}>
        <mesh>
          <boxGeometry args={[1.6, 0.02, 0.12]} />
          <meshStandardMaterial color="#A3E635" roughness={0.4} />
        </mesh>
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <boxGeometry args={[1.6, 0.02, 0.12]} />
          <meshStandardMaterial color="#A3E635" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.06, 12]} />
          <meshStandardMaterial color="#123D2A" />
        </mesh>
      </group>

      {/* Small Thruster Pods on Sides */}
      <mesh position={[0.75, -0.2, 0]} rotation={[0, 0, 0.3]}>
        <cylinderGeometry args={[0.15, 0.18, 0.45, 12]} />
        <meshStandardMaterial color="#1E6B45" roughness={0.4} />
      </mesh>
      <mesh position={[-0.75, -0.2, 0]} rotation={[0, 0, -0.3]}>
        <cylinderGeometry args={[0.15, 0.18, 0.45, 12]} />
        <meshStandardMaterial color="#1E6B45" roughness={0.4} />
      </mesh>

      {/* Thruster exhaust glow */}
      <mesh position={[0.75, -0.45, 0]}>
        <coneGeometry args={[0.1, 0.25, 8]} />
        <meshBasicMaterial color="#B7DB78" transparent opacity={0.6} />
      </mesh>
      <mesh position={[-0.75, -0.45, 0]}>
        <coneGeometry args={[0.1, 0.25, 8]} />
        <meshBasicMaterial color="#B7DB78" transparent opacity={0.6} />
      </mesh>
    </group>
  );
}

export default function AgriBot3D({
  isThinking = false,
  height = '200px',
  interactive = false
}) {
  return (
    <div className="relative w-full overflow-hidden" style={{ height }}>
      <Canvas camera={{ position: [0, 0.2, 2.8], fov: 40 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.9} />
        <directionalLight position={[3, 5, 3]} intensity={1.5} color="#FFFBEB" />
        <directionalLight position={[-3, -2, -2]} intensity={0.7} color="#78B85A" />

        <Float speed={2.5} rotationIntensity={0.6} floatIntensity={1}>
          <AgriBotMesh isThinking={isThinking} />
        </Float>

        {interactive && <OrbitControls enableZoom={false} />}
      </Canvas>
    </div>
  );
}
