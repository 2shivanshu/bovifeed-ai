import React from 'react';
import { motion } from 'framer-motion';

export function PageTransition({ children, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className={`relative w-full ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function FloatingGlassCard({
  children,
  className = '',
  delay = 0,
  hoverScale = 1.015,
  dark = false
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: 'easeOut' }}
      whileHover={{
        y: -4,
        scale: hoverScale,
        transition: { duration: 0.2 }
      }}
      className={`${dark ? 'glass-card-dark' : 'glass-card'} transition-shadow hover:shadow-glow ${className}`}
    >
      {children}
    </motion.div>
  );
}
