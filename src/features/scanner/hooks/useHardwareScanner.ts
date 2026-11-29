import { useEffect, useRef } from 'react';

interface HardwareScannerOptions {
  onScan: (payload: string) => void;
  maxIkiMs?: number; // Inter-keystroke interval threshold in ms (default 45ms)
  minPayloadLength?: number; // Minimum payload chars (default 5)
  enabled?: boolean;
}

/**
 * Mode A: Hardware USB & Bluetooth HID Keyboard Wedge Scanner Hook
 * 
 * Intercepts rapid character bursts (< 45ms IKI) terminated by Enter/Tab
 * without requiring the cashier to pre-focus any search box, and safely cleans
 * up any partial barcode characters that may have leaked into a focused input.
 */
export function useHardwareScanner({
  onScan,
  maxIkiMs = 45,
  minPayloadLength = 5,
  enabled = true,
}: HardwareScannerOptions) {
  const bufferRef = useRef<{ char: string; time: number }[]>([]);
  const clearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const now = performance.now();
      const target = e.target as HTMLElement | null;
      const isInput = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');

      // Enter or Tab triggers payload dispatch check
      if (e.key === 'Enter' || e.key === 'Tab') {
        const buf = bufferRef.current;
        bufferRef.current = [];
        if (clearTimerRef.current) clearTimeout(clearTimerRef.current);

        if (buf.length >= minPayloadLength) {
          // Check if keystroke interval profile indicates hardware scanner burst
          let fastIntervalCount = 0;
          for (let i = 1; i < buf.length; i++) {
            if (buf[i].time - buf[i - 1].time <= maxIkiMs) {
              fastIntervalCount++;
            }
          }

          // In a barcode scan of N chars, almost all intervals are < 45ms
          const isHardwareScan = fastIntervalCount >= Math.max(1, buf.length - 2);
          if (isHardwareScan) {
            e.preventDefault();
            e.stopPropagation();

            const payload = buf.map(b => b.char).join('').trim();

            // If an input was focused during hardware scan, strip leaked barcode text
            if (isInput && target instanceof HTMLInputElement) {
              if (target.value.endsWith(payload)) {
                target.value = target.value.slice(0, -payload.length);
              } else if (target.value === payload) {
                target.value = '';
              }
              target.dispatchEvent(new Event('input', { bubbles: true }));
            }

            onScan(payload);
            return;
          }
        }
        return;
      }

      // Check if keystroke is a single printable character
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        // Clear buffer after 300ms of inactivity
        if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
        clearTimerRef.current = setTimeout(() => {
          bufferRef.current = [];
        }, 300);

        // If last keystroke was more than 300ms ago, start fresh
        const last = bufferRef.current[bufferRef.current.length - 1];
        if (last && now - last.time > 300) {
          bufferRef.current = [];
        }

        bufferRef.current.push({ char: e.key, time: now });
      }
    };

    // Use capture phase to intercept scanner input before inputs process Enter
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
    };
  }, [enabled, onScan, maxIkiMs, minPayloadLength]);
}
