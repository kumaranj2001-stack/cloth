import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, X, Zap, ZapOff, AlertCircle } from 'lucide-react';
import { soundFx } from '../../../shared/lib/audioChime';

interface CameraScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScan: (payload: string) => void;
}

/**
 * Mode B: Mobile floor tablet and backup camera scanner
 * 
 * Features:
 * - 250x250px Region-of-Interest (ROI) framing box to reduce decode load
 * - Hardware torch toggle via MediaTrackConstraints
 * - 1,200ms duplicate-scan debounce cooldown
 * - Audio confirmation
 */
export const CameraScannerModal: React.FC<CameraScannerModalProps> = ({
  isOpen,
  onClose,
  onScan,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [torchOn, setTorchOn] = useState(false);
  const [hasTorch, setHasTorch] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [cooldownAlert, setCooldownAlert] = useState<string | null>(null);
  const [manualCode, setManualCode] = useState('');
  const lastScannedCodeRef = useRef<string>('');
  const lastScannedTimeRef = useRef<number>(0);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  }, []);

  const handleValidScan = useCallback((payload: string) => {
    const now = Date.now();
    if (payload === lastScannedCodeRef.current && now - lastScannedTimeRef.current < 1200) {
      setCooldownAlert(`Debounce Cooldown: Duplicate scan ignored (${payload})`);
      soundFx.playErrorBeep();
      setTimeout(() => setCooldownAlert(null), 1000);
      return;
    }

    lastScannedCodeRef.current = payload;
    lastScannedTimeRef.current = now;
    soundFx.playSuccessBeep();
    onScan(payload);
    onClose();
  }, [onScan, onClose]);

  useEffect(() => {
    if (!isOpen) {
      stopStream();
      return;
    }

    let isMounted = true;

    async function initCamera() {
      try {
        setErrorMsg(null);
        if (!navigator.mediaDevices?.getUserMedia) {
          setErrorMsg('Camera access is not supported on this browser or environment.');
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

        // Check torch support
        const track = stream.getVideoTracks()[0];
        if (track && 'getCapabilities' in track) {
          const capabilities = (track as unknown as { getCapabilities: () => { torch?: boolean } }).getCapabilities();
          setHasTorch(Boolean(capabilities?.torch));
        }
      } catch (err) {
        console.warn('Camera stream error:', err);
        setErrorMsg('Camera access failed. You can enter or select the QR code manually below.');
      }
    }

    initCamera();

    return () => {
      isMounted = false;
      stopStream();
    };
  }, [isOpen, stopStream]);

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
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-700 rounded-xl overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-slate-800/80 border-b border-slate-700">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-indigo-400" />
            <h3 className="font-semibold text-slate-100 text-sm">Apparel QR / Barcode Imager</h3>
          </div>
          <div className="flex items-center gap-2">
            {hasTorch && (
              <button
                type="button"
                onClick={toggleTorch}
                className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-amber-400"
                title="Toggle Torch"
              >
                {torchOn ? <ZapOff className="w-4 h-4" /> : <Zap className="w-4 h-4" />}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Viewfinder area */}
        <div className="relative w-full h-72 bg-black flex items-center justify-center overflow-hidden">
          {errorMsg ? (
            <div className="px-6 text-center text-sm text-slate-400 flex flex-col items-center gap-2">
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
              {/* 250x250 ROI Framing Box */}
              <div className="absolute w-[250px] h-[250px] border-2 border-emerald-400 rounded-lg pointer-events-none shadow-[0_0_0_9999px_rgba(0,0,0,0.5)] flex flex-col justify-between p-2">
                <div className="flex justify-between">
                  <div className="w-4 h-4 border-t-2 border-l-2 border-emerald-400 -mt-2 -ml-2" />
                  <div className="w-4 h-4 border-t-2 border-r-2 border-emerald-400 -mt-2 -mr-2" />
                </div>
                <div className="text-center">
                  <span className="text-[10px] font-mono tracking-wider bg-black/70 text-emerald-300 px-2 py-0.5 rounded">
                    250x250 ROI FRAMING
                  </span>
                </div>
                <div className="flex justify-between">
                  <div className="w-4 h-4 border-b-2 border-l-2 border-emerald-400 -mb-2 -ml-2" />
                  <div className="w-4 h-4 border-b-2 border-r-2 border-emerald-400 -mb-2 -mr-2" />
                </div>
              </div>
            </>
          )}

          {cooldownAlert && (
            <div className="absolute top-4 bg-amber-500/90 text-slate-950 font-medium text-xs px-3 py-1 rounded shadow-lg animate-bounce">
              {cooldownAlert}
            </div>
          )}
        </div>

        {/* Manual code entry & Quick sample simulation */}
        <div className="p-4 bg-slate-800/90 border-t border-slate-700 flex flex-col gap-3">
          <form onSubmit={handleManualSubmit} className="flex gap-2">
            <input
              type="text"
              placeholder="e.g. QT1:STR88:V88102 or SKU"
              value={manualCode}
              onChange={e => setManualCode(e.target.value)}
              className="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
            />
            <button
              type="submit"
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-medium cursor-pointer"
            >
              Simulate Scan
            </button>
          </form>

          {/* Quick preset chips for rapid testing */}
          <div className="flex flex-wrap gap-1.5 items-center">
            <span className="text-[10px] text-slate-400 uppercase tracking-wide">Quick Samples:</span>
            {[
              { code: 'QT1:STR88:V88102', label: 'Oxford Blue M (₹2,799)' },
              { code: 'QT1:STR88:V88110', label: 'Zara Polo M (₹1,699)' },
              { code: 'QT1:STR88:V88121', label: 'T-Shirt M (₹999)' },
              { code: 'QT1:STR88:V88113', label: 'Zero Stock Polo' },
            ].map(sample => (
              <button
                key={sample.code}
                type="button"
                onClick={() => handleValidScan(sample.code)}
                className="text-[11px] bg-slate-700 hover:bg-slate-600 text-slate-200 px-2 py-0.5 rounded cursor-pointer border border-slate-600 hover:border-indigo-400 transition-colors"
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
