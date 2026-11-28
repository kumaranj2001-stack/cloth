import React, { useState } from 'react';
import { X, Tag, Check } from 'lucide-react';
import { useCartStore } from '../model/cartStore';

interface BillDiscountModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BillDiscountModal: React.FC<BillDiscountModalProps> = ({
  isOpen,
  onClose,
}) => {
  const billDiscount = useCartStore(state => state.billDiscount);
  const setBillDiscount = useCartStore(state => state.setBillDiscount);
  const getTotals = useCartStore(state => state.getTotals);

  const [discountType, setDiscountType] = useState<'percent' | 'fixed'>(
    billDiscount?.type || 'percent'
  );
  const [val, setVal] = useState<number>(billDiscount?.value || 0);

  if (!isOpen) return null;

  const totals = getTotals();
  const subtotal = totals.subtotal;

  const calculatedDiscount = discountType === 'percent'
    ? Math.round(((subtotal * val) / 100) * 100) / 100
    : Math.min(val, subtotal);

  const handleApply = () => {
    if (val <= 0) {
      setBillDiscount(null);
    } else {
      setBillDiscount({ type: discountType, value: val });
    }
    onClose();
  };

  const handleClear = () => {
    setBillDiscount(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 bg-slate-800 border-b border-slate-700">
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-amber-400" />
            <h3 className="font-bold text-slate-100 text-sm">Master Bill Discount (F8)</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 bg-slate-900">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => { setDiscountType('percent'); setVal(0); }}
              className={`flex-1 py-2 rounded-xl text-xs font-semibold cursor-pointer border transition-all ${
                discountType === 'percent'
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-md'
                  : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}
            >
              Percentage (%)
            </button>
            <button
              type="button"
              onClick={() => { setDiscountType('fixed'); setVal(0); }}
              className={`flex-1 py-2 rounded-xl text-xs font-semibold cursor-pointer border transition-all ${
                discountType === 'fixed'
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-md'
                  : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}
            >
              Fixed Amount (₹)
            </button>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              {discountType === 'percent' ? 'Discount Percentage (%)' : 'Discount Rupee Amount (₹)'}
            </label>
            <input
              type="number"
              min={0}
              max={discountType === 'percent' ? 100 : subtotal}
              value={val || ''}
              onChange={e => setVal(Number(e.target.value))}
              placeholder="e.g. 10"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-base font-bold text-white font-mono"
            />
          </div>

          {/* Quick Percent Buttons */}
          {discountType === 'percent' && (
            <div className="flex gap-2">
              {[5, 10, 15, 20].map(p => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setVal(p)}
                  className="flex-1 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs font-mono border border-slate-700 cursor-pointer"
                >
                  {p}%
                </button>
              ))}
            </div>
          )}

          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs space-y-1">
            <div className="flex justify-between text-slate-400">
              <span>Gross Bill Subtotal:</span>
              <span className="font-mono text-slate-200">₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-amber-400 font-semibold">
              <span>Discount to Deduct:</span>
              <span className="font-mono">-₹{calculatedDiscount.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={handleClear}
              className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold cursor-pointer border border-slate-700"
            >
              Remove Discount
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-lg"
            >
              <Check className="w-4 h-4" />
              <span>Apply (F8)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
