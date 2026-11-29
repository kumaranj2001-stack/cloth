import React from 'react';
import { Trash2, AlertTriangle, ArrowUpDown, ShoppingBag } from 'lucide-react';
import { useCartStore } from '../model/cartStore';
import { ManualProductEntryBar, ManualProductEntryBarHandle } from './ManualProductEntryBar';
import { ApparelVariant } from '../../../entities/apparel/model/types';

interface CartTableProps {
  onOpenLineDiscount: (index: number) => void;
  entryBarRef?: React.RefObject<ManualProductEntryBarHandle | null>;
  onItemAdded?: (variant: ApparelVariant, qty: number) => void;
}

export const CartTable: React.FC<CartTableProps> = ({
  onOpenLineDiscount,
  entryBarRef,
  onItemAdded,
}) => {
  const items = useCartStore(state => state.items);
  const selectedItemIndex = useCartStore(state => state.selectedItemIndex);
  const lastAddedVariantId = useCartStore(state => state.lastAddedVariantId);
  const updateQuantity = useCartStore(state => state.updateQuantity);
  const removeItem = useCartStore(state => state.removeItem);
  const setSelectedIndex = useCartStore(state => state.setSelectedIndex);

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-white border-r border-slate-200/90 select-none">
      {/* 1. Prominent Manual Product Entry Bar Directly Above Cart Area */}
      <ManualProductEntryBar ref={entryBarRef} onItemAdded={onItemAdded} />

      {/* 2. Cart Content: Empty State vs Items List */}
      {items.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-slate-50/40">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center mb-4 text-indigo-600 shadow-xs">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h3 className="text-slate-800 font-bold text-base mb-1">
            Active Cart is Empty
          </h3>
          <p className="text-slate-500 text-xs max-w-md mb-6 leading-relaxed">
            Use the entry bar above to type an item name/code (<kbd className="bg-white text-indigo-600 px-1.5 py-0.5 rounded border border-slate-200 font-mono text-[11px] font-bold shadow-2xs">F3</kbd>), scan with USB/Bluetooth scanner, or activate live camera scanning.
          </p>

          <div className="grid grid-cols-2 gap-2.5 text-left max-w-md w-full bg-white p-4 rounded-xl border border-slate-200/90 shadow-xs text-xs text-slate-600">
            <div className="flex items-center gap-1.5">
              <kbd className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded border border-slate-200 font-mono font-bold text-[10px]">F3</kbd>
              <span>Focus Product Entry Bar</span>
            </div>
            <div className="flex items-center gap-1.5">
              <kbd className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded border border-slate-200 font-mono font-bold text-[10px]">F1</kbd>
              <span>Clear / New Bill</span>
            </div>
            <div className="flex items-center gap-1.5">
              <kbd className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded border border-slate-200 font-mono font-bold text-[10px]">F2</kbd>
              <span>Full Apparel Search</span>
            </div>
            <div className="flex items-center gap-1.5">
              <kbd className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded border border-slate-200 font-mono font-bold text-[10px]">F4/F5</kbd>
              <span>Park / Resume Bill</span>
            </div>
            <div className="flex items-center gap-1.5">
              <kbd className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded border border-slate-200 font-mono font-bold text-[10px]">F8</kbd>
              <span>Bill Markdown Discount</span>
            </div>
            <div className="flex items-center gap-1.5">
              <kbd className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded border border-slate-200 font-mono font-bold text-[10px]">F9/F10</kbd>
              <span>Split Tender / Settle</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Table Header */}
          <div className="grid grid-cols-12 bg-slate-50 border-b border-slate-200 px-3 py-2 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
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
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 bg-white">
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
                      ? 'bg-indigo-50/70 border-l-3 border-indigo-600'
                      : 'hover:bg-slate-50/80 border-l-3 border-transparent'
                  }`}
                >
                  {/* Item Index */}
                  <div className="col-span-1 text-center text-slate-400 font-mono text-[11px]">
                    {items.length - index}
                  </div>

                  {/* Garment Details */}
                  <div className="col-span-4 pr-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold text-slate-900">{item.variant.styleName}</span>
                      <span className="text-[10px] font-mono bg-slate-100 text-slate-700 px-1 py-0.2 rounded border border-slate-200">
                        {item.variant.sku}
                      </span>
                      {isNegativeStock && (
                        <span className="inline-flex items-center gap-0.5 text-[9px] font-medium bg-amber-50 text-amber-700 px-1 rounded border border-amber-200">
                          <AlertTriangle className="w-2.5 h-2.5 text-amber-500" /> Low Stock ({item.variant.stockOnHand})
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500">
                      <span className="text-slate-700 font-medium">{item.variant.brand}</span>
                      <span>•</span>
                      <span>Size: <strong className="text-slate-800">{item.variant.size}</strong></span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <span
                          className="w-2 h-2 rounded-full inline-block border border-slate-300"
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
                  <div className="col-span-1 text-right text-slate-900 font-bold font-mono">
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
                      className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-sm cursor-pointer border border-slate-300 transition-colors"
                    >
                      -
                    </button>
                    <span className="w-8 text-center font-bold font-mono text-slate-900 text-sm">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateQuantity(index, item.quantity + 1);
                      }}
                      className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-sm cursor-pointer border border-slate-300 transition-colors"
                    >
                      +
                    </button>
                  </div>

                  {/* Statutory GST Badge */}
                  <div className="col-span-1 text-center">
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded font-mono ${
                        item.appliedGSTRate === 5
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-purple-50 text-purple-700 border border-purple-200'
                      }`}
                      title={`Applied rate based on net piece value ₹${item.effectiveNetPricePerPiece}`}
                    >
                      {item.appliedGSTRate}%
                    </span>
                  </div>

                  {/* Line Total */}
                  <div className="col-span-1 text-right font-mono font-bold text-slate-900">
                    ₹{item.lineTotal.toLocaleString('en-IN')}
                    {hasDiscount && (
                      <div className="text-[10px] text-amber-600 font-normal">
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
                      className="p-1 text-slate-400 hover:text-indigo-600 rounded-md hover:bg-slate-100 cursor-pointer transition-colors"
                      title="Line Discount / Qty"
                    >
                      <ArrowUpDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeItem(index);
                      }}
                      className="p-1 text-slate-400 hover:text-red-600 rounded-md hover:bg-slate-100 cursor-pointer transition-colors"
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
      )}
    </div>
  );
};
