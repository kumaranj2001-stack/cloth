import React, { useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { X, Printer, FileText } from 'lucide-react';
import { Invoice } from '../../../entities/invoice/model/types';
import { StoreProfile } from '../../../entities/store/model/types';

interface ThermalReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: Invoice;
  store: StoreProfile;
  onOpenA4?: () => void;
}

export const ThermalReceiptModal: React.FC<ThermalReceiptModalProps> = ({
  isOpen,
  onClose,
  invoice,
  store,
  onOpenA4,
}) => {
  const qrCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!isOpen || !qrCanvasRef.current) return;
    // Embed return & size exchange token: QT1:<storePrefix>:INV:<invoiceNumber>
    const qrPayload = `QT1:${store.invoicePrefix}:INV:${invoice.invoiceNumber}`;
    QRCode.toCanvas(qrCanvasRef.current, qrPayload, {
      width: 120,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    });
  }, [isOpen, invoice, store]);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  // Group items by HSN for statutory tax breakdown
  const hsnGroups: Record<string, { taxable: number; cgst: number; sgst: number; igst: number; totalTax: number; rate: number }> = {};
  invoice.items.forEach(it => {
    const code = it.variant.hsnCode || '6205';
    if (!hsnGroups[code]) {
      hsnGroups[code] = { taxable: 0, cgst: 0, sgst: 0, igst: 0, totalTax: 0, rate: it.appliedGSTRate };
    }
    hsnGroups[code].taxable += it.taxableValue;
    hsnGroups[code].cgst += it.cgst;
    hsnGroups[code].sgst += it.sgst;
    hsnGroups[code].igst += it.igst;
    hsnGroups[code].totalTax += it.totalTax;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-slate-800 border-b border-slate-700">
          <div className="flex items-center gap-2">
            <Printer className="w-4 h-4 text-emerald-400" />
            <h3 className="font-semibold text-slate-100 text-sm">ESC/POS Thermal Receipt (80mm)</h3>
          </div>
          <div className="flex items-center gap-2">
            {onOpenA4 && (
              <button
                type="button"
                onClick={onOpenA4}
                className="px-2.5 py-1 bg-slate-700 hover:bg-slate-600 text-indigo-300 rounded text-xs flex items-center gap-1 font-medium cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>A4 Tax Invoice</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Receipt Preview (Receipt paper styling) */}
        <div className="flex-1 overflow-y-auto p-4 bg-slate-950 flex justify-center">
          <div
            id="thermal-receipt-print-area"
            className="w-full max-w-[320px] bg-white text-slate-950 p-4 font-mono text-[11px] shadow-lg leading-tight select-text"
          >
            {/* Store Header */}
            <div className="text-center pb-2 border-b border-dashed border-slate-400 space-y-0.5">
              <h2 className="text-sm font-bold tracking-tight uppercase">{store.tradingName}</h2>
              <p className="text-[10px]">{store.address}</p>
              <p className="text-[10px]">Phone: {store.phone}</p>
              <p className="text-[10px] font-bold">GSTIN: {store.gstin} (State: {store.stateCode})</p>
            </div>

            {/* Bill Info */}
            <div className="py-2 border-b border-dashed border-slate-400 space-y-0.5 text-[10px]">
              <div className="flex justify-between">
                <span>INVOICE: <strong>{invoice.invoiceNumber}</strong></span>
                <span>POS: {invoice.counterId}</span>
              </div>
              <div className="flex justify-between">
                <span>DATE: {new Date(invoice.createdAt).toLocaleDateString('en-IN')} {new Date(invoice.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
                <span>CASHIER: {invoice.cashierName.split(' ')[0]}</span>
              </div>
              {invoice.customerPhone && (
                <div className="flex justify-between">
                  <span>CUSTOMER: {invoice.customerName || 'Walk-in'}</span>
                  <span>TEL: {invoice.customerPhone}</span>
                </div>
              )}
              {invoice.buyerGstin && (
                <div className="font-bold text-slate-900">
                  BUYER GSTIN: {invoice.buyerGstin}
                </div>
              )}
            </div>

            {/* Items Table */}
            <div className="py-2 border-b border-dashed border-slate-400">
              <div className="grid grid-cols-12 font-bold pb-1 text-[10px]">
                <span className="col-span-6">ITEM / SKU</span>
                <span className="col-span-2 text-right">QTY</span>
                <span className="col-span-2 text-right">RATE</span>
                <span className="col-span-2 text-right">AMT</span>
              </div>

              {invoice.items.map(it => (
                <div key={it.id} className="py-0.5 text-[10px]">
                  <div className="font-bold text-slate-900">{it.variant.styleName}</div>
                  <div className="grid grid-cols-12 text-slate-700">
                    <span className="col-span-6 text-[9px]">{it.variant.sku} ({it.variant.size}/{it.variant.color})</span>
                    <span className="col-span-2 text-right">{it.quantity}</span>
                    <span className="col-span-2 text-right">₹{it.unitSellingPrice}</span>
                    <span className="col-span-2 text-right font-bold text-slate-900">₹{it.lineTotal}</span>
                  </div>
                  {it.discountAmount > 0 && (
                    <div className="text-[9px] text-slate-600 pl-1">
                      Line Disc: -₹{it.discountAmount} (Net per pc: ₹{it.effectiveNetPricePerPiece} | GST {it.appliedGSTRate}%)
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="py-2 border-b border-dashed border-slate-400 space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>₹{invoice.subtotal.toFixed(2)}</span>
              </div>
              {invoice.itemDiscountsTotal > 0 && (
                <div className="flex justify-between">
                  <span>Item Discounts:</span>
                  <span>-₹{invoice.itemDiscountsTotal.toFixed(2)}</span>
                </div>
              )}
              {invoice.billDiscount && (
                <div className="flex justify-between">
                  <span>Bill Discount ({invoice.billDiscount.value}{invoice.billDiscount.type === 'percent' ? '%' : '₹'}):</span>
                  <span>-₹{invoice.billDiscount.amount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Net Taxable Value:</span>
                <span>₹{invoice.taxableAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Total GST Tax:</span>
                <span>₹{invoice.totalTax.toFixed(2)}</span>
              </div>
              {invoice.roundOff !== 0 && (
                <div className="flex justify-between text-[10px]">
                  <span>Round-off:</span>
                  <span>{invoice.roundOff > 0 ? `+${invoice.roundOff}` : invoice.roundOff}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-sm border-t border-slate-900 pt-1">
                <span>GRAND TOTAL:</span>
                <span>₹{invoice.grandTotal.toLocaleString('en-IN')}.00</span>
              </div>
            </div>

            {/* HSN-wise Statutory Summary */}
            <div className="py-2 border-b border-dashed border-slate-400 text-[9px] space-y-0.5">
              <div className="font-bold text-center">HSN STATUTORY TAX BREAKDOWN</div>
              <div className="grid grid-cols-5 font-bold pt-1">
                <span>HSN</span>
                <span className="text-right">TAXABLE</span>
                <span className="text-right">CGST</span>
                <span className="text-right">SGST</span>
                <span className="text-right">TOTAL</span>
              </div>
              {Object.entries(hsnGroups).map(([hsn, data]) => (
                <div key={hsn} className="grid grid-cols-5">
                  <span>{hsn} ({data.rate}%)</span>
                  <span className="text-right">₹{data.taxable.toFixed(1)}</span>
                  <span className="text-right">₹{data.cgst.toFixed(1)}</span>
                  <span className="text-right">₹{data.sgst.toFixed(1)}</span>
                  <span className="text-right font-bold">₹{data.totalTax.toFixed(1)}</span>
                </div>
              ))}
            </div>

            {/* Payment Tender details */}
            <div className="py-2 border-b border-dashed border-slate-400 text-[10px] space-y-0.5">
              <div className="font-bold">PAYMENT DETAILS:</div>
              {invoice.payments.map((p, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>{p.method} {p.reference ? `(${p.reference})` : ''}:</span>
                  <span>₹{p.amount.toFixed(2)}</span>
                </div>
              ))}
            </div>

            {/* Exchange QR Code & Footer */}
            <div className="pt-3 text-center flex flex-col items-center">
              <canvas ref={qrCanvasRef} className="w-24 h-24 mb-1" />
              <p className="text-[9px] font-bold">SCAN RECEIPT FOR SIZE EXCHANGE</p>
              <p className="text-[8px] text-slate-600 mt-1 max-w-[260px] leading-snug">
                {store.receiptFooter}
              </p>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="p-4 bg-slate-800 border-t border-slate-700 flex justify-between items-center">
          <span className="text-xs text-slate-400">Silent ESC/POS print ready</span>
          <button
            type="button"
            onClick={handlePrint}
            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer shadow-lg"
          >
            <Printer className="w-4 h-4" />
            <span>Print Receipt</span>
          </button>
        </div>
      </div>
    </div>
  );
};
