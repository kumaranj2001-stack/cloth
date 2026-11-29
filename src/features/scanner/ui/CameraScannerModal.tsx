import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, X, Zap, ZapOff, AlertCircle, CheckCircle2 } from 'lucide-react';
import jsQR from 'jsqr';
import { soundFx } from '../../../shared/lib/audioChime';

interface CameraScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScan: (payload: string) => void;
}

/**
 * Mode B: Live Camera Scanner for Mobile floor tablets, webcams & barcode imaging
 * 
 * Features:
 * - Real-time canvas frame decoding via jsQR + BarcodeDetector API
 * - 250x250px Region-of-Interest (ROI) framing box
 * - Hardware torch toggle via MediaTrackConstraints
 * - 1,200ms duplicate-scan debounce cooldown
 * - Audio confirmation & immediate visual flash on decode
 * - Continuous Batch Scanning mode toggle
 */
export const CameraScannerModal: React.FC<CameraScannerModalProps> = ({
  isOpen,
  onClose,
  onScan,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameIdRef = useRef<number | null>(null);

  const [torchOn, setTorchOn] = useState(false);
  const [hasTorch, setHasTorch] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [cooldownAlert, setCooldownAlert] = useState<string | null>(null);
  const [lastDecoded, setLastDecoded] = useState<string | null>(null);
  const [decodedSuccessFlash, setDecodedSuccessFlash] = useState(false);
  const [batchMode, setBatchMode] = useState(true);
  const [sessionScanCount, setSessionScanCount] = useState(0);
  const [manualCode, setManualCode] = useState('');

  const lastScannedCodeRef = useRef<string>('');
  const lastScannedTimeRef = useRef<number>(0);

  const stopStream = useCallback(() => {
    if (animFrameIdRef.current) {
      cancelAnimationFrame(animFrameIdRef.current);
      animFrameIdRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  }, []);

  const handleValidScan = useCallback((payload: string) => {
    const trimmed = payload.trim();
    if (!trimmed) return;

    const now = Date.now();
    if (trimmed === lastScannedCodeRef.current && now - lastScannedTimeRef.current < 1200) {
      setCooldownAlert(`Duplicate scan ignored: ${trimmed}`);
      setTimeout(() => setCooldownAlert(null), 1000);
      return;
    }

    lastScannedCodeRef.current = trimmed;
    lastScannedTimeRef.current = now;
    setLastDecoded(trimmed);
    setSessionScanCount(prev => prev + 1);

    // Visual confirmation flash
    setDecodedSuccessFlash(true);
    setTimeout(() => setDecodedSuccessFlash(false), 600);

    // Audio chime
    soundFx.playSuccessBeep();

    // Trigger parent callback
    onScan(trimmed);

    // If batch mode is off, close modal automatically
    if (!batchMode) {
      setTimeout(() => {
        onClose();
      }, 350);
    }
  }, [onScan, batchMode, onClose]);

  // Video stream initialization and frame decoding loop
  useEffect(() => {
    if (!isOpen) {
      stopStream();
      setSessionScanCount(0);
      setLastDecoded(null);
      return;
    }

    let isMounted = true;

    async function initCamera() {
      try {
        setErrorMsg(null);
        if (!navigator.mediaDevices?.getUserMedia) {
          setErrorMsg('Camera access is not supported on this device/browser.');
          return;
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'environment',
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
        });

        if (!isMounted) {
          stream.getTracks().forEach(t => t.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        // Check torch capabilities
        const track = stream.getVideoTracks()[0];
        if (track && 'getCapabilities' in track) {
          const capabilities = (track as unknown as { getCapabilities: () => { torch?: boolean } }).getCapabilities();
          setHasTorch(Boolean(capabilities?.torch));
        }

        // Start real-time QR decode loop
        startDecodeLoop();
      } catch (err) {
        console.warn('Camera stream error:', err);
        setErrorMsg('Camera access failed or was denied. You can enter or select a test code below.');
      }
    }

    function startDecodeLoop() {
      if (!canvasRef.current) {
        canvasRef.current = document.createElement('canvas');
      }
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });

      // Native BarcodeDetector if available
      let barcodeDetector: unknown = null;
      if (typeof window !== 'undefined' && 'BarcodeDetector' in window) {
        try {
          const BD = (window as unknown as { BarcodeDetector: new (opts?: { formats: string[] }) => unknown }).BarcodeDetector;
          barcodeDetector = new BD({ formats: ['qr_code', 'code_128', 'ean_13', 'upc_a'] });
        } catch {
          barcodeDetector = null;
        }
      }

      const processFrame = async () => {
        if (!isMounted) return;

        const video = videoRef.current;
        if (video && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && ctx) {
          const vWidth = video.videoWidth;
          const vHeight = video.videoHeight;

          if (vWidth > 0 && vHeight > 0) {
            canvas.width = vWidth;
            canvas.height = vHeight;
            ctx.drawImage(video, 0, 0, vWidth, vHeight);

            let detected = false;

            // Strategy 1: Native BarcodeDetector (fastest)
            if (barcodeDetector && 'detect' in (barcodeDetector as { detect: (c: HTMLCanvasElement) => Promise<Array<{ rawValue: string }>> })) {
              try {
                const barcodes = await (barcodeDetector as { detect: (c: HTMLCanvasElement) => Promise<Array<{ rawValue: string }>> }).detect(canvas);
                if (barcodes && barcodes.length > 0 && barcodes[0].rawValue) {
                  handleValidScan(barcodes[0].rawValue);
                  detected = true;
                }
              } catch {
                // fall back to jsQR
              }
            }

            // Strategy 2: Pure JS jsQR engine
            if (!detected) {
              try {
                // Sample 300x300 center ROI for speed optimization
                const roiSize = Math.min(300, vWidth, vHeight);
                const sx = Math.floor((vWidth - roiSize) / 2);
                const sy = Math.floor((vHeight - roiSize) / 2);

                const imageData = ctx.getImageData(sx, sy, roiSize, roiSize);
                const qrResult = jsQR(imageData.data, imageData.width, imageData.height, {
                  inversionAttempts: 'dontInvert',
                });

                if (qrResult && qrResult.data) {
                  handleValidScan(qrResult.data);
                }
              } catch {
                // frame read dropped
              }
            }
          }
        }

        animFrameIdRef.current = requestAnimationFrame(processFrame);
      };

      animFrameIdRef.current = requestAnimationFrame(processFrame);
    }

    initCamera();

    return () => {
      isMounted = false;
      stopStream();
    };
  }, [isOpen, handleValidScan, stopStream]);

  const toggleTorch = async () => {
    if (!streamRef.current) return;
    const track = streamRef.current.getVideoTracks()[0];
    if (track && 'applyConstraints' in track) {
      try {
        const next = !torchOn;
        await (track as unknown as { applyConstraints: (c: unknown) => Promise<void> }).applyConstraints({
          advanced: [{ torch: next }],
        });
        setTorchOn(next);
      } catch {
        // Torch constraint failed
      }
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualCode.trim()) {
      handleValidScan(manualCode.trim());
      setManualCode('');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4">
      <div className="relative w-full max-w-md bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Live Apparel QR / Barcode Scanner</h3>
              <p className="text-[10px] text-slate-500">Continuous optical decoder</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {hasTorch && (
              <button
                type="button"
                onClick={toggleTorch}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-amber-600 transition-colors"
                title="Toggle Torch"
              >
                {torchOn ? <ZapOff className="w-4 h-4" /> : <Zap className="w-4 h-4" />}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Viewfinder area */}
        <div className="relative w-full h-72 bg-slate-950 flex items-center justify-center overflow-hidden">
          {errorMsg ? (
            <div className="px-6 text-center text-xs text-slate-300 flex flex-col items-center gap-2">
              <AlertCircle className="w-8 h-8 text-amber-400" />
              <p>{errorMsg}</p>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                playsInline
                muted
                className="w-full h-full object-cover"
              />

              {/* 250x250 ROI Framing Box with Green Decoded Flash */}
              <div
                className={`absolute w-[240px] h-[240px] rounded-xl pointer-events-none transition-all duration-300 flex flex-col justify-between p-2 shadow-[0_0_0_9999px_rgba(15,23,42,0.65)] ${
                  decodedSuccessFlash
                    ? 'border-4 border-emerald-400 scale-105 bg-emerald-500/20'
                    : 'border-2 border-indigo-400'
                }`}
              >
                <div className="flex justify-between">
                  <div className="w-4 h-4 border-t-3 border-l-3 border-indigo-400 -mt-1 -ml-1 rounded-tl-sm" />
                  <div className="w-4 h-4 border-t-3 border-r-3 border-indigo-400 -mt-1 -mr-1 rounded-tr-sm" />
                </div>
                <div className="text-center">
                  <span className="text-[10px] font-mono tracking-wider bg-black/70 text-indigo-300 px-2 py-0.5 rounded font-semibold">
                    ALIGN GARMENT QR IN BOX
                  </span>
                </div>
                <div className="flex justify-between">
                  <div className="w-4 h-4 border-b-3 border-l-3 border-indigo-400 -mb-1 -ml-1 rounded-bl-sm" />
                  <div className="w-4 h-4 border-b-3 border-r-3 border-indigo-400 -mb-1 -mr-1 rounded-br-sm" />
                </div>
              </div>
            </>
          )}

          {/* Duplicate Cooldown Alert */}
          {cooldownAlert && (
            <div className="absolute top-4 bg-amber-500 text-slate-950 font-bold text-xs px-3 py-1 rounded-full shadow-lg animate-bounce">
              {cooldownAlert}
            </div>
          )}

          {/* Immediate Visual Confirmation Banner */}
          {lastDecoded && (
            <div className="absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur-sm border border-emerald-200 rounded-xl px-3 py-1.5 shadow-lg flex items-center justify-between text-xs text-slate-800">
              <div className="flex items-center gap-1.5 font-medium truncate">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="truncate">Scanned: <strong className="font-mono">{lastDecoded}</strong></span>
              </div>
              <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0">
                Added
              </span>
            </div>
          )}
        </div>

        {/* Options Bar: Continuous Batch Mode & Scan Stats */}
        <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
          <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
            <input
              type="checkbox"
              checked={batchMode}
              onChange={e => setBatchMode(e.target.checked)}
              className="rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
            />
            <span>Batch Mode (scan multiple items)</span>
          </label>
          <span className="text-[11px] font-mono font-semibold text-slate-500">
            Session: {sessionScanCount} items
          </span>
        </div>

        {/* Manual code entry & Quick sample simulation */}
        <div className="p-4 bg-white border-t border-slate-200 flex flex-col gap-3">
          <form onSubmit={handleManualSubmit} className="flex gap-2">
            <input
              type="text"
              placeholder="e.g. QT1:STR88:V88102 or SKU"
              value={manualCode}
              onChange={e => setManualCode(e.target.value)}
              className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 font-mono"
            />
            <button
              type="submit"
              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold cursor-pointer transition-colors"
            >
              Simulate Scan
            </button>
          </form>

          {/* Quick preset chips for rapid testing */}
          <div className="flex flex-wrap gap-1.5 items-center">
            <span className="text-[10px] text-slate-500 uppercase tracking-wide font-semibold">Test Presets:</span>
            {[
              { code: 'QT1:STR88:V88102', label: 'Oxford Blue M (₹2,799)' },
              { code: 'QT1:STR88:V88110', label: 'Zara Polo M (₹1,699)' },
              { code: 'QT1:STR88:V88121', label: 'T-Shirt M (₹999)' },
              { code: 'QT1:STR88:V88132', label: 'Raymond Chino 32 (₹2,499)' },
            ].map(sample => (
              <button
                key={sample.code}
                type="button"
                onClick={() => handleValidScan(sample.code)}
                className="text-[11px] bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium px-2 py-0.5 rounded cursor-pointer border border-slate-200 hover:border-indigo-300 transition-colors"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
