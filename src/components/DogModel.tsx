import { useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface DogModelProps {
  skinOpacity: number;
  furAmount: number;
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
}

export function DogModel({ 
  skinOpacity, 
  furAmount,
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
  onSelectPart
}: DogModelProps) {
  const headRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const eyeRefA = useRef<THREE.Mesh>(null);
  const eyeRefB = useRef<THREE.Mesh>(null);
  const { mouse, viewport } = useThree();

  const playBark = () => {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(150, audioCtx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(40, audioCtx.currentTime + 0.2);

    gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.2);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.2);
  };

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
          // Fibrous muscle structure
          v = (Math.sin(x * 0.8) * 0.5 + 0.5) * 255;
          v += Math.random() * 60;
        } else if (type === 'axon') {
          // Segmented myelin sheath look
          const segment = Math.floor(x / 40);
          v = (x % 40 < 5) ? 50 : 255; // Gaps in sheath
          v *= (Math.sin(y * 0.1) * 0.5 + 0.5);
          v += Math.random() * 30;
        } else if (type === 'fracture') {
          // Detailed micro-fractures and density variations
          const val = Math.random();
          const noise = Math.sin(x * 0.1) * Math.cos(y * 0.1) * 20;
          v = val > 0.985 ? 50 : 255; 
          v = Math.max(0, Math.min(255, v + noise));
          if (v > 200) v = 210 + Math.random() * 45;
        } else if (type === 'strand') {
          // Much denser, layered noise for realistic thick fur
          const x = i % size;
          const y = Math.floor(i / size);
          const noise = Math.random();
          // Create organic clumping and varying density
          const clump = Math.sin(x * 0.1) * Math.cos(y * 0.1) * 0.5 + 0.5;
          const microNoise = Math.random() * 0.3;
          v = noise > (0.85 - clump * 0.15 - microNoise) ? 255 : 0; 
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
      strand: createNoiseTexture(512, 'strand')
    };
  }, []);

  // Volumetric Fur Shell Material Factory - Increased to 24 layers for high-fidelity depth
  const furShellMaterials = useMemo(() => {
    const layers = 24;
    return [...Array(layers)].map((_, i) => {
      const step = i / (layers - 1);
      return new THREE.MeshPhysicalMaterial({
        color: theme === 'dark' ? '#b58e65' : '#8d6e63',
        alphaMap: textures.strand,
        transparent: true,
        opacity: 0,
        side: THREE.FrontSide, // Optimized for performance
        roughness: 0.9,
        metalness: 0.0,
        sheen: 1.0,
        sheenColor: theme === 'dark' ? '#ffffff' : '#f0ece3',
        // Higher layers are more affected by sheen/light
        sheenRoughness: 1.0 - step * 0.5,
        clippingPlanes: clippingEnabled ? [localPlane] : [],
        name: `fur-layer-${i}`
      });
    });
  }, [textures, theme, clippingEnabled, localPlane]);

  const skinMaterial = useMemo(() => new THREE.MeshPhysicalMaterial({ 
    color: theme === 'dark' ? '#b58e65' : '#a17e58', 
    roughness: theme === 'dark' ? 0.15 : 0.3,
    metalness: theme === 'dark' ? 0.3 : 0.1,
    sheen: 1.0,
    sheenColor: new THREE.Color(theme === 'dark' ? '#ffffff' : '#f0ece3'),
    sheenRoughness: 0.2,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    iridescence: 0.4,
    iridescenceIOR: 1.8,
    iridescenceThicknessRange: [100, 800],
    transparent: true, 
    specularIntensity: 2.0,
    specularColor: new THREE.Color('#ffffff')
  }), [theme]);

  const muscleMaterial = useMemo(() => new THREE.MeshPhysicalMaterial({ 
    color: theme === 'dark' ? '#9e2a2a' : '#8a2525', 
    roughness: 0.4,
    metalness: 0.4,
    emissive: theme === 'dark' ? '#400a0a' : '#200505',
    emissiveIntensity: theme === 'dark' ? 0.5 : 0.2,
    clearcoat: 1.0,
    clearcoatRoughness: 0.2,
    sheen: 1.0,
    sheenColor: new THREE.Color('#ff0000'),
    roughnessMap: textures.muscle,
    normalMap: textures.muscle,
    anisotropy: 4.0, // Fibrous highlight effect
    anisotropyRotation: 0,
    transparent: true,
    transmission: 0.3,
    thickness: 0.5,
    iridescence: 0.1,
    iridescenceIOR: 1.5,
    iridescenceThicknessRange: [100, 300]
  }), [textures, theme]);

  const boneMaterial = useMemo(() => new THREE.MeshPhysicalMaterial({ 
    color: theme === 'dark' ? '#fdf5e6' : '#e8dec8', // Ancient Ivory Base
    roughness: theme === 'dark' ? 0.25 : 0.4,
    metalness: 0.15,
    emissive: theme === 'dark' ? '#fff4e0' : '#221100', // Subtler warm glow in light mode
    emissiveIntensity: theme === 'dark' ? 0.2 : 0.05,
    transmission: 0.35, 
    thickness: 1.0,
    ior: 1.45,
    bumpMap: textures.bone,
    bumpScale: 0.08, // More visible micro-fractures
    roughnessMap: textures.bone,
    transparent: true,
    sheen: 0.8,
    sheenColor: new THREE.Color('#ffffff'),
    clearcoat: 0.25,
    clearcoatRoughness: 0.2
  }), [textures, theme]);

  const organMaterial = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: theme === 'dark' ? '#ff4d4d' : '#e64545',
    emissive: theme === 'dark' ? '#ff1111' : '#330000',
    emissiveIntensity: theme === 'dark' ? 0.25 : 0.1,
    roughness: 0.2,
    transparent: true,
    clearcoat: 1.0,
    transmission: 0.75, // Enhanced Subsurface Penetration
    thickness: 2.0,
    ior: 1.4,
    attenuationColor: new THREE.Color('#ff0033'),
    attenuationDistance: 0.3
  }), [theme]);

  const nerveMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#00ffff',
    emissive: '#00ffff',
    emissiveIntensity: 3.0,
    alphaMap: textures.axon,
    transparent: true,
    side: THREE.DoubleSide
  }), [textures]);

  const bloodMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#8b0000',
    emissive: '#440000',
    emissiveIntensity: 1.0,
    transparent: true,
  }), []);

  const lungMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#ff9999',
    transparent: true,
  }), []);

  const highlightMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#00ffff',
    emissive: '#00ffff',
    emissiveIntensity: 2,
    transparent: true,
    opacity: 0.4
  }), []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const lerpSpeed = 0.08;

    // Eye Blinking Animation
    const blinkCycle = t % 4;
    const blinkScale = (blinkCycle > 3.85 && blinkCycle < 3.95) ? 0.1 : 1.0;
    if (eyeRefA.current) eyeRefA.current.scale.y = THREE.MathUtils.lerp(eyeRefA.current.scale.y, blinkScale, 0.4);
    if (eyeRefB.current) eyeRefB.current.scale.y = THREE.MathUtils.lerp(eyeRefB.current.scale.y, blinkScale, 0.4);

    // Dynamic Iridescence shift based on view angle
    const angle = state.camera.position.angleTo(new THREE.Vector3(0, 1, 0));
    skinMaterial.iridescenceThicknessRange = [100 + Math.sin(angle) * 100, 400 + Math.cos(angle) * 200];
    skinMaterial.iridescence = furAmount * 0.4 + Math.sin(t * 0.2) * 0.05;

    skinMaterial.opacity = THREE.MathUtils.lerp(skinMaterial.opacity, skinOpacity, lerpSpeed);
    skinMaterial.clippingPlanes = clippingEnabled ? [localPlane] : [];

    // Fur Realism Mapping
    skinMaterial.sheen = furAmount * 1.5;
    skinMaterial.sheenRoughness = 0.4 + (1.0 - furAmount) * 0.5;
    skinMaterial.clearcoat = (1.0 - furAmount) * 0.4;
    skinMaterial.roughness = 0.2 + furAmount * 0.6;
    skinMaterial.sheenColor = new THREE.Color(theme === 'dark' ? '#ffffff' : '#f0ece3').multiplyScalar(furAmount);

    // Fur Shell Logic - Advanced Depth Shading
    furShellMaterials.forEach((mat, i) => {
      const step = i / (furShellMaterials.length - 1);
      
      const rootShadow = Math.pow(step, 0.4); 
      const targetOpacity = Math.max(0, (furAmount * 0.98) * (1.0 - Math.pow(step, 0.8) * 2.0)) * skinOpacity;
      
      mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity, lerpSpeed);
      mat.visible = mat.opacity > 0.001;
      
      const baseColor = theme === 'dark' ? new THREE.Color('#b58e65') : new THREE.Color('#8d6e63');
      const tipColor = theme === 'dark' ? new THREE.Color('#f5d5b0') : new THREE.Color('#cda499');
      const shadowColor = theme === 'dark' ? new THREE.Color('#1a120b') : new THREE.Color('#2d1c16');
      
      const shadedColor = shadowColor.clone().lerp(baseColor, rootShadow).lerp(tipColor, step * 0.5);
      mat.color.copy(shadedColor);
      
      if (mat.alphaMap) {
        const drift = Math.sin(t * 0.4 + i * 0.1) * 0.002 * furAmount;
        mat.alphaMap.offset.x = drift;
        mat.alphaMap.offset.y = Math.cos(t * 0.5 + i * 0.05) * 0.002 * furAmount;
      }
    });

    // Realistic Layering Logic - Fix skeleton visibility
    // We allow internal systems to be visible even if skin is opaque if their toggles are explicitly ON
    const muscleThreshold = skinOpacity < 0.99 || showMuscles;
    const organThreshold = skinOpacity < 0.95 || showOrgans;
    const boneThreshold = skinOpacity < 0.9 || showBones;

    muscleMaterial.visible = showMuscles && muscleThreshold;
    if (muscleMaterial.visible) {
        // If skin is very opaque, we still show a ghosted muscle version
        const baseMuscleOpacity = (1 - THREE.MathUtils.smoothstep(skinOpacity, 1.0, 0.4));
        muscleMaterial.opacity = THREE.MathUtils.lerp(muscleMaterial.opacity, showMuscles ? Math.max(0.3, baseMuscleOpacity) : baseMuscleOpacity, lerpSpeed);
    }
    muscleMaterial.clippingPlanes = clippingEnabled ? [localPlane] : [];

    boneMaterial.visible = showBones && boneThreshold;
    if (boneMaterial.visible) {
        const baseBoneOpacity = (1 - THREE.MathUtils.smoothstep(skinOpacity, 0.9, 0.2));
        // If showBones is explicitly on, we keep them visible at least at 0.7 opacity even through opaque skin
        boneMaterial.opacity = THREE.MathUtils.lerp(boneMaterial.opacity, showBones ? Math.max(0.7, baseBoneOpacity) : baseBoneOpacity, lerpSpeed);
        // X-ray effect: disable depth test if skin is opaque so bones pop through
        boneMaterial.depthTest = skinOpacity < 0.98;
    }
    boneMaterial.clippingPlanes = clippingEnabled ? [localPlane] : [];

    organMaterial.visible = showOrgans && organThreshold;
    if (organMaterial.visible) {
        const targetOrganOpacity = showOrgans ? organOpacity : Math.min(organOpacity, (1 - skinOpacity) * 2);
        organMaterial.opacity = THREE.MathUtils.lerp(organMaterial.opacity, targetOrganOpacity, lerpSpeed);
    }

    const sysAlpha = THREE.MathUtils.smoothstep(skinOpacity, 0.95, 0.5);
    const systemVisible = skinOpacity < 0.95;

    nerveMaterial.visible = showNervous && systemVisible;
    nerveMaterial.opacity = THREE.MathUtils.lerp(nerveMaterial.opacity, nervousOpacity * (1 - sysAlpha), lerpSpeed);

    bloodMaterial.visible = showCirculatory && systemVisible;
    bloodMaterial.opacity = THREE.MathUtils.lerp(bloodMaterial.opacity, circulatoryOpacity * (1 - sysAlpha), lerpSpeed);

    lungMaterial.visible = showRespiratory && systemVisible;
    lungMaterial.opacity = THREE.MathUtils.lerp(lungMaterial.opacity, respiratoryOpacity * (1 - sysAlpha), lerpSpeed);

    if (bodyRef.current) {
        bodyRef.current.position.y = Math.sin(t * 0.5) * 0.05;
    }

    if (torsoRef.current) {
        // Rhythmic breathing animation
        const breathScale = 1 + Math.sin(t * 1.2) * 0.015;
        torsoRef.current.scale.set(breathScale, breathScale, 1 + Math.sin(t * 1.2) * 0.01);
        torsoRef.current.position.y = Math.sin(t * 1.2) * 0.005;
    }

    if (headRef.current) {
        const targetX = (mouse.y * viewport.height) / 10;
        const targetY = (mouse.x * viewport.width) / 10;
        // Add subtle natural jitter/breathing to head
        const jitterX = Math.sin(t * 2) * 0.02;
        const jitterY = Math.cos(t * 1.5) * 0.02;
        
        headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, -targetX + jitterX, 0.1);
        headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, targetY + jitterY, 0.1);
        headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, Math.sin(t * 0.5) * 0.05, 0.1);
    }
    
    if (tailRef.current) {
        tailRef.current.rotation.z = Math.sin(t * 4) * 0.4;
        tailRef.current.rotation.x = Math.cos(t * 2) * 0.15;
    }
  });

  return (
    <group 
        ref={bodyRef} 
        position={[0, -0.2, 0]}
        onPointerDown={(e) => { e.stopPropagation(); playBark(); }}
    >
      {/* TORSO / SYSTEM CORE */}
      <group ref={torsoRef} onClick={(e) => { e.stopPropagation(); onSelectPart?.('torso'); }}>
        {/* Epidermis Layer */}
        <mesh material={skinMaterial} rotation={[Math.PI / 2, 0, 0]}>
           <capsuleGeometry args={[0.58, 1.4, 16, 32]} />
        </mesh>
        
        {/* Fur Volumetric Shells */}
        <group rotation={[Math.PI / 2, 0, 0]}>
           {furShellMaterials.map((mat, i) => {
              const growScale = 1 + (i * 0.006 * furAmount); // Tighter shells for thick density
              return (
                <mesh key={i} material={mat} scale={[growScale, growScale, growScale]}>
                   <capsuleGeometry args={[0.58, 1.4, 16, 32]} />
                </mesh>
              );
           })}
        </group>
        
        {/* Muscular Layer */}
        <mesh material={muscleMaterial} rotation={[Math.PI / 2, 0, 0]}>
           <capsuleGeometry args={[0.53, 1.35, 16, 32]} />
        </mesh>

        {/* Vital Organs Control Layer */}
        <group>
            {/* Digestive Core */}
            <mesh position={[0, -0.05, -0.1]} material={organMaterial} visible={showOrgans} rotation={[Math.PI / 2, 0, 0]}>
                <capsuleGeometry args={[0.25, 0.5, 12, 24]} />
            </mesh>

            {/* Circulatory System */}
            <group visible={showCirculatory}>
                {/* Heart */}
                <mesh position={[0, 0.15, 0.55]} material={bloodMaterial}>
                    <sphereGeometry args={[0.12, 32, 32]} scale={[0.8, 1.2, 1]} />
                </mesh>
                <BranchingVessels count={25} material={bloodMaterial} spread={0.8} />
                <BranchingVessels count={40} material={bloodMaterial} spread={1.2} depth={2} />
                {[...Array(10)].map((_, i) => (
                    <mesh key={i} position={[0, 0.25, -0.8 + i * 0.18]} material={bloodMaterial} rotation={[Math.PI / 2, 0, 0]}>
                        <cylinderGeometry args={[0.012, 0.012, 0.25]} />
                    </mesh>
                ))}
            </group>

            {/* Respiratory System */}
            <group visible={showRespiratory}>
                {/* Detailed Lungs with Branching Internal Structures */}
                <group position={[0.2, 0.18, 0.4]} rotation={[0, -0.2, 0]}>
                    <mesh material={lungMaterial} scale={[0.6, 1.4 + Math.sin(Date.now() * 0.003) * 0.05, 1.1]}>
                        <sphereGeometry args={[0.18, 24, 24]} />
                    </mesh>
                    <mesh material={muscleMaterial} position={[0, -0.1, 0]} scale={[0.02, 0.4, 0.02]}>
                        <cylinderGeometry args={[1, 1, 1]} />
                    </mesh>
                </group>
                <group position={[-0.2, 0.18, 0.4]} rotation={[0, 0.2, 0]}>
                    <mesh material={lungMaterial} scale={[0.6, 1.4 + Math.sin(Date.now() * 0.003) * 0.05, 1.1]}>
                        <sphereGeometry args={[0.18, 24, 24]} />
                    </mesh>
                    <mesh material={muscleMaterial} position={[0, -0.1, 0]} scale={[0.02, 0.4, 0.02]}>
                        <cylinderGeometry args={[1, 1, 1]} />
                    </mesh>
                </group>
                {/* Trachea Structure */}
                <mesh position={[0, 0.35, 0.9]} rotation={[0.4, 0, 0]} material={lungMaterial}>
                    <cylinderGeometry args={[0.025, 0.025, 0.6]} />
                </mesh>
                <BiologicalParticles count={40} color="#ffcccc" area={[0.6, 0.6, 0.6]} speed={0.01} />
            </group>

            {/* Nervous System */}
            <group visible={showNervous}>
                {/* Spinal Cord */}
                <mesh position={[0, 0.5, 0]} material={nerveMaterial} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.008, 0.008, 2.2]} />
                </mesh>
                <BiologicalParticles count={60} color="#00ffff" area={[0.2, 0.2, 2.5]} speed={0.02} size={0.01} />
                {/* Neural Networks */}
                {[...Array(14)].map((_, i) => (
                    <group key={i} position={[0, 0.48, -1.0 + i * 0.16]}>
                        <mesh material={nerveMaterial} rotation={[0, 0, Math.PI / 2]}>
                            <cylinderGeometry args={[0.003, 0.003, 1.1]} />
                        </mesh>
                    </group>
                ))}
            </group>
        </group>

        {/* Skeletal Infrastructure */}
        <group visible={showBones}>
           {/* Enhanced Vertebral Column (Cervical to Caudal Transition) */}
           {[...Array(26)].map((_, i) => {
              const isThoracic = i > 8 && i < 18;
              const isLumbar = i >= 18;
              const spinousHeight = isThoracic ? 0.18 : (isLumbar ? 0.08 : 0.04);
              return (
                <group key={i} position={[0, 0.48, -1.2 + i * 0.1]} rotation={[Math.PI / 2, 0, 0]}>
                   {/* Vertebral Body (Centrum) */}
                   <mesh material={boneMaterial}>
                      <cylinderGeometry args={[0.035, 0.04, 0.09]} />
                   </mesh>
                   {/* Transverse Processes (Lateral wings) */}
                   <mesh material={boneMaterial} rotation={[0, 0, Math.PI / 2]}>
                      <cylinderGeometry args={[0.012, 0.012, 0.22]} />
                   </mesh>
                   {/* Neural Arch & Spinous Process */}
                   <mesh position={[0, 0, 0.04]} material={boneMaterial} rotation={[Math.PI / 2, 0, 0]}>
                      <cylinderGeometry args={[0.02, 0.02, 0.08]} />
                   </mesh>
                   <mesh position={[0, 0, 0.06 + spinousHeight/2]} material={boneMaterial}>
                      <boxGeometry args={[0.01, 0.03, spinousHeight]} />
                   </mesh>
                </group>
              );
           })}

           {/* Grand Ribcage (Tapered anatomical curve) */}
           <group>
               {[...Array(13)].map((_, i) => {
                 const scale = 1 - Math.pow((i - 6) / 10, 2);
                 return (
                   <group key={i} position={[0, 0.1, -0.85 + i * 0.12]} rotation={[0.2, 0, 0]}>
                      <mesh position={[0.24 * scale, -0.15, 0]} rotation={[0, 0, -0.5]} material={boneMaterial}>
                          <torusGeometry args={[0.42 * scale, 0.02, 12, 48, Math.PI * 0.75]} />
                      </mesh>
                      <mesh position={[-0.24 * scale, -0.15, 0]} rotation={[0, 0, 0.5]} material={boneMaterial}>
                          <torusGeometry args={[0.42 * scale, 0.02, 12, 48, Math.PI * 0.75]} />
                      </mesh>
                   </group>
                 );
               })}
               {/* Sternum (Segmented sternebrae look) */}
               <group position={[0, -0.32, -0.25]} rotation={[Math.PI / 2, 0, 0]}>
                   {[...Array(6)].map((_, i) => (
                       <mesh key={i} position={[0, i * 0.18 - 0.5, 0]} material={boneMaterial}>
                           <capsuleGeometry args={[0.035, 0.15, 8, 16]} />
                       </mesh>
                   ))}
               </group>
           </group>

           {/* Pelvis & Scapula Enhancement (Organic Blade Shapes) */}
           <group position={[0, 0.35, 0.6]} onClick={(e) => { e.stopPropagation(); onSelectPart?.('torso'); }}>
              {/* Scapulae (Shoulder Blades) */}
              {[-1, 1].map(side => (
                  <mesh key={side} material={boneMaterial} position={[0.38 * side, 0, 0]} rotation={[0.4, -0.2 * side, 0.5 * side]}>
                     <capsuleGeometry args={[0.08, 0.45, 8, 16]} scale={[1, 1, 0.1]} />
                  </mesh>
              ))}
           </group>

           <group position={[0, 0.3, -1.05]}>
              {/* Pelvic Girdle (Innominate bones) */}
              {[-1, 1].map(side => (
                  <mesh key={side} material={boneMaterial} position={[0.2 * side, -0.05, 0]} rotation={[-0.4, 0, 0.2 * side]}>
                     <torusGeometry args={[0.22, 0.07, 12, 32]} scale={[1, 0.8, 1]} />
                  </mesh>
              ))}
              <mesh material={boneMaterial} position={[0, 0, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
                 <sphereGeometry args={[0.15, 16, 16]} scale={[1.2, 0.4, 0.9]} />
              </mesh>
           </group>
        </group>


        {selectedPart === 'torso' && (
           <mesh rotation={[Math.PI / 2, 0, 0]} material={highlightMaterial}>
              <capsuleGeometry args={[0.62, 1.45, 16, 32]} />
           </mesh>
        )}
      </group>

      {/* HEAD / SENSORY SYSTEM */}
      <group ref={headRef} position={[0, 0.6, 1.05]} onClick={(e) => { e.stopPropagation(); onSelectPart?.('head'); }}>
        {/* Cervical Support (Neck) - Increased overlap and added fur shells */}
        <group position={[0, -0.3, -0.15]} rotation={[-0.4, 0, 0]}>
            <mesh material={skinMaterial}><capsuleGeometry args={[0.26, 0.7, 8, 16]} /></mesh>
            
            {/* Neck Fur Shells */}
            {furShellMaterials.map((mat, i) => {
                const growScale = 1 + (i * 0.005 * furAmount);
                return (
                    <mesh key={i} material={mat} scale={[growScale, growScale, growScale]}>
                        <capsuleGeometry args={[0.26, 0.7, 8, 16]} />
                    </mesh>
                );
            })}

            <mesh material={muscleMaterial}><capsuleGeometry args={[0.23, 0.68, 8, 16]} /></mesh>
            <mesh material={boneMaterial} visible={showBones}><cylinderGeometry args={[0.07, 0.08, 0.8]} /></mesh>
        </group>

        {/* Cranium */}
        <group position={[0, 0.25, 0.35]}>
            <mesh material={skinMaterial}><sphereGeometry args={[0.48, 32, 32]} scale={[1, 0.85, 1.25]} /></mesh>
            
            {/* Cranial Fur Shells */}
            <group scale={[1, 0.85, 1.25]}>
                {furShellMaterials.map((mat, i) => {
                    const growScale = 1 + (i * 0.005 * furAmount);
                    return (
                        <mesh key={i} material={mat}>
                            <sphereGeometry args={[0.48 * growScale, 32, 32]} />
                        </mesh>
                    );
                })}
            </group>

            <mesh material={muscleMaterial}><sphereGeometry args={[0.45, 32, 32]} scale={[1, 0.85, 1.25]} /></mesh>
            
            {/* Detailed Skull Structure */}
            <group visible={showBones}>
                {/* Main Cranium */}
                <mesh material={boneMaterial}>
                    <sphereGeometry args={[0.4, 32, 32]} scale={[1, 0.85, 1.25]} />
                </mesh>
                {/* Zygomatic Arches (Cheekbones) */}
                {[-1, 1].map(side => (
                    <mesh key={side} position={[0.32 * side, -0.05, 0.25]} material={boneMaterial} rotation={[0.2, 0.15 * side, 0]}>
                        <boxGeometry args={[0.2, 0.04, 0.04]} />
                    </mesh>
                ))}
                {/* Mandible (Lower Jaw) */}
                <group position={[0, -0.28, 0.2]} rotation={[0.3, 0, 0]}>
                    <mesh material={boneMaterial}>
                        <torusGeometry args={[0.26, 0.05, 12, 32, Math.PI]} />
                    </mesh>
                    {/* Teeth detail */}
                    {[-0.15, -0.05, 0.05, 0.15].map((x, j) => (
                        <mesh key={j} position={[x, 0, 0.2]} material={boneMaterial}>
                            <coneGeometry args={[0.015, 0.06, 4]} />
                        </mesh>
                    ))}
                </group>
                {/* Orbital Rim structure */}
                {[-1, 1].map(side => (
                    <mesh key={side} position={[0.2 * side, 0.12, 0.35]} material={boneMaterial}>
                        <torusGeometry args={[0.11, 0.015, 8, 24]} />
                    </mesh>
                ))}
            </group>

            {/* Mouth Interior / Tongue */}
            <group position={[0, -0.25, 0.3]} rotation={[0.5, 0, 0]} visible={true}>
                <mesh material={organMaterial} rotation={[Math.PI / 2, 0, 0]}>
                    <capsuleGeometry args={[0.15, 0.4, 8, 16]} />
                </mesh>
            </group>

            {/* Liquid Eyes */}
            <mesh ref={eyeRefA} position={[0.22, 0.12, 0.5]}>
                <sphereGeometry args={[0.08, 32, 32]} />
                <meshPhysicalMaterial color="#000" roughness={0.05} metalness={0.8} clearcoat={1} name="left-eye" />
            </mesh>
            <mesh ref={eyeRefB} position={[-0.22, 0.12, 0.5]}>
                <sphereGeometry args={[0.08, 32, 32]} />
                <meshPhysicalMaterial color="#000" roughness={0.05} metalness={0.8} clearcoat={1} name="right-eye" />
            </mesh>
        </group>

        {/* Snout / Olfactory Center */}
        <group position={[0, -0.02, 0.85]}>
            <mesh material={skinMaterial} rotation={[Math.PI / 2, 0, 0]}><capsuleGeometry args={[0.2, 0.55, 8, 16]} /></mesh>
            
            {/* Snout Fur Shells */}
            <group rotation={[Math.PI / 2, 0, 0]}>
                {furShellMaterials.map((mat, i) => {
                    const growScale = 1 + (i * 0.004 * furAmount);
                    return (
                        <mesh key={i} material={mat} scale={[growScale, growScale, growScale]}>
                            <capsuleGeometry args={[0.2, 0.55, 8, 16]} />
                        </mesh>
                    );
                })}
            </group>

            <mesh material={boneMaterial} visible={showBones} position={[0, 0.08, 0.1]}><boxGeometry args={[0.18, 0.18, 0.5]} /></mesh>
            {/* Highly Realistic Nose Tip */}
            <mesh position={[0, 0.1, 0.35]} material={new THREE.MeshPhysicalMaterial({ color: '#0a0a0a', roughness: 0.1, clearcoat: 0.8 })}>
                <sphereGeometry args={[0.1, 24, 24]} scale={[1.3, 0.9, 1.1]} />
            </mesh>
        </group>

        {/* Anatomical Ears */}
        {[[-0.35, 0.55, 0.1, -0.2], [0.35, 0.55, 0.1, 0.2]].map((pos, i) => (
            <group key={i} position={[pos[0], pos[1], pos[2]]} rotation={[0.4, 0, pos[3]]}>
                <mesh material={skinMaterial}><coneGeometry args={[0.16, 0.75, 4]} /></mesh>
                
                {/* Ear Fur Shells */}
                {furShellMaterials.map((mat, j) => {
                    const growScale = 1 + (j * 0.005 * furAmount);
                    return (
                        <mesh key={j} material={mat} scale={[growScale, growScale, growScale]}>
                            <coneGeometry args={[0.16, 0.75, 4]} />
                        </mesh>
                    );
                })}
            </group>
        ))}

        {selectedPart === 'head' && (
           <mesh position={[0, 0.25, 0.35]} material={highlightMaterial}>
              <sphereGeometry args={[0.52, 32, 32]} scale={[1, 0.85, 1.25]} />
           </mesh>
        )}
      </group>

      {/* LOCOMOTIVE APPENDAGES (Legs) */}
      <group onClick={(e) => { e.stopPropagation(); onSelectPart?.('legs'); }}>
        {[
            { pos: [0.45, -0.25, 0.75], rot: 0.1, key: 'fr' },
            { pos: [-0.45, -0.25, 0.75], rot: -0.1, key: 'fl' },
            { pos: [0.45, -0.25, -0.85], rot: -0.1, key: 'br' },
            { pos: [-0.45, -0.25, -0.85], rot: 0.1, key: 'bl' }
        ].map((leg, i) => (
            <group key={leg.key} position={leg.pos as [number, number, number]} rotation={[0, 0, leg.rot]}>
                {/* Hip/Shoulder Joint */}
                <group rotation={[Math.sin(Date.now() * 0.001 + i) * 0.05, 0, 0]}>
                    <mesh material={skinMaterial} position={[0, -0.2, 0]}><capsuleGeometry args={[0.22, 0.6, 8, 16]} /></mesh>
                    
                    {/* Leg Fur Shells */}
                    <group position={[0, -0.2, 0]}>
                        {furShellMaterials.map((mat, j) => {
                            const growScale = 1 + (j * 0.006 * furAmount);
                            return (
                                <mesh key={j} material={mat} scale={[growScale, growScale, growScale]}>
                                    <capsuleGeometry args={[0.22, 0.6, 8, 16]} />
                                </mesh>
                            );
                        })}
                    </group>

                    <mesh material={muscleMaterial} position={[0, -0.2, 0]}><capsuleGeometry args={[0.2, 0.58, 8, 16]} /></mesh>
                    <group visible={showBones} position={[0, -0.2, 0]}>
                        {/* Humerus / Femur */}
                        <mesh material={boneMaterial}><cylinderGeometry args={[0.05, 0.05, 0.6]} /></mesh>
                        {/* Proximal Ball Joint */}
                        <mesh material={boneMaterial} position={[0, 0.3, 0]}><sphereGeometry args={[0.11, 16, 16]} /></mesh>
                        {/* Distal Condyles (Defined Joint) */}
                        <mesh material={boneMaterial} position={[0, -0.3, 0]} rotation={[Math.PI/2, 0, 0]}>
                            <capsuleGeometry args={[0.08, 0.1, 4, 8]} />
                        </mesh>
                    </group>
                    
                    {/* Knee/Elbow Joint */}
                    <group position={[0, -0.5, 0]} rotation={[0.4 + Math.sin(Date.now() * 0.001 + i * 1.5) * 0.1, 0, 0]}>
                        <mesh material={skinMaterial} position={[0, -0.25, 0]}><capsuleGeometry args={[0.16, 0.6, 8, 16]} /></mesh>
                        
                        <group visible={showBones} position={[0, -0.25, 0]}>
                            {/* Radius/Ulna or Tibia/Fibula representation */}
                            <mesh material={boneMaterial} position={[0.025, 0, 0]}><cylinderGeometry args={[0.035, 0.03, 0.6]} /></mesh>
                            <mesh material={boneMaterial} position={[-0.03, 0, 0]}><cylinderGeometry args={[0.015, 0.015, 0.58]} /></mesh>
                            {/* Olecranon / Patella (Bone prominence) */}
                            <mesh material={boneMaterial} position={[0, 0.3, -0.05]}><sphereGeometry args={[0.06, 8, 8]} /></mesh>
                        </group>
                        
                        {/* Pastern/Ankle/Carpal Joint */}
                        <group position={[0, -0.55, 0]} rotation={[-0.2, 0, 0]}>
                            <mesh position={[0, -0.1, 0.15]} material={skinMaterial}>
                                <boxGeometry args={[0.26, 0.16, 0.45]} />
                            </mesh>
                            <group visible={showBones} position={[0, -0.05, 0.05]}>
                                {/* Tarsal/Carpal Cluster */}
                                <mesh material={boneMaterial}><boxGeometry args={[0.12, 0.08, 0.15]} /></mesh>
                                {/* Metacarpals/Metatarsals (Digit structures) */}
                                {[...Array(3)].map((_, k) => (
                                    <mesh key={k} position={[(k-1) * 0.05, -0.1, 0.1]} rotation={[0.4, 0, 0]} material={boneMaterial}>
                                        <cylinderGeometry args={[0.015, 0.01, 0.25]} />
                                    </mesh>
                                ))}
                            </group>
                        </group>
                    </group>
                </group>
            </group>
        ))}
      </group>

      {/* BALANCE APPENDAGE (Tail) */}
      <group ref={tailRef} position={[0, 0.4, -1.2]} onClick={(e) => { e.stopPropagation(); onSelectPart?.('tail'); }}>
         <mesh material={skinMaterial} position={[0, 0.35, -0.55]} rotation={[-0.8, 0, 0]}>
            <capsuleGeometry args={[0.09, 1.3, 8, 16]} />
         </mesh>

         {/* Tail Fur Shells */}
         <group position={[0, 0.35, -0.55]} rotation={[-0.8, 0, 0]}>
            {furShellMaterials.map((mat, i) => {
                const growScale = 1 + (i * 0.015 * furAmount); // Tail is fluffier but controlled
                return (
                    <mesh key={i} material={mat} scale={[growScale, growScale, growScale]}>
                        <capsuleGeometry args={[0.09, 1.3, 8, 16]} />
                    </mesh>
                );
            })}
         </group>

         <mesh material={muscleMaterial} position={[0, 0.35, -0.55]} rotation={[-0.8, 0, 0]}>
            <capsuleGeometry args={[0.08, 1.25, 8, 16]} />
         </mesh>
         {showBones && (
             <mesh material={boneMaterial} position={[0, 0.35, -0.55]} rotation={[-0.8, 0, 0]}>
                <cylinderGeometry args={[0.025, 0.025, 1.3]} />
             </mesh>
         )}
      </group>
    </group>


  );
}

function BranchingVessels({ count, material, spread = 0.6, depth = 1 }: { count: number; material: THREE.Material; spread?: number, depth?: number }) {
  const vessels = useMemo(() => {
    return [...Array(count)].map((_, i) => {
      const pos: [number, number, number] = [
        (Math.random() - 0.5) * spread,
        (Math.random() - 0.5) * (spread * 0.66),
        (Math.random() - 0.5) * 1.5
      ];
      const rot: [number, number, number] = [
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      ];
      const scale = (0.2 + Math.random() * 0.8) / depth;
      const radius = 0.004 / depth;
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
            {depth < 2 && Math.random() > 0.5 && (
                <group position={[0, v.scale * 0.4, 0]} rotation={[0.5, 0, 0.5]}>
                    <mesh material={material}>
                        <cylinderGeometry args={[v.radius * 0.6, v.radius * 0.3, v.scale * 0.6]} />
                    </mesh>
                </group>
            )}
        </group>
      ))}
    </group>
  );
}

function BiologicalParticles({ count, color, size = 0.015, area = [1, 1, 1], speed = 0.005 }: { count: number; color: string; size?: number; area?: [number, number, number]; speed?: number }) {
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
    ref.current.position.y += Math.sin(t * 0.5) * speed;
    ref.current.rotation.y += speed * 0.2;
    
    const positions = ref.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
        positions[i * 3 + 1] += Math.sin(t + i) * 0.001;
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
        opacity={0.5} 
        blending={THREE.AdditiveBlending} 
        sizeAttenuation 
      />
    </points>
  );
}
