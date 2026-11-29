import React, { useState, useMemo } from 'react';
import { X, Plus, Trash2, ShoppingCart, CheckCircle, Calculator, Building, AlertCircle } from 'lucide-react';
import { useCuratechStore } from '../../store/curatechStore';
import { SalesOrderItem, SalesOrderStatus } from '../../types/erpTypes';

export const CreateSalesOrderModal: React.FC = () => {
  const isCreateSalesOrderModalOpen = useCuratechStore((s) => s.isCreateSalesOrderModalOpen);
  const setIsCreateSalesOrderModalOpen = useCuratechStore((s) => s.setIsCreateSalesOrderModalOpen);
  const createSalesOrder = useCuratechStore((s) => s.createSalesOrder);
  const companies = useCuratechStore((s) => s.companies);
  const activeCompanyId = useCuratechStore((s) => s.activeCompanyId);
  const rawCustomers = useCuratechStore((s) => s.customers);
  const rawItems = useCuratechStore((s) => s.items);
  const activeFinancialYearId = useCuratechStore((s) => s.activeFinancialYearId);

  const activeCompany = useMemo(
    () => companies.find((c) => c.id === activeCompanyId) || companies[0],
    [companies, activeCompanyId]
  );

  const customers = useMemo(
    () => rawCustomers.filter((c) => c.companyId === activeCompanyId),
    [rawCustomers, activeCompanyId]
  );

  const availableItems = useMemo(
    () => rawItems.filter((it) => it.companyId === activeCompanyId),
    [rawItems, activeCompanyId]
  );

  const [customerId, setCustomerId] = useState(customers[1]?.id || customers[0]?.id || '');
  const [orderDate, setOrderDate] = useState(new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10)
  );
  const [placeOfSupply, setPlaceOfSupply] = useState(activeCompany.state || 'TAMIL NADU');
  const [orderStatus, setOrderStatus] = useState<SalesOrderStatus>('Confirmed');
  const [notes, setNotes] = useState('Goods once dispatched cannot be returned after 7 days.');
  const [formError, setFormError] = useState<string | null>(null);

  // Line items state
  const [items, setItems] = useState<SalesOrderItem[]>([
    {
      id: `line-${Date.now()}-1`,
      itemId: availableItems[0]?.id || 'itm-1',
      itemName: availableItems[0]?.name || 'Pure Giza Cotton Shirt',
      hsnCode: availableItems[0]?.hsnSacCode || '6205',
      quantity: 10,
      unit: availableItems[0]?.unit || 'Pcs',
      rate: availableItems[0]?.sellingPrice || 1850,
      discountPercent: 0,
      taxableAmount: 18500,
      gstRate: availableItems[0]?.gstRate || 5,
      cgstAmount: 462.5,
      sgstAmount: 462.5,
      igstAmount: 0,
      totalAmount: 19425,
    },
  ]);

  if (!isCreateSalesOrderModalOpen) return null;

  const selectedCustomer = customers.find((c) => c.id === customerId);
  const isIntraState = placeOfSupply === activeCompany.state;

  // Recalculate line item taxes
  const updateLineItem = (index: number, changes: Partial<SalesOrderItem>) => {
    const next = [...items];
    const current = { ...next[index], ...changes };

    const gross = current.quantity * current.rate;
    const discountAmount = (gross * current.discountPercent) / 100;
    const taxable = Math.max(0, gross - discountAmount);

    let cgst = 0;
    let sgst = 0;
    let igst = 0;

    const totalTax = (taxable * current.gstRate) / 100;
    if (isIntraState) {
      cgst = Math.round((totalTax / 2) * 100) / 100;
      sgst = Math.round((totalTax - cgst) * 100) / 100;
    } else {
      igst = Math.round(totalTax * 100) / 100;
    }

    const total = Math.round((taxable + totalTax) * 100) / 100;

    next[index] = {
      ...current,
      taxableAmount: Math.round(taxable * 100) / 100,
      cgstAmount: cgst,
      sgstAmount: sgst,
      igstAmount: igst,
      totalAmount: total,
    };

    setItems(next);
  };

  const handleSelectItem = (index: number, itemId: string) => {
    const itm = availableItems.find((i) => i.id === itemId);
    if (!itm) return;
    updateLineItem(index, {
      itemId: itm.id,
      itemName: itm.name,
      hsnCode: itm.hsnSacCode,
      rate: itm.sellingPrice,
      unit: itm.unit,
      gstRate: itm.gstRate,
    });
  };

  const addLineItem = () => {
    const defaultItm = availableItems[items.length % availableItems.length] || availableItems[0];
    const gross = 5 * (defaultItm?.sellingPrice || 1000);
    const tax = (gross * (defaultItm?.gstRate || 5)) / 100;

    setItems([
      ...items,
      {
        id: `line-${Date.now()}-${items.length}`,
        itemId: defaultItm?.id || 'itm-1',
        itemName: defaultItm?.name || 'Garment Item',
        hsnCode: defaultItm?.hsnSacCode || '6205',
        quantity: 5,
        unit: defaultItm?.unit || 'Pcs',
        rate: defaultItm?.sellingPrice || 1000,
        discountPercent: 0,
        taxableAmount: gross,
        gstRate: defaultItm?.gstRate || 5,
        cgstAmount: isIntraState ? tax / 2 : 0,
        sgstAmount: isIntraState ? tax / 2 : 0,
        igstAmount: isIntraState ? 0 : tax,
        totalAmount: gross + tax,
      },
    ]);
  };

  const removeLineItem = (index: number) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  // Totals calculations
  const subtotal = items.reduce((acc, it) => acc + it.quantity * it.rate, 0);
  const taxableAmount = items.reduce((acc, it) => acc + it.taxableAmount, 0);
  const cgstTotal = items.reduce((acc, it) => acc + it.cgstAmount, 0);
  const sgstTotal = items.reduce((acc, it) => acc + it.sgstAmount, 0);
  const igstTotal = items.reduce((acc, it) => acc + it.igstAmount, 0);
  const rawGrandTotal = taxableAmount + cgstTotal + sgstTotal + igstTotal;
  const grandTotal = Math.round(rawGrandTotal);
  const roundOff = Math.round((grandTotal - rawGrandTotal) * 100) / 100;

  const handleSave = () => {
    if (!selectedCustomer) {
      setFormError('Please select a customer for this sales order.');
      return;
    }
    if (items.length === 0) {
      setFormError('Order must have at least one line item.');
      return;
    }

    const orderNo = `SO-2026-${Math.floor(100 + Math.random() * 900)}`;

    createSalesOrder({
      orderNumber: orderNo,
      orderDate,
      dueDate,
      customerId: selectedCustomer.id,
      customerName: selectedCustomer.account,
      customerGstin: selectedCustomer.gstin,
      billingAddress: selectedCustomer.address,
      shippingAddress: selectedCustomer.address,
      stateOfSupply: placeOfSupply,
      items,
      subtotal,
      taxableAmount,
      cgstTotal,
      sgstTotal,
      igstTotal,
      roundOff,
      grandTotal,
      status: orderStatus,
      termsConditions: notes,
    });

    setIsCreateSalesOrderModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-modal">
      <div className="w-full max-w-5xl bg-white border border-[#E5E7EB] rounded-2xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-[#E5E7EB] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#1B59F8] border border-blue-200 flex items-center justify-center font-bold">
              <ShoppingCart className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-[17px] font-bold text-slate-900 tracking-tight">
                Create Sales Order
              </h2>
              <p className="text-xs text-slate-500">
                Workspace: {activeCompany.name} • FY {activeFinancialYearId}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsCreateSalesOrderModalOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
          {formError && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Customer & Order Dates Row */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-50/70 p-4 rounded-xl border border-slate-200">
            <div className="md:col-span-2">
              <label className="block text-slate-700 font-bold mb-1">
                Customer Account <span className="text-red-500">*</span>
              </label>
              <select
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="w-full bg-white border border-slate-300 focus:border-[#1B59F8] rounded-lg p-2 text-slate-900 font-semibold focus:outline-none"
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.account} ({c.city}, {c.state})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">
                Order Date
              </label>
              <input
                type="date"
                value={orderDate}
                onChange={(e) => setOrderDate(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-lg p-2 font-mono text-slate-900 font-semibold"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-lg p-2 font-mono text-slate-900 font-semibold"
              />
            </div>
          </div>

          {/* Place of Supply & Billing Address Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-slate-700 font-bold mb-1">
                Place of Supply (State)
              </label>
              <select
                value={placeOfSupply}
                onChange={(e) => setPlaceOfSupply(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-900 font-semibold"
              >
                <option value="TAMIL NADU">TAMIL NADU (Intra-state CGST + SGST)</option>
                <option value="KARNATAKA">KARNATAKA (Inter-state IGST)</option>
                <option value="MAHARASHTRA">MAHARASHTRA (Inter-state IGST)</option>
                <option value="GUJARAT">GUJARAT (Inter-state IGST)</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-slate-700 font-bold mb-1">
                Billing & Shipping Address
              </label>
              <input
                type="text"
                readOnly
                value={selectedCustomer ? `${selectedCustomer.address}, ${selectedCustomer.city} - ${selectedCustomer.pincode}` : ''}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-600"
              />
            </div>
          </div>

          {/* Line Items Table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
            <div className="bg-slate-100/80 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
              <span className="font-bold text-slate-800 text-xs">
                Order Items & GST Calculation
              </span>
              <span className="text-[11px] font-mono text-slate-500">
                {isIntraState ? 'CGST (50%) + SGST (50%)' : 'IGST (100%)'}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 uppercase text-[10px] font-bold border-b border-slate-200">
                    <th className="py-2.5 px-3">Item Details</th>
                    <th className="py-2.5 px-2">HSN</th>
                    <th className="py-2.5 px-2 text-center">Qty</th>
                    <th className="py-2.5 px-2 text-right">Rate (₹)</th>
                    <th className="py-2.5 px-2 text-right">Taxable</th>
                    <th className="py-2.5 px-2 text-center">GST%</th>
                    <th className="py-2.5 px-3 text-right">Total (₹)</th>
                    <th className="py-2.5 px-2 text-center w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((line, idx) => (
                    <tr key={line.id} className="hover:bg-slate-50/60">
                      <td className="py-2 px-3 min-w-[200px]">
                        <select
                          value={line.itemId}
                          onChange={(e) => handleSelectItem(idx, e.target.value)}
                          className="w-full bg-slate-50 border border-slate-300 rounded p-1.5 font-bold text-slate-900"
                        >
                          {availableItems.map((ai) => (
                            <option key={ai.id} value={ai.id}>
                              {ai.name} ({ai.sku})
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="py-2 px-2 text-slate-500 font-mono">
                        {line.hsnCode}
                      </td>

                      <td className="py-2 px-2 text-center">
                        <input
                          type="number"
                          min="1"
                          value={line.quantity}
                          onChange={(e) =>
                            updateLineItem(idx, {
                              quantity: Math.max(1, Number(e.target.value)),
                            })
                          }
                          className="w-16 bg-white border border-slate-300 rounded text-center p-1 font-bold font-mono text-slate-900"
                        />
                      </td>

                      <td className="py-2 px-2 text-right">
                        <input
                          type="number"
                          min="0"
                          value={line.rate}
                          onChange={(e) =>
                            updateLineItem(idx, {
                              rate: Math.max(0, Number(e.target.value)),
                            })
                          }
                          className="w-20 bg-white border border-slate-300 rounded text-right p-1 font-mono font-bold text-slate-900"
                        />
                      </td>

                      <td className="py-2 px-2 text-right font-mono font-semibold text-slate-700">
                        ₹{line.taxableAmount.toLocaleString('en-IN')}
                      </td>

                      <td className="py-2 px-2 text-center">
                        <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-mono font-bold text-[11px] border border-slate-200">
                          {line.gstRate}%
                        </span>
                      </td>

                      <td className="py-2 px-3 text-right font-mono font-bold text-slate-900 text-xs">
                        ₹{line.totalAmount.toLocaleString('en-IN')}
                      </td>

                      <td className="py-2 px-2 text-center">
                        <button
                          type="button"
                          onClick={() => removeLineItem(idx)}
                          disabled={items.length <= 1}
                          className="text-slate-400 hover:text-red-600 disabled:opacity-20 cursor-pointer p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-2.5 bg-slate-50 border-t border-slate-200">
              <button
                type="button"
                onClick={addLineItem}
                className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-[#1B59F8] font-bold text-xs flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Add Item Row</span>
              </button>
            </div>
          </div>

          {/* Financial Calculation Summary & Notes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div>
              <label className="block text-slate-700 font-bold mb-1">
                Terms & Delivery Conditions
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-slate-800"
              />
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
              <div className="flex justify-between text-slate-600">
                <span>Items Subtotal</span>
                <span className="font-mono font-semibold text-slate-800">
                  ₹{subtotal.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex justify-between text-slate-600">
                <span>Taxable Amount</span>
                <span className="font-mono font-semibold text-slate-800">
                  ₹{taxableAmount.toLocaleString('en-IN')}
                </span>
              </div>

              {isIntraState ? (
                <>
                  <div className="flex justify-between text-slate-500 text-[11px]">
                    <span>CGST Total</span>
                    <span className="font-mono">₹{cgstTotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-slate-500 text-[11px]">
                    <span>SGST Total</span>
                    <span className="font-mono">₹{sgstTotal.toLocaleString('en-IN')}</span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between text-slate-500 text-[11px]">
                  <span>IGST Total</span>
                  <span className="font-mono">₹{igstTotal.toLocaleString('en-IN')}</span>
                </div>
              )}

              <div className="flex justify-between text-slate-500 text-[11px]">
                <span>Round Off</span>
                <span className="font-mono">{roundOff >= 0 ? `+₹${roundOff}` : `-₹${Math.abs(roundOff)}`}</span>
              </div>

              <div className="pt-2 border-t border-slate-300 flex justify-between items-center font-bold text-slate-900 text-sm">
                <span>Total Amount Payable</span>
                <span className="text-base text-[#1B59F8] font-mono font-black">
                  ₹{grandTotal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-3 bg-slate-50 border-t border-[#E5E7EB] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-slate-500 text-xs">Status:</span>
            <select
              value={orderStatus}
              onChange={(e) => setOrderStatus(e.target.value as SalesOrderStatus)}
              className="bg-white border border-slate-300 rounded-md px-2 py-1 text-xs font-bold text-slate-800"
            >
              <option value="Confirmed">Confirmed</option>
              <option value="Draft">Draft</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsCreateSalesOrderModalOpen(false)}
              className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded-lg font-bold text-xs cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 bg-[#1B59F8] hover:bg-[#1546C4] text-white rounded-lg font-bold text-xs cursor-pointer transition-colors shadow-xs shadow-blue-500/20"
            >
              Save Sales Order
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
