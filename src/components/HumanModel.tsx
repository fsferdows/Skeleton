import React, { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface HumanModelProps {
  skinOpacity: number;
  organOpacity: number;
  nervousOpacity: number;
  circulatoryOpacity: number;
  respiratoryOpacity: number;
  showMuscles: boolean;
  showBones: boolean;
  showOrgans: boolean;
  showNervous: boolean;
  showCirculatory: boolean;
  showRespiratory: boolean;
  clippingEnabled: boolean;
  clipConstant: number;
  selectedPart?: string | null;
  onSelectPart?: (part: string | null) => void;
  theme: 'dark' | 'light';
}

export function HumanModel({ 
  skinOpacity, 
  showMuscles, 
  showBones, 
  showOrgans,
  showNervous,
  showCirculatory,
  showRespiratory,
  organOpacity,
  nervousOpacity,
  circulatoryOpacity,
  respiratoryOpacity,
  clippingEnabled, 
  clipConstant,
  selectedPart,
  onSelectPart,
  theme
}: HumanModelProps) {
  const headRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const eyeRefA = useRef<THREE.Mesh>(null);
  const eyeRefB = useRef<THREE.Mesh>(null);
  const { mouse, viewport } = useThree();

  const localPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(-1, 0, 0), clipConstant), [clipConstant]);

  const textures = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    // Bone Texture
    ctx.fillStyle = '#fdf5e6';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1500; i++) {
      ctx.fillStyle = `rgba(100, 80, 60, ${Math.random() * 0.15})`;
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 1, 15);
    }
    const bone = new THREE.CanvasTexture(canvas.cloneNode(true) as HTMLCanvasElement);
    bone.wrapS = bone.wrapT = THREE.RepeatWrapping;

    // Muscle Texture
    ctx.fillStyle = '#801a1a';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 100; i++) {
        ctx.strokeStyle = '#a62d2d';
        ctx.lineWidth = 1;
        const y = Math.random() * 256;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y + (Math.random() - 0.5) * 20);
        ctx.stroke();
    }
    const muscle = new THREE.CanvasTexture(canvas.cloneNode(true) as HTMLCanvasElement);
    muscle.wrapS = muscle.wrapT = THREE.RepeatWrapping;

    return { bone, muscle };
  }, []);

  const skinMaterial = useMemo(() => new THREE.MeshPhysicalMaterial({ 
    color: theme === 'dark' ? '#d2b48c' : '#f5deb3',
    transparent: true,
    opacity: skinOpacity,
    roughness: 0.35,
    metalness: 0.05,
    transmission: 0.1,
    thickness: 0.5,
    ior: 1.45,
    sheen: 0.2,
    clearcoat: 0.3,
  }), [theme]);

  const muscleMaterial = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: theme === 'dark' ? '#8b0000' : '#7a0000',
    roughness: 0.4,
    metalness: 0.1,
    emissive: theme === 'dark' ? '#440000' : '#110000',
    emissiveIntensity: theme === 'dark' ? 0.3 : 0.05,
    transparent: true,
    opacity: 0,
    bumpMap: textures.muscle,
    bumpScale: 0.04
  }), [textures, theme]);

  const boneMaterial = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: theme === 'dark' ? '#fdf5e6' : '#e8dec8',
    roughness: theme === 'dark' ? 0.25 : 0.4,
    metalness: 0.15,
    emissive: theme === 'dark' ? '#fff4e0' : '#221100',
    emissiveIntensity: theme === 'dark' ? 0.2 : 0.05,
    transparent: true,
    opacity: 0,
    bumpMap: textures.bone,
    bumpScale: 0.08,
    clearcoat: 0.2,
  }), [textures, theme]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const lerpSpeed = 0.08;

    // Blinking
    const blink = (t % 4 > 3.85 && t % 4 < 3.95) ? 0.1 : 1.0;
    if (eyeRefA.current) eyeRefA.current.scale.y = THREE.MathUtils.lerp(eyeRefA.current.scale.y, blink, 0.4);
    if (eyeRefB.current) eyeRefB.current.scale.y = THREE.MathUtils.lerp(eyeRefB.current.scale.y, blink, 0.4);

    // Opacity Lerps
    skinMaterial.opacity = THREE.MathUtils.lerp(skinMaterial.opacity, skinOpacity, lerpSpeed);
    skinMaterial.clippingPlanes = clippingEnabled ? [localPlane] : [];
    
    const muscleThreshold = skinOpacity < 0.99 || showMuscles;
    const boneThreshold = skinOpacity < 0.9 || showBones;

    muscleMaterial.visible = showMuscles && muscleThreshold;
    muscleMaterial.opacity = THREE.MathUtils.lerp(muscleMaterial.opacity, showMuscles ? Math.max(0.4, 1 - skinOpacity) : 0, lerpSpeed);
    muscleMaterial.clippingPlanes = clippingEnabled ? [localPlane] : [];

    boneMaterial.visible = showBones && boneThreshold;
    if (boneMaterial.visible) {
        const baseBoneOpacity = (1 - THREE.MathUtils.smoothstep(skinOpacity, 0.8, 0.2));
        boneMaterial.opacity = THREE.MathUtils.lerp(boneMaterial.opacity, showBones ? Math.max(0.7, baseBoneOpacity) : baseBoneOpacity, lerpSpeed);
        // X-ray effect
        boneMaterial.depthTest = skinOpacity < 0.98;
    }
    boneMaterial.clippingPlanes = clippingEnabled ? [localPlane] : [];

    // Breathing Animation
    if (bodyRef.current) {
        const breath = 1 + Math.sin(t * 1.2) * 0.015;
        bodyRef.current.scale.set(breath, 1, breath);
    }

    // Head Tracking
    if (headRef.current) {
        const targetX = (mouse.y * viewport.height) / 10;
        const targetY = (mouse.x * viewport.width) / 10;
        headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, -targetX * 0.2, 0.1);
        headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, targetY * 0.3, 0.1);
    }
  });

  return (
    <group ref={bodyRef} position={[0, -0.8, 0]}>
      {/* TORSO / CORE STRUCTURE */}
      <group onClick={(e) => { e.stopPropagation(); onSelectPart?.('torso'); }}>
        <mesh material={skinMaterial} position={[0, 1.2, 0]}>
            <capsuleGeometry args={[0.25, 0.6, 8, 16]} />
        </mesh>
        
        {/* Skeleton: Ribcage & Spine */}
        <group visible={showBones} position={[0, 1.2, 0]}>
            {/* Spine */}
            <mesh material={boneMaterial} position={[0, 0, -0.15]}>
                <cylinderGeometry args={[0.04, 0.04, 0.8]} />
            </mesh>
            {/* Ribs */}
            {[...Array(12)].map((_, i) => (
                <group key={i} position={[0, 0.25 - i * 0.05, 0]}>
                    <mesh rotation={[0, 0, Math.PI / 2]} material={boneMaterial}>
                        <torusGeometry args={[0.18, 0.01, 8, 32, Math.PI]} />
                    </mesh>
                </group>
            ))}
            {/* Sternum */}
            <mesh material={boneMaterial} position={[0, 0.1, 0.16]}>
                <capsuleGeometry args={[0.02, 0.3, 4, 8]} />
            </mesh>
            {/* Pelvis */}
            <mesh material={boneMaterial} position={[0, -0.35, 0]} rotation={[0.4, 0, 0]}>
                <torusGeometry args={[0.18, 0.06, 12, 32]} />
            </mesh>
        </group>

        <mesh material={muscleMaterial} position={[0, 1.2, 0]} visible={showMuscles}>
            <capsuleGeometry args={[0.22, 0.58, 8, 16]} />
        </mesh>
      </group>

      {/* HEAD */}
      <group ref={headRef} position={[0, 1.65, 0]} onClick={(e) => { e.stopPropagation(); onSelectPart?.('head'); }}>
        <mesh material={skinMaterial}><sphereGeometry args={[0.18, 32, 32]} /></mesh>
        <group visible={showBones}>
            <mesh material={boneMaterial}><sphereGeometry args={[0.16, 24, 24]} /></mesh>
            <mesh material={boneMaterial} position={[0, -0.08, 0.12]} scale={[1, 0.6, 1]}>
                <boxGeometry args={[0.12, 0.1, 0.1]} />
            </mesh>
        </group>
        {/* Eyes */}
        <mesh ref={eyeRefA} position={[0.06, 0.05, 0.14]}><sphereGeometry args={[0.02, 16, 16]} /><meshBasicMaterial color="#000" /></mesh>
        <mesh ref={eyeRefB} position={[-0.06, 0.05, 0.14]}><sphereGeometry args={[0.02, 16, 16]} /><meshBasicMaterial color="#000" /></mesh>
      </group>

      {/* APPENDAGES: ARMS */}
      {[-1, 1].map(side => (
        <group key={side} position={[side * 0.35, 1.45, 0]} rotation={[0, 0, side * 0.2]} onClick={(e) => { e.stopPropagation(); onSelectPart?.('arms'); }}>
            <mesh material={skinMaterial} position={[0, -0.3, 0]}><capsuleGeometry args={[0.08, 0.6, 8, 16]} /></mesh>
            <group visible={showBones} position={[0, -0.3, 0]}>
                <mesh material={boneMaterial}><cylinderGeometry args={[0.025, 0.02, 0.6]} /></mesh>
                <mesh material={boneMaterial} position={[0, 0.3, 0]}><sphereGeometry args={[0.04, 12, 12]} /></mesh>
            </group>
            <mesh material={muscleMaterial} position={[0, -0.3, 0]} visible={showMuscles}><capsuleGeometry args={[0.07, 0.58, 8, 16]} /></mesh>
        </group>
      ))}

      {/* APPENDAGES: LEGS */}
      {[-1, 1].map(side => (
        <group key={side} position={[side * 0.15, 0.8, 0]} onClick={(e) => { e.stopPropagation(); onSelectPart?.('legs'); }}>
            <mesh material={skinMaterial} position={[0, -0.4, 0]}><capsuleGeometry args={[0.1, 0.8, 8, 16]} /></mesh>
            <group visible={showBones} position={[0, -0.4, 0]}>
                <mesh material={boneMaterial}><cylinderGeometry args={[0.035, 0.03, 0.8]} /></mesh>
                <mesh material={boneMaterial} position={[0, 0.4, 0]}><sphereGeometry args={[0.05, 12, 12]} /></mesh>
            </group>
            <mesh material={muscleMaterial} position={[0, -0.4, 0]} visible={showMuscles}><capsuleGeometry args={[0.09, 0.78, 8, 16]} /></mesh>
        </group>
      ))}
    </group>
  );
}
