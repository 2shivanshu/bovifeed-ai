import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Procedural, articulated 3D Holstein Dairy Cow with animated head, ears, tail, and breathing.
 * Built with Three.js primitives and rounded organic contours.
 */
export function ProceduralCow({ isBuffalo = false, interactive = true }) {
  const groupRef = useRef();
  const headRef = useRef();
  const tailRef = useRef();
  const torsoRef = useRef();
  const leftEarRef = useRef();
  const rightEarRef = useRef();
  const legFLRef = useRef();
  const legFRRef = useRef();
  const legBLRef = useRef();
  const legBRRef = useRef();

  // Colors
  const bodyColor = isBuffalo ? '#202324' : '#F7F6F2'; // Natural creamy white or charcoal buffalo
  const spotColor = isBuffalo ? '#161819' : '#141618'; // Deep velvety black patches
  const muzzleColor = isBuffalo ? '#171819' : '#F2B8B8'; // Warm natural pink muzzle
  const hornColor = isBuffalo ? '#262626' : '#DFD2B8'; // Horn tones
  const hoofColor = '#1C1917';
  const udderColor = isBuffalo ? '#2C2B29' : '#F5BDBD';

  // Smooth continuous animation
  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    // Subtle breathing chest expansion
    if (torsoRef.current) {
      torsoRef.current.scale.y = 1 + Math.sin(t * 1.8) * 0.02;
      torsoRef.current.scale.z = 1 + Math.cos(t * 1.8) * 0.015;
    }

    // Head rotation: grazing, looking left & right naturally
    if (headRef.current) {
      headRef.current.rotation.x = Math.sin(t * 0.8) * 0.1 + 0.08;
      headRef.current.rotation.y = Math.sin(t * 0.5) * 0.16;
      headRef.current.rotation.z = Math.cos(t * 0.6) * 0.04;
    }

    // Ear twitches
    if (leftEarRef.current && rightEarRef.current) {
      leftEarRef.current.rotation.z = -0.3 + Math.sin(t * 2.5) * 0.15;
      rightEarRef.current.rotation.z = 0.3 - Math.cos(t * 2.8) * 0.15;
    }

    // Tail swishing
    if (tailRef.current) {
      tailRef.current.rotation.z = Math.sin(t * 3.5) * 0.35;
      tailRef.current.rotation.x = -0.2 + Math.cos(t * 2.0) * 0.1;
    }

    // Subtle natural leg weight-shifting
    if (legFLRef.current && legFRRef.current && legBLRef.current && legBRRef.current) {
      legFLRef.current.rotation.x = Math.sin(t * 1.2) * 0.03;
      legFRRef.current.rotation.x = -Math.sin(t * 1.2) * 0.03;
      legBLRef.current.rotation.x = -Math.cos(t * 1.2) * 0.025;
      legBRRef.current.rotation.x = Math.cos(t * 1.2) * 0.025;
    }

    // Gentle whole body float / shift
    if (groupRef.current && interactive) {
      groupRef.current.position.y = Math.sin(t * 1.5) * 0.03;
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.25, 0]} scale={[1.0, 1.0, 1.0]}>
      {/* ===== TORSO (MAIN BODY) ===== */}
      <group ref={torsoRef} position={[0, 1.1, 0]}>
        {/* Main barrel with smooth rounded contour */}
        <RoundedBox args={[1.45, 1.3, 2.7]} radius={0.25} smoothness={4} castShadow receiveShadow>
          <meshStandardMaterial color={bodyColor} roughness={0.65} metalness={0.02} />
        </RoundedBox>

        {/* Holstein organic patches / spots */}
        {!isBuffalo && (
          <>
            <RoundedBox position={[0.74, 0.2, 0.4]} args={[0.08, 0.82, 1.1]} radius={0.04} smoothness={2}>
              <meshStandardMaterial color={spotColor} roughness={0.65} />
            </RoundedBox>
            <RoundedBox position={[-0.74, -0.05, -0.5]} args={[0.08, 0.88, 1.05]} radius={0.04} smoothness={2}>
              <meshStandardMaterial color={spotColor} roughness={0.65} />
            </RoundedBox>
            <RoundedBox position={[0, 0.66, 0.2]} args={[1.22, 0.06, 0.92]} radius={0.03} smoothness={2}>
              <meshStandardMaterial color={spotColor} roughness={0.65} />
            </RoundedBox>
            <RoundedBox position={[0.74, -0.2, -0.7]} args={[0.08, 0.58, 0.72]} radius={0.04} smoothness={2}>
              <meshStandardMaterial color={spotColor} roughness={0.65} />
            </RoundedBox>
          </>
        )}

        {/* Rump / Pelvic contour */}
        <RoundedBox position={[0, 0.1, -1.35]} args={[1.38, 1.18, 0.45]} radius={0.2} smoothness={3} castShadow>
          <meshStandardMaterial color={bodyColor} roughness={0.65} />
        </RoundedBox>

        {/* Dairy Udder & Teats */}
        <group position={[0, -0.6, -0.6]}>
          <mesh castShadow>
            <sphereGeometry args={[0.35, 16, 16]} />
            <meshStandardMaterial color={udderColor} roughness={0.5} />
          </mesh>
          {/* Teats */}
          <mesh position={[0.12, -0.28, 0.12]}>
            <cylinderGeometry args={[0.04, 0.03, 0.15, 8]} />
            <meshStandardMaterial color={udderColor} />
          </mesh>
          <mesh position={[-0.12, -0.28, 0.12]}>
            <cylinderGeometry args={[0.04, 0.03, 0.15, 8]} />
            <meshStandardMaterial color={udderColor} />
          </mesh>
          <mesh position={[0.12, -0.28, -0.12]}>
            <cylinderGeometry args={[0.04, 0.03, 0.15, 8]} />
            <meshStandardMaterial color={udderColor} />
          </mesh>
          <mesh position={[-0.12, -0.28, -0.12]}>
            <cylinderGeometry args={[0.04, 0.03, 0.15, 8]} />
            <meshStandardMaterial color={udderColor} />
          </mesh>
        </group>
      </group>

      {/* ===== NECK & HEAD GROUP ===== */}
      <group position={[0, 1.38, 1.35]}>
        {/* Muscular Neck */}
        <RoundedBox position={[0, 0.1, 0.35]} args={[0.82, 0.88, 1.0]} radius={0.2} smoothness={3} rotation={[0.42, 0, 0]} castShadow>
          <meshStandardMaterial color={bodyColor} roughness={0.65} />
        </RoundedBox>

        {/* Animated Head */}
        <group ref={headRef} position={[0, 0.45, 0.8]}>
          {/* Skull rounded block */}
          <RoundedBox args={[0.76, 0.82, 0.9]} radius={0.18} smoothness={4} castShadow>
            <meshStandardMaterial color={bodyColor} roughness={0.65} />
          </RoundedBox>

          {/* Forehead Patch for Holstein */}
          {!isBuffalo && (
            <RoundedBox position={[0, 0.42, 0.05]} args={[0.42, 0.04, 0.52]} radius={0.02} smoothness={2}>
              <meshStandardMaterial color={spotColor} />
            </RoundedBox>
          )}

          {/* Muzzle (Nose and Mouth) */}
          <RoundedBox position={[0, -0.25, 0.55]} args={[0.66, 0.46, 0.56]} radius={0.14} smoothness={4} castShadow>
            <meshStandardMaterial color={muzzleColor} roughness={0.45} />
          </RoundedBox>
          {/* Nostrils */}
          <mesh position={[0.14, -0.22, 0.84]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial color="#2B1810" />
          </mesh>
          <mesh position={[-0.14, -0.22, 0.84]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial color="#2B1810" />
          </mesh>

          {/* Eyes with glossy depth */}
          <mesh position={[0.4, 0.12, 0.22]}>
            <sphereGeometry args={[0.09, 12, 12]} />
            <meshStandardMaterial color="#0A0908" roughness={0.1} metalness={0.8} />
          </mesh>
          <mesh position={[-0.4, 0.12, 0.22]}>
            <sphereGeometry args={[0.09, 12, 12]} />
            <meshStandardMaterial color="#0A0908" roughness={0.1} metalness={0.8} />
          </mesh>

          {/* Animated Left Ear */}
          <group ref={leftEarRef} position={[0.45, 0.3, -0.1]}>
            <mesh rotation={[0, 0, -0.3]}>
              <boxGeometry args={[0.45, 0.18, 0.1]} />
              <meshStandardMaterial color={bodyColor} roughness={0.7} />
            </mesh>
            <mesh position={[0.1, 0, 0.02]} rotation={[0, 0, -0.3]}>
              <boxGeometry args={[0.3, 0.12, 0.08]} />
              <meshStandardMaterial color={muzzleColor} />
            </mesh>
          </group>

          {/* Animated Right Ear */}
          <group ref={rightEarRef} position={[-0.45, 0.3, -0.1]}>
            <mesh rotation={[0, 0, 0.3]}>
              <boxGeometry args={[0.45, 0.18, 0.1]} />
              <meshStandardMaterial color={bodyColor} roughness={0.7} />
            </mesh>
            <mesh position={[-0.1, 0, 0.02]} rotation={[0, 0, 0.3]}>
              <boxGeometry args={[0.3, 0.12, 0.08]} />
              <meshStandardMaterial color={muzzleColor} />
            </mesh>
          </group>

          {/* Horns */}
          {isBuffalo ? (
            /* Curved Murrah Buffalo Horns curled backwards */
            <>
              <mesh position={[0.35, 0.45, -0.2]} rotation={[-0.6, 0.4, 0.8]} castShadow>
                <torusGeometry args={[0.26, 0.08, 8, 16, Math.PI * 0.9]} />
                <meshStandardMaterial color={hornColor} roughness={0.4} />
              </mesh>
              <mesh position={[-0.35, 0.45, -0.2]} rotation={[-0.6, -0.4, -0.8]} castShadow>
                <torusGeometry args={[0.26, 0.08, 8, 16, Math.PI * 0.9]} />
                <meshStandardMaterial color={hornColor} roughness={0.4} />
              </mesh>
            </>
          ) : (
            /* Cow Horns */
            <>
              <mesh position={[0.32, 0.5, 0.05]} rotation={[0.2, 0, 0.4]} castShadow>
                <coneGeometry args={[0.07, 0.35, 10]} />
                <meshStandardMaterial color={hornColor} roughness={0.4} />
              </mesh>
              <mesh position={[-0.32, 0.5, 0.05]} rotation={[0.2, 0, -0.4]} castShadow>
                <coneGeometry args={[0.07, 0.35, 10]} />
                <meshStandardMaterial color={hornColor} roughness={0.4} />
              </mesh>
            </>
          )}
        </group>
      </group>

      {/* ===== LEGS ===== */}
      {/* Front Left */}
      <group ref={legFLRef} position={[0.55, 0.5, 0.9]}>
        <mesh position={[0, -0.3, 0]} castShadow>
          <cylinderGeometry args={[0.13, 0.11, 0.7, 10]} />
          <meshStandardMaterial color={bodyColor} roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.7, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.09, 0.5, 10]} />
          <meshStandardMaterial color={bodyColor} roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.98, 0.02]} castShadow>
          <boxGeometry args={[0.22, 0.12, 0.25]} />
          <meshStandardMaterial color={hoofColor} roughness={0.8} />
        </mesh>
      </group>

      {/* Front Right */}
      <group ref={legFRRef} position={[-0.55, 0.5, 0.9]}>
        <mesh position={[0, -0.3, 0]} castShadow>
          <cylinderGeometry args={[0.13, 0.11, 0.7, 10]} />
          <meshStandardMaterial color={bodyColor} roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.7, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.09, 0.5, 10]} />
          <meshStandardMaterial color={bodyColor} roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.98, 0.02]} castShadow>
          <boxGeometry args={[0.22, 0.12, 0.25]} />
          <meshStandardMaterial color={hoofColor} roughness={0.8} />
        </mesh>
      </group>

      {/* Back Left */}
      <group ref={legBLRef} position={[0.55, 0.5, -0.9]}>
        <mesh position={[0, -0.28, 0]} castShadow>
          <cylinderGeometry args={[0.17, 0.12, 0.7, 10]} />
          <meshStandardMaterial color={bodyColor} roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.7, 0]} castShadow>
          <cylinderGeometry args={[0.11, 0.09, 0.5, 10]} />
          <meshStandardMaterial color={bodyColor} roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.98, 0.02]} castShadow>
          <boxGeometry args={[0.22, 0.12, 0.25]} />
          <meshStandardMaterial color={hoofColor} roughness={0.8} />
        </mesh>
      </group>

      {/* Back Right */}
      <group ref={legBRRef} position={[-0.55, 0.5, -0.9]}>
        <mesh position={[0, -0.28, 0]} castShadow>
          <cylinderGeometry args={[0.17, 0.12, 0.7, 10]} />
          <meshStandardMaterial color={bodyColor} roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.7, 0]} castShadow>
          <cylinderGeometry args={[0.11, 0.09, 0.5, 10]} />
          <meshStandardMaterial color={bodyColor} roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.98, 0.02]} castShadow>
          <boxGeometry args={[0.22, 0.12, 0.25]} />
          <meshStandardMaterial color={hoofColor} roughness={0.8} />
        </mesh>
      </group>

      {/* ===== ANIMATED SWISHING TAIL ===== */}
      <group ref={tailRef} position={[0, 1.45, -1.5]}>
        <mesh position={[0, -0.4, -0.05]} rotation={[-0.2, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.03, 0.9, 8]} />
          <meshStandardMaterial color={bodyColor} roughness={0.8} />
        </mesh>
        {/* Tail hair tuft */}
        <mesh position={[0, -0.85, -0.15]}>
          <coneGeometry args={[0.11, 0.35, 10]} />
          <meshStandardMaterial color={spotColor} roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
}
