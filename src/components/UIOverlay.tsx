import { Bone, Activity, Scissors, RotateCw, Monitor, Info, ChevronRight, ChevronDown, Settings, Dog, Zap, Box, Menu, X, Sun, Moon } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { useState } from 'react';

interface UIOverlayProps {
  skinOpacity: number;
  setSkinOpacity: (val: number) => void;
  showMuscles: boolean;
  setShowMuscles: (val: boolean) => void;
  showBones: boolean;
  setShowBones: (val: boolean) => void;
  clippingEnabled: boolean;
  setClippingEnabled: (val: boolean) => void;
  clipConstant: number;
  setClipConstant: (val: number) => void;
  modelType: 'dog' | 'dragon' | 'human';
  setModelType: (val: 'dog' | 'dragon' | 'human') => void;
  selectedPart: string | null;
  setSelectedPart: (val: string | null) => void;
  trackingEnabled: boolean;
  setTrackingEnabled: (val: boolean) => void;
  showOrgans: boolean;
  setShowOrgans: (val: boolean) => void;
  organOpacity: number;
  setOrganOpacity: (val: number) => void;
  showNervous: boolean;
  setShowNervous: (val: boolean) => void;
  nervousOpacity: number;
  setNervousOpacity: (val: number) => void;
  showCirculatory: boolean;
  setShowCirculatory: (val: boolean) => void;
  circulatoryOpacity: number;
  setCirculatoryOpacity: (val: number) => void;
  showRespiratory: boolean;
  setShowRespiratory: (val: boolean) => void;
  respiratoryOpacity: number;
  setRespiratoryOpacity: (val: number) => void;
  theme: 'dark' | 'light';
  setTheme: (val: 'dark' | 'light') => void;
  furAmount: number;
  setFurAmount: (val: number) => void;
  fieryBreathEnabled: boolean;
  setFieryBreathEnabled: (val: boolean) => void;
  fieryBreathIntensity: number;
  setFieryBreathIntensity: (val: number) => void;
  fieryBreathColor: string;
  setFieryBreathColor: (val: string) => void;
}

export function UIOverlay({
  skinOpacity,
  setSkinOpacity,
  showMuscles,
  setShowMuscles,
  showBones,
  setShowBones,
  clippingEnabled,
  setClippingEnabled,
  clipConstant,
  setClipConstant,
  modelType,
  setModelType,
  selectedPart,
  setSelectedPart,
  trackingEnabled,
  setTrackingEnabled,
  showOrgans,
  setShowOrgans,
  organOpacity,
  setOrganOpacity,
  showNervous,
  setShowNervous,
  nervousOpacity,
  setNervousOpacity,
  showCirculatory,
  setShowCirculatory,
  circulatoryOpacity,
  setCirculatoryOpacity,
  showRespiratory,
  setShowRespiratory,
  respiratoryOpacity,
  setRespiratoryOpacity,
  theme,
  setTheme,
  furAmount,
  setFurAmount,
  fieryBreathEnabled,
  setFieryBreathEnabled,
  fieryBreathIntensity,
  setFieryBreathIntensity,
  fieryBreathColor,
  setFieryBreathColor,
}: UIOverlayProps) {
  const [showSystemControls, setShowSystemControls] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const Tooltip = ({ text }: { text: string }) => (
    <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-black text-white text-[8px] font-mono rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-[60] border border-white/20 hidden md:block">
      {text}
    </div>
  );

  return (
    <div className={cn(
        "absolute inset-0 pointer-events-none select-none p-4 md:p-8 lg:p-10 flex flex-col justify-between overflow-hidden transition-colors duration-1000",
        theme === 'dark' ? "text-white" : "text-black"
    )}>
      {/* Top Header */}
      <div className="flex flex-row justify-between items-start gap-4">
        <div className="pointer-events-auto">
          <div className="flex items-center gap-3 mb-1">
             <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-white flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.1)] shrink-0 group hover:scale-105 transition-transform duration-500">
                <div className="w-2 h-2 bg-black rounded-full animate-pulse group-hover:scale-125 transition-transform" />
             </div>
             <div>
                <h1 className={cn(
                    "text-xl md:text-3xl font-serif font-light tracking-tighter transition-colors duration-1000",
                    theme === 'dark' ? "text-white" : "text-black"
                )}>LUMINA</h1>
                <p className={cn(
                    "text-[8px] md:text-[10px] font-mono tracking-[0.4em] uppercase transition-colors duration-1000",
                    theme === 'dark' ? "text-white/40" : "text-black/40"
                )}>Biological Systems Interface</p>
             </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-3 pointer-events-auto items-end md:items-center">
          <div className="flex gap-2">
            <div className="group relative">
              <ToggleButton 
                 active={true} 
                 onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                 icon={theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />} 
                 label={theme === 'dark' ? "Day" : "Night"} 
                 theme={theme}
              />
              <Tooltip text={theme === 'dark' ? "Switch to Lumina interface" : "Switch to Void interface"} />
            </div>

            <div className="group relative">
              <ToggleButton 
                 active={trackingEnabled} 
                 onClick={() => setTrackingEnabled(!trackingEnabled)}
                 icon={<Monitor size={16} />} 
                 label="Neural Link" 
                 theme={theme}
              />
              <Tooltip text="Sync viewpoint with optic sensor array" />
            </div>

            <div className="md:hidden">
              <button 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className={cn(
                  "w-10 h-10 flex items-center justify-center bg-white/5 backdrop-blur-2xl border border-white/10 rounded-xl transition-all",
                  isMobileMenuOpen ? "bg-white text-black" : "text-white/60"
                )}
              >
                {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>

          <div className="hidden md:block w-px h-10 bg-white/10 mx-2" />
          
            <div className="hidden md:flex gap-2">
              <div className="group relative">
                <ToggleButton 
                  active={showBones} 
                  onClick={() => setShowBones(!showBones)}
                  icon={<Bone size={16} />} 
                  label="Skeletal" 
                  theme={theme}
                />
                <Tooltip text="Toggle Osteological structures" />
              </div>

              <div className="group relative">
                <ToggleButton 
                   active={showMuscles} 
                   onClick={() => setShowMuscles(!showMuscles)}
                   icon={<Activity size={16} />} 
                   label="Muscular" 
                   theme={theme}
                />
                <Tooltip text="Toggle Myological pathways" />
              </div>
            </div>
        </div>
      </div>

      {/* Main UI Body */}
      <div className={cn(
        "flex-1 my-4 md:my-6 lg:my-10 flex flex-col md:flex-row justify-between items-stretch gap-6 relative transition-all duration-700",
        isMobileMenuOpen ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 md:opacity-100 translate-y-8 md:translate-y-0 pointer-events-none"
      )}>
        {/* Mobile-only Toggles (visible when menu open) */}
        <div className="md:hidden flex gap-2 w-full justify-center pointer-events-auto mb-4 shrink-0">
           <ToggleButton 
              active={showBones} 
              onClick={() => setShowBones(!showBones)}
              icon={<Bone size={14} />} 
              label="Bones" 
              theme={theme}
           />
           <ToggleButton 
              active={showMuscles} 
              onClick={() => setShowMuscles(!showMuscles)}
              icon={<Activity size={14} />} 
              label="Muscle" 
              theme={theme}
           />
        </div>

        {/* Left Side - Anatomic Rig */}
        <div className="w-full mx-auto md:mx-0 md:w-72 lg:w-80 flex flex-col gap-6 overflow-hidden pointer-events-auto shrink-0">
             <Panel title="SPECIMEN SELECTION" icon={<Zap size={16} />} className="md:hidden" theme={theme}>
                  <div className="flex gap-2 mt-3 overflow-x-auto pb-2 rig-scrollbar">
                     <SwitcherButton 
                         label="DRACONIS" 
                         icon={<Zap size={14} />}
                         onClick={() => setModelType('dragon')} 
                         active={modelType === 'dragon'} 
                         theme={theme}
                     />
                     <SwitcherButton 
                         label="HOMO" 
                         icon={<Activity size={14} />}
                         onClick={() => setModelType('human')} 
                         active={modelType === 'human'} 
                         theme={theme}
                     />
                     <SwitcherButton 
                         label="CANIS" 
                         icon={<Dog size={14} />}
                         onClick={() => setModelType('dog')} 
                         active={modelType === 'dog'} 
                         theme={theme}
                     />
                  </div>
             </Panel>
            
            <Panel title="ANATOMIC HIERARCHY" icon={<Bone size={16} />} className="flex-1 min-h-[350px] md:min-h-0 overflow-hidden flex flex-col" theme={theme}>
                <div className="mt-3 md:mt-5 flex-1 overflow-y-auto px-1 rig-scrollbar">
                    <RigItem label="Full System" isActive depth={0} onClick={() => setSelectedPart(null)} isSelected={selectedPart === null} tooltip="Reset to primary specimen focus" theme={theme} />
                    <RigItem label="Thoracic Cavity" depth={1} onClick={() => setSelectedPart('torso')} isSelected={selectedPart === 'torso'} tooltip="Access visceral architectures" theme={theme} />
                    {modelType === 'human' && <RigItem label="Upper Extremities" depth={1} onClick={() => setSelectedPart('arms')} isSelected={selectedPart === 'arms'} theme={theme} />}
                    <RigItem label={modelType === 'dragon' ? "Dorsal Vertebrae" : modelType === 'human' ? "Spinal Column" : "Scapular Arch"} depth={1} onClick={() => setSelectedPart('torso')} isSelected={selectedPart === 'torso'} theme={theme} />
                    <RigItem label="Cervical Column" depth={1} onClick={() => setSelectedPart('neck')} isSelected={selectedPart === 'neck'} theme={theme} />
                    <RigItem label="Cranial Vault" depth={2} isSelected={selectedPart === 'head'} onClick={() => setSelectedPart('head')} theme={theme} />
                    {modelType === 'dragon' && <RigItem label="Pectoral Patagium" depth={1} onClick={() => setSelectedPart('wings')} isSelected={selectedPart === 'wings'} theme={theme} />}
                    {modelType !== 'human' && <RigItem label="Caudal Appendage" depth={1} onClick={() => setSelectedPart('tail')} isSelected={selectedPart === 'tail'} theme={theme} />}
                    <RigItem label={modelType === 'human' ? "Lower Extremities" : "Pelvic Appendages"} depth={1} onClick={() => setSelectedPart('legs')} isSelected={selectedPart === 'legs'} theme={theme} />
                    
                    {/* Collapsible Anatomical Systems Section */}
                    <div className={cn("mt-6 border-t pt-4 transition-colors duration-1000", theme === 'dark' ? "border-white/5" : "border-black/5")}>
                        <div className="group relative">
                            <button 
                                onClick={() => setShowSystemControls(!showSystemControls)}
                                className={cn(
                                    "flex items-center justify-between w-full text-[10px] font-mono font-bold tracking-widest uppercase px-1 py-2 transition-colors duration-1000",
                                    theme === 'dark' ? "text-white/30 hover:text-white/60" : "text-black/30 hover:text-black/60"
                                )}
                            >
                                <span>Auxiliary Systems</span>
                                {showSystemControls ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                            </button>
                            <Tooltip text="Configure neural, vascular, and metabolic layers" />
                        </div>
                        {showSystemControls && (
                            <div className="mt-4 space-y-5 px-2 pb-2 animate-in fade-in slide-in-from-top-3 duration-500">
                                {/* NERVOUS SYSTEM */}
                                <div className="space-y-2 group relative">
                                    <div className="flex items-center justify-between">
                                        <span className={cn("text-[10px] font-mono uppercase tracking-widest transition-colors duration-1000", theme === 'dark' ? "text-white/50" : "text-black/50")}>Neural</span>
                                        <label className="relative inline-flex items-center cursor-pointer scale-90">
                                            <input type="checkbox" className="sr-only peer" checked={showNervous} onChange={() => setShowNervous(!showNervous)} />
                                            <div className={cn(
                                                "w-8 h-4.5 bg-white/5 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white/40 after:rounded-full after:h-3.5 after:w-3.5 after:transition-all transition-colors duration-1000",
                                                theme === 'dark' ? "bg-white/5" : "bg-black/5 peer-checked:bg-white/80"
                                            )}></div>
                                        </label>
                                    </div>
                                    <input type="range" min="0" max="1" step="0.01" value={nervousOpacity} onChange={(e) => setNervousOpacity(parseFloat(e.target.value))} className={cn("w-full h-0.5 rounded-lg appearance-none cursor-pointer accent-white", theme === 'dark' ? "bg-white/10" : "bg-black/10")} />
                                </div>

                                {/* CIRCULATORY SYSTEM */}
                                <div className="space-y-2 group relative">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[10px] font-mono text-white/50 uppercase tracking-widest">Vascular</span>
                                        <label className="relative inline-flex items-center cursor-pointer scale-90">
                                            <input type="checkbox" className="sr-only peer" checked={showCirculatory} onChange={() => setShowCirculatory(!showCirculatory)} />
                                            <div className="w-8 h-4.5 bg-white/5 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white/40 after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-red-500 peer-checked:after:bg-white"></div>
                                        </label>
                                    </div>
                                    <input type="range" min="0" max="1" step="0.01" value={circulatoryOpacity} onChange={(e) => setCirculatoryOpacity(parseFloat(e.target.value))} className="w-full h-0.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-red-600" />
                                </div>

                                {/* RESPIRATORY SYSTEM */}
                                <div className="space-y-2 group relative">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[10px] font-mono text-white/50 uppercase tracking-widest">Respiratory</span>
                                        <label className="relative inline-flex items-center cursor-pointer scale-90">
                                            <input type="checkbox" className="sr-only peer" checked={showRespiratory} onChange={() => setShowRespiratory(!showRespiratory)} />
                                            <div className="w-8 h-4.5 bg-white/5 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white/40 after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-blue-500 peer-checked:after:bg-white"></div>
                                        </label>
                                    </div>
                                    <input type="range" min="0" max="1" step="0.01" value={respiratoryOpacity} onChange={(e) => setRespiratoryOpacity(parseFloat(e.target.value))} className="w-full h-0.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-blue-600" />
                                </div>

                                {/* VISCERAL / ORGANS */}
                                <div className="space-y-2 group relative">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[10px] font-mono text-white/50 uppercase tracking-widest">Visceral</span>
                                        <label className="relative inline-flex items-center cursor-pointer scale-90">
                                            <input type="checkbox" className="sr-only peer" checked={showOrgans} onChange={() => setShowOrgans(!showOrgans)} />
                                            <div className="w-8 h-4.5 bg-white/5 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white/40 after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-emerald-500 peer-checked:after:bg-white"></div>
                                        </label>
                                    </div>
                                    <input type="range" min="0" max="1" step="0.01" value={organOpacity} onChange={(e) => setOrganOpacity(parseFloat(e.target.value))} className="w-full h-0.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500" />
                                </div>

                                {/* FIERY BREATH (Dragon Only) */}
                                {modelType === 'dragon' && (
                                    <div className="space-y-3 pt-3 border-t border-white/5 animate-in fade-in slide-in-from-top-2 duration-500">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <Zap size={12} className="text-orange-500" />
                                                <span className="text-[10px] font-mono text-white/50 uppercase tracking-widest">Fiery Breath</span>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer scale-90">
                                                <input type="checkbox" className="sr-only peer" checked={fieryBreathEnabled} onChange={() => setFieryBreathEnabled(!fieryBreathEnabled)} />
                                                <div className="w-8 h-4.5 bg-white/5 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white/40 after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-orange-600 peer-checked:after:bg-white"></div>
                                            </label>
                                        </div>
                                        
                                        {fieryBreathEnabled && (
                                            <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                                                <div className="space-y-1">
                                                    <div className="flex justify-between text-[8px] font-mono uppercase text-white/30">
                                                        <span>Heat Intensity</span>
                                                        <span>{ (fieryBreathIntensity * 100).toFixed(0) }%</span>
                                                    </div>
                                                    <input type="range" min="0" max="1" step="0.01" value={fieryBreathIntensity} onChange={(e) => setFieryBreathIntensity(parseFloat(e.target.value))} className="w-full h-0.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-orange-500" />
                                                </div>
                                                
                                                <div className="flex items-center justify-between">
                                                    <span className="text-[8px] font-mono uppercase text-white/30">Plasma Tint</span>
                                                    <div className="flex gap-1.5">
                                                        {['#ff4400', '#ffcc00', '#00ffff', '#9333ea'].map((c) => (
                                                            <button 
                                                               key={c}
                                                               onClick={() => setFieryBreathColor(c)}
                                                               className={cn(
                                                                   "w-4 h-4 rounded-full border border-white/10 transition-transform hover:scale-125",
                                                                   fieryBreathColor === c && "ring-2 ring-white ring-offset-2 ring-offset-black scale-110"
                                                               )}
                                                               style={{ backgroundColor: c }}
                                                            />
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {selectedPart && (
                    <div className="mt-6 pt-6 border-t border-white/10 animate-in fade-in slide-in-from-bottom-4 duration-700 hidden md:block">
                        <div className="flex items-center justify-between mb-4">
                             <div className="flex items-center gap-2">
                                <Info size={14} className="text-white/20" />
                                <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-white/30 font-black">Specimen Intel</span>
                             </div>
                             <div className="flex items-center gap-1.5">
                                 <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                                 <span className="text-[10px] font-mono text-emerald-400">NOMINAL</span>
                             </div>
                        </div>
                        <div className="space-y-4">
                            <p className="text-xs lg:text-[13px] leading-relaxed text-white/70 font-serif italic font-light">
                                {selectedPart === 'head' && "Primary control center housing central neural matrix and advanced sensory arrays."}
                                {selectedPart === 'torso' && "Core physiological chassis containing high-volume respiratory and vascular hubs."}
                                {selectedPart === 'tail' && "Counter-balance stabilizer critical for high-velocity directional adjustments."}
                                {selectedPart === 'legs' && (modelType === 'human' ? "Bipedal locomotive units utilizing massive musculature for upright stability." : "Tertiary locomotive units utilizing high-density fiber bundles for propulsion.")}
                                {selectedPart === 'arms' && "Multiaxial manipulators allowing for complex environmental interaction."}
                                {selectedPart === 'wings' && "Massive aerodynamic structures optimized for vertical lift via high-frequency muscle activation."}
                                {selectedPart === 'neck' && "Multiaxial cervical interface facilitating 360-degree sensory orientation."}
                            </p>
                            <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-5">
                                <div>
                                    <p className="text-[8px] font-mono uppercase text-white/30 mb-2">Structural Integrity</p>
                                    <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                                        <div className="h-full bg-white/30 w-[96%] animate-in slide-in-from-left duration-1000" />
                                    </div>
                                </div>
                                <div>
                                    <p className="text-[8px] font-mono uppercase text-white/30 mb-2">Metabolic Flux</p>
                                    <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                                        <div className="h-full bg-emerald-500/50 w-[88%] animate-in slide-in-from-left duration-1000" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </Panel>
            
            <Panel title="BIOLOGICS" icon={<Info size={16} />} className="hidden lg:block shrink-0" theme={theme}>
               <ul className="space-y-4 mt-5">
                  <AnnotationItem color={modelType === 'dragon' ? '#ffd700' : '#fcfcfc'} label={modelType === 'dragon' ? 'Aureal Bone' : 'Canine Frame'} sub="Structural Layer" theme={theme} />
                  <AnnotationItem color={modelType === 'dragon' ? '#7209b7' : '#9e2a2a'} label={modelType === 'dragon' ? 'Visceral Matrix' : 'Striated Fiber'} sub="Kinetic Core" theme={theme} />
                  <AnnotationItem color={modelType === 'dragon' ? '#ffff00' : '#00ffff'} label="Neural Mesh" sub="Signal Routing" theme={theme} />
               </ul>
            </Panel>
        </div>

        {/* Right Side - Visual Settings */}
        <div className="w-full mx-auto md:mx-0 md:w-72 lg:w-80 pointer-events-auto flex flex-col max-h-full overflow-y-auto shrink-0 pr-1 rig-scrollbar">
            <Panel title="OPTICS & SCAN" icon={<Scissors size={16} />} theme={theme}>
                <div className="mt-3 md:mt-5 space-y-5 md:space-y-6">
                    <div className="space-y-4 md:space-y-5 px-1">
                        <div className="group relative">
                             <div className={cn("flex justify-between text-[10px] font-mono uppercase mb-2 tracking-widest transition-colors duration-1000", theme === 'dark' ? "text-white/30" : "text-black/30")}>
                                 <span>Depth Slice</span>
                                 <span className={cn("font-bold tracking-tighter", theme === 'dark' ? "text-white/70" : "text-black/70")}>[{ (clipConstant * 50 + 50).toFixed(0) }]</span>
                             </div>
                             <input 
                                type="range" 
                                min="-1.4" 
                                max="1.4" 
                                step="0.01"
                                value={clipConstant}
                                onChange={(e) => setClipConstant(parseFloat(e.target.value))}
                                className={cn("w-full h-1 rounded-lg appearance-none cursor-pointer accent-white transition-colors duration-1000", theme === 'dark' ? "bg-white/10" : "bg-black/10")}
                             />
                             <Tooltip text="Adjust surgical cross-section depth" />
                        </div>

                        <div className="group relative">
                             <div className={cn("flex justify-between text-[10px] font-mono uppercase mb-2 tracking-widest transition-colors duration-1000", theme === 'dark' ? "text-white/30" : "text-black/30")}>
                                <span>Epidermal Density</span>
                                <span className={cn("font-bold tracking-tighter", theme === 'dark' ? "text-white/70" : "text-black/70")}>[{ (skinOpacity * 100).toFixed(0) }]</span>
                             </div>
                             <input 
                                type="range" 
                                min="0" 
                                max="1" 
                                step="0.01"
                                value={skinOpacity}
                                onChange={(e) => setSkinOpacity(parseFloat(e.target.value))}
                                className={cn("w-full h-1 rounded-lg appearance-none cursor-pointer accent-white transition-colors duration-1000", theme === 'dark' ? "bg-white/10" : "bg-black/10")}
                             />
                             <Tooltip text="Surface transparency factor" />
                        </div>

                        {modelType === 'dog' && (
                            <div className="group relative animate-in fade-in slide-in-from-right-3 duration-500">
                                <div className={cn("flex justify-between text-[10px] font-mono uppercase mb-2 tracking-widest transition-colors duration-1000", theme === 'dark' ? "text-white/30" : "text-black/30")}>
                                    <span>Fur Texture</span>
                                    <span className={cn("font-bold tracking-tighter", theme === 'dark' ? "text-white/70" : "text-black/70")}>[{ (furAmount * 100).toFixed(0) }]</span>
                                </div>
                                <input 
                                    type="range" 
                                    min="0" 
                                    max="1" 
                                    step="0.01"
                                    value={furAmount}
                                    onChange={(e) => setFurAmount(parseFloat(e.target.value))}
                                    className={cn("w-full h-1 rounded-lg appearance-none cursor-pointer accent-white transition-colors duration-1000", theme === 'dark' ? "bg-white/10" : "bg-black/10")}
                                />
                                <Tooltip text="Adjust canine coat realism" />
                            </div>
                        )}
                    </div>

                    <div className={cn("pt-5 md:pt-6 flex items-center justify-between border-t transition-colors duration-1000", theme === 'dark' ? "border-white/5" : "border-black/5")}>
                        <div className="flex items-center gap-3">
                             <Box size={18} className={cn("transition-colors duration-1000", theme === 'dark' ? "text-white/20" : "text-black/20")} />
                             <span className={cn("text-[11px] font-mono uppercase tracking-[0.2em] font-bold transition-colors duration-1000", theme === 'dark' ? "text-white/40" : "text-black/40")}>Discovery Lens</span>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                                type="checkbox" 
                                className="sr-only peer"
                                checked={clippingEnabled}
                                onChange={() => setClippingEnabled(!clippingEnabled)}
                            />
                            <div className={cn(
                                "w-10 h-5 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white/40 after:rounded-full after:h-4 after:w-4 after:transition-all transition-colors duration-1000",
                                theme === 'dark' ? "bg-white/5 peer-checked:bg-white/90" : "bg-black/10 peer-checked:bg-black/90"
                            )}></div>
                        </label>
                    </div>
                </div>
            </Panel>
        </div>
      </div>

      {/* Bottom Switcher Gallery */}
      <div className={cn(
        "flex justify-center pointer-events-auto mt-2 transition-all duration-1000 transform",
        isMobileMenuOpen ? "opacity-0 translate-y-10 scale-95" : "opacity-100 translate-y-0 scale-100"
      )}>
        <div className={cn(
            "backdrop-blur-[40px] border p-1 rounded-[20px] md:rounded-[28px] flex items-center gap-1 md:gap-1.5 transition-all duration-1000",
            theme === 'dark' 
                ? "bg-black/60 border-white/10 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.9)] border-t-white/15" 
                : "bg-white/80 border-black/10 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.15)] border-t-black/5"
        )}>
           <SwitcherButton 
                label="DRAC" 
                icon={<Zap size={15} />}
                onClick={() => setModelType('dragon')} 
                active={modelType === 'dragon'} 
                theme={theme}
            />
           <div className={cn("w-px h-6 mx-1", theme === 'dark' ? "bg-white/5" : "bg-black/5")} />
           <SwitcherButton 
                label="HOMO" 
                icon={<Activity size={15} />}
                onClick={() => setModelType('human')} 
                active={modelType === 'human'} 
                theme={theme}
            />
           <div className={cn("w-px h-6 mx-1", theme === 'dark' ? "bg-white/5" : "bg-black/5")} />
           <SwitcherButton 
                label="CANIS" 
                icon={<Dog size={15} />}
                onClick={() => setModelType('dog')} 
                active={modelType === 'dog'} 
                theme={theme}
            />
        </div>
      </div>
    </div>
  );
}

function Panel({ title, icon, children, className, theme = 'dark' }: { title: string; icon: React.ReactNode; children: React.ReactNode; className?: string; theme?: 'dark' | 'light' }) {
  return (
    <div className={cn(
        "backdrop-blur-2xl border rounded-2xl md:rounded-3xl p-4 md:p-5 shadow-[0_8px_32px_rgba(0,0,0,0.4)] transition-all duration-1000 flex flex-col",
        theme === 'dark' 
            ? "bg-black/20 border-white/5 border-t-white/10 shadow-black" 
            : "bg-white/40 border-black/5 border-t-black/10 shadow-black/5",
        className
    )}>
        <div className={cn("flex items-center gap-3 border-b pb-2 md:pb-3 mb-2 md:mb-3 transition-colors duration-1000", theme === 'dark' ? "border-white/5" : "border-black/5")}>
            <span className={cn("shrink-0 transition-colors duration-1000", theme === 'dark' ? "text-white/20" : "text-black/20")}>{icon}</span>
            <h3 className={cn("text-[10px] md:text-[11px] font-mono font-black tracking-[0.3em] uppercase truncate transition-colors duration-1000", theme === 'dark' ? "text-white/50" : "text-black/50")}>{title}</h3>
        </div>
        <div className="flex-1 overflow-y-auto rig-scrollbar pr-1">
            {children}
        </div>
    </div>
  );
}

function ToggleButton({ active, icon, label, onClick, theme = 'dark' }: { active: boolean; icon: React.ReactNode; label: string; onClick: () => void; theme?: 'dark' | 'light' }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 md:gap-3 px-4 md:px-6 py-2 md:py-2.5 rounded-xl md:rounded-2xl backdrop-blur-3xl border transition-all duration-300 text-[10px] md:text-[12px] font-bold tracking-wider group",
        active 
           ? (theme === 'dark' ? "bg-white text-black shadow-[0_0_25px_rgba(255,255,255,0.2)] border-white scale-[1.02]" : "bg-black text-white shadow-[0_0_25px_rgba(0,0,0,0.1)] border-black scale-[1.02]") 
           : (theme === 'dark' ? "bg-white/5 border-white/10 text-white/60 hover:bg-white/10 hover:text-white" : "bg-black/5 border-black/10 text-black/60 hover:bg-black/10 hover:text-black")
      )}
    >
      <span className={cn("shrink-0 transition-transform duration-300 group-hover:scale-110", active ? (theme === 'dark' ? "text-black" : "text-white") : (theme === 'dark' ? "text-white/30 group-hover:text-white/60" : "text-black/30 group-hover:text-black/60"))}>{icon}</span>
      <span className="hidden xs:inline uppercase">{label}</span>
    </button>
  );
}

function RigItem({ label, isActive, isSelected, depth = 0, onClick, tooltip, theme = 'dark' }: { label: string; isActive?: boolean; isSelected?: boolean; depth?: number; onClick?: () => void; tooltip?: string; theme?: 'dark' | 'light' }) {
  return (
    <div 
        onClick={onClick}
        className={cn(
            "flex items-center gap-3 py-2 group cursor-pointer transition-all rounded-xl relative",
            isSelected ? (theme === 'dark' ? "bg-white/10 border-l-2 border-white pl-2" : "bg-black/10 border-l-2 border-black pl-2") : (theme === 'dark' ? "hover:bg-white/5" : "hover:bg-black/5")
        )}
    >
        <div className="flex items-center" style={{ marginLeft: `${depth * 14}px` }}>
            <ChevronRight size={12} className={cn("transition-transform duration-300", isActive ? (theme === 'dark' ? "rotate-90 text-white/50" : "rotate-90 text-black/50") : (theme === 'dark' ? "text-white/10" : "text-black/10"))} />
            <div className={cn("w-2 h-2 rounded-full mx-2 border transition-all duration-500", isSelected ? (theme === 'dark' ? "bg-white border-white scale-110 shadow-[0_0_10px_rgba(255,255,255,0.5)]" : "bg-black border-black scale-110 shadow-[0_0_10px_rgba(0,0,0,0.2)]") : (theme === 'dark' ? "bg-white/5 border-white/10 group-hover:border-white/30" : "bg-black/5 border-black/10 group-hover:border-black/30"))} />
            <span className={cn("text-[11px] font-mono uppercase tracking-[0.2em] transition-colors", isSelected ? (theme === 'dark' ? "text-white font-black" : "text-black font-black") : (theme === 'dark' ? "text-white/20 group-hover:text-white/50" : "text-black/20 group-hover:text-black/50"))}>
                {label}
            </span>
        </div>
        {tooltip && (
          <div className={cn(
              "absolute left-[calc(100%+12px)] top-1/2 -translate-y-1/2 px-3 py-1.5 text-[9px] font-mono font-bold tracking-wider rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none whitespace-nowrap z-[60] shadow-2xl border hidden lg:block translate-x-2 group-hover:translate-x-0",
              theme === 'dark' ? "bg-white text-black border-white" : "bg-black text-white border-black"
          )}>
            {tooltip}
          </div>
        )}
    </div>
  );
}

function AnnotationItem({ color, label, sub, theme = 'dark' }: { color: string; label: string; sub: string; theme?: 'dark' | 'light' }) {
  return (
    <div className={cn("flex items-center gap-4 group cursor-help p-1 rounded-xl transition-colors", theme === 'dark' ? "hover:bg-white/5" : "hover:bg-black/5")}>
        <div className={cn("w-3.5 h-3.5 rounded-full border transition-transform duration-300 group-hover:scale-125", theme === 'dark' ? "shadow-[0_0_15px_rgba(255,255,255,0.1)] border-white/20" : "shadow-[0_0_15px_rgba(0,0,0,0.1)] border-black/20")} style={{ backgroundColor: color }} />
        <div>
            <h4 className={cn("text-[11px] font-black tracking-[0.1em] leading-none uppercase transition-colors", theme === 'dark' ? "text-white/80 group-hover:text-white" : "text-black/80 group-hover:text-black")}>{label}</h4>
            <p className={cn("text-[9px] font-mono tracking-wider mt-1.5 uppercase transition-colors", theme === 'dark' ? "text-white/20" : "text-black/20")}>{sub}</p>
        </div>
    </div>
  );
}

function SwitcherButton({ label, active, onClick, icon, theme = 'dark' }: { label: string; active: boolean; onClick: () => void; icon: React.ReactNode; theme?: 'dark' | 'light' }) {
    return (
        <button 
            onClick={onClick}
            className={cn(
                "px-3 md:px-5 py-1.5 md:py-2 rounded-[12px] md:rounded-[20px] text-[9px] md:text-[11px] font-mono tracking-[0.15em] font-black uppercase transition-all duration-300 flex items-center gap-1.5 md:gap-2.5 group relative overflow-hidden",
                active 
                    ? (theme === 'dark' ? "bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.15)] z-10" : "bg-black text-white shadow-[0_0_15px_rgba(0,0,0,0.1)] z-10") 
                    : (theme === 'dark' ? "text-white/20 hover:text-white/50 hover:bg-white/5" : "text-black/20 hover:text-black/50 hover:bg-black/5")
            )}
        >
            <span className={cn("shrink-0 transition-transform duration-300", active ? (theme === 'dark' ? "text-black scale-105" : "text-white scale-105") : (theme === 'dark' ? "text-white/10 group-hover:text-white/30" : "text-black/10 group-hover:text-black/30"))}>{icon}</span>
            <span>{label}</span>
            {active && <div className={cn("absolute inset-0 pointer-events-none opacity-50", theme === 'dark' ? "bg-white/5" : "bg-black/5")} />}
        </button>
    )
}
