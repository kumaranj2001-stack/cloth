import React from 'react';
import { Trash2, AlertTriangle, ArrowUpDown, Tag } from 'lucide-react';
import { useCartStore } from '../model/cartStore';

interface CartTableProps {
  onOpenLineDiscount: (index: number) => void;
}

export const CartTable: React.FC<CartTableProps> = ({ onOpenLineDiscount }) => {
  const items = useCartStore(state => state.items);
  const selectedItemIndex = useCartStore(state => state.selectedItemIndex);
  const lastAddedVariantId = useCartStore(state => state.lastAddedVariantId);
  const updateQuantity = useCartStore(state => state.updateQuantity);
  const removeItem = useCartStore(state => state.removeItem);
  const setSelectedIndex = useCartStore(state => state.setSelectedIndex);

  if (items.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-slate-950/40 border-r border-slate-800">
        <div className="w-20 h-20 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center mb-4 text-slate-600 shadow-inner">
          <Tag className="w-10 h-10" />
        </div>
        <h3 className="text-slate-200 font-semibold text-base mb-1">
          Counter Cart is Empty
        </h3>
        <p className="text-slate-400 text-xs max-w-sm mb-6 leading-relaxed">
          Scan garment hang-tag QR code with USB/Bluetooth scanner, trigger camera mode, or press <kbd className="bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded border border-slate-700 font-mono text-[11px]">F2</kbd> for manual catalog search.
        </p>

        <div className="grid grid-cols-2 gap-2 text-left max-w-md w-full bg-slate-900/60 p-3 rounded-lg border border-slate-800/80 text-[11px] text-slate-400">
          <div><strong className="text-slate-200">F1</strong> : Clear / New Bill</div>
          <div><strong className="text-slate-200">F2</strong> : Apparel Search</div>
          <div><strong className="text-slate-200">F3</strong> : Quantity / Discount</div>
          <div><strong className="text-slate-200">F4/F5</strong> : Park / Resume</div>
          <div><strong className="text-slate-200">F8</strong> : Bill Discount</div>
          <div><strong className="text-slate-200">F9/F10</strong> : Split Tender / Settle</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-slate-950/30 border-r border-slate-800 select-none">
      {/* Table Header */}
      <div className="grid grid-cols-12 bg-slate-900/90 border-b border-slate-800 px-3 py-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
        <div className="col-span-1 text-center">#</div>
        <div className="col-span-4">Garment Details</div>
        <div className="col-span-1 text-right">MRP</div>
        <div className="col-span-1 text-right">Rate</div>
        <div className="col-span-2 text-center">Qty</div>
        <div className="col-span-1 text-center">GST</div>
        <div className="col-span-1 text-right">Total</div>
        <div className="col-span-1 text-center">Act</div>
      </div>

      {/* Items Scrollable List */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-800/50">
        {items.map((item, index) => {
          const isSelected = index === selectedItemIndex;
          const isFlashing = lastAddedVariantId === item.variant.id;
          const isNegativeStock = item.variant.stockOnHand <= 0;
          const hasDiscount = item.discountAmount > 0;

          return (
            <div
              key={item.id}
              onClick={() => setSelectedIndex(index)}
              onDoubleClick={() => onOpenLineDiscount(index)}
              className={`grid grid-cols-12 px-3 py-2.5 items-center text-xs transition-colors cursor-pointer ${
                isFlashing
                  ? 'flash-green'
                  : isSelected
                  ? 'bg-indigo-950/40 border-l-2 border-indigo-500'
                  : 'hover:bg-slate-900/40 border-l-2 border-transparent'
              }`}
            >
              {/* Item Index */}
              <div className="col-span-1 text-center text-slate-500 font-mono text-[11px]">
                {items.length - index}
              </div>

              {/* Garment Details */}
              <div className="col-span-4 pr-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-semibold text-slate-100">{item.variant.styleName}</span>
                  <span className="text-[10px] font-mono bg-slate-800 text-slate-300 px-1 rounded border border-slate-700">
                    {item.variant.sku}
                  </span>
                  {isNegativeStock && (
                    <span className="inline-flex items-center gap-0.5 text-[9px] font-medium bg-amber-500/20 text-amber-300 px-1 rounded border border-amber-500/40">
                      <AlertTriangle className="w-2.5 h-2.5" /> Low/0 Stock ({item.variant.stockOnHand})
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-400">
                  <span className="text-slate-300">{item.variant.brand}</span>
                  <span>•</span>
                  <span>Size: <strong className="text-slate-200">{item.variant.size}</strong></span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <span
                      className="w-2 h-2 rounded-full inline-block border border-slate-600"
                      style={{ backgroundColor: item.variant.colorHex }}
                    />
                    {item.variant.color}
                  </span>
                  <span>•</span>
                  <span>HSN: {item.variant.hsnCode}</span>
                </div>
              </div>

              {/* MRP */}
              <div className="col-span-1 text-right text-slate-400 font-mono text-[11px]">
                ₹{item.mrp}
              </div>

              {/* Unit Rate */}
              <div className="col-span-1 text-right text-slate-200 font-semibold font-mono">
                ₹{item.unitSellingPrice}
              </div>

              {/* Quantity Adjuster */}
              <div className="col-span-2 flex items-center justify-center gap-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    updateQuantity(index, item.quantity - 1);
                  }}
                  className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center font-bold text-sm cursor-pointer border border-slate-700"
                >
                  -
                </button>
                <span className="w-8 text-center font-bold font-mono text-slate-100">
                  {item.quantity}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    updateQuantity(index, item.quantity + 1);
                  }}
                  className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center font-bold text-sm cursor-pointer border border-slate-700"
                >
                  +
                </button>
              </div>

              {/* Statutory GST Badge */}
              <div className="col-span-1 text-center">
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded font-mono ${
                    item.appliedGSTRate === 5
                      ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                      : 'bg-purple-950 text-purple-400 border border-purple-800'
                  }`}
                  title={`Applied rate based on net piece value ₹${item.effectiveNetPricePerPiece}`}
                >
                  {item.appliedGSTRate}%
                </span>
              </div>

              {/* Line Total */}
              <div className="col-span-1 text-right font-mono font-bold text-slate-100">
                ₹{item.lineTotal.toLocaleString('en-IN')}
                {hasDiscount && (
                  <div className="text-[10px] text-amber-400 font-normal">
                    -₹{item.discountAmount}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="col-span-1 flex items-center justify-center gap-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenLineDiscount(index);
                  }}
                  className="p-1 text-slate-400 hover:text-indigo-400 rounded hover:bg-slate-800 cursor-pointer"
                  title="Line Discount / Qty (F3)"
                >
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeItem(index);
                  }}
                  className="p-1 text-slate-500 hover:text-red-400 rounded hover:bg-slate-800 cursor-pointer"
                  title="Remove Item"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
