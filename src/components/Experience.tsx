import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, ContactShadows, Float, MeshDistortMaterial, Html } from '@react-three/drei';
import { EffectComposer, SSAO, Selection, Select, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { DogModel } from './DogModel';
import { DragonModel } from './DragonModel';
import { HumanModel } from './HumanModel';
import { Suspense, useMemo, useRef, useState, Component, ReactNode } from 'react';
import { cn } from '../lib/utils';

// Error Boundary for 3D Failures
class ErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { hasError: boolean }> {
  constructor(props: { children: ReactNode; fallback: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error("Three.js Error caught by Boundary:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function WebGLFallback() {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-white/50 backdrop-blur-md rounded-xl border border-black/10 shadow-2xl">
      <div className="w-16 h-16 mb-4 bg-red-100 rounded-full flex items-center justify-center text-red-500">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
      </div>
      <h3 className="text-lg font-bold text-gray-900 mb-2 uppercase tracking-tighter">SPECIMEN VISUALIZATION FAILED</h3>
      <p className="text-gray-500 text-sm mb-4">Your browser may not support WebGL or a critical 3D process has crashed.</p>
      <button 
        onClick={() => window.location.reload()}
        className="px-6 py-2 bg-black text-white text-xs font-mono tracking-widest hover:bg-gray-800 transition-colors rounded uppercase"
      >
        Retry Visualization
      </button>
    </div>
  );
}

interface ExperienceProps {
  skinOpacity: number;
  showMuscles: boolean;
  showBones: boolean;
  clippingEnabled: boolean;
  clipConstant: number;
  modelType: 'dog' | 'dragon' | 'human';
  selectedPart: string | null;
  onSelectPart: (part: string | null) => void;
  headRotation: { x: number; y: number; z: number; distance: number };
  trackingEnabled: boolean;
  showOrgans: boolean;
  organOpacity: number;
  showNervous: boolean;
  nervousOpacity: number;
  showCirculatory: boolean;
  circulatoryOpacity: number;
  showRespiratory: boolean;
  respiratoryOpacity: number;
  clippingOpacity?: number; 
  theme: 'dark' | 'light';
  furAmount: number;
  fieryBreathEnabled: boolean;
  fieryBreathIntensity: number;
  fieryBreathColor: string;
}

function Cursor3D({ visible }: { visible: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const { viewport } = useThree();

  useFrame((state) => {
    if (!meshRef.current || !ringRef.current) return;
    
    // Project mouse to 3D space (on a plane parallel to camera)
    const x = (state.mouse.x * viewport.width) / 2;
    const y = (state.mouse.y * viewport.height) / 2;
    
    meshRef.current.position.set(x, y, 2.5);
    ringRef.current.rotation.z += 0.02;
    ringRef.current.scale.setScalar(THREE.MathUtils.lerp(ringRef.current.scale.x, visible ? 1 : 0, 0.1));
  });

  return (
    <group ref={meshRef}>
      <mesh ref={ringRef} scale={0}>
        <ringGeometry args={[0.08, 0.1, 32]} />
        <meshBasicMaterial color="#00ffff" transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>
      <pointLight distance={1} intensity={2} color="#00ffff" />
    </group>
  );
}

function Scene({ 
  skinOpacity, 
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
  modelType,
  furAmount,
  theme,
  selectedPart,
  onSelectPart,
  headRotation,
  trackingEnabled,
  mouseOver,
  fieryBreathEnabled,
  fieryBreathIntensity,
  fieryBreathColor
}: ExperienceProps & { mouseOver: boolean }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      if (trackingEnabled) {
        // Smoothly interpolate towards head rotation
        groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, headRotation.x * 0.5, 0.1);
        groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, headRotation.y * 0.5, 0.1);
        
        // Use distance for slight depth motion
        const targetZ = (headRotation.distance) * 2.0; 
        groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, targetZ, 0.05);
      } else {
        // Reset to default orientation when tracking is disabled
        groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, 0, 0.05);
        groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, 0, 0.05);
        groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, 0, 0.05);
      }
    }
  });

  return (
    <>
      <Suspense fallback={null}>
        <Environment preset="city" />
        <group ref={groupRef}>
          <Float speed={1.5} rotationIntensity={0.1} floatIntensity={0.3}>
              {modelType === 'dog' ? (
                  <DogModel 
                      furAmount={furAmount}
                      theme={theme}
                      skinOpacity={skinOpacity} 
                      showMuscles={showMuscles} 
                      showBones={showBones}
                      showOrgans={showOrgans}
                      organOpacity={organOpacity}
                      showNervous={showNervous}
                      nervousOpacity={nervousOpacity}
                      showCirculatory={showCirculatory}
                      circulatoryOpacity={circulatoryOpacity}
                      showRespiratory={showRespiratory}
                      respiratoryOpacity={respiratoryOpacity}
                      clippingEnabled={clippingEnabled}
                      clipConstant={clipConstant}
                      selectedPart={selectedPart}
                      onSelectPart={onSelectPart}
                  />
              ) : modelType === 'dragon' ? (
                  <DragonModel 
                      theme={theme}
                      skinOpacity={skinOpacity} 
                      showMuscles={showMuscles} 
                      showBones={showBones}
                      showOrgans={showOrgans}
                      organOpacity={organOpacity}
                      showNervous={showNervous}
                      nervousOpacity={nervousOpacity}
                      showCirculatory={showCirculatory}
                      circulatoryOpacity={circulatoryOpacity}
                      showRespiratory={showRespiratory}
                      respiratoryOpacity={respiratoryOpacity}
                      clippingEnabled={clippingEnabled}
                      clipConstant={clipConstant}
                      selectedPart={selectedPart}
                      onSelectPart={onSelectPart}
                      fieryBreathEnabled={fieryBreathEnabled}
                      fieryBreathIntensity={fieryBreathIntensity}
                      fieryBreathColor={fieryBreathColor}
                  />
              ) : (
                  <HumanModel 
                      theme={theme}
                      skinOpacity={skinOpacity} 
                      showMuscles={showMuscles} 
                      showBones={showBones}
                      showOrgans={showOrgans}
                      organOpacity={organOpacity}
                      showNervous={showNervous}
                      nervousOpacity={nervousOpacity}
                      showCirculatory={showCirculatory}
                      circulatoryOpacity={circulatoryOpacity}
                      showRespiratory={showRespiratory}
                      respiratoryOpacity={respiratoryOpacity}
                      clippingEnabled={clippingEnabled}
                      clipConstant={clipConstant}
                      selectedPart={selectedPart}
                      onSelectPart={onSelectPart}
                  />
              )}
          </Float>
        </group>
        <Cursor3D visible={mouseOver} />
        <ContactShadows 
            position={[0, -1.05, 0]} 
            opacity={0.6} 
            scale={12} 
            blur={2.5} 
            far={10} 
            color={theme === 'dark' ? '#000000' : '#222222'}
        />
      </Suspense>
    </>
  );
}

export function Experience(props: ExperienceProps) {
  const [mouseOver, setMouseOver] = useState(false);
  const { theme } = props;
  const target = useMemo(() => {
    const { modelType, selectedPart } = props;
    if (modelType === 'dragon') {
        if (selectedPart === 'head') return new THREE.Vector3(0, 0.4, 1.5);
        if (selectedPart === 'tail') return new THREE.Vector3(0, 0, -2.5);
        if (selectedPart === 'wings') return new THREE.Vector3(0, 0.5, -0.5);
        if (selectedPart === 'torso') return new THREE.Vector3(0, 0.2, 0);
        if (selectedPart === 'neck') return new THREE.Vector3(0, 0.5, 0.8);
    } else if (modelType === 'human') {
        if (selectedPart === 'head') return new THREE.Vector3(0, 0.85, 0);
        if (selectedPart === 'arms') return new THREE.Vector3(0, 0.65, 0);
        if (selectedPart === 'legs') return new THREE.Vector3(0, 0.0, 0);
        if (selectedPart === 'torso') return new THREE.Vector3(0, 0.4, 0);
    } else {
        if (selectedPart === 'head') return new THREE.Vector3(0, 0.6, 1.1);
        if (selectedPart === 'tail') return new THREE.Vector3(0, 0.35, -1.1);
        if (selectedPart === 'legs') return new THREE.Vector3(0, -0.4, 0);
        if (selectedPart === 'torso') return new THREE.Vector3(0, 0.1, 0);
        if (selectedPart === 'neck') return new THREE.Vector3(0, 0.4, 0.6);
    }
    return new THREE.Vector3(0, 0, 0);
  }, [props.selectedPart, props.modelType]);

  return (
    <Canvas 
      shadows 
      onPointerEnter={() => setMouseOver(true)}
      onPointerLeave={() => setMouseOver(false)}
      gl={{ 
        antialias: true, 
        localClippingEnabled: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.0
      }}
      className={cn("transition-colors duration-1000", theme === 'dark' ? "bg-[#050505]" : "bg-[#f1f3f5]")}
    >
      <PerspectiveCamera makeDefault position={[4, 2, 6]} fov={35} />
      <OrbitControls 
        enablePan={false} 
        minDistance={2.5} 
        maxDistance={15} 
        makeDefault
        autoRotate={false}
        dampingFactor={0.05}
        rotateSpeed={0.5}
        maxPolarAngle={Math.PI / 1.7}
        target={target}
      />

      <color attach="background" args={[theme === 'dark' ? '#050505' : '#f1f3f5']} />

      <ambientLight intensity={theme === 'dark' ? 0.2 : 0.6} />
      <spotLight 
        position={[10, 20, 10]} 
        angle={0.15} 
        penumbra={1} 
        intensity={theme === 'dark' ? 2.5 : 2.0} 
        castShadow 
        color={theme === 'dark' ? "#ffffff" : "#ffffff"} 
      />
      <spotLight 
        position={[-10, 15, -10]} 
        angle={0.2} 
        penumbra={1} 
        intensity={theme === 'dark' ? 1.5 : 1.2} 
        color={theme === 'dark' ? "#4080ff" : "#bfdbfe"} 
      />
      <directionalLight 
        position={[0, 10, 0]} 
        intensity={theme === 'dark' ? 0.5 : 0.8} 
        color={theme === 'dark' ? "#ffffff" : "#fff"} 
      />
      <pointLight position={[0, 0, 0]} intensity={theme === 'dark' ? 0.2 : 0.3} color="#ffffff" />
      
      <ErrorBoundary fallback={
        <Html center>
          <WebGLFallback />
        </Html>
      }>
        <Scene {...props} mouseOver={mouseOver} />
        <EffectComposer enableNormalPass>
           <SSAO 
             intensity={theme === 'dark' ? 40 : 35} 
             radius={0.08} 
             luminanceInfluence={theme === 'dark' ? 0.2 : 0.5} 
             color={new THREE.Color(theme === 'dark' ? '#000000' : '#111111')}
           />
           <Bloom 
             intensity={0.2} 
             luminanceThreshold={0.9} 
             mipmapBlur 
           />
        </EffectComposer>
      </ErrorBoundary>

      <fog attach="fog" args={[theme === 'dark' ? '#050505' : '#f1f3f5', 6, 22]} />
    </Canvas>
  );
}
