import React, { useState } from 'react';
import { X, ShieldAlert, Check } from 'lucide-react';
import { useCartStore } from '../model/cartStore';
import { useRepositories } from '../../../shared/api/RepositoryContext';

interface LineDiscountModalProps {
  isOpen: boolean;
  onClose: () => void;
  itemIndex: number;
}

export const LineDiscountModal: React.FC<LineDiscountModalProps> = ({
  isOpen,
  onClose,
  itemIndex,
}) => {
  const { storeRepo } = useRepositories();
  const items = useCartStore(state => state.items);
  const updateQuantity = useCartStore(state => state.updateQuantity);
  const updateLineDiscount = useCartStore(state => state.updateLineDiscount);

  const item = items[itemIndex];

  const [quantity, setQuantity] = useState(item?.quantity || 1);
  const [discountType, setDiscountType] = useState<'percent' | 'fixed'>('percent');
  const [discountVal, setDiscountVal] = useState(item?.discountPercent || 0);

  // Manager override state
  const [managerPin, setManagerPin] = useState('');
  const [showOverride, setShowOverride] = useState(false);
  const [overrideError, setOverrideError] = useState<string | null>(null);

  if (!isOpen || !item) return null;

  const gross = item.unitSellingPrice * quantity;
  const discountAmount = discountType === 'percent'
    ? Math.round(((gross * discountVal) / 100) * 100) / 100
    : Math.min(discountVal, gross);
  const discountPercent = discountType === 'percent'
    ? discountVal
    : Math.round(((discountAmount / gross) * 100) * 10) / 10;

  const requiresManagerOverride = discountPercent > 15; // >15% threshold

  const handleApply = async () => {
    if (requiresManagerOverride && !showOverride) {
      setShowOverride(true);
      return;
    }

    if (showOverride) {
      setOverrideError(null);
      const user = await storeRepo.getUserByPin(managerPin);
      if (!user || (user.role !== 'store_manager' && user.role !== 'owner')) {
        setOverrideError('Invalid Manager PIN. Elevation denied.');
        return;
      }
    }

    updateQuantity(itemIndex, quantity);
    updateLineDiscount(itemIndex, discountAmount, discountPercent);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 bg-slate-50 border-b border-slate-200">
          <div>
            <h3 className="font-bold text-slate-800 text-sm">Line Quantity & Custom Discount</h3>
            <p className="text-xs text-slate-500 truncate max-w-xs">{item.variant.styleName} ({item.variant.sku})</p>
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
          {/* Quantity */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Quantity
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-10 h-10 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold border border-slate-300 transition-colors cursor-pointer"
              >
                -
              </button>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={e => setQuantity(Math.max(1, Number(e.target.value)))}
                className="flex-1 bg-slate-50 border border-slate-300 text-center font-bold text-base text-slate-900 py-2 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              <button
                type="button"
                onClick={() => setQuantity(quantity + 1)}
                className="w-10 h-10 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold border border-slate-300 transition-colors cursor-pointer"
              >
                +
              </button>
            </div>
          </div>

          {/* Discount Toggle */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-bold text-slate-700">
                Line Discount
              </label>
              <div className="flex gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs">
                <button
                  type="button"
                  onClick={() => { setDiscountType('percent'); setDiscountVal(0); }}
                  className={`px-2 py-0.5 rounded font-bold cursor-pointer transition-colors ${discountType === 'percent' ? 'bg-indigo-600 text-white' : 'text-slate-600'}`}
                >
                  %
                </button>
                <button
                  type="button"
                  onClick={() => { setDiscountType('fixed'); setDiscountVal(0); }}
                  className={`px-2 py-0.5 rounded font-bold cursor-pointer transition-colors ${discountType === 'fixed' ? 'bg-indigo-600 text-white' : 'text-slate-600'}`}
                >
                  ₹
                </button>
              </div>
            </div>

            <input
              type="number"
              min={0}
              value={discountVal || ''}
              onChange={e => setDiscountVal(Number(e.target.value))}
              placeholder={discountType === 'percent' ? 'Enter % (e.g. 10)' : 'Enter ₹ amount'}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {/* Warning if exceeds threshold */}
          {requiresManagerOverride && !showOverride && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2.5 text-xs text-amber-800">
              <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong className="block font-bold">Manager Override Required</strong>
                Discounts greater than 15% ({discountPercent}%) require store manager PIN authentication.
              </div>
            </div>
          )}

          {/* Manager PIN Input */}
          {showOverride && (
            <div className="bg-amber-50/70 border border-amber-300 rounded-xl p-4 space-y-2">
              <label className="text-xs font-bold text-amber-900 block">
                Enter Store Manager PIN (Demo: 1234)
              </label>
              <input
                type="password"
                maxLength={6}
                value={managerPin}
                onChange={e => setManagerPin(e.target.value)}
                placeholder="4-digit Manager PIN"
                className="w-full bg-white border border-amber-400 rounded-lg px-3 py-2 text-center text-lg tracking-widest text-slate-900 font-mono focus:outline-none"
              />
              {overrideError && (
                <div className="text-xs text-red-600 font-semibold">{overrideError}</div>
              )}
            </div>
          )}

          {/* Calculation preview */}
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1">
            <div className="flex justify-between text-slate-500">
              <span>Gross Total:</span>
              <span className="font-mono text-slate-800 font-bold">₹{gross}</span>
            </div>
            <div className="flex justify-between text-amber-700 font-bold">
              <span>Discount ({discountPercent}%):</span>
              <span className="font-mono">-₹{discountAmount}</span>
            </div>
            <div className="flex justify-between font-bold text-slate-900 border-t border-slate-200 pt-1">
              <span>Net Line Total:</span>
              <span className="font-mono text-emerald-700">₹{gross - discountAmount}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleApply}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-colors"
          >
            <Check className="w-4 h-4" />
            <span>{showOverride ? 'Verify & Apply Override' : 'Apply Changes'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
