import { useEffect, useRef, useState } from 'react';
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';

interface HeadTrackerProps {
  onTracking: (rotation: { x: number; y: number; z: number; distance: number }) => void;
}

export function HeadTracker({ onTracking }: HeadTrackerProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const faceLandmarkerRef = useRef<FaceLandmarker | null>(null);
  const requestRef = useRef<number>(0);

  useEffect(() => {
    async function setup() {
      try {
        const filesetResolver = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
        );
        
        const faceLandmarker = await FaceLandmarker.createFromOptions(filesetResolver, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
            delegate: "GPU"
          },
          outputFaceBlendshapes: true,
          outputFacialTransformationMatrixes: true,
          runningMode: "VIDEO",
          numFaces: 1
        });
        
        faceLandmarkerRef.current = faceLandmarker;
        
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
                width: { ideal: 480 }, 
                height: { ideal: 360 },
                facingMode: 'user'
            } 
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.addEventListener('loadeddata', () => {
             setIsLoaded(true);
             requestRef.current = requestAnimationFrame(predict);
          });
        }
      } catch (err) {
        console.error("Failed to setup head tracking:", err);
        setError("Camera access failed.");
      }
    }

    // Kalman Filter implementation for smooth tracking
    const kalmanX = useRef({ x: 0, p: 1, q: 0.01, r: 0.1 });
    const kalmanY = useRef({ x: 0, p: 1, q: 0.01, r: 0.1 });
    const kalmanZ = useRef({ x: 0, p: 1, q: 0.01, r: 0.1 });
    const kalmanDist = useRef({ x: 0, p: 1, q: 0.01, r: 0.1 });

    function applyKalman(state: { x: number, p: number, q: number, r: number }, measurement: number) {
        state.p = state.p + state.q;
        const k = state.p / (state.p + state.r);
        state.x = state.x + k * (measurement - state.x);
        state.p = (1 - k) * state.p;
        return state.x;
    }

    function predict() {
      if (videoRef.current && faceLandmarkerRef.current && videoRef.current.readyState >= 2) {
        const results = faceLandmarkerRef.current.detectForVideo(videoRef.current, performance.now());
        
        if (results.facialTransformationMatrixes && (results.facialTransformationMatrixes as any).length > 0) {
          const matrix = (results.facialTransformationMatrixes as any)[0].data;
          
          // Extract Euler angles from transformation matrix
          const pitch = Math.asin(-matrix[9]);
          const yaw = Math.atan2(matrix[8], matrix[10]);
          const roll = Math.atan2(matrix[1], matrix[5]);
          
          // Estimate distance/depth (Z translation)
          const distance = matrix[14];

          // Apply Kalman Filter smoothing
          const smoothPitch = applyKalman(kalmanX.current, pitch);
          const smoothYaw = applyKalman(kalmanY.current, yaw);
          const smoothRoll = applyKalman(kalmanZ.current, roll);
          
          // Add distance smoothing (normalized around a baseline)
          const normalizedDistance = (distance + 0.5) * 2;
          const smoothDist = applyKalman(kalmanDist.current, normalizedDistance);

          onTracking({ 
            x: smoothPitch * 2.5, 
            y: smoothYaw * 2, 
            z: smoothRoll,
            distance: smoothDist
          });
        }
      }
      requestRef.current = requestAnimationFrame(predict);
    }

    setup();

    return () => {
      cancelAnimationFrame(requestRef.current);
      if (videoRef.current?.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(track => track.stop());
      }
      faceLandmarkerRef.current?.close();
    };
  }, [onTracking]);

  if (error) return null;

  return (
    <div className="fixed top-4 right-4 z-50 w-32 h-24 bg-black/20 backdrop-blur-md rounded-lg overflow-hidden border border-white/20">
      <video 
        ref={videoRef} 
        autoPlay 
        playsInline 
        muted 
        className="w-full h-full object-cover opacity-60 grayscale"
      />
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center">
             <div className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin" />
        </div>
      )}
      <div className="absolute bottom-1 right-1 px-1 rounded bg-black/40 text-[7px] font-mono text-white/60 tracking-widest uppercase">
        Live Tracking
      </div>
    </div>
  );
}
