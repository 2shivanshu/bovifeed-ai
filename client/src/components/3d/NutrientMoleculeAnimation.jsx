import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

/**
 * 3D Molecule representing Crude Protein (Polypeptide Alpha-Helix / Amino Acid)
 */
function ProteinMolecule({ position = [0, 0, 0] }) {
  const groupRef = useRef();

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.4;
      groupRef.current.rotation.x = Math.sin(t * 0.3) * 0.2;
    }
  });

  // Atoms in polypeptide segment
  const atoms = [
    { pos: [0, 0.8, 0], color: '#3B82F6', size: 0.26, label: 'N (Amine)' },
    { pos: [0.6, 0.3, 0.4], color: '#1F2937', size: 0.32, label: 'C-Alpha' },
    { pos: [0.3, -0.5, 0.2], color: '#EF4444', size: 0.28, label: 'O (Carbonyl)' },
    { pos: [-0.6, -0.2, -0.3], color: '#10B981', size: 0.3, label: 'R-Chain' },
    { pos: [-0.2, -0.9, -0.1], color: '#3B82F6', size: 0.26, label: 'Peptide Bond' },
    { pos: [0.8, -1.0, 0.1], color: '#F59E0B', size: 0.22, label: 'H-Bond' },
  ];

  const bonds = [
    { start: [0, 0.8, 0], end: [0.6, 0.3, 0.4] },
    { start: [0.6, 0.3, 0.4], end: [0.3, -0.5, 0.2] },
    { start: [0.6, 0.3, 0.4], end: [-0.6, -0.2, -0.3] },
    { start: [0.3, -0.5, 0.2], end: [-0.2, -0.9, -0.1] },
    { start: [0.3, -0.5, 0.2], end: [0.8, -1.0, 0.1] },
  ];

  return (
    <group ref={groupRef} position={position}>
      {/* Covalent bonds */}
      {bonds.map((b, idx) => {
        const vStart = new THREE.Vector3(...b.start);
        const vEnd = new THREE.Vector3(...b.end);
        const mid = vStart.clone().add(vEnd).multiplyScalar(0.5);
        const length = vStart.distanceTo(vEnd);
        const dir = vEnd.clone().sub(vStart).normalize();
        const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);

        return (
          <mesh key={idx} position={mid} quaternion={quat}>
            <cylinderGeometry args={[0.04, 0.04, length, 8]} />
            <meshStandardMaterial color="#94A3B8" roughness={0.3} metalness={0.6} />
          </mesh>
        );
      })}

      {/* Atoms */}
      {atoms.map((a, idx) => (
        <mesh key={idx} position={a.pos}>
          <sphereGeometry args={[a.size, 20, 20]} />
          <meshStandardMaterial color={a.color} roughness={0.2} metalness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * 3D Cellulose / Fiber Ring Structure (Carbohydrate Beta-Glucan)
 */
function FiberMolecule({ position = [0, 0, 0] }) {
  const groupRef = useRef();

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.z = t * 0.35;
      groupRef.current.rotation.y = Math.cos(t * 0.4) * 0.3;
    }
  });

  // 6-membered pyranose ring
  const ringNodes = [];
  const count = 6;
  const r = 0.8;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    ringNodes.push([Math.cos(angle) * r, Math.sin(angle) * r, (i % 2 === 0 ? 0.1 : -0.1)]);
  }

  return (
    <group ref={groupRef} position={position}>
      {ringNodes.map((p, i) => {
        const nextP = ringNodes[(i + 1) % count];
        const vStart = new THREE.Vector3(...p);
        const vEnd = new THREE.Vector3(...nextP);
        const mid = vStart.clone().add(vEnd).multiplyScalar(0.5);
        const length = vStart.distanceTo(vEnd);
        const dir = vEnd.clone().sub(vStart).normalize();
        const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);

        return (
          <React.Fragment key={i}>
            <mesh position={mid} quaternion={quat}>
              <cylinderGeometry args={[0.045, 0.045, length, 8]} />
              <meshStandardMaterial color="#A3E635" roughness={0.2} metalness={0.5} />
            </mesh>
            <mesh position={p}>
              <sphereGeometry args={[0.22, 16, 16]} />
              <meshStandardMaterial
                color={i === 0 ? '#EF4444' : '#10B981'}
                roughness={0.2}
                metalness={0.5}
              />
            </mesh>
          </React.Fragment>
        );
      })}
    </group>
  );
}

export default function NutrientMoleculeAnimation({
  variant = 'protein',
  height = '320px',
  interactive = true,
  title = '3D Molecular Structure'
}) {
  return (
    <div className="relative w-full rounded-2xl overflow-hidden glass-card-dark p-2" style={{ height }}>
      <div className="absolute top-3 left-4 z-10 flex items-center space-x-2">
        <span className="h-2 w-2 rounded-full bg-agri-lime animate-ping"></span>
        <span className="text-xs font-bold text-agri-lime uppercase tracking-wider">
          {title}
        </span>
      </div>

      <Canvas camera={{ position: [0, 0, 3.5], fov: 45 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.9} />
        <pointLight position={[5, 5, 5]} intensity={1.5} color="#FFFBEB" />
        <pointLight position={[-5, -5, -5]} intensity={0.8} color="#78B85A" />

        <Float speed={2} rotationIntensity={1} floatIntensity={1.2}>
          {variant === 'protein' ? (
            <ProteinMolecule />
          ) : (
            <FiberMolecule />
          )}
        </Float>

        {interactive && <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={1.5} />}
      </Canvas>

      <div className="absolute bottom-3 right-4 z-10 flex items-center space-x-3 text-[10px] text-gray-300">
        <span className="flex items-center space-x-1">
          <span className="h-2 w-2 rounded-full bg-blue-500"></span>
          <span>N (Protein)</span>
        </span>
        <span className="flex items-center space-x-1">
          <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
          <span>C (Energy)</span>
        </span>
        <span className="flex items-center space-x-1">
          <span className="h-2 w-2 rounded-full bg-red-500"></span>
          <span>O (Carboxyl)</span>
        </span>
      </div>
    </div>
  );
}
