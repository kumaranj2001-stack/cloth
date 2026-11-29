import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Package, Check, AlertTriangle } from 'lucide-react';
import { ApparelVariant } from '../../../entities/apparel/model/types';
import { useRepositories } from '../../../shared/api/RepositoryContext';

interface ManualSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectVariant: (variant: ApparelVariant) => void;
  initialQuery?: string;
  isDamagedTagFlow?: boolean;
}

export const ManualSearchModal: React.FC<ManualSearchModalProps> = ({
  isOpen,
  onClose,
  onSelectVariant,
  initialQuery = '',
  isDamagedTagFlow = false,
}) => {
  const { variantRepo } = useRepositories();
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<ApparelVariant[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery(initialQuery);
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
      search(initialQuery);
    }
  }, [isOpen, initialQuery]);

  const search = async (q: string) => {
    const res = await variantRepo.searchVariants(q);
    setResults(res);
    setSelectedIndex(0);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % Math.max(1, results.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + results.length) % Math.max(1, results.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results[selectedIndex]) {
        onSelectVariant(results[selectedIndex]);
        onClose();
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-slate-50 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
              <Search className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-sm">
                {isDamagedTagFlow ? 'Damaged / Unrecognized Tag - Manual Lookup' : 'Global Apparel Catalog Search (F2)'}
              </h3>
              <p className="text-[11px] text-slate-500">
                Type style name, SKU, color, size, or HSN code. Use ↑ ↓ and Enter to select.
              </p>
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

        {isDamagedTagFlow && (
          <div className="bg-amber-50 border-b border-amber-200 px-5 py-2 flex items-center gap-2 text-xs text-amber-800 font-medium">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>The scanned barcode could not be recognized. Select the matching garment below to add to cart.</span>
          </div>
        )}

        {/* Search input */}
        <div className="p-4 border-b border-slate-200 bg-white">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              ref={inputRef}
              type="text"
              placeholder="Search by product name, SKU, brand, color, size (e.g. Oxford, Louis, Navy, 32)..."
              value={query}
              onChange={e => {
                setQuery(e.target.value);
                search(e.target.value);
              }}
              onKeyDown={handleKeyDown}
              className="w-full bg-slate-50 border border-slate-300 focus:border-indigo-500 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1.5 divide-y divide-slate-100 bg-white">
          {results.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-sm flex flex-col items-center gap-2">
              <Package className="w-8 h-8 text-slate-300" />
              <span>No matching apparel items found in catalog.</span>
            </div>
          ) : (
            results.map((variant, idx) => {
              const isSelected = idx === selectedIndex;
              const isLowStock = variant.stockOnHand <= 0;
              const gstSlab = variant.baseSellingPrice <= 2500 ? 5 : 18;

              return (
                <div
                  key={variant.id}
                  onClick={() => {
                    onSelectVariant(variant);
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`p-3 rounded-xl cursor-pointer transition-colors flex items-center justify-between ${
                    isSelected ? 'bg-indigo-50/80 border border-indigo-200' : 'hover:bg-slate-50 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-4 h-4 rounded-full border border-slate-300 shrink-0"
                      style={{ backgroundColor: variant.colorHex }}
                      title={variant.color}
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">{variant.styleName}</span>
                        <span className="text-xs text-indigo-700 font-mono bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-200">
                          {variant.sku}
                        </span>
                        <span className="text-[11px] text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded border border-slate-200">
                          HSN: {variant.hsnCode}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 flex gap-3">
                        <span>Brand: <strong className="text-slate-700">{variant.brand}</strong></span>
                        <span>Size: <strong className="text-slate-800">{variant.size}</strong></span>
                        <span>Color: <strong className="text-slate-800">{variant.color}</strong></span>
                        <span>Fit: <strong className="text-slate-800">{variant.fit}</strong></span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-mono font-bold text-slate-900 text-base">
                      ₹{variant.baseSellingPrice.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[10px] text-slate-500 flex items-center justify-end gap-1.5 mt-0.5">
                      <span className="bg-slate-100 text-slate-700 px-1 rounded">
                        GST: {gstSlab}%
                      </span>
                      <span className={isLowStock ? 'text-amber-600 font-semibold' : 'text-emerald-600 font-semibold'}>
                        Stock: {variant.stockOnHand}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer info */}
        <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>Found {results.length} styles</span>
          <span>Press Enter to select</span>
        </div>
      </div>
    </div>
  );
};
