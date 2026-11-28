import React from 'react';
import { X, Keyboard } from 'lucide-react';

interface KeyboardHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const KeyboardHelpModal: React.FC<KeyboardHelpModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  const shortcuts = [
    { key: 'F1', desc: 'Initialize New Bill / Reset Active Context', purpose: 'Clears current items and resets cashier counter memory' },
    { key: 'F2', desc: 'Global Variant Search', purpose: 'Instant search across style names, brands, SKUs, colors, sizes, HSN' },
    { key: 'F3', desc: 'Item Quantity / Custom Line Discount', purpose: 'Adjust pieces or apply line discounts (>15% requires manager PIN)' },
    { key: 'F4', desc: 'Park / Hold Active Bill', purpose: 'Holds up to 5 concurrent carts in memory while floor customer browses' },
    { key: 'F5', desc: 'Resume Last Parked Bill', purpose: 'Restores the most recently held bill instantly' },
    { key: 'F8', desc: 'Apply Master Bill Discount', purpose: 'Apply store percentage or fixed rupee markdown on entire ticket' },
    { key: 'F9', desc: 'Split-Tender Payment Modal', purpose: 'Supports Cash, Card, UPI, and Store Credit multi-tender balance' },
    { key: 'F10', desc: 'Complete Settlement & Silent Thermal Print', purpose: 'Settles transaction, sends silent ESC/POS print & drawer kick pulse' },
    { key: 'Esc', desc: 'Dismiss Active Modals / Clear Selection', purpose: 'Closes dialogs and returns focus to scanning orchestrator' },
    { key: 'Auto', desc: 'Hardware HID Scanner Auto-Capture', purpose: 'Captures <35ms IKI character bursts without clicking search' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 bg-slate-800 border-b border-slate-700">
          <div className="flex items-center gap-2.5">
            <Keyboard className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-slate-100 text-sm">Keyboard-First Checkout Ergonomics</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 max-h-[70vh] overflow-y-auto space-y-2 bg-slate-900">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {shortcuts.map(s => (
              <div
                key={s.key}
                className="bg-slate-800/70 border border-slate-750 rounded-xl p-3 flex items-start gap-3"
              >
                <kbd className="px-2.5 py-1 bg-slate-950 text-indigo-300 font-mono font-bold text-xs rounded border border-indigo-900 shrink-0">
                  {s.key}
                </kbd>
                <div>
                  <h4 className="text-xs font-semibold text-slate-200">{s.desc}</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">{s.purpose}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="px-6 py-3 bg-slate-800/80 border-t border-slate-700 text-right">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold cursor-pointer"
          >
            Got It (Esc)
          </button>
        </div>
      </div>
    </div>
  );
};
