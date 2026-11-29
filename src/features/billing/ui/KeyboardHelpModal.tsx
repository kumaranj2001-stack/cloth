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
    { key: 'F3', desc: 'Focus Manual Product Entry Bar', purpose: 'Immediately focuses item name or code manual entry field for rapid billing' },
    { key: 'F4', desc: 'Park / Hold Active Bill', purpose: 'Holds up to 5 concurrent carts in memory while floor customer browses' },
    { key: 'F5', desc: 'Resume Last Parked Bill', purpose: 'Restores the most recently held bill instantly' },
    { key: 'F6', desc: 'Item Quantity / Custom Line Discount', purpose: 'Adjust pieces or apply line discounts (>15% requires manager PIN)' },
    { key: 'F8', desc: 'Apply Master Bill Discount', purpose: 'Apply store percentage or fixed rupee markdown on entire ticket' },
    { key: 'F9', desc: 'Split-Tender Payment Modal', purpose: 'Supports Cash, Card, UPI, and Store Credit multi-tender balance' },
    { key: 'F10', desc: 'Complete Settlement & Silent Thermal Print', purpose: 'Settles transaction, sends silent ESC/POS print & drawer kick pulse' },
    { key: 'Esc', desc: 'Dismiss Active Modals / Clear Selection', purpose: 'Closes dialogs and returns focus to scanning orchestrator' },
    { key: 'Auto', desc: 'Hardware HID Scanner Auto-Capture', purpose: 'Captures <45ms IKI character bursts without clicking search' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 bg-slate-50 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
              <Keyboard className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-slate-800 text-sm">Keyboard-First Checkout Ergonomics</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 max-h-[70vh] overflow-y-auto space-y-2 bg-white">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {shortcuts.map(s => (
              <div
                key={s.key}
                className="bg-slate-50 border border-slate-200/90 rounded-xl p-3 flex items-start gap-3"
              >
                <kbd className="px-2.5 py-1 bg-white text-indigo-700 font-mono font-bold text-xs rounded-md border border-indigo-200 shadow-2xs shrink-0">
                  {s.key}
                </kbd>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">{s.desc}</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{s.purpose}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 text-right">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold cursor-pointer transition-colors"
          >
            Got It (Esc)
          </button>
        </div>
      </div>
    </div>
  );
};
