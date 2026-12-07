import React from 'react';
import { motion } from 'framer-motion';

export default function ScanningAnimation({
  active = true,
  variant = 'laser',
  children,
  className = ''
}) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      {children}

      {active && (
        <>
          {/* Animated Laser Sweep Beam */}
          <motion.div
            className="pointer-events-none absolute left-0 right-0 z-20 h-1 bg-gradient-to-r from-transparent via-agri-lime to-transparent shadow-[0_0_16px_#B7DB78]"
            animate={{
              top: ['0%', '98%', '0%']
            }}
            transition={{
              duration: 2.8,
              repeat: Infinity,
              ease: 'easeInOut'
            }}
          />

          {/* Subtly tinted scan plane aura */}
          <motion.div
            className="pointer-events-none absolute left-0 right-0 z-10 bg-gradient-to-b from-agri-lime/10 to-transparent"
            style={{ height: '70px' }}
            animate={{
              top: ['0%', '85%', '0%']
            }}
            transition={{
              duration: 2.8,
              repeat: Infinity,
              ease: 'easeInOut'
            }}
          />

          {/* Holographic HUD Grid overlay */}
          <div className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(to_right,rgba(183,219,120,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(183,219,120,0.06)_1px,transparent_1px)] bg-[size:24px_24px]" />

          {/* Corner Optical Reticles */}
          <div className="pointer-events-none absolute top-3 left-3 z-20 h-5 w-5 border-t-2 border-l-2 border-agri-lime" />
          <div className="pointer-events-none absolute top-3 right-3 z-20 h-5 w-5 border-t-2 border-r-2 border-agri-lime" />
          <div className="pointer-events-none absolute bottom-3 left-3 z-20 h-5 w-5 border-b-2 border-l-2 border-agri-lime" />
          <div className="pointer-events-none absolute bottom-3 right-3 z-20 h-5 w-5 border-b-2 border-r-2 border-agri-lime" />

          {/* Active AI Scanning Status Badge */}
          <div className="pointer-events-none absolute top-4 right-4 z-20 flex items-center space-x-2 rounded-full border border-agri-lime/50 bg-agri-forest/80 px-3 py-1 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-agri-lime animate-ping"></span>
            <span className="text-[11px] font-mono font-bold tracking-wider text-agri-lime uppercase">
              Optical AI Scan Active
            </span>
          </div>
        </>
      )}
    </div>
  );
}
