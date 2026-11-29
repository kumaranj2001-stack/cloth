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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 bg-slate-50 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
              <Tag className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-slate-800 text-sm">Master Bill Discount (F8)</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 bg-white">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => { setDiscountType('percent'); setVal(0); }}
              className={`flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer border transition-all ${
                discountType === 'percent'
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
              }`}
            >
              Percentage (%)
            </button>
            <button
              type="button"
              onClick={() => { setDiscountType('fixed'); setVal(0); }}
              className={`flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer border transition-all ${
                discountType === 'fixed'
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
              }`}
            >
              Fixed Amount (₹)
            </button>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              {discountType === 'percent' ? 'Discount Percentage (%)' : 'Discount Rupee Amount (₹)'}
            </label>
            <input
              type="number"
              min={0}
              max={discountType === 'percent' ? 100 : subtotal}
              value={val || ''}
              onChange={e => setVal(Number(e.target.value))}
              placeholder="e.g. 10"
              className="w-full bg-slate-50 border border-slate-300 focus:border-indigo-500 rounded-lg px-3 py-2 text-base font-bold text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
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
                  className="flex-1 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-mono font-bold border border-slate-200 cursor-pointer transition-colors"
                >
                  {p}%
                </button>
              ))}
            </div>
          )}

          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1">
            <div className="flex justify-between text-slate-500">
              <span>Gross Bill Subtotal:</span>
              <span className="font-mono text-slate-800 font-bold">₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-amber-700 font-bold">
              <span>Discount to Deduct:</span>
              <span className="font-mono">-₹{calculatedDiscount.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={handleClear}
              className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer border border-slate-200 transition-colors"
            >
              Remove Discount
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-colors"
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
