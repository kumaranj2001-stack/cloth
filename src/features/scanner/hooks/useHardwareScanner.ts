import { useEffect, useRef } from 'react';

interface HardwareScannerOptions {
  onScan: (payload: string) => void;
  maxIkiMs?: number; // Inter-keystroke interval threshold in ms (default 35ms)
  minPayloadLength?: number; // Minimum payload chars (default 6)
  enabled?: boolean;
}

/**
 * Mode A: Hardware USB & Bluetooth HID Keyboard Wedge Scanner Hook
 * 
 * Intercepts rapid character bursts (< 35ms IKI) terminated by Enter/Tab
 * without requiring the cashier to pre-focus any search box.
 */
export function useHardwareScanner({
  onScan,
  maxIkiMs = 35,
  minPayloadLength = 6,
  enabled = true,
}: HardwareScannerOptions) {
  const bufferRef = useRef<string>('');
  const lastKeyTimeRef = useRef<number>(0);

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // If user is intentionally typing into a regular input field and the stroke
      // is slow (>35ms), ignore it. However, if a hardware scanner fires into a focused
      // input at 5-15ms bursts, it will still be caught or allowed.
      const target = e.target as HTMLElement | null;
      const isInput = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');

      const now = performance.now();
      const interval = now - lastKeyTimeRef.current;
      lastKeyTimeRef.current = now;

      // Enter or Tab triggers payload dispatch
      if (e.key === 'Enter' || e.key === 'Tab') {
        if (bufferRef.current.length >= minPayloadLength) {
          e.preventDefault();
          const scanned = bufferRef.current;
          bufferRef.current = '';
          onScan(scanned);
          return;
        }
        bufferRef.current = '';
        return;
      }

      // Check if keystroke is a single printable character
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        // If interval is greater than threshold and buffer has stuff,
        // it means previous typing stopped or it was human typing.
        if (interval > maxIkiMs && bufferRef.current.length > 0) {
          // Human typing detected, flush buffer
          bufferRef.current = '';
        }

        // If user is typing inside an input and key interval is typical human speed (>35ms), skip
        if (isInput && interval > maxIkiMs) {
          bufferRef.current = '';
          return;
        }

        bufferRef.current += e.key;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [enabled, onScan, maxIkiMs, minPayloadLength]);
}
