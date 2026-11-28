import React, { useState, useRef, useEffect } from 'react';
import QRCode from 'qrcode';
import { X, RefreshCw, AlertCircle, CheckCircle2, Ticket, Printer } from 'lucide-react';
import { useRepositories } from '../../../shared/api/RepositoryContext';
import { Invoice } from '../../../entities/invoice/model/types';
import { ApparelVariant } from '../../../entities/apparel/model/types';
import { StoreCreditNote } from '../../../entities/exchange/model/types';
import { StoreProfile, UserProfile } from '../../../entities/store/model/types';
import { soundFx } from '../../../shared/lib/audioChime';

interface ExchangeModalProps {
  isOpen: boolean;
  onClose: () => void;
  store: StoreProfile;
  currentUser: UserProfile;
}

export const ExchangeModal: React.FC<ExchangeModalProps> = ({
  isOpen,
  onClose,
  store,
  currentUser,
}) => {
  const { invoiceRepo, variantRepo, inventoryRepo, customerRepo } = useRepositories();

  const [invoiceQuery, setInvoiceQuery] = useState('');
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Return selection
  const [selectedReturnItemId, setSelectedReturnItemId] = useState<string | null>(null);
  const [returnReason, setReturnReason] = useState<'wrong_size' | 'fabric_defect' | 'color_mismatch' | 'customer_choice'>('wrong_size');

  // Replacement selection
  const [replacementSkuQuery, setReplacementSkuQuery] = useState('');
  const [replacementVariant, setReplacementVariant] = useState<ApparelVariant | null>(null);

  // Issued Credit Note state
  const [issuedCreditNote, setIssuedCreditNote] = useState<StoreCreditNote | null>(null);
  const qrCreditCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!issuedCreditNote || !qrCreditCanvasRef.current) return;
    QRCode.toCanvas(qrCreditCanvasRef.current, issuedCreditNote.qrCode, {
      width: 140,
      margin: 1,
    });
  }, [issuedCreditNote]);

  if (!isOpen) return null;

  const handleLookupInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoiceQuery.trim()) return;

    setErrorMsg(null);
    const hit = await invoiceRepo.getInvoiceByNumber(invoiceQuery.trim());
    if (!hit) {
      setErrorMsg(`Invoice #${invoiceQuery.trim()} not found.`);
      return;
    }

    // Check exchange window
    const daysSince = Math.floor(
      (Date.now() - new Date(hit.createdAt).getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysSince > store.exchangeWindowDays) {
      setErrorMsg(
        `Invoice is ${daysSince} days old. Exceeds the statutory store exchange window of ${store.exchangeWindowDays} days.`
      );
      return;
    }

    setInvoice(hit);
    if (hit.items[0]) {
      setSelectedReturnItemId(hit.items[0].id);
    }
  };

  const handleLookupReplacement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replacementSkuQuery.trim()) return;

    const hit = await variantRepo.lookupBySku(replacementSkuQuery.trim()) ||
                await variantRepo.lookupByQrCode(replacementSkuQuery.trim());
    if (hit) {
      setReplacementVariant(hit);
    } else {
      alert('Replacement variant SKU/QR not found.');
    }
  };

  const returnItem = invoice?.items.find(it => it.id === selectedReturnItemId);
  const returnRefundValue = returnItem ? returnItem.lineTotal : 0;
  const replacementPrice = replacementVariant ? replacementVariant.baseSellingPrice : 0;
  const differential = replacementPrice - returnRefundValue; // >0: customer pays; <0: credit note issued

  const handleProcessExchange = async () => {
    if (!invoice || !returnItem) return;

    try {
      // 1. Atomic Reverse Stock Movement (Item Returned -> +1 Stock)
      await inventoryRepo.recordStockMovement({
        variantId: returnItem.variant.id,
        movementType: 'exchange_in',
        quantityDelta: 1,
        referenceId: invoice.invoiceNumber,
        actorUid: currentUser.id,
        actorName: currentUser.staffName,
        notes: `Customer return (${returnReason}) from invoice ${invoice.invoiceNumber}`,
      });

      // 2. Atomic Stock Movement for replacement if any (-1 Stock)
      if (replacementVariant) {
        await inventoryRepo.recordStockMovement({
          variantId: replacementVariant.id,
          movementType: 'exchange_out',
          quantityDelta: -1,
          referenceId: invoice.invoiceNumber,
          actorUid: currentUser.id,
          actorName: currentUser.staffName,
          notes: `Replacement garment issued for ${returnItem.variant.sku}`,
        });
      }

      // 3. Issue Store Credit Note if refund or negative differential
      if (differential < 0 || !replacementVariant) {
        const creditAmount = Math.abs(differential);
        const creditSeq = Math.floor(1000 + Math.random() * 9000);
        const creditCode = `CN-${store.invoicePrefix}-${new Date().getFullYear()}-${creditSeq}`;
        const creditQr = `QT1:${store.invoicePrefix}:CN:${creditSeq}`;

        const validDate = new Date();
        validDate.setMonth(validDate.getMonth() + 6); // 6 months validity

        const note = await customerRepo.createCreditNote({
          code: creditCode,
          qrCode: creditQr,
          customerPhone: invoice.customerPhone || '9999999999',
          customerName: invoice.customerName || 'Retail Customer',
          amount: creditAmount,
          remainingBalance: creditAmount,
          issuedAt: new Date().toISOString(),
          validUntil: validDate.toISOString(),
          isRedeemed: false,
        });

        setIssuedCreditNote(note);
      } else {
        alert(`Exchange complete. Customer paid differential amount of ₹${differential}.`);
        onClose();
      }

      soundFx.playSuccessBeep();
    } catch (err) {
      console.error(err);
      alert('Failed to process exchange.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-800 border-b border-slate-700">
          <div className="flex items-center gap-2.5">
            <RefreshCw className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="font-bold text-slate-100 text-sm">Receipt-QR Size Exchange & Returns Engine</h3>
              <p className="text-xs text-slate-400">Enforcing {store.exchangeWindowDays}-day store policy with reverse inventory ledger</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {issuedCreditNote ? (
          /* Store Credit Note Issued View */
          <div className="p-8 text-center bg-slate-900 flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-emerald-950 text-emerald-400 flex items-center justify-center border border-emerald-800 mb-3">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-100 mb-1">
              Store Credit Note Issued
            </h3>
            <p className="text-xs text-slate-400 mb-6">
              Thermal Credit Note successfully generated and added to customer ledger
            </p>

            {/* Credit Note Receipt Card */}
            <div className="bg-white text-slate-950 p-6 rounded-xl border border-slate-200 shadow-xl max-w-xs w-full text-center font-mono">
              <div className="text-xs font-bold uppercase">{store.tradingName}</div>
              <div className="text-[10px] text-slate-600">STORE CREDIT NOTE</div>
              <div className="my-2 border-b border-dashed border-slate-300" />
              <div className="text-2xl font-black text-slate-900 my-2">
                ₹{issuedCreditNote.amount.toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] font-bold text-indigo-900 mb-2">
                {issuedCreditNote.code}
              </div>
              <canvas ref={qrCreditCanvasRef} className="mx-auto my-2" />
              <div className="text-[9px] text-slate-500">
                Valid until {new Date(issuedCreditNote.validUntil).toLocaleDateString('en-IN')}
              </div>
              <div className="text-[8px] text-slate-400 mt-1">
                Scan QR at counter on next visit to redeem
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 border border-slate-700 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Thermal Credit Note</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          /* Normal Exchange Flow */
          <div className="p-6 space-y-5 overflow-y-auto bg-slate-900">
            {/* Step 1: Scan or Search Invoice */}
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                Scan Receipt QR or Enter Invoice Number
              </label>
              <form onSubmit={handleLookupInvoice} className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. STR88-C1-2026-000042"
                  value={invoiceQuery}
                  onChange={e => setInvoiceQuery(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white font-mono uppercase"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold"
                >
                  Lookup
                </button>
              </form>

              {errorMsg && (
                <div className="mt-2 text-xs text-red-400 flex items-center gap-1.5 bg-red-950/40 p-2.5 rounded-lg border border-red-800">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}
            </div>

            {invoice && (
              <>
                {/* Step 2: Select Item to Return */}
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                    Select Purchased Garment to Return / Exchange
                  </label>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {invoice.items.map(it => {
                      const isSelected = selectedReturnItemId === it.id;
                      return (
                        <div
                          key={it.id}
                          onClick={() => setSelectedReturnItemId(it.id)}
                          className={`p-3 rounded-xl border text-xs cursor-pointer flex items-center justify-between transition-colors ${
                            isSelected
                              ? 'bg-indigo-600/20 border-indigo-500 text-white'
                              : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-750'
                          }`}
                        >
                          <div>
                            <span className="font-semibold block">{it.variant.styleName}</span>
                            <span className="text-[11px] text-slate-400 font-mono">
                              {it.variant.sku} | Size: {it.variant.size} | Color: {it.variant.color}
                            </span>
                          </div>
                          <div className="font-bold font-mono text-sm text-slate-100">
                            ₹{it.lineTotal}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Return Reason */}
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Return / Exchange Reason
                  </label>
                  <select
                    value={returnReason}
                    onChange={e => setReturnReason(e.target.value as unknown as typeof returnReason)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                  >
                    <option value="wrong_size">Wrong Size (Requires Different Size)</option>
                    <option value="fabric_defect">Fabric Defect / Damaged Seam</option>
                    <option value="color_mismatch">Color Mismatch</option>
                    <option value="customer_choice">Customer Dislike / Store Credit</option>
                  </select>
                </div>

                {/* Step 3: Replacement SKU (Optional) */}
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                    Replacement Garment (Scan New Tag or Enter SKU)
                  </label>
                  <form onSubmit={handleLookupReplacement} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. OXF-SLM-BLU-L or scan new tag..."
                      value={replacementSkuQuery}
                      onChange={e => setReplacementSkuQuery(e.target.value)}
                      className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white font-mono"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium border border-slate-700"
                    >
                      Attach
                    </button>
                  </form>

                  {replacementVariant && (
                    <div className="mt-2 bg-emerald-950/50 border border-emerald-700 rounded-xl p-3 flex justify-between items-center text-xs">
                      <div>
                        <strong className="text-emerald-300 block">{replacementVariant.styleName}</strong>
                        <span className="text-[11px] text-slate-300">
                          Size {replacementVariant.size} | Color: {replacementVariant.color}
                        </span>
                      </div>
                      <span className="font-bold font-mono text-sm text-emerald-400">
                        ₹{replacementVariant.baseSellingPrice}
                      </span>
                    </div>
                  )}
                </div>

                {/* Differential Summary */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs space-y-1.5">
                  <div className="flex justify-between text-slate-400">
                    <span>Returned Item Credit:</span>
                    <span className="font-mono text-slate-200">₹{returnRefundValue}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Replacement Item Value:</span>
                    <span className="font-mono text-slate-200">₹{replacementPrice}</span>
                  </div>
                  <div className="h-px bg-slate-800" />
                  <div className="flex justify-between font-bold text-sm">
                    <span>
                      {differential > 0
                        ? 'Customer Extra Payable:'
                        : 'Store Credit to Issue:'}
                    </span>
                    <span className={`font-mono ${differential > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                      ₹{Math.abs(differential)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleProcessExchange}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold cursor-pointer shadow-lg transition-all"
                >
                  Process Exchange & Land Stock Movement
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
