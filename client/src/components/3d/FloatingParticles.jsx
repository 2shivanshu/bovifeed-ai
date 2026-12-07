import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

/**
 * Animated Agricultural Atmospheric Particles (Pollen, Moisture, Bio-dust)
 */
export default function FloatingParticles({
  count = 25,
  color = '#FDE047', // golden yellow default
  className = '',
  speed = 'medium'
}) {
  const durationBase = speed === 'slow' ? 18 : speed === 'fast' ? 7 : 12;

  const particles = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 2 + Math.random() * 5,
      duration: durationBase + Math.random() * 8,
      delay: Math.random() * 5,
      driftX: -20 + Math.random() * 40,
      driftY: -30 + Math.random() * 60,
      opacity: 0.2 + Math.random() * 0.5
    }));
  }, [count, durationBase]);

  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            backgroundColor: color,
            boxShadow: `0 0 8px ${color}`
          }}
          animate={{
            x: [0, p.driftX, 0],
            y: [0, p.driftY, 0],
            opacity: [p.opacity * 0.5, p.opacity, p.opacity * 0.4],
            scale: [0.8, 1.3, 0.8]
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: 'easeInOut'
          }}
        />
      ))}
    </div>
  );
}
