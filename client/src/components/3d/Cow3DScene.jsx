import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Float, SoftShadows } from '@react-three/drei';
import * as THREE from 'three';
import { ProceduralCow } from './ProceduralCow';

/**
 * Animated Grass Blades & Ground in the 3D pasture
 */
function AnimatedPastureGround() {
  const grassRef = useRef();

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (grassRef.current) {
      // Wind swaying effect on pasture tufts
      grassRef.current.rotation.y = Math.sin(t * 0.4) * 0.05;
    }
  });

  // Generate 60 procedural grass tufts scattered around
  const tufts = React.useMemo(() => {
    const arr = [];
    for (let i = 0; i < 48; i++) {
      const angle = (i / 48) * Math.PI * 2;
      const radius = 2.2 + Math.random() * 3.5;
      const x = Math.cos(angle) * radius + (Math.random() - 0.5) * 0.8;
      const z = Math.sin(angle) * radius + (Math.random() - 0.5) * 0.8;
      const scale = 0.5 + Math.random() * 0.7;
      const rot = Math.random() * Math.PI;
      arr.push({ x, z, scale, rot, id: i });
    }
    return arr;
  }, []);

  return (
    <group position={[0, -1.35, 0]}>
      {/* Soft rolling pasture hill */}
      <mesh receiveShadow position={[0, -0.2, 0]}>
        <cylinderGeometry args={[5.5, 6.0, 0.4, 32]} />
        <meshStandardMaterial color="#2D5A27" roughness={0.85} metalness={0.05} />
      </mesh>

      {/* Lush inner circular ring */}
      <mesh receiveShadow position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0, 5.2, 32]} />
        <meshStandardMaterial color="#3E7B35" roughness={0.9} />
      </mesh>

      {/* Animated swaying grass blades */}
      <group ref={grassRef}>
        {tufts.map((t) => (
          <group key={t.id} position={[t.x, 0.05, t.z]} rotation={[0, t.rot, 0]} scale={t.scale}>
            {/* 3 intersecting grass blades */}
            <mesh position={[0, 0.25, 0]}>
              <coneGeometry args={[0.06, 0.5, 4]} />
              <meshStandardMaterial color="#68A238" roughness={0.7} />
            </mesh>
            <mesh position={[0.06, 0.2, 0.04]} rotation={[0, 0, 0.25]}>
              <coneGeometry args={[0.05, 0.42, 4]} />
              <meshStandardMaterial color="#7CB342" roughness={0.7} />
            </mesh>
            <mesh position={[-0.06, 0.22, -0.04]} rotation={[0, 0, -0.2]}>
              <coneGeometry args={[0.05, 0.44, 4]} />
              <meshStandardMaterial color="#558B2F" roughness={0.7} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/**
 * Floating 3D Agricultural Pollen & Dust Motes
 */
function FloatingPollenParticles({ count = 40 }) {
  const pointsRef = useRef();

  const [positions, scales] = React.useMemo(() => {
    const pos = new Float32Array(count * 3);
    const sc = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 10;
      pos[i * 3 + 1] = Math.random() * 4 - 0.5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 10;
      sc[i] = Math.random();
    }
    return [pos, sc];
  }, [count]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (pointsRef.current) {
      pointsRef.current.rotation.y = t * 0.05;
      const positions = pointsRef.current.geometry.attributes.position.array;
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        positions[i3 + 1] += Math.sin(t + i) * 0.003;
      }
      pointsRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.12}
        color="#FDE047"
        transparent
        opacity={0.65}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/**
 * Floating Agricultural Green Leaf
 */
function FloatingLeaf({ position, rotationSpeed, scale = 1 }) {
  const leafRef = useRef();

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (leafRef.current) {
      leafRef.current.position.y += Math.sin(t * 1.5 + position[0]) * 0.004;
      leafRef.current.rotation.x += rotationSpeed[0];
      leafRef.current.rotation.y += rotationSpeed[1];
      leafRef.current.rotation.z += rotationSpeed[2];
    }
  });

  return (
    <group ref={leafRef} position={position} scale={scale}>
      <mesh>
        <coneGeometry args={[0.15, 0.45, 5]} />
        <meshStandardMaterial color="#7CB342" roughness={0.5} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/**
 * Master Cow3DScene
 */
export default function Cow3DScene({
  isBuffalo = false,
  interactive = true,
  cameraPosition = [4.2, 2.2, 5.0],
  height = '500px',
  showGround = true,
  showParticles = true,
  autoRotate = false
}) {
  return (
    <div className="relative w-full overflow-hidden rounded-2xl" style={{ height }}>
      {/* Real-time 3D Canvas */}
      <Canvas
        shadows
        camera={{ position: cameraPosition, fov: 45 }}
        gl={{ antialias: true, alpha: true }}
        className="cursor-grab active:cursor-grabbing"
      >
        <Suspense fallback={null}>
          {/* Farm Natural Lighting */}
          <ambientLight intensity={0.7} />
          {/* Warm Sunlight */}
          <directionalLight
            castShadow
            position={[5, 8, 5]}
            intensity={1.4}
            shadow-mapSize={[1024, 1024]}
            shadow-camera-left={-4}
            shadow-camera-right={4}
            shadow-camera-top={4}
            shadow-camera-bottom={-4}
            color="#FFFBEB"
          />
          {/* Hemisphere light representing sky & green grass reflection */}
          <hemisphereLight skyColor="#BAE6FD" groundColor="#3F6212" intensity={0.6} />

          {/* Procedural Articulated Cow */}
          <ProceduralCow isBuffalo={isBuffalo} interactive={interactive} />

          {/* Pasture ground & Grass */}
          {showGround && <AnimatedPastureGround />}

          {/* Floating Atmospheric Pollen */}
          {showParticles && <FloatingPollenParticles count={35} />}

          {/* Floating agricultural clover/leaves */}
          <FloatingLeaf position={[2.2, 1.2, 1.5]} rotationSpeed={[0.01, 0.02, 0.005]} scale={0.7} />
          <FloatingLeaf position={[-2.4, 1.8, 0.8]} rotationSpeed={[0.015, 0.01, 0.02]} scale={0.6} />
          <FloatingLeaf position={[1.5, 2.2, -1.8]} rotationSpeed={[0.02, 0.015, 0.01]} scale={0.8} />

          {/* Camera controls */}
          {interactive && (
            <OrbitControls
              enableZoom={true}
              minDistance={2.5}
              maxDistance={7.5}
              maxPolarAngle={Math.PI / 2 - 0.05} // prevent going underneath ground
              minPolarAngle={Math.PI / 6}
              autoRotate={autoRotate}
              autoRotateSpeed={0.8}
              dampingFactor={0.05}
              enableDamping
            />
          )}
        </Suspense>
      </Canvas>

      {/* Floating 3D Interaction Badge */}
      <div className="pointer-events-none absolute bottom-4 left-4 flex items-center space-x-2 rounded-full border border-agri-lime/40 bg-agri-forest/80 px-3 py-1.5 backdrop-blur-md">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-agri-lime opacity-75"></span>
          <span className="relative inline-flex h-2 w-2 rounded-full bg-agri-lime"></span>
        </span>
        <span className="text-xs font-semibold text-agri-cream tracking-wide">
          Live 3D Model • Drag to Rotate 360°
        </span>
      </div>
    </div>
  );
}
