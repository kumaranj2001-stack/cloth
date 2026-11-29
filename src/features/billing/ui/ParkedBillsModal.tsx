import React from 'react';
import { X, Play, Trash2, PauseCircle } from 'lucide-react';
import { useCartStore } from '../model/cartStore';

interface ParkedBillsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ParkedBillsModal: React.FC<ParkedBillsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const parkedBills = useCartStore(state => state.parkedBills);
  const resumeParkedBill = useCartStore(state => state.resumeParkedBill);
  const discardParkedBill = useCartStore(state => state.discardParkedBill);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 bg-slate-50 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
              <PauseCircle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Parked / Held Bills (F4 / F5)</h3>
              <p className="text-xs text-slate-500">Up to 5 concurrently held counter transactions</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto max-h-[60vh] space-y-2.5 bg-white">
          {parkedBills.length === 0 ? (
            <div className="text-center py-10 text-slate-400 text-xs">
              No parked bills in local working memory.
            </div>
          ) : (
            parkedBills.map((bill, idx) => {
              const totalAmount = bill.items.reduce(
                (sum, it) => sum + (it.unitSellingPrice * it.quantity - it.discountAmount),
                0
              );

              return (
                <div
                  key={bill.id}
                  className="bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl p-3.5 flex items-center justify-between gap-4 transition-all"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">
                        {bill.customerName ? bill.customerName : `Counter Bill #${idx + 1}`}
                      </span>
                      <span className="text-[11px] font-mono text-slate-600 bg-white px-1.5 py-0.2 rounded border border-slate-200 font-bold">
                        {bill.parkedAt}
                      </span>
                    </div>

                    <div className="text-xs text-slate-500 mt-1 flex gap-3">
                      <span>{bill.items.length} apparel items</span>
                      {bill.customerPhone && (
                        <span>Phone: <strong className="text-slate-700 font-mono">{bill.customerPhone}</strong></span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-sm font-bold text-slate-900 font-mono">
                        ₹{totalAmount.toLocaleString('en-IN')}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        resumeParkedBill(bill.id);
                        onClose();
                      }}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer shadow-xs transition-colors"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Resume</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => discardParkedBill(bill.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-slate-100 cursor-pointer transition-colors"
                      title="Discard Bill"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
