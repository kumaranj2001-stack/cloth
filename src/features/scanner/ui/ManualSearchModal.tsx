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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-slate-800 border-b border-slate-700">
          <div className="flex items-center gap-2.5">
            <Search className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="font-semibold text-slate-100 text-sm">
                {isDamagedTagFlow ? 'Damaged / Unrecognized Tag - Manual Lookup' : 'Global Apparel Catalog Search (F2)'}
              </h3>
              <p className="text-[11px] text-slate-400">
                Type style name, SKU, color, size, or HSN code. Use ↑ ↓ and Enter to select.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isDamagedTagFlow && (
          <div className="bg-amber-500/10 border-b border-amber-500/20 px-5 py-2 flex items-center gap-2 text-xs text-amber-300">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>The scanned barcode could not be recognized. Select the matching garment below to add to cart.</span>
          </div>
        )}

        {/* Search input */}
        <div className="p-4 border-b border-slate-800 bg-slate-900/50">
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
              className="w-full bg-slate-800 border border-slate-700 focus:border-indigo-500 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1.5 divide-y divide-slate-800/40">
          {results.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm flex flex-col items-center gap-2">
              <Package className="w-8 h-8 text-slate-600" />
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
                  className={`p-3 rounded-lg cursor-pointer transition-colors flex items-center justify-between ${
                    isSelected ? 'bg-indigo-600/20 border border-indigo-500/50' : 'hover:bg-slate-800/60 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-4 h-4 rounded-full border border-slate-600 shrink-0"
                      style={{ backgroundColor: variant.colorHex }}
                      title={variant.color}
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-100 text-sm">{variant.styleName}</span>
                        <span className="text-xs text-indigo-300 font-mono bg-indigo-950/60 px-1.5 py-0.5 rounded border border-indigo-800">
                          {variant.sku}
                        </span>
                        <span className="text-[11px] text-slate-400 bg-slate-800 px-1.5 py-0.2 rounded">
                          HSN: {variant.hsnCode}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5 flex gap-3">
                        <span>Brand: <strong className="text-slate-300">{variant.brand}</strong></span>
                        <span>Size: <strong className="text-slate-200">{variant.size}</strong></span>
                        <span>Color: <strong className="text-slate-200">{variant.color}</strong></span>
                        <span>Fit: <strong className="text-slate-200">{variant.fit}</strong></span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right flex items-center gap-4">
                    <div>
                      <div className="text-base font-bold text-slate-100">
                        ₹{variant.baseSellingPrice.toLocaleString('en-IN')}
                      </div>
                      <div className="text-[11px] text-slate-400 flex items-center justify-end gap-1.5">
                        <span className={`px-1 py-0.2 rounded font-medium ${gstSlab === 5 ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-purple-950 text-purple-400 border border-purple-800'}`}>
                          GST {gstSlab}%
                        </span>
                        <span>MRP: ₹{variant.mrp}</span>
                      </div>
                    </div>

                    <div className="w-20 text-center">
                      <span className={`text-xs px-2 py-0.5 rounded font-medium inline-block ${
                        isLowStock
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : 'bg-slate-800 text-slate-300'
                      }`}>
                        {variant.stockOnHand} in stock
                      </span>
                    </div>

                    {isSelected && (
                      <div className="text-indigo-400">
                        <Check className="w-5 h-5" />
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-5 py-2.5 bg-slate-800/80 border-t border-slate-700 flex justify-between items-center text-[11px] text-slate-400">
          <span>Press <strong>Enter</strong> to Add to Cart | <strong>Esc</strong> to Cancel</span>
          <span>{results.length} garments matched</span>
        </div>
      </div>
    </div>
  );
};
