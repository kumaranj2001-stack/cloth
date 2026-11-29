import React, { useState, useMemo } from 'react';
import {
  Package,
  Plus,
  Search,
  Filter,
  Download,
  Barcode,
  MoreVertical,
  Edit2,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Printer,
  ChevronDown,
} from 'lucide-react';
import { useCuratechStore } from '../../store/curatechStore';
import { ItemMasterRecord } from '../../types/erpTypes';

export const ItemMasterView: React.FC = () => {
  const rawItems = useCuratechStore((s) => s.items);
  const activeCompanyId = useCuratechStore((s) => s.activeCompanyId);
  const items = useMemo(
    () => rawItems.filter((it) => it.companyId === activeCompanyId),
    [rawItems, activeCompanyId]
  );
  const itemGroups = useCuratechStore((s) => s.itemGroups);
  const itemCategories = useCuratechStore((s) => s.itemCategories);
  const setIsCreateItemModalOpen = useCuratechStore((s) => s.setIsCreateItemModalOpen);
  const deleteItem = useCuratechStore((s) => s.deleteItem);

  const [search, setSearch] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [stockStatusFilter, setStockStatusFilter] = useState<'All' | 'in_stock' | 'low_stock' | 'out_of_stock'>('All');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  const filteredItems = useMemo(() => {
    return items.filter((it) => {
      if (selectedGroup !== 'All' && it.group !== selectedGroup) return false;
      if (selectedCategory !== 'All' && it.category !== selectedCategory) return false;
      if (stockStatusFilter === 'low_stock' && it.currentStock > it.minStockAlert) return false;
      if (stockStatusFilter === 'out_of_stock' && it.currentStock > 0) return false;
      if (stockStatusFilter === 'in_stock' && it.currentStock <= 0) return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        const matches =
          it.name.toLowerCase().includes(q) ||
          it.sku.toLowerCase().includes(q) ||
          it.hsnSacCode.includes(q) ||
          it.group.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [items, selectedGroup, selectedCategory, stockStatusFilter, search]);

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(filteredItems.map((i) => i.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleToggleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleExport = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      ['Item Name,SKU,HSN,Group,Category,Unit,Selling Price,Purchase Price,GST %,Stock,Godown']
        .concat(
          filteredItems.map(
            (i) =>
              `"${i.name}","${i.sku}","${i.hsnSacCode}","${i.group}","${i.category}","${i.unit}",${i.sellingPrice},${i.purchasePrice},${i.gstRate},${i.currentStock},"${i.warehouseLocation || ''}"`
          )
        )
        .join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `curatech_items_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-white">
      {/* Top Header Bar */}
      <div className="px-3 sm:px-6 py-2.5 sm:py-3.5 border-b border-gray-200 flex flex-wrap items-center justify-between gap-2.5 shrink-0 bg-white">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <Package size={18} className="text-[#1B59F8]" />
            <h1 className="text-base font-bold text-gray-900">Item Master</h1>
          </div>
          <span className="text-gray-300">|</span>
          <span className="text-xs text-gray-500 font-medium">
            {items.length} Registered Products
          </span>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            onClick={() => window.print()}
            className="px-3 py-1.5 border border-gray-300 text-gray-700 text-xs font-medium rounded-md hover:bg-gray-50 flex items-center gap-1.5 transition-colors"
          >
            <Printer size={13} /> Print Barcodes
          </button>
          <button
            onClick={handleExport}
            className="px-3 py-1.5 border border-gray-300 text-gray-700 text-xs font-medium rounded-md hover:bg-gray-50 flex items-center gap-1.5 transition-colors"
          >
            <Download size={13} /> Export Excel
          </button>
          <button
            onClick={() => setIsCreateItemModalOpen(true)}
            className="px-4 py-1.5 bg-[#1B59F8] text-white text-xs font-semibold rounded-md hover:bg-blue-700 shadow-xs flex items-center gap-1.5 transition-colors"
          >
            <Plus size={15} /> Create Item
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="px-6 py-2.5 bg-gray-50/70 border-b border-gray-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2 flex-1 max-w-md">
          <div className="relative w-full">
            <Search size={14} className="absolute left-3 top-2.5 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by SKU, product name, HSN code, group..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#1B59F8]"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Group Filter */}
          <select
            value={selectedGroup}
            onChange={(e) => setSelectedGroup(e.target.value)}
            className="px-2.5 py-1.5 text-xs bg-white border border-gray-300 rounded-md focus:outline-none text-gray-700"
          >
            <option value="All">All Groups</option>
            {itemGroups.map((g) => (
              <option key={g.id} value={g.name}>
                {g.name}
              </option>
            ))}
          </select>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-2.5 py-1.5 text-xs bg-white border border-gray-300 rounded-md focus:outline-none text-gray-700"
          >
            <option value="All">All Categories</option>
            {itemCategories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          {/* Stock Filter */}
          <select
            value={stockStatusFilter}
            onChange={(e) => setStockStatusFilter(e.target.value as any)}
            className="px-2.5 py-1.5 text-xs bg-white border border-gray-300 rounded-md focus:outline-none text-gray-700"
          >
            <option value="All">All Stock Levels</option>
            <option value="in_stock">In Stock (&gt; 0)</option>
            <option value="low_stock">Low Stock (≤ Safety)</option>
            <option value="out_of_stock">Out of Stock (0)</option>
          </select>

          {(search || selectedGroup !== 'All' || selectedCategory !== 'All' || stockStatusFilter !== 'All') && (
            <button
              onClick={() => {
                setSearch('');
                setSelectedGroup('All');
                setSelectedCategory('All');
                setStockStatusFilter('All');
              }}
              className="p-1.5 text-gray-500 hover:text-gray-800 text-xs flex items-center gap-1"
              title="Reset Filters"
            >
              <RefreshCw size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Main Table View */}
      <div className="flex-1 overflow-auto">
        <table className="w-full min-w-[850px] text-left text-xs border-collapse">
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-gray-200 text-gray-600 font-semibold sticky top-0 z-10">
              <th className="py-2.5 px-4 w-10">
                <input
                  type="checkbox"
                  checked={selectedIds.length > 0 && selectedIds.length === filteredItems.length}
                  onChange={(e) => handleSelectAll(e.target.checked)}
                  className="rounded text-[#1B59F8] focus:ring-0"
                />
              </th>
              <th className="py-2.5 px-4">Item Details & SKU</th>
              <th className="py-2.5 px-3">HSN/SAC</th>
              <th className="py-2.5 px-3">Group / Category</th>
              <th className="py-2.5 px-3">Unit</th>
              <th className="py-2.5 px-3 text-right">Selling Price</th>
              <th className="py-2.5 px-3 text-right">Purchase Price</th>
              <th className="py-2.5 px-3 text-center">GST Slab</th>
              <th className="py-2.5 px-4 text-center">Stock Level</th>
              <th className="py-2.5 px-3">Godown</th>
              <th className="py-2.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredItems.map((it) => {
              const isSelected = selectedIds.includes(it.id);
              const isLowStock = it.currentStock <= it.minStockAlert;

              return (
                <tr
                  key={it.id}
                  className={`hover:bg-[#F9FAFB] transition-colors ${
                    isSelected ? 'bg-blue-50/40' : ''
                  }`}
                >
                  <td className="py-3 px-4">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggleSelect(it.id)}
                      className="rounded text-[#1B59F8] focus:ring-0"
                    />
                  </td>

                  <td className="py-3 px-4">
                    <div className="font-semibold text-gray-900">{it.name}</div>
                    <div className="flex items-center gap-2 mt-0.5 text-[11px] text-gray-500">
                      <span className="font-mono text-blue-600 bg-blue-50 px-1.5 py-0.2 rounded font-medium">
                        {it.sku}
                      </span>
                      <Barcode size={13} className="text-gray-400" />
                    </div>
                  </td>

                  <td className="py-3 px-3 font-mono text-gray-700">{it.hsnSacCode}</td>

                  <td className="py-3 px-3">
                    <div className="text-gray-900 font-medium">{it.group}</div>
                    <div className="text-[11px] text-gray-400">{it.category}</div>
                  </td>

                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 bg-gray-100 rounded text-gray-700 text-[11px] font-mono">
                      {it.unit}
                    </span>
                  </td>

                  <td className="py-3 px-3 text-right font-bold text-gray-900">
                    ₹{it.sellingPrice.toFixed(2)}
                  </td>

                  <td className="py-3 px-3 text-right text-gray-600">
                    ₹{it.purchasePrice.toFixed(2)}
                  </td>

                  <td className="py-3 px-3 text-center">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-[#1B59F8]">
                      {it.gstRate}%
                    </span>
                  </td>

                  <td className="py-3 px-4 text-center">
                    <div className="inline-flex items-center gap-1.5">
                      <span
                        className={`font-bold ${
                          isLowStock ? 'text-red-600' : 'text-gray-800'
                        }`}
                      >
                        {it.currentStock} {it.unit}
                      </span>
                      {isLowStock && (
                        <span title="Low stock safety alert">
                          <AlertTriangle size={13} className="text-amber-500 shrink-0" />
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="py-3 px-3 text-gray-600 text-[11px]">
                    {it.warehouseLocation || 'Main Godown'}
                  </td>

                  <td className="py-3 px-4 text-right relative">
                    <div className="flex items-center justify-end space-x-1">
                      <button
                        onClick={() => deleteItem(it.id)}
                        title="Delete Item"
                        className="p-1 text-gray-400 hover:text-red-600 rounded transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filteredItems.length === 0 && (
          <div className="py-16 text-center text-gray-400">
            <Package size={36} className="mx-auto mb-2 text-gray-300" />
            <p className="text-sm font-medium text-gray-600">No items found</p>
            <p className="text-xs text-gray-400 mt-1">
              Adjust search keywords or click &ldquo;+ Create Item&rdquo; to add a product
            </p>
          </div>
        )}
      </div>

      {/* Footer bar */}
      <div className="px-6 py-2.5 bg-gray-50 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500 shrink-0">
        <div>
          Showing 1 - {filteredItems.length} of {items.length} Records
        </div>
        <div className="font-mono text-[11px] text-gray-400">
          SHORTCUTS: <span className="text-gray-700 font-semibold">ALT + N</span> Create Item • <span className="text-gray-700 font-semibold">ALT + S</span> Search
        </div>
      </div>
    </div>
  );
};
