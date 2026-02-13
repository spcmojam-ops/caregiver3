
import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Camera, RefreshCw, Check, X, UserCircle, MicOff, AlertCircle } from 'lucide-react';

interface CameraCaptureProps {
  onCapture: (base64: string) => void;
  initialImage?: string;
}

const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, initialImage }) => {
  const [isStreaming, setIsStreaming] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(initialImage || null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => {
        track.stop();
        console.log(`Track ${track.label} stopped.`);
      });
      setStream(null);
    }
    setIsStreaming(false);
  }, [stream]);

  useEffect(() => {
    if (isStreaming && stream && videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [isStreaming, stream]);

  const startCamera = async () => {
    setError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Biometric API not supported in this browser context.");
      }

      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'user', 
          width: { ideal: 480 }, 
          height: { ideal: 480 } 
        },
        audio: false 
      });
      
      setStream(mediaStream);
      setIsStreaming(true);
    } catch (err) {
      console.error("Error accessing camera:", err);
      setError(err instanceof Error ? err.message : 'Unknown hardware error');
    }
  };

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        const size = 400; // Standardize 1:1 ratio for database efficiency
        canvasRef.current.width = size;
        canvasRef.current.height = size;
        
        // Handle mirroring
        context.translate(size, 0);
        context.scale(-1, 1);
        
        // Crop center
        const v = videoRef.current;
        const minDim = Math.min(v.videoWidth, v.videoHeight);
        const sx = (v.videoWidth - minDim) / 2;
        const sy = (v.videoHeight - minDim) / 2;
        
        context.drawImage(v, sx, sy, minDim, minDim, 0, 0, size, size);
        
        // Medium JPEG compression to save IndexedDB/Disk space
        const data = canvasRef.current.toDataURL('image/jpeg', 0.75);
        setCapturedImage(data);
        onCapture(data);
        stopCamera();
      }
    }
  };

  const clearPhoto = () => {
    setCapturedImage(null);
    onCapture('');
  };

  useEffect(() => {
    return () => {
      // Robust cleanup on unmount
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  return (
    <div className="flex flex-col items-center gap-4 p-5 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[2.5rem] bg-white dark:bg-slate-900 shadow-inner w-full max-w-sm mx-auto">
      <div className="relative w-48 h-48 rounded-[2.5rem] overflow-hidden border-4 border-white dark:border-slate-800 shadow-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center group">
        {capturedImage ? (
          <img src={capturedImage} alt="Captured Profile" className="w-full h-full object-cover transition-all animate-in fade-in duration-500" />
        ) : isStreaming ? (
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            muted
            className="w-full h-full object-cover scale-x-[-1]" 
          />
        ) : (
          <div className="text-slate-300 dark:text-slate-700 flex flex-col items-center gap-2">
            <UserCircle size={100} strokeWidth={1} />
            {error && <p className="text-[10px] text-rose-500 font-black uppercase px-4 text-center">{error}</p>}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2 w-full">
        {!isStreaming && !capturedImage && (
          <button 
            type="button"
            onClick={startCamera}
            className="flex items-center justify-center gap-3 px-8 py-5 bg-[#003876] dark:bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] hover:brightness-110 transition-all shadow-xl active:scale-95"
          >
            <Camera size={18} /> Start Identity Capture
          </button>
        )}
        
        {isStreaming && (
          <button 
            type="button"
            onClick={takePhoto}
            className="flex items-center justify-center gap-3 px-8 py-5 bg-emerald-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-emerald-700 transition-all shadow-xl active:scale-95"
          >
            <Check size={18} /> Capture Still Frame
          </button>
        )}

        {(capturedImage || isStreaming) && (
          <button 
            type="button"
            onClick={capturedImage ? clearPhoto : stopCamera}
            className="flex items-center justify-center gap-3 px-8 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:brightness-95 transition-all"
          >
            <RefreshCw size={16} /> {capturedImage ? 'Retake Identity Image' : 'Terminate Capture'}
          </button>
        )}
      </div>
      <canvas ref={canvasRef} className="hidden" />
      <div className="flex items-center gap-2 text-slate-400 dark:text-slate-600">
        <AlertCircle size={10} />
        <span className="text-[8px] uppercase font-black tracking-[0.2em]">Still Acquisition Only • Biometric Integrity Protected</span>
      </div>
    </div>
  );
};

export default CameraCapture;
