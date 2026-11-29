import React from 'react';
import { X, Lightbulb, Sparkles, CheckCircle2 } from 'lucide-react';
import { useCuratechStore } from '../../store/curatechStore';

export const TipsModal: React.FC = () => {
  const isOpen = useCuratechStore((s) => s.isTipsModalOpen);
  const onClose = () => useCuratechStore.getState().setIsTipsModalOpen(false);

  if (!isOpen) return null;

  const tips = [
    {
      title: 'Fast Keyboard Entry (F3)',
      desc: 'Press F3 anywhere in POS or Billing to jump straight to the barcode search and SKU field.',
    },
    {
      title: 'Auto-State and GSTIN Extraction',
      desc: 'Typing a 15-character GSTIN automatically extracts the State Code and PAN, configuring CGST/SGST vs IGST.',
    },
    {
      title: 'Dual-Action Sidebar Chevrons',
      desc: 'Clicking ">" opens flyouts and submenus, while "+" directly opens the creation form without navigating away.',
    },
    {
      title: 'Multi-Company Scoping',
      desc: 'Use the top switcher to instantly scope all invoices, inventory, ledgers, and reports by branch or financial year.',
    },
    {
      title: 'Instant Sales Order to Invoice Conversion',
      desc: 'Convert any confirmed sales order into a tax invoice in one click without re-entering line items.',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden border border-gray-200 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-linear-to-r from-amber-50 to-yellow-50">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-md bg-amber-100 flex items-center justify-center text-amber-600">
              <Lightbulb size={18} />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">Tips & Product Updates</h2>
              <p className="text-xs text-gray-500">Curatech Cloud Pro power-user advice</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-white/80 rounded-md transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
          {tips.map((tip, idx) => (
            <div key={idx} className="flex items-start space-x-3 p-3 rounded-lg bg-gray-50 border border-gray-200/70">
              <div className="w-6 h-6 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-xs shrink-0 mt-0.5">
                <Sparkles size={12} />
              </div>
              <div>
                <h4 className="text-xs font-bold text-gray-900">{tip.title}</h4>
                <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">{tip.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 flex justify-between items-center text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <CheckCircle2 size={13} className="text-green-600" /> Version 2026.4.1 (Stable)
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-gray-800 text-white rounded text-xs font-medium hover:bg-gray-900 transition-colors"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
};
