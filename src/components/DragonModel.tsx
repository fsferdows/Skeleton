import { useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface DragonModelProps {
  skinOpacity: number;
  theme: 'dark' | 'light';
  showMuscles: boolean;
  showBones: boolean;
  showOrgans: boolean;
  organOpacity: number;
  showNervous: boolean;
  nervousOpacity: number;
  showCirculatory: boolean;
  circulatoryOpacity: number;
  showRespiratory: boolean;
  respiratoryOpacity: number;
  clippingEnabled: boolean;
  clipConstant: number;
  selectedPart?: string | null;
  onSelectPart?: (part: string | null) => void;
  fieryBreathEnabled: boolean;
  fieryBreathIntensity: number;
  fieryBreathColor: string;
}

export function DragonModel({ 
  skinOpacity, 
  theme,
  showMuscles, 
  showBones, 
  showOrgans,
  organOpacity,
  showNervous,
  nervousOpacity,
  showCirculatory,
  circulatoryOpacity,
  showRespiratory,
  respiratoryOpacity,
  clippingEnabled, 
  clipConstant,
  selectedPart,
  onSelectPart,
  fieryBreathEnabled,
  fieryBreathIntensity,
  fieryBreathColor
}: DragonModelProps) {
  const headRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const leftWingRef = useRef<THREE.Group>(null);
  const rightWingRef = useRef<THREE.Group>(null);
  const leftWingJointRef = useRef<THREE.Group>(null);
  const rightWingJointRef = useRef<THREE.Group>(null);
  const { mouse, viewport } = useThree();

  const localPlane = useMemo(() => {
    return new THREE.Plane(new THREE.Vector3(-1, 0, 0), clipConstant);
  }, [clipConstant]);

  // Procedural Textures
  const textures = useMemo(() => {
    const createNoiseTexture = (size = 512, type = 'noise') => {
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d')!;
      
      const imageData = ctx.createImageData(size, size);
      for (let i = 0; i < imageData.data.length; i += 4) {
        let v = 0;
        const x = (i / 4) % size;
        const y = Math.floor((i / 4) / size);

        if (type === 'noise') {
          v = Math.random() * 255;
        } else if (type === 'striated') {
          // Coarse draconic muscle fibers
          v = (Math.sin(x * 0.6) * 0.5 + 0.5) * 255;
          v += Math.random() * 80;
        } else if (type === 'axon') {
          // Segmented neural sheath
          v = (x % 60 < 8) ? 40 : 255;
          v *= (Math.cos(y * 0.15) * 0.5 + 0.5);
          v += Math.random() * 40;
        } else if (type === 'fracture') {
          // Aged draconic bone with micro-cracks and ossification nodes
          const val = Math.random();
          const clusters = Math.sin(x * 0.05) * Math.sin(y * 0.05);
          v = val > 0.96 ? 40 : 255; 
          v = Math.max(0, Math.min(255, v + clusters * 30));
          if (v > 180) v = 180 + Math.random() * 75;
        }
        
        imageData.data[i] = v;
        imageData.data[i + 1] = v;
        imageData.data[i + 2] = v;
        imageData.data[i + 3] = 255;
      }
      ctx.putImageData(imageData, 0, 0);
      
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      return tex;
    };

    return {
      bone: createNoiseTexture(256, 'fracture'),
      muscle: createNoiseTexture(512, 'striated'),
      axon: createNoiseTexture(256, 'axon'),
      scales: createNoiseTexture(512, 'noise')
    };
  }, []);

  const skinMaterial = useMemo(() => new THREE.MeshPhysicalMaterial({ 
    color: theme === 'dark' ? '#3d5a80' : '#2b3f5a', 
    roughness: theme === 'dark' ? 0.1 : 0.3,
    metalness: theme === 'dark' ? 0.5 : 0.2,
    sheen: 1.0,
    sheenColor: new THREE.Color(theme === 'dark' ? '#4c669f' : '#334155'),
    sheenRoughness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    iridescence: 0.8,
    iridescenceIOR: 2.2,
    iridescenceThicknessRange: [200, 1000],
    transparent: true, 
    specularIntensity: 3.0,
    specularColor: new THREE.Color('#ffffff'),
    bumpMap: textures.scales,
    bumpScale: 0.08,
  }), [textures, theme]);

  const muscleMaterial = useMemo(() => new THREE.MeshPhysicalMaterial({ 
    color: theme === 'dark' ? '#7209b7' : '#5b0791', 
    roughness: 0.3,
    metalness: 0.6,
    emissive: theme === 'dark' ? '#480ca8' : '#2d086a',
    emissiveIntensity: theme === 'dark' ? 0.4 : 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    sheen: 1.0,
    sheenColor: new THREE.Color('#9333ea'),
    roughnessMap: textures.muscle,
    normalMap: textures.muscle,
    anisotropy: 4.0, 
    anisotropyRotation: Math.PI / 4,
    transparent: true,
    transmission: 0.25,
    thickness: 0.6,
    iridescence: 0.2,
    iridescenceIOR: 1.8,
    iridescenceThicknessRange: [200, 500]
  }), [textures, theme]);

  const boneMaterial = useMemo(() => new THREE.MeshPhysicalMaterial({ 
    color: theme === 'dark' ? '#ffd700' : '#b8860b', 
    roughness: theme === 'dark' ? 0.05 : 0.2,
    metalness: theme === 'dark' ? 0.9 : 0.6,
    emissive: theme === 'dark' ? '#78350f' : '#3f2108',
    emissiveIntensity: theme === 'dark' ? 0.2 : 0.05,
    transmission: 0.5,
    thickness: 2.0,
    ior: 2.0,
    attenuationColor: new THREE.Color('#ffffff'),
    attenuationDistance: 1.0,
    bumpMap: textures.bone,
    bumpScale: 0.08,
    roughnessMap: textures.bone,
    transparent: true,
    clearcoat: 1.0,
    reflectivity: 1.0
  }), [textures, theme]);

  const organMaterial = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: theme === 'dark' ? '#ff00ff' : '#cc00cc',
    emissive: theme === 'dark' ? '#ff0077' : '#440022',
    emissiveIntensity: theme === 'dark' ? 0.4 : 0.1,
    roughness: 0.1,
    transparent: true,
    clearcoat: 1.0,
    transmission: 0.8, // Maximum Subsurface scattering for magical organs
    thickness: 2.5,
    ior: 1.35,
    attenuationColor: new THREE.Color('#9333ea'),
    attenuationDistance: 0.4
  }), [theme]);

  const nerveMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#ffff00',
    emissive: '#ffff00',
    emissiveIntensity: 3.5,
    alphaMap: textures.axon,
    transparent: true,
    side: THREE.DoubleSide
  }), [textures]);

  const circulatoryMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#ff0055',
    emissive: '#aa0000',
    emissiveIntensity: 1.2,
    transparent: true,
  }), []);

  const respiratoryMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#00ccff',
    transparent: true,
  }), []);

  const highlightMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#55ffff',
    emissive: '#55ffff',
    emissiveIntensity: 2,
    transparent: true,
    opacity: 0.4
  }), []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const lerpSpeed = 0.1;

    // Calculate distance to camera for Discovery/Fog of War effect
    const distToCamera = state.camera.position.distanceTo(new THREE.Vector3(0, 0, 0));
    // discoveryFactor is 1 when close (< 4.5), fades to 0 when far (> 8.5)
    const discoveryFactor = 1 - THREE.MathUtils.smoothstep(distToCamera, 4.5, 8.5);

    // Dynamic Iridescence shift based on view angle and time
    const angle = state.camera.position.angleTo(new THREE.Vector3(0, 1, 0));
    skinMaterial.iridescenceThicknessRange = [200 + Math.cos(angle) * 150, 600 + Math.sin(t * 0.5) * 200];
    skinMaterial.iridescence = 0.2 + Math.sin(t * 0.3) * 0.1;

    skinMaterial.opacity = THREE.MathUtils.lerp(skinMaterial.opacity, skinOpacity, lerpSpeed);
    skinMaterial.clippingPlanes = clippingEnabled ? [localPlane] : [];

    // Realistic Layering Logic - Fix skeleton visibility
    // We allow internal systems to be visible even if skin is opaque if their toggles are explicitly ON
    const muscleThreshold = skinOpacity < 0.99 || showMuscles;
    const organThreshold = skinOpacity < 0.95 || showOrgans;
    const boneThreshold = skinOpacity < 0.9 || showBones;

    muscleMaterial.visible = showMuscles && muscleThreshold;
    if (muscleMaterial.visible) {
        const targetMuscleOpacity = (1 - THREE.MathUtils.smoothstep(skinOpacity, 1.0, 0.4)) * discoveryFactor;
        muscleMaterial.opacity = THREE.MathUtils.lerp(muscleMaterial.opacity, showMuscles ? Math.max(0.4, targetMuscleOpacity) : targetMuscleOpacity, lerpSpeed);
    }
    muscleMaterial.clippingPlanes = clippingEnabled ? [localPlane] : [];

    boneMaterial.visible = showBones && boneThreshold;
    if (boneMaterial.visible) {
        const targetBoneOpacity = (1 - THREE.MathUtils.smoothstep(skinOpacity, 0.8, 0.2)) * discoveryFactor;
        boneMaterial.opacity = THREE.MathUtils.lerp(boneMaterial.opacity, showBones ? Math.max(0.8, targetBoneOpacity) : targetBoneOpacity, lerpSpeed);
        // X-ray effect
        boneMaterial.depthTest = skinOpacity < 0.98;
    }

    organMaterial.visible = showOrgans && organThreshold;
    if (organMaterial.visible) {
        const targetOrganOpacity = (showOrgans ? organOpacity : Math.min(organOpacity, (1 - skinOpacity) * 2)) * discoveryFactor;
        organMaterial.opacity = THREE.MathUtils.lerp(organMaterial.opacity, targetOrganOpacity, lerpSpeed);
    }

    const sysAlpha = THREE.MathUtils.smoothstep(skinOpacity, 0.95, 0.5);
    const systemVisible = skinOpacity < 0.95;

    nerveMaterial.visible = showNervous && systemVisible;
    nerveMaterial.opacity = THREE.MathUtils.lerp(nerveMaterial.opacity, nervousOpacity * (1 - sysAlpha) * discoveryFactor, lerpSpeed);

    circulatoryMaterial.visible = showCirculatory && systemVisible;
    circulatoryMaterial.opacity = THREE.MathUtils.lerp(circulatoryMaterial.opacity, circulatoryOpacity * (1 - sysAlpha) * discoveryFactor, lerpSpeed);

    respiratoryMaterial.visible = showRespiratory && systemVisible;
    respiratoryMaterial.opacity = THREE.MathUtils.lerp(respiratoryMaterial.opacity, respiratoryOpacity * (1 - sysAlpha) * discoveryFactor, lerpSpeed);

    if (bodyRef.current) {
        bodyRef.current.position.y = Math.sin(t * 0.5) * 0.1;
        bodyRef.current.rotation.z = Math.sin(t * 0.3) * 0.05;
    }

    if (torsoRef.current) {
        // Grand draconic breathing animation
        const breath = Math.sin(t * 0.8) * 0.02;
        torsoRef.current.scale.set(1 + breath, 1 + breath, 1 + breath * 0.5);
        torsoRef.current.position.y = breath * 0.1;
    }

    // Add organic tail whip
    if (tailRef.current) {
        tailRef.current.rotation.y = Math.sin(t * 0.5) * 0.15;
        tailRef.current.rotation.x = -0.8 + Math.cos(t * 0.3) * 0.1;
    }

    if (headRef.current) {
        const targetX = (mouse.y * viewport.height) / 10;
        const targetY = (mouse.x * viewport.width) / 10;
        // Natural jitter and secondary draconic breathing
        const jitterX = Math.sin(t * 1.8) * 0.03;
        const jitterY = Math.cos(t * 1.2) * 0.03;
        
        headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, -targetX - 0.2 + jitterX, 0.08);
        headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, targetY + jitterY, 0.08);
        headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, Math.sin(t * 0.4) * 0.08, 0.08);
    }
    
    if (tailRef.current) {
        tailRef.current.rotation.y = Math.sin(t * 2) * 0.3;
        tailRef.current.rotation.z = Math.cos(t * 1.5) * 0.1;
    }

    // Dynamic Wing Folding based on camera distance
    const baseFold = THREE.MathUtils.smoothstep(distToCamera, 4, 10) * 0.7 + 0.1;
    const isWingsSelected = selectedPart === 'wings';
    const finalFold = isWingsSelected ? 0.05 : baseFold;
    
    if (leftWingRef.current && rightWingRef.current && leftWingJointRef.current && rightWingJointRef.current) {
        const wingLerp = 0.05;
        // Rotation for folding
        const targetRotY = 0.4 * (1 - finalFold);
        
        // Add rhythmic flapping animation
        // Slow flap when idle, slightly faster and wider if selected or interacting
        const flapSpeed = isWingsSelected ? 2.5 : 1.2;
        const flapAmplitude = isWingsSelected ? 0.3 : 0.12;
        const flap = Math.sin(t * flapSpeed) * flapAmplitude;

        leftWingRef.current.rotation.y = THREE.MathUtils.lerp(leftWingRef.current.rotation.y, -targetRotY, wingLerp);
        rightWingRef.current.rotation.y = THREE.MathUtils.lerp(rightWingRef.current.rotation.y, targetRotY, wingLerp);
        
        leftWingJointRef.current.rotation.z = THREE.MathUtils.lerp(leftWingJointRef.current.rotation.z, -0.8 - finalFold * 0.5 + flap, wingLerp);
        rightWingJointRef.current.rotation.z = THREE.MathUtils.lerp(rightWingJointRef.current.rotation.z, 0.8 + finalFold * 0.5 - flap, wingLerp);
    }
  });

  return (
    <group ref={bodyRef} position={[0, -0.2, 0]}>
      {/* CENTRAL CORE / TORSO */}
      <group ref={torsoRef} onClick={(e) => { e.stopPropagation(); onSelectPart?.('torso'); }}>
        <mesh material={skinMaterial} rotation={[Math.PI / 2, 0, 0]}>
           <capsuleGeometry args={[0.55, 1.8, 16, 32]} />
        </mesh>
        
        {/* EXTERNAL DORSAL SPINES - Visible high-detail silhouette */}
        <group position={[0, 0.45, 0]}>
            {[...Array(12)].map((_, i) => (
                <mesh key={i} position={[0, 0, -0.8 + i * 0.16]} rotation={[-0.3, 0, 0]} material={boneMaterial}>
                    <coneGeometry args={[0.1 * (1 - i/15), 0.35 * (1 - i/15), 3]} />
                </mesh>
            ))}
        </group>
        
        <mesh material={muscleMaterial} rotation={[Math.PI / 2, 0, 0]}>
           <capsuleGeometry args={[0.5, 1.75, 16, 32]} />
        </mesh>

        {/* Anatomical Systems Layer */}
        <group>
            {/* Visceral Core */}
            <mesh position={[0, -0.1, -0.2]} material={organMaterial} visible={showOrgans} rotation={[Math.PI / 2, 0, 0]}>
                <capsuleGeometry args={[0.3, 0.6, 12, 24]} />
            </mesh>

            {/* Neural Matrix */}
            <group visible={showNervous}>
                {/* Central Brain Hub */}
                <mesh position={[0, 0.6, 1.3]} material={nerveMaterial}>
                    <sphereGeometry args={[0.12, 16, 16]} />
                </mesh>
                <BiologicalParticles count={80} color="#ffff00" area={[0.3, 0.3, 3]} speed={0.03} size={0.015} />
                {/* Spinal Nerve Cord */}
                <mesh position={[0, 0.5, 0]} material={nerveMaterial} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.01, 0.01, 2.8]} />
                </mesh>
                {[...Array(24)].map((_, i) => (
                    <mesh key={i} position={[0, 0.45, -1.3 + i * 0.12]} material={nerveMaterial} rotation={[0, 0, Math.PI / 2]}>
                        <cylinderGeometry args={[0.003, 0.003, 1.4]} />
                    </mesh>
                ))}
            </group>

            {/* Plasma Network (Circulatory) */}
            <group visible={showCirculatory}>
                {/* Ancient Heart */}
                <mesh position={[0, 0.2, 0.65]} material={circulatoryMaterial}>
                    <sphereGeometry args={[0.18, 32, 32]} scale={[0.8, 1.4, 1]} />
                </mesh>
                <BranchingVessels count={30} material={circulatoryMaterial} spread={1.0} />
                <BranchingVessels count={50} material={circulatoryMaterial} spread={1.5} depth={2} />
                {[...Array(14)].map((_, i) => (
                    <mesh key={i} position={[0, 0.25, -1.1 + i * 0.18]} material={circulatoryMaterial} rotation={[Math.PI / 2, 0, 0]}>
                        <cylinderGeometry args={[0.018, 0.018, 0.35]} />
                    </mesh>
                ))}
            </group>

            {/* Draconic Lungs (Respiratory) */}
            <group visible={showRespiratory}>
                {/* Detailed Draconic Lungs with pulsing animation */}
                <group position={[0.25, 0.25, 0.5]} rotation={[0, -0.3, 0]}>
                    <mesh material={respiratoryMaterial} scale={[0.6, 1.8 + Math.sin(Date.now() * 0.0025) * 0.08, 1.3]}>
                        <sphereGeometry args={[0.22, 24, 24]} />
                    </mesh>
                    {/* Internal Bronchial Network */}
                    {[...Array(5)].map((_, i) => (
                        <mesh key={i} material={boneMaterial} position={[0, (i - 2) * 0.15, 0]} rotation={[0, 0, Math.PI / 2]}>
                            <cylinderGeometry args={[0.005, 0.005, 0.25]} />
                        </mesh>
                    ))}
                </group>
                <group position={[-0.25, 0.25, 0.5]} rotation={[0, 0.3, 0]}>
                    <mesh material={respiratoryMaterial} scale={[0.6, 1.8 + Math.sin(Date.now() * 0.0025) * 0.08, 1.3]}>
                        <sphereGeometry args={[0.22, 24, 24]} />
                    </mesh>
                    {[...Array(5)].map((_, i) => (
                        <mesh key={i} material={boneMaterial} position={[0, (i - 2) * 0.15, 0]} rotation={[0, 0, Math.PI / 2]}>
                            <cylinderGeometry args={[0.005, 0.005, 0.25]} />
                        </mesh>
                    ))}
                </group>
                <BiologicalParticles count={60} color="#00ffff" area={[0.8, 0.8, 1]} speed={0.015} />
                {/* Simulated Thermal Vents */}
                <mesh position={[0, 0.5, 0.8]} material={respiratoryMaterial}>
                    <sphereGeometry args={[0.08, 16, 16]} scale={[1.2, 0.4, 2.5]} />
                </mesh>
            </group>
        </group>

        {/* Skeletal Infrastructure */}
        <group visible={showBones}>
           {/* Draconic Spinal Sequence with Spikes */}
           {[...Array(32)].map((_, i) => (
              <group key={i} position={[0, 0.48, -1.4 + i * 0.1]} rotation={[Math.PI / 2, 0, 0]}>
                 <mesh material={boneMaterial}>
                    <cylinderGeometry args={[0.05, 0.05, 0.08]} />
                 </mesh>
                 {/* Draconic Dorsal Spikes (Anatomically consistent) */}
                 <mesh position={[0, 0, 0.1]} material={boneMaterial}>
                    <coneGeometry args={[0.02, 0.2, 4]} />
                 </mesh>
                 {/* Lateral Processes */}
                 <mesh material={boneMaterial} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.015, 0.015, 0.22]} />
                 </mesh>
              </group>
           ))}

           {/* Grand Ribcage (Heavily armored appearance) */}
           {[...Array(18)].map((_, i) => (
             <group key={i} position={[0, 0.1, -1.2 + i * 0.14]} rotation={[0.25, 0, 0]}>
                <mesh position={[0.28, -0.2, 0]} rotation={[0, 0, -0.4]} material={boneMaterial}>
                    <torusGeometry args={[0.55, 0.025, 12, 64, Math.PI * 0.8]} />
                </mesh>
                <mesh position={[-0.28, -0.2, 0]} rotation={[0, 0, 0.4]} material={boneMaterial}>
                    <torusGeometry args={[0.55, 0.025, 12, 64, Math.PI * 0.8]} />
                </mesh>
             </group>
           ))}
        </group>

        {selectedPart === 'torso' && (
           <mesh rotation={[Math.PI / 2, 0, 0]} material={highlightMaterial}>
              <capsuleGeometry args={[0.6, 1.85, 16, 32]} />
           </mesh>
        )}
      </group>

      {/* CRANIAL HUB (Head) */}
      <group ref={headRef} position={[0, 0.6, 1.5]} onClick={(e) => { e.stopPropagation(); onSelectPart?.('head'); }}>
        <group position={[0,-0.3, -0.3]} rotation={[-0.5, 0, 0]}>
            <mesh material={skinMaterial}><capsuleGeometry args={[0.22, 0.8, 8, 16]} /></mesh>
            <mesh material={muscleMaterial}><capsuleGeometry args={[0.19, 0.78, 8, 16]} /></mesh>
            <mesh material={boneMaterial} visible={showBones}><cylinderGeometry args={[0.08, 0.09, 0.9]} /></mesh>
        </group>

        <group position={[0, 0.3, 0.5]}>
            <mesh material={skinMaterial}><sphereGeometry args={[0.5, 32, 32]} scale={[1, 0.8, 1.4]} /></mesh>
            <mesh material={muscleMaterial}><sphereGeometry args={[0.47, 32, 32]} scale={[1, 0.8, 1.4]} /></mesh>
            <mesh material={boneMaterial} visible={showBones}>
                <sphereGeometry args={[0.42, 32, 32]} scale={[1, 0.8, 1.4]} />
            </mesh>
            
            {/* Draconic Ocular Interface */}
            <mesh position={[0.25, 0.15, 0.6]}>
                <sphereGeometry args={[0.1, 32, 32]} />
                <meshPhysicalMaterial color="#ffcc00" emissive="#ff3300" emissiveIntensity={0.5} roughness={0.05} metalness={0.9} clearcoat={1} />
            </mesh>
            <mesh position={[-0.25, 0.15, 0.6]}>
                <sphereGeometry args={[0.1, 32, 32]} />
                <meshPhysicalMaterial color="#ffcc00" emissive="#ff3300" emissiveIntensity={0.5} roughness={0.05} metalness={0.9} clearcoat={1} />
            </mesh>
        </group>

        {/* Snout & Horns */}
        <group position={[0, -0.1, 1.1]}>
            <mesh material={skinMaterial} rotation={[Math.PI / 2, 0, 0]}><capsuleGeometry args={[0.22, 0.7, 8, 16]} /></mesh>
            
            {/* Fiery Breath Particles */}
            {fieryBreathEnabled && (
                <FireBreathParticles 
                    color={fieryBreathColor} 
                    intensity={fieryBreathIntensity} 
                    position={[0, -0.1, 0.4]} 
                />
            )}

            {/* Horns */}
            {[[-0.3, 0.45, -0.4, -0.3], [0.3, 0.45, -0.4, 0.3]].map((pos, i) => (
                <mesh key={i} position={[pos[0], pos[1], pos[2]]} rotation={[0.6, 0, pos[3]]} material={boneMaterial}>
                    <coneGeometry args={[0.12, 1.2, 8]} />
                </mesh>
            ))}
        </group>

        {selectedPart === 'head' && (
           <mesh position={[0, 0.3, 0.5]} material={highlightMaterial}>
              <sphereGeometry args={[0.55, 32, 32]} scale={[1, 0.8, 1.4]} />
           </mesh>
        )}
      </group>

      {/* PECTORAL PATAGIUM (Wings) */}
      <group position={[0, 0.4, 0]} onClick={(e) => { e.stopPropagation(); onSelectPart?.('wings'); }}>
        {/* Left Wing */}
        <group ref={leftWingRef} position={[-0.4, 0.2, 0]}>
            <group ref={leftWingJointRef}>
                <mesh material={boneMaterial} position={[-0.5, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <capsuleGeometry args={[0.08, 1.0, 8, 16]} />
                </mesh>
                <group position={[-1.0, 0, 0]}>
                    <mesh material={boneMaterial} position={[-0.6, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                        <capsuleGeometry args={[0.06, 1.2, 8, 16]} />
                    </mesh>
                    <mesh material={skinMaterial} rotation={[0.2, 0, -0.5]} position={[-0.5, -0.4, -0.4]}>
                        <boxGeometry args={[1.8, 0.015, 1.4]} />
                    </mesh>
                    {/* Wing Membrane Ribs */}
                    {[0, 0.4, 0.8].map((x, j) => (
                        <mesh key={j} material={boneMaterial} position={[-0.5 - x, -0.4, -0.4]} rotation={[0.2, 0, -0.8 + j * 0.2]}>
                            <cylinderGeometry args={[0.012, 0.008, 1.6]} />
                        </mesh>
                    ))}
                    <group position={[-1.2, 0, 0]}>
                        {[ -0.2, 0, 0.2 ].map((off, j) => (
                            <mesh key={j} material={boneMaterial} position={[0, 0, off]} rotation={[0, -0.5, 0.5]}>
                                <coneGeometry args={[0.02, 0.4, 4]} />
                            </mesh>
                        ))}
                    </group>
                </group>
            </group>
        </group>
        {/* Right Wing */}
        <group ref={rightWingRef} position={[0.4, 0.2, 0]}>
            <group ref={rightWingJointRef}>
                <mesh material={boneMaterial} position={[0.5, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <capsuleGeometry args={[0.08, 1.0, 8, 16]} />
                </mesh>
                <group position={[1.0, 0, 0]}>
                    <mesh material={boneMaterial} position={[0.6, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                        <capsuleGeometry args={[0.06, 1.2, 8, 16]} />
                    </mesh>
                    <mesh material={skinMaterial} rotation={[0.2, 0, 0.5]} position={[0.5, -0.4, -0.4]}>
                        <boxGeometry args={[1.8, 0.015, 1.4]} />
                    </mesh>
                    {/* Wing Membrane Ribs */}
                    {[0, 0.4, 0.8].map((x, j) => (
                        <mesh key={j} material={boneMaterial} position={[0.5 + x, -0.4, -0.4]} rotation={[0.2, 0, 0.8 - j * 0.2]}>
                            <cylinderGeometry args={[0.012, 0.008, 1.6]} />
                        </mesh>
                    ))}
                    <group position={[1.2, 0, 0]}>
                        {[ -0.2, 0, 0.2 ].map((off, j) => (
                            <mesh key={j} material={boneMaterial} position={[0, 0, off]} rotation={[0, 0.5, -0.5]}>
                                <coneGeometry args={[0.02, 0.4, 4]} />
                            </mesh>
                        ))}
                    </group>
                </group>
            </group>
        </group>
      </group>

      {/* LOCOMOTIVE APPENDAGES */}
      <group onClick={(e) => { e.stopPropagation(); onSelectPart?.('legs'); }}>
        {[
            { pos: [0.6, -0.3, 1.0], rot: 0.2 },
            { pos: [-0.6, -0.3, 1.0], rot: -0.2 },
            { pos: [0.6, -0.3, -1.1], rot: -0.2 },
            { pos: [-0.6, -0.3, -1.1], rot: 0.2 }
        ].map((leg, i) => (
            <group key={i} position={leg.pos as [number, number, number]} rotation={[0, 0, leg.rot]}>
                <mesh material={skinMaterial}><capsuleGeometry args={[0.25, 0.8, 8, 16]} /></mesh>
                <mesh material={muscleMaterial}><capsuleGeometry args={[0.22, 0.78, 8, 16]} /></mesh>
                <group position={[0, -0.8, 0.15]} rotation={[-0.4, 0, 0]}>
                    <mesh material={skinMaterial}><capsuleGeometry args={[0.18, 0.9, 8, 16]} /></mesh>
                    <mesh position={[0, -0.6, 0.2]} material={skinMaterial}>
                        <boxGeometry args={[0.35, 0.2, 0.6]} />
                    </mesh>
                </group>
            </group>
        ))}
      </group>

      {/* CAUDAL APPENDAGE (Tail) */}
      <group ref={tailRef} position={[0, 0.3, -1.4]} onClick={(e) => { e.stopPropagation(); onSelectPart?.('tail'); }}>
         <mesh material={skinMaterial} position={[0, 0.5, -1.0]} rotation={[-0.9, 0, 0]}>
            <capsuleGeometry args={[0.12, 2.5, 8, 16]} />
         </mesh>

         {/* LUXURIOUS TAIL SPADE */}
         <group position={[0, 1.3, -1.8]} rotation={[-0.9, 0, 0]}>
            <group rotation={[Math.PI/2, 0, 0]}>
                <mesh material={boneMaterial} rotation={[0, 0, Math.PI/4]}>
                    <boxGeometry args={[0.4, 0.4, 0.02]} />
                </mesh>
                <mesh material={skinMaterial} scale={[1.3, 1.3, 1.3]} position={[0, 0, 0.05]} rotation={[Math.PI, 0, 0]}>
                    <coneGeometry args={[0.15, 0.5, 3]} />
                </mesh>
                {/* Lateral Barbs */}
                {[-1, 1].map(side => (
                    <mesh key={side} position={[0.25 * side, 0, 0.1]} rotation={[0, 0, -0.5 * side]} material={boneMaterial}>
                        <coneGeometry args={[0.04, 0.2, 4]} />
                    </mesh>
                ))}
            </group>
         </group>
         <mesh material={muscleMaterial} position={[0, 0.5, -1.0]} rotation={[-0.9, 0, 0]}>
            <capsuleGeometry args={[0.08, 2.45, 8, 16]} />
         </mesh>
         <group visible={showBones}>
             {[...Array(12)].map((_, i) => (
                <mesh key={i} material={boneMaterial} position={[0, i * 0.1, -i * 0.15]} rotation={[-0.9, 0, 0]}>
                    <boxGeometry args={[0.1, 0.1, 0.1]} />
                </mesh>
             ))}
         </group>
      </group>
    </group>
  );
}

function BranchingVessels({ count, material, spread = 0.8, depth = 1 }: { count: number; material: THREE.Material; spread?: number; depth?: number }) {
  const vessels = useMemo(() => {
    return [...Array(count)].map((_, i) => {
      const pos: [number, number, number] = [
        (Math.random() - 0.5) * spread,
        (Math.random() - 0.5) * (spread * 0.6),
        (Math.random() - 0.5) * 1.8
      ];
      const rot: [number, number, number] = [
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      ];
      const scale = (0.3 + Math.random() * 1.0) / depth;
      const radius = 0.005 / depth;
      return { pos, rot, scale, radius };
    });
  }, [count, spread, depth]);

  return (
    <group>
      {vessels.map((v, i) => (
        <group key={i} position={v.pos} rotation={v.rot}>
            <mesh material={material}>
                <cylinderGeometry args={[v.radius, v.radius * 0.5, v.scale]} />
            </mesh>
            {depth < 2 && Math.random() > 0.6 && (
                <group position={[0, v.scale * 0.4, 0]} rotation={[0.6, 0.3, 0.5]}>
                    <mesh material={material}>
                        <cylinderGeometry args={[v.radius * 0.7, v.radius * 0.4, v.scale * 0.7]} />
                    </mesh>
                </group>
            )}
        </group>
      ))}
    </group>
  );
}

function BiologicalParticles({ count, color, size = 0.02, area = [1, 1, 1], speed = 0.005 }: { count: number; color: string; size?: number; area?: [number, number, number]; speed?: number }) {
  const points = useMemo(() => {
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      p[i * 3] = (Math.random() - 0.5) * area[0];
      p[i * 3 + 1] = (Math.random() - 0.5) * area[1];
      p[i * 3 + 2] = (Math.random() - 0.5) * area[2];
    }
    return p;
  }, [count, area]);

  const ref = useRef<THREE.Points>(null);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime();
    ref.current.position.y += Math.sin(t * 0.4) * speed;
    ref.current.rotation.y += speed * 0.15;
    
    const positions = ref.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
        positions[i * 3 + 1] += Math.sin(t * 1.5 + i) * 0.002;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute 
            attach="attributes-position" 
            count={count} 
            array={points} 
            itemSize={3} 
        />
      </bufferGeometry>
      <pointsMaterial 
        color={color} 
        size={size} 
        transparent 
        opacity={0.4} 
        blending={THREE.AdditiveBlending} 
        sizeAttenuation 
      />
    </points>
  );
}

function FireBreathParticles({ color, intensity, position }: { color: string; intensity: number; position: [number, number, number] }) {
  const count = Math.floor(150 * intensity);
  const points = useMemo(() => {
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      p[i * 3] = 0;
      p[i * 3 + 1] = 0;
      p[i * 3 + 2] = 0;
    }
    return p;
  }, [count]);

  const velocities = useMemo(() => {
    const v = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
        v[i * 3] = (Math.random() - 0.5) * 0.15;
        v[i * 3 + 1] = (Math.random() - 0.5) * 0.15;
        v[i * 3 + 2] = 0.5 + Math.random() * 0.8; // Move outward
    }
    return v;
  }, [count]);

  const lifetimes = useMemo(() => new Float32Array(count).fill(0), [count]);
  const ref = useRef<THREE.Points>(null);

  useFrame((state, delta) => {
    if (!ref.current) return;
    const positions = ref.current.geometry.attributes.position.array as Float32Array;
    
    for (let i = 0; i < count; i++) {
        lifetimes[i] += delta;
        
        // Update positions based on velocities
        positions[i * 3] += velocities[i * 3] * delta * 5;
        positions[i * 3 + 1] += velocities[i * 3 + 1] * delta * 5;
        positions[i * 3 + 2] += velocities[i * 3 + 2] * delta * 8; // Faster outward motion

        // Reset particle if it's too old
        if (lifetimes[i] > 1.5) {
            lifetimes[i] = 0;
            positions[i * 3] = (Math.random() - 0.5) * 0.05;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 0.05;
            positions[i * 3 + 2] = 0;
            
            // Randomize velocity again
            velocities[i * 3] = (Math.random() - 0.5) * 0.2;
            velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.2;
            velocities[i * 3 + 2] = 0.5 + Math.random() * 1.5;
        }
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref} position={position}>
      <bufferGeometry>
        <bufferAttribute 
            attach="attributes-position" 
            count={count} 
            array={points} 
            itemSize={3} 
        />
      </bufferGeometry>
      <pointsMaterial 
        color={color} 
        size={0.08 * (1 + intensity)} 
        transparent 
        opacity={0.6} 
        blending={THREE.AdditiveBlending} 
        sizeAttenuation 
      />
      <pointLight intensity={10 * intensity} distance={5} color={color} position={[0,0,0.5]} />
    </points>
  );
}
