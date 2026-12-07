import React from 'react';
import { motion } from 'framer-motion';

/**
 * Animated Grass Blades along the bottom edge of farm/pasture sections
 */
export default function GrassAnimation({ className = '', height = 48, density = 36 }) {
  const blades = React.useMemo(() => {
    return Array.from({ length: density }, (_, i) => ({
      id: i,
      x: (i / density) * 100,
      heightRatio: 0.6 + Math.random() * 0.4,
      width: 4 + Math.random() * 6,
      swayAngle: 8 + Math.random() * 14,
      duration: 1.8 + Math.random() * 1.5,
      delay: Math.random() * 1.2,
      color: i % 3 === 0 ? '#1E6B45' : i % 3 === 1 ? '#78B85A' : '#B7DB78'
    }));
  }, [density]);

  return (
    <div
      className={`pointer-events-none absolute bottom-0 left-0 right-0 overflow-hidden ${className}`}
      style={{ height: `${height}px` }}
    >
      {blades.map((b) => (
        <motion.div
          key={b.id}
          className="absolute bottom-0 origin-bottom rounded-t-full"
          style={{
            left: `${b.x}%`,
            width: `${b.width}px`,
            height: `${height * b.heightRatio}px`,
            backgroundColor: b.color,
            opacity: 0.85
          }}
          animate={{
            rotate: [-b.swayAngle, b.swayAngle, -b.swayAngle],
            skewX: [-b.swayAngle * 0.5, b.swayAngle * 0.5, -b.swayAngle * 0.5]
          }}
          transition={{
            duration: b.duration,
            repeat: Infinity,
            delay: b.delay,
            ease: 'easeInOut'
          }}
        />
      ))}
    </div>
  );
}
