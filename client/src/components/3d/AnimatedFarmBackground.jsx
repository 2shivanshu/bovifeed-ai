import React from 'react';
import { motion } from 'framer-motion';
import FloatingLeaves from './FloatingLeaves';
import FloatingParticles from './FloatingParticles';
import GrassAnimation from './GrassAnimation';

/**
 * AnimatedFarmBackground provides page-specific dynamic agricultural environments:
 * - 'pasture'     : Lush green sunlit dairy pasture with swaying grass and floating clover
 * - 'dashboard'   : Deep agri-forest gradient with cattle constellation lines and golden pollen
 * - 'grains'      : Warm golden field with drifting maize kernels, wheat chaff, and sun motes
 * - 'silage'      : Fermenting green-gold micro-climate with organic mist and silage leaf particles
 * - 'biochemical' : Precision molecular grid with microscopic particle nodes and scanning pulses
 * - 'humidity'    : Atmospheric storage chamber with floating moisture droplets and humidity rings
 */
export default function AnimatedFarmBackground({
  variant = 'pasture',
  children,
  className = '',
  showGrass = false
}) {
  return (
    <div className={`relative min-h-screen w-full overflow-hidden ${className}`}>
      {/* ===== BASE GRADIENT ACCORDING TO VARIANT ===== */}
      {variant === 'pasture' && (
        <div className="pointer-events-none fixed inset-0 -z-30 bg-gradient-to-b from-[#F7F5EB] via-[#EDF5E5] to-[#E3EFE0] dark:from-[#051109] dark:via-[#091D11] dark:to-[#040D07]" />
      )}
      {variant === 'dashboard' && (
        <div className="pointer-events-none fixed inset-0 -z-30 bg-gradient-to-br from-[#F7F5EB] via-[#E8F2E2] to-[#DCEBD5] dark:from-[#051109] dark:via-[#0A2013] dark:to-[#040C07]" />
      )}
      {variant === 'grains' && (
        <div className="pointer-events-none fixed inset-0 -z-30 bg-gradient-to-br from-[#FAF8ED] via-[#F4EED7] to-[#EDE5C2] dark:from-[#110E05] dark:via-[#1A1608] dark:to-[#0C0B04]" />
      )}
      {variant === 'silage' && (
        <div className="pointer-events-none fixed inset-0 -z-30 bg-gradient-to-br from-[#F7F8EE] via-[#EBF0D8] to-[#DDE6C2] dark:from-[#0E1307] dark:via-[#161D0A] dark:to-[#090C04]" />
      )}
      {variant === 'biochemical' && (
        <div className="pointer-events-none fixed inset-0 -z-30 bg-gradient-to-br from-[#F5F8F6] via-[#E4ECE7] to-[#D6E2DB] dark:from-[#05110D] dark:via-[#081B15] dark:to-[#040D0A]" />
      )}
      {variant === 'humidity' && (
        <div className="pointer-events-none fixed inset-0 -z-30 bg-gradient-to-br from-[#F5F8F9] via-[#E5EEF2] to-[#D8E6EB] dark:from-[#050D11] dark:via-[#08151C] dark:to-[#040A0D]" />
      )}

      {/* ===== ORGANIC AMBIENT GLOW ORBS ===== */}
      <motion.div
        className="pointer-events-none fixed -top-40 -right-40 -z-20 h-96 w-96 rounded-full bg-agri-lime/20 blur-3xl"
        animate={{
          scale: [1, 1.25, 1],
          opacity: [0.3, 0.55, 0.3],
          x: [0, -30, 0],
          y: [0, 20, 0]
        }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
      />

      <motion.div
        className="pointer-events-none fixed top-1/2 -left-40 -z-20 h-96 w-96 rounded-full bg-agri-leaf/15 blur-3xl"
        animate={{
          scale: [1.2, 1, 1.2],
          opacity: [0.25, 0.45, 0.25],
          x: [0, 40, 0]
        }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* ===== PAGE SPECIFIC PARTICLES & EFFECTS ===== */}
      {/* Pasture / Animal Management: Floating Leaves + Golden Pollen */}
      {(variant === 'pasture' || variant === 'dashboard') && (
        <>
          <FloatingLeaves count={10} />
          <FloatingParticles count={25} color="#EAB308" />
        </>
      )}

      {/* Grains / Ration Planner: Golden Chaff & Grains */}
      {variant === 'grains' && (
        <>
          <FloatingParticles count={35} color="#D97706" speed="slow" />
          <FloatingParticles count={15} color="#FDE047" speed="fast" />
          <FloatingLeaves count={6} />
        </>
      )}

      {/* Silage: Fermentation Mist & Green Leaflets */}
      {variant === 'silage' && (
        <>
          <FloatingLeaves count={14} />
          <FloatingParticles count={20} color="#84CC16" />
          {/* Subtle fermentation heat shimmer / ring */}
          <motion.div
            className="pointer-events-none fixed bottom-10 right-20 -z-10 h-64 w-64 rounded-full border border-agri-leaf/20 bg-agri-leaf/5"
            animate={{ scale: [1, 1.4, 1], opacity: [0.2, 0.5, 0.2] }}
            transition={{ duration: 8, repeat: Infinity }}
          />
        </>
      )}

      {/* Biochemical / Adulteration / Nutritional Analysis: Micro-Grid & Laser Line */}
      {variant === 'biochemical' && (
        <>
          <div className="pointer-events-none fixed inset-0 -z-20 bg-[linear-gradient(to_right,rgba(30,107,69,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(30,107,69,0.04)_1px,transparent_1px)] bg-[size:32px_32px]" />
          <FloatingParticles count={30} color="#10B981" />
          <motion.div
            className="pointer-events-none fixed top-0 left-0 right-0 -z-10 h-0.5 bg-gradient-to-r from-transparent via-agri-lime/40 to-transparent"
            animate={{ top: ['0%', '100%', '0%'] }}
            transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          />
        </>
      )}

      {/* Humidity / Storage Risk: Moisture Droplets & Thermal Shimmer */}
      {variant === 'humidity' && (
        <>
          <FloatingParticles count={30} color="#38BDF8" speed="slow" />
          <FloatingParticles count={12} color="#94A3B8" speed="medium" />
          <motion.div
            className="pointer-events-none fixed bottom-0 left-0 right-0 -z-10 h-40 bg-gradient-to-t from-sky-500/10 to-transparent"
            animate={{ opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 6, repeat: Infinity }}
          />
        </>
      )}

      {/* Optional wind-swayed grass along page bottom */}
      {showGrass && <GrassAnimation height={56} density={42} />}

      {/* Actual Page Children */}
      <div className="relative z-10 w-full">{children}</div>
    </div>
  );
}
