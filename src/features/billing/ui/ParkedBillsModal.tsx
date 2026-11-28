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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 bg-slate-800 border-b border-slate-700">
          <div className="flex items-center gap-2">
            <PauseCircle className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="font-bold text-slate-100 text-sm">Parked / Held Bills (F4 / F5)</h3>
              <p className="text-xs text-slate-400">Up to 5 concurrently held counter transactions</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto max-h-[60vh] space-y-3 bg-slate-900">
          {parkedBills.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-xs">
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
                  className="bg-slate-800/80 border border-slate-750 hover:border-slate-600 rounded-xl p-3.5 flex items-center justify-between gap-4 transition-all"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-100 text-sm">
                        {bill.customerName ? bill.customerName : `Counter Bill #${idx + 1}`}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400 bg-slate-900 px-1.5 py-0.2 rounded border border-slate-800">
                        {bill.parkedAt}
                      </span>
                    </div>

                    <div className="text-xs text-slate-400 mt-1 flex gap-3">
                      <span>{bill.items.length} apparel items</span>
                      {bill.customerPhone && (
                        <span>Phone: <strong className="text-slate-300 font-mono">{bill.customerPhone}</strong></span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-sm font-bold text-slate-100 font-mono">
                        ₹{totalAmount.toLocaleString('en-IN')}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        resumeParkedBill(bill.id);
                        onClose();
                      }}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer shadow"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Resume</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => discardParkedBill(bill.id)}
                      className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg hover:bg-slate-700 cursor-pointer"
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
