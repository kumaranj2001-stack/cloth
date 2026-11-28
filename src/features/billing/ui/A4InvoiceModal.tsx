import React from 'react';
import { X, Printer, Download } from 'lucide-react';
import { Invoice } from '../../../entities/invoice/model/types';
import { StoreProfile } from '../../../entities/store/model/types';

interface A4InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: Invoice;
  store: StoreProfile;
}

export const A4InvoiceModal: React.FC<A4InvoiceModalProps> = ({
  isOpen,
  onClose,
  invoice,
  store,
}) => {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-4xl bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[95vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-800 border-b border-slate-700">
          <div>
            <h3 className="font-bold text-slate-100 text-base">B2B Statutory GST Tax Invoice (A4 Format)</h3>
            <p className="text-xs text-slate-400">Client-rendered corporate invoice with full input tax credit validation</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print A4</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable A4 Document Sheet */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-950 flex justify-center">
          <div className="w-full max-w-[760px] bg-white text-slate-950 p-8 rounded shadow-2xl text-xs font-sans leading-normal select-text">
            {/* Top Title */}
            <div className="text-center pb-4 border-b-2 border-slate-900">
              <h1 className="text-xl font-black tracking-wide text-slate-900 uppercase">TAX INVOICE</h1>
              <p className="text-[10px] text-slate-500 font-semibold tracking-wider">
                Issued Under Section 31 of Central Goods and Services Tax Act, 2017
              </p>
            </div>

            {/* Seller & Buyer 2-Column Info */}
            <div className="grid grid-cols-2 gap-6 py-4 border-b border-slate-300">
              {/* Seller */}
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Seller Details</span>
                <h3 className="font-bold text-sm text-slate-900">{store.tradingName}</h3>
                <p className="text-slate-600 text-[11px]">{store.address}</p>
                <p className="text-slate-600 text-[11px]">Phone: {store.phone} | Email: {store.email}</p>
                <div className="pt-1 font-mono text-[11px]">
                  <strong>GSTIN:</strong> {store.gstin} &nbsp;|&nbsp; <strong>State Code:</strong> {store.stateCode} ({store.stateName})
                </div>
              </div>

              {/* Buyer & Invoice Meta */}
              <div className="space-y-1 text-right">
                <div className="text-xs">
                  <span>Invoice No: </span>
                  <strong className="font-mono text-sm text-slate-900">{invoice.invoiceNumber}</strong>
                </div>
                <div className="text-[11px] text-slate-600">
                  <span>Date of Issue: </span>
                  <strong>{new Date(invoice.createdAt).toLocaleDateString('en-IN')}</strong>
                </div>
                <div className="text-[11px] text-slate-600">
                  <span>POS Terminal: </span>
                  <strong>{invoice.counterId}</strong> &nbsp;|&nbsp; <span>Cashier: </span>
                  <strong>{invoice.cashierName}</strong>
                </div>

                <div className="pt-2 border-t border-slate-200 text-left">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Billed To (Buyer)</span>
                  <div className="font-bold text-slate-900">{invoice.customerName || 'Walk-in Retail Buyer'}</div>
                  {invoice.customerPhone && <div className="text-[11px] text-slate-600">Phone: {invoice.customerPhone}</div>}
                  {invoice.buyerGstin && (
                    <div className="font-mono text-[11px] text-indigo-900 font-bold">
                      Buyer GSTIN: {invoice.buyerGstin} (State: {invoice.buyerStateCode})
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Line Items Table */}
            <div className="py-4">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-slate-900 text-[10px] font-bold uppercase text-slate-700">
                    <th className="py-2 pr-2">#</th>
                    <th className="py-2 pr-4">Item Description</th>
                    <th className="py-2 text-center">HSN</th>
                    <th className="py-2 text-center">Qty</th>
                    <th className="py-2 text-right">Rate (₹)</th>
                    <th className="py-2 text-right">Taxable (₹)</th>
                    <th className="py-2 text-center">GST</th>
                    <th className="py-2 text-right">Total (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-[11px]">
                  {invoice.items.map((it, idx) => (
                    <tr key={it.id}>
                      <td className="py-2 text-slate-500 font-mono text-[10px]">{idx + 1}</td>
                      <td className="py-2 pr-4">
                        <strong className="text-slate-900">{it.variant.styleName}</strong>
                        <div className="text-[10px] text-slate-500">
                          {it.variant.sku} | Size: {it.variant.size} | Color: {it.variant.color} | Brand: {it.variant.brand}
                        </div>
                      </td>
                      <td className="py-2 text-center font-mono">{it.variant.hsnCode}</td>
                      <td className="py-2 text-center font-bold">{it.quantity}</td>
                      <td className="py-2 text-right font-mono">₹{it.unitSellingPrice.toFixed(2)}</td>
                      <td className="py-2 text-right font-mono">₹{it.taxableValue.toFixed(2)}</td>
                      <td className="py-2 text-center">
                        <span className="font-bold text-[10px] px-1 bg-slate-100 rounded">
                          {it.appliedGSTRate}%
                        </span>
                      </td>
                      <td className="py-2 text-right font-mono font-bold text-slate-900">
                        ₹{it.lineTotal.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Summary & Bank Info */}
            <div className="grid grid-cols-2 gap-6 pt-4 border-t-2 border-slate-900">
              {/* Bank Details & Terms */}
              <div className="space-y-2 text-[10px] text-slate-600">
                <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
                  <span className="font-bold text-slate-800 block mb-1">Company Bank Details:</span>
                  <div>Bank: HDFC Bank Limited (Lower Parel Branch)</div>
                  <div>Account No: 50200048192841</div>
                  <div>IFSC Code: HDFC0000042</div>
                </div>

                <div className="text-[9px] leading-tight">
                  <strong className="text-slate-800">Terms & Conditions:</strong>
                  <p>1. Goods once sold can be exchanged within 15 days with original tags intact.</p>
                  <p>2. Subject to Mumbai Jurisdiction only.</p>
                </div>
              </div>

              {/* Financial Totals */}
              <div className="space-y-1.5 text-right font-mono text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Gross Taxable Amount:</span>
                  <span>₹{invoice.taxableAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>CGST Total:</span>
                  <span>₹{invoice.cgstTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>SGST Total:</span>
                  <span>₹{invoice.sgstTotal.toFixed(2)}</span>
                </div>
                {invoice.igstTotal > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>IGST Total:</span>
                    <span>₹{invoice.igstTotal.toFixed(2)}</span>
                  </div>
                )}
                {invoice.roundOff !== 0 && (
                  <div className="flex justify-between text-slate-500 text-[11px]">
                    <span>Round-off:</span>
                    <span>{invoice.roundOff > 0 ? `+${invoice.roundOff}` : invoice.roundOff}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-base text-slate-950 border-t-2 border-slate-900 pt-1.5">
                  <span>Invoice Total:</span>
                  <span>₹{invoice.grandTotal.toLocaleString('en-IN')}.00</span>
                </div>
              </div>
            </div>

            {/* Signature Block */}
            <div className="pt-12 flex justify-between items-end text-[10px] text-slate-600">
              <div>
                <p>Electronic invoice generated by Quratech POS</p>
              </div>
              <div className="text-center">
                <div className="h-10 border-b border-slate-400 w-48 mb-1" />
                <span className="font-bold text-slate-800">Authorized Signatory</span>
                <p>For {store.tradingName}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
