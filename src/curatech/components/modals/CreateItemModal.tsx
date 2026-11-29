import React, { useState } from 'react';
import {
  X,
  Package,
  Sparkles,
  Barcode,
  Layers,
  MapPin,
  HelpCircle,
  Plus,
} from 'lucide-react';
import { useCuratechStore } from '../../store/curatechStore';

export const CreateItemModal: React.FC = () => {
  const isOpen = useCuratechStore((s) => s.isCreateItemModalOpen);
  const onClose = () => useCuratechStore.getState().setIsCreateItemModalOpen(false);
  const createItem = useCuratechStore((s) => s.createItem);
  const itemGroups = useCuratechStore((s) => s.itemGroups);
  const itemCategories = useCuratechStore((s) => s.itemCategories);
  const itemUnits = useCuratechStore((s) => s.itemUnits);
  const createItemGroup = useCuratechStore((s) => s.createItemGroup);
  const createItemCategory = useCuratechStore((s) => s.createItemCategory);

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [hsnSacCode, setHsnSacCode] = useState('6205');
  const [group, setGroup] = useState(itemGroups[0]?.name || 'Garments');
  const [category, setCategory] = useState(itemCategories[0]?.name || 'Mens Wear');
  const [unit, setUnit] = useState(itemUnits[0]?.symbol || 'PCS');
  const [sellingPrice, setSellingPrice] = useState('899');
  const [purchasePrice, setPurchasePrice] = useState('450');
  const [gstRate, setGstRate] = useState<number>(5);
  const [cessRate, setCessRate] = useState<number>(0);
  const [openingStock, setOpeningStock] = useState('50');
  const [minStockAlert, setMinStockAlert] = useState('10');
  const [warehouseLocation, setWarehouseLocation] = useState('Main Warehouse - Rack A');

  // Quick-add state for Group or Category
  const [newGroupPrompt, setNewGroupPrompt] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newCatPrompt, setNewCatPrompt] = useState(false);
  const [newCatName, setNewCatName] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  const handleGenerateSku = () => {
    const prefix = name ? name.slice(0, 3).toUpperCase() : 'SKU';
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    setSku(`${prefix}-${randomNum}`);
  };

  const handleAddGroup = () => {
    if (newGroupName.trim()) {
      createItemGroup(newGroupName.trim());
      setGroup(newGroupName.trim());
      setNewGroupName('');
      setNewGroupPrompt(false);
    }
  };

  const handleAddCat = () => {
    if (newCatName.trim()) {
      createItemCategory(newCatName.trim());
      setCategory(newCatName.trim());
      setNewCatName('');
      setNewCatPrompt(false);
    }
  };

  const validate = () => {
    const err: Record<string, string> = {};
    if (!name.trim()) err.name = 'Item Name is required';
    if (!sku.trim()) err.sku = 'SKU / Barcode is required';
    if (!hsnSacCode.trim()) err.hsnSacCode = 'HSN Code is required';
    if (!sellingPrice || isNaN(Number(sellingPrice)) || Number(sellingPrice) < 0) {
      err.sellingPrice = 'Enter valid selling price';
    }
    if (!purchasePrice || isNaN(Number(purchasePrice)) || Number(purchasePrice) < 0) {
      err.purchasePrice = 'Enter valid purchase price';
    }
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    createItem({
      name: name.trim(),
      sku: sku.trim().toUpperCase(),
      hsnSacCode: hsnSacCode.trim(),
      group,
      category,
      unit,
      sellingPrice: parseFloat(sellingPrice) || 0,
      purchasePrice: parseFloat(purchasePrice) || 0,
      gstRate: Number(gstRate),
      cessRate: Number(cessRate),
      openingStock: parseFloat(openingStock) || 0,
      currentStock: parseFloat(openingStock) || 0,
      minStockAlert: parseFloat(minStockAlert) || 0,
      warehouseLocation: warehouseLocation.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-2 sm:p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-2xl w-full max-w-3xl overflow-hidden border border-gray-200 flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200 bg-gray-50/70">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-md bg-[#EDF3FF] flex items-center justify-center text-[#1B59F8]">
              <Package size={18} />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">Create New Item</h2>
              <p className="text-xs text-gray-500">
                Register SKU, HSN/SAC, GST slab, pricing tiers, and opening stock
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-200/60 rounded-md transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto flex-1 p-4 sm:p-6 space-y-4 sm:space-y-6">
          {/* Row 1: Item Name & SKU */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Item Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors({ ...errors, name: '' });
                }}
                placeholder="e.g. Pure Cotton Oxford Formal Shirt"
                className={`w-full px-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-1 focus:ring-[#1B59F8] ${
                  errors.name ? 'border-red-400 bg-red-50/30' : 'border-gray-300'
                }`}
                autoFocus
              />
              {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-gray-700">
                  SKU / Barcode <span className="text-red-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={handleGenerateSku}
                  className="text-[11px] text-[#1B59F8] hover:underline flex items-center gap-0.5"
                >
                  <Sparkles size={11} /> Auto
                </button>
              </div>
              <div className="relative">
                <Barcode size={14} className="absolute left-3 top-2.5 text-gray-400" />
                <input
                  type="text"
                  value={sku}
                  onChange={(e) => {
                    setSku(e.target.value);
                    if (errors.sku) setErrors({ ...errors, sku: '' });
                  }}
                  placeholder="SHIRT-OXF-001"
                  className={`w-full pl-8 pr-3 py-2 text-sm uppercase font-mono border rounded-md focus:outline-none focus:ring-1 focus:ring-[#1B59F8] ${
                    errors.sku ? 'border-red-400 bg-red-50/30' : 'border-gray-300'
                  }`}
                />
              </div>
              {errors.sku && <p className="text-xs text-red-500 mt-1">{errors.sku}</p>}
            </div>
          </div>

          {/* Row 2: HSN/SAC, Unit, GST Slab */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-gray-700">
                  HSN / SAC Code <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-1">
                  {['6205', '5208', '6109'].map((hsn) => (
                    <button
                      key={hsn}
                      type="button"
                      onClick={() => setHsnSacCode(hsn)}
                      className="text-[10px] px-1 py-0.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded"
                    >
                      {hsn}
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="text"
                value={hsnSacCode}
                onChange={(e) => setHsnSacCode(e.target.value)}
                placeholder="6205"
                className="w-full px-3 py-2 text-sm font-mono border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#1B59F8]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Unit of Measure</label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-[#1B59F8]"
              >
                {itemUnits.map((u) => (
                  <option key={u.id} value={u.symbol}>
                    {u.symbol} - {u.name} ({u.formalName})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                GST Tax Rate (%)
              </label>
              <select
                value={gstRate}
                onChange={(e) => setGstRate(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-[#1B59F8]"
              >
                <option value={0}>0% (Exempted)</option>
                <option value={5}>5% (Apparel ≤ ₹1000 / Cotton)</option>
                <option value={12}>12% (Apparel &gt; ₹1000)</option>
                <option value={18}>18% (Synthetic / Standard)</option>
                <option value={28}>28% (Luxury items)</option>
              </select>
            </div>
          </div>

          {/* Row 3: Group & Category with quick add */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-gray-700">Item Group</label>
                <button
                  type="button"
                  onClick={() => setNewGroupPrompt(!newGroupPrompt)}
                  className="text-[11px] text-[#1B59F8] hover:underline flex items-center gap-0.5"
                >
                  <Plus size={11} /> New Group
                </button>
              </div>
              {newGroupPrompt ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    placeholder="New Group Name"
                    className="flex-1 px-3 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-[#1B59F8]"
                  />
                  <button
                    type="button"
                    onClick={handleAddGroup}
                    className="px-2.5 py-1.5 bg-[#1B59F8] text-white text-xs font-medium rounded hover:bg-blue-700"
                  >
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewGroupPrompt(false)}
                    className="px-2 py-1.5 text-gray-500 text-xs hover:bg-gray-100 rounded"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <select
                  value={group}
                  onChange={(e) => setGroup(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-[#1B59F8]"
                >
                  {itemGroups.map((g) => (
                    <option key={g.id} value={g.name}>
                      {g.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-gray-700">Item Category</label>
                <button
                  type="button"
                  onClick={() => setNewCatPrompt(!newCatPrompt)}
                  className="text-[11px] text-[#1B59F8] hover:underline flex items-center gap-0.5"
                >
                  <Plus size={11} /> New Category
                </button>
              </div>
              {newCatPrompt ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="New Category Name"
                    className="flex-1 px-3 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-[#1B59F8]"
                  />
                  <button
                    type="button"
                    onClick={handleAddCat}
                    className="px-2.5 py-1.5 bg-[#1B59F8] text-white text-xs font-medium rounded hover:bg-blue-700"
                  >
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewCatPrompt(false)}
                    className="px-2 py-1.5 text-gray-500 text-xs hover:bg-gray-100 rounded"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-[#1B59F8]"
                >
                  {itemCategories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* Row 4: Pricing */}
          <div className="bg-[#F8FAFC] border border-gray-200 rounded-md p-4 space-y-3">
            <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
              <Layers size={13} className="text-[#1B59F8]" /> Pricing & Valuation
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Selling Price (₹) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-sm text-gray-500">₹</span>
                  <input
                    type="number"
                    step="0.01"
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(e.target.value)}
                    className="w-full pl-7 pr-3 py-2 text-sm font-semibold border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#1B59F8]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Purchase Price (₹) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-sm text-gray-500">₹</span>
                  <input
                    type="number"
                    step="0.01"
                    value={purchasePrice}
                    onChange={(e) => setPurchasePrice(e.target.value)}
                    className="w-full pl-7 pr-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#1B59F8]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Cess (%)</label>
                <input
                  type="number"
                  value={cessRate}
                  onChange={(e) => setCessRate(Number(e.target.value))}
                  placeholder="0"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#1B59F8]"
                />
              </div>
            </div>
          </div>

          {/* Row 5: Inventory & Godown Mapping */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Opening Stock</label>
              <input
                type="number"
                value={openingStock}
                onChange={(e) => setOpeningStock(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#1B59F8]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Min Stock Alert Level
              </label>
              <input
                type="number"
                value={minStockAlert}
                onChange={(e) => setMinStockAlert(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#1B59F8]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Godown / Warehouse
              </label>
              <div className="relative">
                <MapPin size={14} className="absolute left-3 top-2.5 text-gray-400" />
                <input
                  type="text"
                  value={warehouseLocation}
                  onChange={(e) => setWarehouseLocation(e.target.value)}
                  placeholder="Godown A, Rack 04"
                  className="w-full pl-8 pr-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#1B59F8]"
                />
              </div>
            </div>
          </div>
        </form>

        {/* Modal Footer */}
        <div className="px-4 sm:px-6 py-3 bg-gray-50 border-t border-gray-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center text-xs text-gray-500 gap-1.5">
            <HelpCircle size={14} className="text-gray-400" />
            <span>Prices are exclusive of GST. Tax applies automatically on billing.</span>
          </div>
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="px-5 py-2 bg-[#1B59F8] text-white text-sm font-medium rounded-md hover:bg-blue-700 shadow-xs transition-colors flex items-center gap-1.5"
            >
              <Plus size={16} /> Save Item
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
