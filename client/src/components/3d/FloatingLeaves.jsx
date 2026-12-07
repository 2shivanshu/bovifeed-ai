import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

/**
 * Animated Floating Agricultural Leaves & Blades
 */
export default function FloatingLeaves({ count = 12, className = '' }) {
  const leaves = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      xStart: Math.random() * 100,
      yStart: -10 - Math.random() * 20,
      size: 14 + Math.random() * 20,
      duration: 12 + Math.random() * 14,
      delay: Math.random() * 8,
      rotation: Math.random() * 360,
      sway: 30 + Math.random() * 60,
      opacity: 0.25 + Math.random() * 0.45,
      type: i % 3 // 0: broad leaf, 1: grass blade, 2: clover
    }));
  }, [count]);

  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {leaves.map((leaf) => (
        <motion.div
          key={leaf.id}
          className="absolute"
          style={{
            left: `${leaf.xStart}%`,
            width: leaf.size,
            height: leaf.size,
            opacity: leaf.opacity
          }}
          initial={{ y: '-10%', rotate: leaf.rotation, opacity: 0 }}
          animate={{
            y: ['0vh', '110vh'],
            x: [0, leaf.sway, -leaf.sway, 0],
            rotate: [leaf.rotation, leaf.rotation + 360],
            opacity: [0, leaf.opacity, leaf.opacity, 0]
          }}
          transition={{
            duration: leaf.duration,
            repeat: Infinity,
            delay: leaf.delay,
            ease: 'linear'
          }}
        >
          {leaf.type === 0 ? (
            /* Broad Green Leaf SVG */
            <svg viewBox="0 0 24 24" fill="none" className="h-full w-full">
              <path
                d="M12 2C7 5 3 11 3 17C3 20 6 22 10 22C16 22 21 16 21 7C21 4 17 2 12 2Z"
                fill="#78B85A"
              />
              <path d="M12 2C11 9 10 16 7 21" stroke="#1E6B45" strokeWidth="1.2" />
            </svg>
          ) : leaf.type === 1 ? (
            /* Long Maize/Grass Blade */
            <svg viewBox="0 0 16 32" fill="none" className="h-full w-full">
              <path
                d="M8 2C4 10 2 20 8 30C10 20 12 10 8 2Z"
                fill="#B7DB78"
              />
            </svg>
          ) : (
            /* Clover / Alfalfa Leaflet */
            <svg viewBox="0 0 24 24" fill="none" className="h-full w-full">
              <circle cx="8" cy="8" r="5" fill="#4ADE80" />
              <circle cx="16" cy="8" r="5" fill="#22C55E" />
              <circle cx="12" cy="15" r="5" fill="#16A34A" />
              <path d="M12 14L12 22" stroke="#15803D" strokeWidth="2" />
            </svg>
          )}
        </motion.div>
      ))}
    </div>
  );
}
