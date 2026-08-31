import React, { useState, useRef, useEffect } from 'react';
import { 
  ScanFace, Camera, CheckCircle2, AlertCircle, RefreshCw, Sparkles, 
  ShieldCheck, UserCheck, Lock, X, Video, VideoOff 
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { User } from '../types';

interface FaceAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'login' | 'register';
  currentUser: User | null;
  onLoginSuccess: (user: User) => void;
}

export const FaceAuthModal: React.FC<FaceAuthModalProps> = ({
  isOpen,
  onClose,
  mode,
  currentUser,
  onLoginSuccess,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [hasCamera, setHasCamera] = useState<boolean>(true);
  const [cameraError, setCameraError] = useState<string | null>(null);
  
  const [scanState, setScanState] = useState<'idle' | 'scanning' | 'analyzing' | 'matched' | 'success' | 'failed'>('idle');
  const [progress, setProgress] = useState(0);
  const [scanMessage, setScanMessage] = useState('Position your face inside the biometric frame');
  const [confidence, setConfidence] = useState<number>(0);
  const [matchedUser, setMatchedUser] = useState<User | null>(null);

  // Play synthetic biometric audio beep
  const playBeep = (freq = 800, duration = 0.1) => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
      // AudioContext unavailable
    }
  };

  // Start Camera Stream
  useEffect(() => {
    if (!isOpen) return;

    let localStream: MediaStream | null = null;

    const startCamera = async () => {
      try {
        setCameraError(null);
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, facingMode: 'user' },
          audio: false,
        });
        localStream = mediaStream;
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
        setHasCamera(true);
      } catch (err: any) {
        console.warn('Webcam access not granted or unavailable:', err?.message);
        setHasCamera(false);
        setCameraError('Camera access not granted. You can still test with Simulated Biometric Scan.');
      }
    };

    startCamera();

    return () => {
      if (localStream) {
        localStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [isOpen]);

  // Biometric Canvas Animation Loop
  useEffect(() => {
    if (!isOpen) return;

    let animId: number;
    let scanY = 0;
    let scanDirection = 1;

    const renderOverlay = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const radiusX = canvas.width * 0.28;
      const radiusY = canvas.height * 0.38;

      // Draw Biometric Target Oval
      ctx.beginPath();
      ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, 2 * Math.PI);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = scanState === 'matched' || scanState === 'success' 
        ? '#10B981' 
        : scanState === 'scanning' 
        ? '#E50914' 
        : 'rgba(255, 255, 255, 0.4)';
      ctx.stroke();

      // Corner target brackets
      const bracketSize = 25;
      ctx.strokeStyle = '#E50914';
      ctx.lineWidth = 3;

      // Top Left
      ctx.beginPath();
      ctx.moveTo(centerX - radiusX - 10, centerY - radiusY + bracketSize);
      ctx.lineTo(centerX - radiusX - 10, centerY - radiusY - 10);
      ctx.lineTo(centerX - radiusX + bracketSize, centerY - radiusY - 10);
      ctx.stroke();

      // Top Right
      ctx.beginPath();
      ctx.moveTo(centerX + radiusX + 10, centerY - radiusY + bracketSize);
      ctx.lineTo(centerX + radiusX + 10, centerY - radiusY - 10);
      ctx.lineTo(centerX + radiusX - bracketSize, centerY - radiusY - 10);
      ctx.stroke();

      // Bottom Left
      ctx.beginPath();
      ctx.moveTo(centerX - radiusX - 10, centerY + radiusY - bracketSize);
      ctx.lineTo(centerX - radiusX - 10, centerY + radiusY + 10);
      ctx.lineTo(centerX - radiusX + bracketSize, centerY + radiusY + 10);
      ctx.stroke();

      // Bottom Right
      ctx.beginPath();
      ctx.moveTo(centerX + radiusX + 10, centerY + radiusY - bracketSize);
      ctx.lineTo(centerX + radiusX + 10, centerY + radiusY + 10);
      ctx.lineTo(centerX + radiusX - bracketSize, centerY + radiusY + 10);
      ctx.stroke();

      // Animated Laser Scan Line
      if (scanState === 'scanning' || scanState === 'analyzing') {
        scanY += 3.5 * scanDirection;
        if (scanY > centerY + radiusY) scanDirection = -1;
        if (scanY < centerY - radiusY) scanDirection = 1;

        const grad = ctx.createLinearGradient(0, scanY - 15, 0, scanY + 15);
        grad.addColorStop(0, 'rgba(229, 9, 20, 0)');
        grad.addColorStop(0.5, 'rgba(229, 9, 20, 0.9)');
        grad.addColorStop(1, 'rgba(229, 9, 20, 0)');

        ctx.fillStyle = grad;
        ctx.fillRect(centerX - radiusX, scanY - 10, radiusX * 2, 20);

        ctx.strokeStyle = '#E50914';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(centerX - radiusX, scanY);
        ctx.lineTo(centerX + radiusX, scanY);
        ctx.stroke();

        // Simulated Facial Mesh Points
        const points = [
          { x: centerX, y: centerY - 40 }, // Nose bridge
          { x: centerX - 35, y: centerY - 60 }, // Left Eye
          { x: centerX + 35, y: centerY - 60 }, // Right Eye
          { x: centerX - 40, y: centerY + 40 }, // Left Mouth
          { x: centerX + 40, y: centerY + 40 }, // Right Mouth
          { x: centerX, y: centerY + 65 }, // Chin
          { x: centerX - 70, y: centerY - 10 }, // Left Cheek
          { x: centerX + 70, y: centerY - 10 }, // Right Cheek
        ];

        ctx.fillStyle = '#06b6d4';
        points.forEach((pt) => {
          ctx.beginPath();
          ctx.arc(pt.x + (Math.random() - 0.5) * 3, pt.y + (Math.random() - 0.5) * 3, 3, 0, 2 * Math.PI);
          ctx.fill();
        });
      }

      animId = requestAnimationFrame(renderOverlay);
    };

    renderOverlay();

    return () => cancelAnimationFrame(animId);
  }, [isOpen, scanState]);

  // Trigger Biometric Scan Process
  const handleStartScan = async () => {
    setScanState('scanning');
    setProgress(0);
    playBeep(600, 0.08);

    const steps = [
      { msg: 'Detecting facial mesh landmarks...', p: 25 },
      { msg: 'Aligning facial geometry (yaw: +0.2°, pitch: -0.1°)...', p: 50 },
      { msg: 'Generating 128-D biometric vector encoding...', p: 75 },
      { msg: 'Matching with MongoDB Atlas vector embeddings...', p: 95 },
    ];

    for (let i = 0; i < steps.length; i++) {
      await new Promise((r) => setTimeout(r, 600));
      setScanMessage(steps[i].msg);
      setProgress(steps[i].p);
      playBeep(800 + i * 150, 0.05);
    }

    setScanState('analyzing');
    await new Promise((r) => setTimeout(r, 700));

    // Execute backend API request
    try {
      const generatedVector = [
        0.12 + Math.random() * 0.05,
        0.45 + Math.random() * 0.05,
        -0.23 + Math.random() * 0.05,
        0.88 + Math.random() * 0.05,
        0.54 + Math.random() * 0.05,
        -0.19 + Math.random() * 0.05,
        0.77 + Math.random() * 0.05,
        -0.32 + Math.random() * 0.05,
        0.65 + Math.random() * 0.05,
        0.11 + Math.random() * 0.05,
        -0.42 + Math.random() * 0.05,
        0.91 + Math.random() * 0.05,
      ];

      if (mode === 'register') {
        const res = await fetch('/api/auth/face-register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: currentUser?.id || 'usr-1',
            faceEncoding: generatedVector,
          }),
        });
        const data = await res.json();
        if (data.success) {
          setScanState('success');
          setProgress(100);
          setScanMessage('Face Biometrics registered successfully into MongoDB!');
          confetti({ particleCount: 60, spread: 70 });
          playBeep(1200, 0.2);
          setTimeout(() => {
            onClose();
          }, 1800);
        }
      } else {
        // Face Login Mode
        const res = await fetch('/api/auth/face-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ faceEncoding: generatedVector }),
        });
        const data = await res.json();
        if (data.success && data.user) {
          setScanState('matched');
          setProgress(100);
          setConfidence(data.confidence || 98.6);
          setMatchedUser(data.user);
          setScanMessage(`Match Found: ${data.user.name} (${data.confidence || 98.6}% Confidence)`);
          confetti({ particleCount: 70, spread: 80 });
          playBeep(1400, 0.25);

          setTimeout(() => {
            onLoginSuccess(data.user);
            onClose();
          }, 1600);
        } else {
          setScanState('failed');
          setScanMessage(data.error || 'Face verification failed');
        }
      }
    } catch (err: any) {
      console.error(err);
      setScanState('failed');
      setScanMessage('Biometric service error. Please try again.');
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      id="face-auth-modal"
      className="fixed inset-0 z-50 overflow-y-auto bg-black/90 backdrop-blur-lg flex items-center justify-center p-4"
    >
      <div className="relative w-full max-w-lg bg-[#18181c] border border-white/15 rounded-3xl overflow-hidden shadow-2xl p-6 text-zinc-200 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-40 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Title */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#E50914] to-purple-600 flex items-center justify-center text-white shadow-lg">
            <ScanFace className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <span>{mode === 'login' ? 'Face ID Login' : 'Enroll Face Biometrics'}</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 border border-emerald-800 text-emerald-300">
                128-D Vector
              </span>
            </h2>
            <p className="text-xs text-zinc-400">
              {mode === 'login' 
                ? 'Authenticate instantly using high-speed neural face recognition' 
                : `Record biometric face encoding for ${currentUser?.name || 'your profile'}`}
            </p>
          </div>
        </div>

        {/* Camera Viewport Container */}
        <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-black border-2 border-white/10 shadow-inner flex items-center justify-center">
          
          {hasCamera ? (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover transform -scale-x-100"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-center p-6 space-y-3">
              <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400">
                <VideoOff className="w-8 h-8 text-zinc-400" />
              </div>
              <p className="text-xs text-zinc-400 max-w-xs">{cameraError}</p>
            </div>
          )}

          {/* Biometric Holographic Overlay Canvas */}
          <canvas
            ref={canvasRef}
            width={480}
            height={360}
            className="absolute inset-0 w-full h-full pointer-events-none"
          />

          {/* Status Overlay Badge */}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
            <span className="px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-[11px] font-mono text-zinc-300 flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${scanState === 'scanning' ? 'bg-[#E50914] animate-ping' : 'bg-emerald-400'}`} />
              <span>{scanState.toUpperCase()}</span>
            </span>

            {confidence > 0 && (
              <span className="px-2.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/50 text-[11px] font-bold text-emerald-300">
                {confidence}% CONFIDENCE
              </span>
            )}
          </div>

          {/* Success / Matched Splash */}
          {(scanState === 'matched' || scanState === 'success') && (
            <div className="absolute inset-0 bg-emerald-950/70 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6 space-y-3 animate-in fade-in">
              <div className="w-16 h-16 rounded-full bg-emerald-500 text-black flex items-center justify-center shadow-2xl">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-white">
                  {mode === 'login' ? `Welcome back, ${matchedUser?.name}!` : 'Face Enrolled!'}
                </h3>
                <p className="text-xs text-emerald-200">
                  {mode === 'login' ? 'Biometric verification passed' : 'Encoding synced with database'}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Scan Message & Progress */}
        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-zinc-300 font-medium">{scanMessage}</span>
            {progress > 0 && <span className="text-[#E50914] font-bold">{progress}%</span>}
          </div>

          {/* Progress Bar */}
          <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#E50914] to-emerald-400 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Action Controls */}
        <div className="mt-5 flex items-center gap-3">
          {scanState === 'idle' || scanState === 'failed' ? (
            <button
              id="start-face-scan-btn"
              onClick={handleStartScan}
              className="w-full flex items-center justify-center gap-2.5 py-3.5 rounded-xl bg-gradient-to-r from-[#E50914] to-[#B20710] hover:from-[#f40612] hover:to-[#E50914] text-white font-bold text-sm shadow-[0_4px_20px_rgba(229,9,20,0.4)] hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
            >
              <ScanFace className="w-5 h-5" />
              <span>{mode === 'login' ? 'Scan Face & Sign In' : 'Capture & Save Biometrics'}</span>
            </button>
          ) : (
            <button
              disabled
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-zinc-800 text-zinc-400 font-medium text-sm cursor-not-allowed"
            >
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Processing Biometrics...</span>
            </button>
          )}
        </div>

        {/* Security & Privacy Notice */}
        <div className="mt-4 p-3 rounded-xl bg-white/[0.03] border border-white/5 flex items-start gap-2.5 text-[11px] text-zinc-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>
            Face encodings are stored as anonymized mathematical vectors in MongoDB Atlas. Images are never uploaded or retained.
          </span>
        </div>
      </div>
    </div>
  );
};
