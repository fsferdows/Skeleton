import { useState } from 'react';
import { cn } from './lib/utils';
import { Experience } from './components/Experience';
import { UIOverlay } from './components/UIOverlay';
import { HeadTracker } from './components/HeadTracker';

export default function App() {
  const [skinOpacity, setSkinOpacity] = useState(1);
  const [showMuscles, setShowMuscles] = useState(true);
  const [showBones, setShowBones] = useState(true);
  const [showOrgans, setShowOrgans] = useState(true);
  const [organOpacity, setOrganOpacity] = useState(0.8);
  const [showNervous, setShowNervous] = useState(false);
  const [nervousOpacity, setNervousOpacity] = useState(0.9);
  const [showCirculatory, setShowCirculatory] = useState(false);
  const [circulatoryOpacity, setCirculatoryOpacity] = useState(0.8);
  const [showRespiratory, setShowRespiratory] = useState(false);
  const [respiratoryOpacity, setRespiratoryOpacity] = useState(0.7);
  const [clippingEnabled, setClippingEnabled] = useState(false);
  const [clipConstant, setClipConstant] = useState(0);
  const [modelType, setModelType] = useState<'dog' | 'dragon' | 'human'>('dog');
  const [selectedPart, setSelectedPart] = useState<string | null>(null);
  const [headRotation, setHeadRotation] = useState({ x: 0, y: 0, z: 0, distance: 0 });
  const [trackingEnabled, setTrackingEnabled] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [furAmount, setFurAmount] = useState(0.5);
  const [fieryBreathEnabled, setFieryBreathEnabled] = useState(false);
  const [fieryBreathIntensity, setFieryBreathIntensity] = useState(0.5);
  const [fieryBreathColor, setFieryBreathColor] = useState('#ff4400');

  const handleSetModelType = (type: 'dog' | 'dragon' | 'human') => {
    setModelType(type);
    setSelectedPart(null); // Reset selection when switching models
  };

  return (
    <div className={cn(
      "relative w-full h-screen overflow-hidden anatomy-grid transition-colors duration-1000",
      theme === 'dark' ? "bg-[#050505]" : "bg-[#f1f3f5]"
    )}>
      <div className={cn("scanline", theme === 'light' && "opacity-20")} />
      <div 
        className={cn(
          "fixed inset-0 pointer-events-none transition-opacity duration-1000",
          theme === 'dark' ? "opacity-[0.03] contrast-150" : "opacity-[0.01] contrast-50"
        )} 
        style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/dark-matter.png")' }}
      ></div>
      {trackingEnabled && <HeadTracker onTracking={setHeadRotation} />}
      
      <Experience 
        theme={theme}
        furAmount={furAmount}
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
        modelType={modelType}
        selectedPart={selectedPart}
        onSelectPart={setSelectedPart}
        headRotation={headRotation}
        trackingEnabled={trackingEnabled}
        fieryBreathEnabled={fieryBreathEnabled}
        fieryBreathIntensity={fieryBreathIntensity}
        fieryBreathColor={fieryBreathColor}
      />
      
      <UIOverlay 
        skinOpacity={skinOpacity}
        setSkinOpacity={setSkinOpacity}
        showMuscles={showMuscles}
        setShowMuscles={setShowMuscles}
        showBones={showBones}
        setShowBones={setShowBones}
        showOrgans={showOrgans}
        setShowOrgans={setShowOrgans}
        organOpacity={organOpacity}
        setOrganOpacity={setOrganOpacity}
        showNervous={showNervous}
        setShowNervous={setShowNervous}
        nervousOpacity={nervousOpacity}
        setNervousOpacity={setNervousOpacity}
        showCirculatory={showCirculatory}
        setShowCirculatory={setShowCirculatory}
        circulatoryOpacity={circulatoryOpacity}
        setCirculatoryOpacity={setCirculatoryOpacity}
        showRespiratory={showRespiratory}
        setShowRespiratory={setShowRespiratory}
        respiratoryOpacity={respiratoryOpacity}
        setRespiratoryOpacity={setRespiratoryOpacity}
        clippingEnabled={clippingEnabled}
        setClippingEnabled={setClippingEnabled}
        clipConstant={clipConstant}
        setClipConstant={setClipConstant}
        modelType={modelType}
        setModelType={handleSetModelType}
        selectedPart={selectedPart}
        setSelectedPart={setSelectedPart}
        trackingEnabled={trackingEnabled}
        setTrackingEnabled={setTrackingEnabled}
        theme={theme}
        setTheme={setTheme}
        furAmount={furAmount}
        setFurAmount={setFurAmount}
        fieryBreathEnabled={fieryBreathEnabled}
        setFieryBreathEnabled={setFieryBreathEnabled}
        fieryBreathIntensity={fieryBreathIntensity}
        setFieryBreathIntensity={setFieryBreathIntensity}
        fieryBreathColor={fieryBreathColor}
        setFieryBreathColor={setFieryBreathColor}
      />

      {/* Decorative noise/texture overlay if desired, but keep it clean for now */}
    </div>
  );
}
