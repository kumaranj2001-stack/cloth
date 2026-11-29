import React, { useState, useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import {
  Search,
  Plus,
  Tag,
  Package,
  Layers,
  Percent,
  CheckCircle,
  Building2,
  ShoppingBag,
} from 'lucide-react';
import { ApparelVariant, ApparelSize } from '../../../entities/apparel/model/types';
import { useRepositories } from '../../../shared/api/RepositoryContext';
import { useCartStore } from '../model/cartStore';
import { soundFx } from '../../../shared/lib/audioChime';

export interface ManualProductEntryBarHandle {
  focusInput: () => void;
}

interface ManualProductEntryBarProps {
  onItemAdded?: (variant: ApparelVariant, qty: number) => void;
}

const APPAREL_SIZES: ApparelSize[] = [
  'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL',
  '28', '30', '32', '34', '36', '38', '40', 'Free',
];

export const ManualProductEntryBar = forwardRef<ManualProductEntryBarHandle, ManualProductEntryBarProps>(
  ({ onItemAdded }, ref) => {
    const { variantRepo } = useRepositories();
    const addItem = useCartStore(state => state.addItem);

    // Form inputs state
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedVariant, setSelectedVariant] = useState<ApparelVariant | null>(null);
    const [size, setSize] = useState<ApparelSize>('M');
    const [quantity, setQuantity] = useState<number>(1);
    const [unitPrice, setUnitPrice] = useState<string>('');
    const [gstPercentage, setGstPercentage] = useState<number>(5);
    const [isWholesale, setIsWholesale] = useState(false);

    // Autocomplete dropdown state
    const [suggestions, setSuggestions] = useState<ApparelVariant[]>([]);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(0);
    const [allVariants, setAllVariants] = useState<ApparelVariant[]>([]);

    // Feedback state
    const [justAddedAlert, setJustAddedAlert] = useState<string | null>(null);

    // DOM references
    const searchInputRef = useRef<HTMLInputElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Expose focus method for F3 shortcut
    useImperativeHandle(ref, () => ({
      focusInput: () => {
        if (searchInputRef.current) {
          searchInputRef.current.focus();
          searchInputRef.current.select();
        }
      },
    }));

    // Preload catalog variants for fast instant client-side autocomplete
    useEffect(() => {
      let isMounted = true;
      variantRepo.getAllVariants().then(vars => {
        if (isMounted) setAllVariants(vars);
      });
      return () => {
        isMounted = false;
      };
    }, [variantRepo]);

    // Update suggestions as search query changes
    useEffect(() => {
      const q = searchQuery.trim().toLowerCase();
      if (!q) {
        setSuggestions([]);
        setIsDropdownOpen(false);
        return;
      }

      // Filter by style name, SKU, brand, barcode token, category, or size
      const matches = allVariants.filter(v =>
        v.styleName.toLowerCase().includes(q) ||
        v.sku.toLowerCase().includes(q) ||
        v.brand.toLowerCase().includes(q) ||
        v.qrCodeIdentifier.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q) ||
        v.color.toLowerCase().includes(q)
      );

      setSuggestions(matches.slice(0, 8));
      setIsDropdownOpen(matches.length > 0);
      setHighlightedIndex(0);
    }, [searchQuery, allVariants]);

    // Handle outside click to close autocomplete
    useEffect(() => {
      const handleClickOutside = (e: MouseEvent) => {
        if (
          dropdownRef.current &&
          !dropdownRef.current.contains(e.target as Node) &&
          searchInputRef.current &&
          !searchInputRef.current.contains(e.target as Node)
        ) {
          setIsDropdownOpen(false);
        }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Select a variant from autocomplete
    const handleSelectVariant = (variant: ApparelVariant) => {
      setSelectedVariant(variant);
      setSearchQuery(`${variant.styleName} (${variant.sku})`);
      setSize(variant.size);
      
      const price = isWholesale ? variant.wholesaleCostPrice || Math.round(variant.baseSellingPrice * 0.7) : variant.baseSellingPrice;
      setUnitPrice(String(price));

      // Calculate statutory GST rate: <= 2500 -> 5%, > 2500 -> 18%
      setGstPercentage(price <= 2500 ? 5 : 18);
      setIsDropdownOpen(false);

      // Focus quantity or unit price
      setTimeout(() => {
        searchInputRef.current?.blur();
      }, 50);
    };

    // Toggle Wholesale vs Retail pricing mode
    const handleToggleWholesale = (wholesale: boolean) => {
      setIsWholesale(wholesale);
      if (selectedVariant) {
        const nextPrice = wholesale
          ? selectedVariant.wholesaleCostPrice || Math.round(selectedVariant.baseSellingPrice * 0.7)
          : selectedVariant.baseSellingPrice;
        setUnitPrice(String(nextPrice));
        setGstPercentage(nextPrice <= 2500 ? 5 : 18);
      }
    };

    // Update unit price manually & auto-adjust suggested GST rate
    const handlePriceChange = (val: string) => {
      setUnitPrice(val);
      const num = parseFloat(val);
      if (!isNaN(num) && num > 0) {
        setGstPercentage(num <= 2500 ? 5 : 18);
      }
    };

    // Handle Add Item form submit
    const handleAddItem = (e?: React.FormEvent) => {
      if (e) e.preventDefault();

      const numPrice = parseFloat(unitPrice);
      if (isNaN(numPrice) || numPrice < 0) {
        soundFx.playErrorBeep();
        alert('Please enter a valid unit price.');
        return;
      }

      const qty = Math.max(1, quantity);

      // Determine or build variant
      let variantToAdd = selectedVariant;

      if (!variantToAdd) {
        // Cashier entered a custom item or code not strictly selected from list
        const trimmed = searchQuery.trim();
        if (!trimmed) {
          soundFx.playErrorBeep();
          alert('Please enter an item name or SKU code.');
          searchInputRef.current?.focus();
          return;
        }

        // Try to match directly by SKU or style name in allVariants
        const directMatch = allVariants.find(
          v => v.sku.toLowerCase() === trimmed.toLowerCase() ||
               v.styleName.toLowerCase() === trimmed.toLowerCase()
        );

        if (directMatch) {
          variantToAdd = directMatch;
        } else {
          // Construct on-the-fly custom garment variant
          const customSku = `CUSTOM-${Date.now().toString().slice(-6)}`;
          variantToAdd = {
            id: `CUST-${Date.now()}`,
            qrCodeIdentifier: `QT1:CUSTOM:${customSku}`,
            sku: customSku,
            parentStyleId: 'STY-CUSTOM',
            styleName: trimmed,
            brand: 'Generic / Custom',
            category: 'Apparel',
            hsnCode: '6205',
            size: size,
            color: 'Assorted',
            colorHex: '#94a3b8',
            fit: 'Regular',
            mrp: numPrice,
            baseSellingPrice: numPrice,
            wholesaleCostPrice: Math.round(numPrice * 0.7),
            stockOnHand: 999,
            reorderLevel: 5,
            taxInclusive: true,
            updatedAt: new Date().toISOString(),
          };
        }
      }

      // Add to active cart via Zustand
      addItem(variantToAdd, {
        quantity: qty,
        unitPrice: numPrice,
        appliedGSTRate: gstPercentage,
        size: size,
        mrp: variantToAdd.mrp || numPrice,
      });

      soundFx.playSuccessBeep();

      // Fire callback if provided
      if (onItemAdded) {
        onItemAdded(variantToAdd, qty);
      }

      // Trigger brief success notification
      setJustAddedAlert(`✓ Added ${qty}x ${variantToAdd.styleName} (${size})`);
      setTimeout(() => setJustAddedAlert(null), 2200);

      // Reset entry fields for the next fast scan/type
      setSearchQuery('');
      setSelectedVariant(null);
      setUnitPrice('');
      setQuantity(1);
      setGstPercentage(5);

      // Refocus search input for keyboard-only high-velocity billing
      setTimeout(() => {
        if (searchInputRef.current) {
          searchInputRef.current.focus();
        }
      }, 50);
    };

    // Keyboard navigation within autocomplete input
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (!isDropdownOpen || suggestions.length === 0) {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleAddItem();
        }
        return;
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setHighlightedIndex(prev => (prev + 1) % suggestions.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setHighlightedIndex(prev => (prev - 1 + suggestions.length) % suggestions.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (suggestions[highlightedIndex]) {
          handleSelectVariant(suggestions[highlightedIndex]);
        } else {
          handleAddItem();
        }
      } else if (e.key === 'Escape') {
        setIsDropdownOpen(false);
      }
    };

    return (
      <div className="bg-white border-b border-slate-200/90 shadow-xs select-none">
        {/* Top Control Bar: Title & Retail/Wholesale Segment */}
        <div className="px-4 py-2 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 tracking-wide uppercase">
              <Package className="w-3.5 h-3.5 text-indigo-600" />
              <span>Fast Product Entry</span>
            </div>
            <span className="text-[11px] font-mono bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded border border-indigo-200/80 font-medium">
              F3 Shortcut
            </span>
            {justAddedAlert && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 animate-fadeIn">
                <CheckCircle className="w-3 h-3 text-emerald-600" />
                {justAddedAlert}
              </span>
            )}
          </div>

          {/* Wholesale (B2B) vs Retail (B2C) Segmented Toggle */}
          <div className="flex items-center gap-1 bg-slate-200/70 p-0.5 rounded-lg text-xs font-semibold">
            <button
              type="button"
              onClick={() => handleToggleWholesale(false)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                !isWholesale
                  ? 'bg-white text-indigo-700 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShoppingBag className="w-3 h-3" />
              <span>Retail (B2C)</span>
            </button>
            <button
              type="button"
              onClick={() => handleToggleWholesale(true)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                isWholesale
                  ? 'bg-indigo-600 text-white shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building2 className="w-3 h-3" />
              <span>Wholesale (B2B)</span>
            </button>
          </div>
        </div>

        {/* Input Controls Grid */}
        <form onSubmit={handleAddItem} className="p-3">
          <div className="grid grid-cols-12 gap-2.5 items-end">
            {/* 1. Item Name / Code with Autocomplete */}
            <div className="col-span-12 sm:col-span-4 lg:col-span-4 relative">
              <label className="block text-[11px] font-semibold text-slate-700 mb-1 flex items-center justify-between">
                <span>Item Name / Barcode / SKU</span>
                <span className="text-[10px] text-slate-400 font-mono">Press F3</span>
              </label>
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Type name, SKU, or scan barcode..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  onFocus={() => {
                    if (suggestions.length > 0) setIsDropdownOpen(true);
                  }}
                  className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 focus:border-indigo-500 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-medium"
                />
              </div>

              {/* Autocomplete Dropdown */}
              {isDropdownOpen && suggestions.length > 0 && (
                <div
                  ref={dropdownRef}
                  className="absolute left-0 top-full mt-1 w-full sm:w-[380px] bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden divide-y divide-slate-100 max-h-72 overflow-y-auto"
                >
                  <div className="px-3 py-1.5 bg-slate-50 text-[10px] font-semibold text-slate-500 uppercase tracking-wider flex justify-between">
                    <span>Catalog Matches ({suggestions.length})</span>
                    <span>Use ↑↓ and Enter</span>
                  </div>
                  {suggestions.map((variant, idx) => {
                    const isSelected = idx === highlightedIndex;
                    const price = isWholesale
                      ? variant.wholesaleCostPrice || Math.round(variant.baseSellingPrice * 0.7)
                      : variant.baseSellingPrice;

                    return (
                      <div
                        key={variant.id}
                        onMouseEnter={() => setHighlightedIndex(idx)}
                        onClick={() => handleSelectVariant(variant)}
                        className={`p-2.5 text-xs cursor-pointer transition-colors flex items-center justify-between ${
                          isSelected ? 'bg-indigo-50/80 text-indigo-950' : 'hover:bg-slate-50 text-slate-800'
                        }`}
                      >
                        <div className="flex-1 pr-2">
                          <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                            <span>{variant.styleName}</span>
                            <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-1 py-0.2 rounded border border-slate-200">
                              {variant.sku}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500">
                            <span>{variant.brand}</span>
                            <span>•</span>
                            <span>Size: <strong>{variant.size}</strong></span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <span
                                className="w-2 h-2 rounded-full inline-block border border-slate-300"
                                style={{ backgroundColor: variant.colorHex }}
                              />
                              {variant.color}
                            </span>
                            <span>•</span>
                            <span className={variant.stockOnHand > 0 ? 'text-emerald-600' : 'text-amber-600'}>
                              Stock: {variant.stockOnHand}
                            </span>
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="font-mono font-bold text-slate-900">
                            ₹{price}
                          </div>
                          <span className="text-[10px] text-slate-400">
                            {isWholesale ? 'Wholesale' : `MRP ₹${variant.mrp}`}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 2. Size Variants */}
            <div className="col-span-6 sm:col-span-2 lg:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <Layers className="w-3 h-3 text-slate-400" />
                <span>Size</span>
              </label>
              <select
                value={size}
                onChange={e => setSize(e.target.value as ApparelSize)}
                className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 focus:border-indigo-500 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
              >
                {APPAREL_SIZES.map(s => (
                  <option key={s} value={s}>
                    Size {s}
                  </option>
                ))}
              </select>
            </div>

            {/* 3. Quantity */}
            <div className="col-span-6 sm:col-span-2 lg:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-700 mb-1 flex items-center justify-between">
                <span>Quantity</span>
                {isWholesale && (
                  <span className="text-[10px] text-indigo-600 font-bold">Bulk Pack</span>
                )}
              </label>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                  className="w-7 h-7 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg flex items-center justify-center font-bold text-xs border border-slate-300 cursor-pointer"
                >
                  -
                </button>
                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={e => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-12 text-center bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 focus:border-indigo-500 rounded-lg py-1 text-xs text-slate-900 font-bold font-mono focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setQuantity(prev => prev + 1)}
                  className="w-7 h-7 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg flex items-center justify-center font-bold text-xs border border-slate-300 cursor-pointer"
                >
                  +
                </button>
                {isWholesale && (
                  <button
                    type="button"
                    onClick={() => setQuantity(prev => prev + 6)}
                    className="px-1.5 h-7 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-[10px] font-bold border border-indigo-200 cursor-pointer"
                    title="Add half dozen (+6)"
                  >
                    +6
                  </button>
                )}
              </div>
            </div>

            {/* 4. Unit Price (₹) */}
            <div className="col-span-6 sm:col-span-2 lg:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <Tag className="w-3 h-3 text-slate-400" />
                <span>Unit Rate (₹)</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder={isWholesale ? 'Wholesale' : 'Retail MRP'}
                value={unitPrice}
                onChange={e => handlePriceChange(e.target.value)}
                className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 focus:border-indigo-500 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            {/* 5. GST Percentage */}
            <div className="col-span-6 sm:col-span-1 lg:col-span-1">
              <label className="block text-[11px] font-semibold text-slate-700 mb-1 flex items-center gap-0.5">
                <Percent className="w-3 h-3 text-slate-400" />
                <span>GST%</span>
              </label>
              <select
                value={gstPercentage}
                onChange={e => setGstPercentage(parseInt(e.target.value, 10))}
                className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 focus:border-indigo-500 rounded-lg px-1.5 py-1.5 text-xs text-slate-900 font-mono font-bold focus:outline-none cursor-pointer"
              >
                <option value="5">5%</option>
                <option value="18">18%</option>
                <option value="12">12%</option>
                <option value="0">0%</option>
              </select>
            </div>

            {/* 6. Add Item Action Button */}
            <div className="col-span-12 sm:col-span-1 lg:col-span-1">
              <button
                type="submit"
                className="w-full h-8 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1 shadow-xs transition-all cursor-pointer"
                title="Add Item (or press Enter)"
              >
                <Plus className="w-3.5 h-3.5 stroke-[3]" />
                <span className="hidden sm:inline">Add</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    );
  }
);
