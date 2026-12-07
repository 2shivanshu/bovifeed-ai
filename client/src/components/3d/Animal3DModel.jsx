import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Float } from '@react-three/drei';
import { ProceduralCow } from './ProceduralCow';

export default function Animal3DModel({
  initialBreed = 'holstein',
  height = '360px',
  interactive = true,
  showControls = true
}) {
  const [breed, setBreed] = useState(initialBreed);
  const isBuffalo = breed === 'buffalo' || breed === 'murrah';

  return (
    <div className="relative w-full rounded-2xl overflow-hidden glass-card p-2" style={{ height }}>
      {showControls && (
        <div className="absolute top-3 left-4 z-10 flex items-center space-x-2">
          <button
            onClick={() => setBreed('holstein')}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
              !isBuffalo
                ? 'bg-agri-forest text-agri-lime shadow-sm'
                : 'bg-white/70 text-gray-700 hover:bg-white'
            }`}
          >
            Holstein-Friesian (Cow)
          </button>
          <button
            onClick={() => setBreed('buffalo')}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
              isBuffalo
                ? 'bg-agri-forest text-agri-lime shadow-sm'
                : 'bg-white/70 text-gray-700 hover:bg-white'
            }`}
          >
            Murrah Buffalo
          </button>
        </div>
      )}

      <Canvas
        camera={{ position: [3.2, 1.6, 4.0], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
        className="cursor-grab active:cursor-grabbing"
      >
        <ambientLight intensity={0.8} />
        <directionalLight position={[5, 8, 5]} intensity={1.5} color="#FFFBEB" />
        <directionalLight position={[-4, -2, -3]} intensity={0.6} color="#78B85A" />
        <hemisphereLight skyColor="#BAE6FD" groundColor="#3F6212" intensity={0.5} />

        <Float speed={1.5} rotationIntensity={0.3} floatIntensity={0.6}>
          <ProceduralCow isBuffalo={isBuffalo} interactive={interactive} />
        </Float>

        {interactive && (
          <OrbitControls
            enableZoom={true}
            minDistance={2.2}
            maxDistance={6.5}
            dampingFactor={0.05}
            enableDamping
          />
        )}
      </Canvas>

      <div className="pointer-events-none absolute bottom-3 right-4 z-10 rounded-full border border-agri-primary/20 bg-white/80 px-3 py-1 text-[11px] font-medium text-agri-forest backdrop-blur-md">
        3D Articulated Rig • {isBuffalo ? 'Murrah Buffalo' : 'Holstein Dairy Cow'}
      </div>
    </div>
  );
}
