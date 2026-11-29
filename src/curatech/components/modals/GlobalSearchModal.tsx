import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  X,
  Users,
  Package,
  FileText,
  Tag,
  ArrowRight,
  Hash,
} from 'lucide-react';
import { useCuratechStore } from '../../store/curatechStore';

export const GlobalSearchModal: React.FC = () => {
  const isOpen = useCuratechStore((s) => s.isGlobalSearchOpen);
  const onClose = () => useCuratechStore.getState().setIsGlobalSearchOpen(false);
  const setActiveRoute = useCuratechStore((s) => s.setActiveRoute);

  const rawCustomers = useCuratechStore((s) => s.customers);
  const rawItems = useCuratechStore((s) => s.items);
  const rawOrders = useCuratechStore((s) => s.salesOrders);
  const activeCompanyId = useCuratechStore((s) => s.activeCompanyId);

  const customers = useMemo(
    () => rawCustomers.filter((c) => c.companyId === activeCompanyId),
    [rawCustomers, activeCompanyId]
  );
  const items = useMemo(
    () => rawItems.filter((it) => it.companyId === activeCompanyId),
    [rawItems, activeCompanyId]
  );
  const salesOrders = useMemo(
    () => rawOrders.filter((so) => so.companyId === activeCompanyId),
    [rawOrders, activeCompanyId]
  );

  const [query, setQuery] = useState('');

  // Close on Esc
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        customers: customers.slice(0, 3),
        items: items.slice(0, 3),
        orders: salesOrders.slice(0, 3),
      };
    }

    const matchedCustomers = customers.filter(
      (c) =>
        c.account.toLowerCase().includes(q) ||
        c.mobileNo.includes(q) ||
        c.city.toLowerCase().includes(q) ||
        (c.gstin && c.gstin.toLowerCase().includes(q))
    );

    const matchedItems = items.filter(
      (it) =>
        it.name.toLowerCase().includes(q) ||
        it.sku.toLowerCase().includes(q) ||
        it.hsnSacCode.includes(q) ||
        it.group.toLowerCase().includes(q)
    );

    const matchedOrders = salesOrders.filter(
      (o) =>
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        (o.referenceNo && o.referenceNo.toLowerCase().includes(q))
    );

    return {
      customers: matchedCustomers,
      items: matchedItems,
      orders: matchedOrders,
    };
  }, [query, customers, items, salesOrders]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black/40 backdrop-blur-xs p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden border border-gray-200 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-gray-200 bg-white">
          <Search size={20} className="text-[#1B59F8] mr-3 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search parties, items, SKUs, HSN codes, sales orders, vouchers..."
            className="w-full text-base bg-transparent text-gray-800 placeholder-gray-400 focus:outline-none"
            autoFocus
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 text-gray-400 hover:text-gray-600 rounded-md"
            >
              <X size={16} />
            </button>
          )}
          <kbd className="hidden sm:inline-block ml-2 px-2 py-0.5 text-[11px] font-mono text-gray-400 bg-gray-100 rounded border border-gray-200">
            ESC to close
          </kbd>
        </div>

        {/* Results Area */}
        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-4">
          {/* Customers Group */}
          {results.customers.length > 0 && (
            <div>
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2 px-2">
                <span className="flex items-center gap-1.5">
                  <Users size={12} className="text-[#1B59F8]" /> Parties & Customers
                </span>
                <span>{results.customers.length} results</span>
              </div>
              <div className="space-y-1">
                {results.customers.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => {
                      setActiveRoute('customer');
                      onClose();
                    }}
                    className="flex items-center justify-between p-2.5 rounded-lg hover:bg-[#EDF3FF] cursor-pointer group transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-full bg-blue-50 text-[#1B59F8] flex items-center justify-center font-bold text-xs">
                        {c.account.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900 group-hover:text-[#1B59F8]">
                          {c.account}
                        </div>
                        <div className="text-xs text-gray-500 flex items-center gap-2">
                          <span>{c.underGroup}</span>
                          <span>•</span>
                          <span>{c.city || c.state}</span>
                          {c.mobileNo !== '-' && (
                            <>
                              <span>•</span>
                              <span>{c.mobileNo}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-semibold text-gray-700">
                        ₹{c.closingBalance.toFixed(2)} {c.closingBalanceType}
                      </span>
                      <ArrowRight size={14} className="text-gray-400 group-hover:text-[#1B59F8]" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Items / SKU Group */}
          {results.items.length > 0 && (
            <div>
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2 px-2">
                <span className="flex items-center gap-1.5">
                  <Package size={12} className="text-green-600" /> Items & Products
                </span>
                <span>{results.items.length} results</span>
              </div>
              <div className="space-y-1">
                {results.items.map((it) => (
                  <div
                    key={it.id}
                    onClick={() => {
                      setActiveRoute('item-master');
                      onClose();
                    }}
                    className="flex items-center justify-between p-2.5 rounded-lg hover:bg-green-50 cursor-pointer group transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-lg bg-green-100 text-green-700 flex items-center justify-center font-mono text-xs">
                        <Tag size={15} />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900 group-hover:text-green-700">
                          {it.name}
                        </div>
                        <div className="text-xs text-gray-500 flex items-center gap-2 font-mono">
                          <span className="text-blue-600 font-semibold">{it.sku}</span>
                          <span>•</span>
                          <span>HSN: {it.hsnSacCode}</span>
                          <span>•</span>
                          <span>GST: {it.gstRate}%</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-semibold text-gray-900">
                        ₹{it.sellingPrice.toFixed(2)}
                      </span>
                      <span className="text-[11px] text-gray-500">
                        ({it.currentStock} {it.unit})
                      </span>
                      <ArrowRight size={14} className="text-gray-400 group-hover:text-green-700" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Sales Orders */}
          {results.orders.length > 0 && (
            <div>
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2 px-2">
                <span className="flex items-center gap-1.5">
                  <FileText size={12} className="text-amber-600" /> Sales Orders & Vouchers
                </span>
                <span>{results.orders.length} results</span>
              </div>
              <div className="space-y-1">
                {results.orders.map((so) => (
                  <div
                    key={so.id}
                    onClick={() => {
                      setActiveRoute('sales-order');
                      onClose();
                    }}
                    className="flex items-center justify-between p-2.5 rounded-lg hover:bg-amber-50 cursor-pointer group transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center font-mono text-xs">
                        <Hash size={15} />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900 group-hover:text-amber-700">
                          {so.orderNumber} — {so.customerName}
                        </div>
                        <div className="text-xs text-gray-500 flex items-center gap-2">
                          <span>{so.orderDate}</span>
                          <span>•</span>
                          <span className="text-amber-600 font-medium">{so.status}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-semibold text-gray-900">
                        ₹{so.grandTotal.toFixed(2)}
                      </span>
                      <ArrowRight size={14} className="text-gray-400 group-hover:text-amber-700" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {results.customers.length === 0 &&
            results.items.length === 0 &&
            results.orders.length === 0 && (
              <div className="py-12 text-center text-gray-400">
                <Search size={32} className="mx-auto mb-2 text-gray-300" />
                <p className="text-sm">No records matching &ldquo;{query}&rdquo;</p>
                <p className="text-xs text-gray-400 mt-1">
                  Try searching for SKU &ldquo;SHIRT&rdquo;, party &ldquo;Cash&rdquo;, or HSN &ldquo;6205&rdquo;
                </p>
              </div>
            )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 bg-gray-50 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-3">
            <span>Navigation:</span>
            <span className="flex items-center gap-1 font-mono text-[11px] bg-gray-200/70 px-1.5 py-0.5 rounded">
              ↑↓ Navigate
            </span>
            <span className="flex items-center gap-1 font-mono text-[11px] bg-gray-200/70 px-1.5 py-0.5 rounded">
              ↵ Select
            </span>
          </div>
          <span className="text-gray-400">Curatech Quick Finder</span>
        </div>
      </div>
    </div>
  );
};
