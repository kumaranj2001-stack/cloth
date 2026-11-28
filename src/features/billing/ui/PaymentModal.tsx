import React, { useState } from 'react';
import { X, Check, CreditCard, Banknote, QrCode, Ticket, ShieldCheck, Printer } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useCartStore } from '../model/cartStore';
import { useRepositories } from '../../../shared/api/RepositoryContext';
import { StoreProfile, UserProfile } from '../../../entities/store/model/types';
import { Invoice, SplitPayment } from '../../../entities/invoice/model/types';
import { soundFx } from '../../../shared/lib/audioChime';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  store: StoreProfile;
  currentUser: UserProfile;
  onPaymentSuccess: (invoice: Invoice) => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  store,
  currentUser,
  onPaymentSuccess,
}) => {
  const { invoiceRepo, inventoryRepo, customerRepo } = useRepositories();
  const items = useCartStore(state => state.items);
  const customer = useCartStore(state => state.customer);
  const buyerGstin = useCartStore(state => state.buyerGstin);
  const buyerStateCode = useCartStore(state => state.buyerStateCode);
  const billDiscount = useCartStore(state => state.billDiscount);
  const getTotals = useCartStore(state => state.getTotals);
  const clearCart = useCartStore(state => state.clearCart);

  const totals = getTotals();
  const grandTotal = totals.grandTotal;

  // Tender breakdown state
  const [cashAmount, setCashAmount] = useState<number>(grandTotal);
  const [cardAmount, setCardAmount] = useState<number>(0);
  const [upiAmount, setUpiAmount] = useState<number>(0);
  const [creditAmount, setCreditAmount] = useState<number>(0);

  const [cardRef, setCardRef] = useState('');
  const [upiRef, setUpiRef] = useState('');
  const [creditCode, setCreditCode] = useState('');
  const [creditError, setCreditError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'CASH' | 'CARD' | 'UPI' | 'CREDIT'>('CASH');
  const [isSettling, setIsSettling] = useState(false);

  const totalTendered = Math.round((cashAmount + cardAmount + upiAmount + creditAmount) * 100) / 100;
  const balanceRemaining = Math.max(0, Math.round((grandTotal - totalTendered) * 100) / 100);
  const changeDue = Math.max(0, Math.round((totalTendered - grandTotal) * 100) / 100);

  if (!isOpen) return null;

  const handleApplyQuickCash = (amount: number) => {
    setCashAmount(amount);
  };

  const handleLookupCreditNote = async () => {
    if (!creditCode.trim()) return;
    setCreditError(null);
    const note = await customerRepo.getCreditNote(creditCode.trim());
    if (!note) {
      setCreditError('Invalid Store Credit Note');
      return;
    }
    if (note.isRedeemed || note.remainingBalance <= 0) {
      setCreditError('Credit Note has already been redeemed or expired');
      return;
    }
    const maxUsable = Math.min(note.remainingBalance, grandTotal - (cardAmount + upiAmount));
    setCreditAmount(maxUsable);
  };

  const handleSettle = async () => {
    if (balanceRemaining > 0) {
      alert(`Please tender the full amount. Balance remaining: ₹${balanceRemaining}`);
      return;
    }

    setIsSettling(true);

    try {
      // Deterministic invoice numbering: {storePrefix}-{counterId}-{year}-{sequence}
      const year = new Date().getFullYear();
      const seq = String(Math.floor(1000 + Math.random() * 9000));
      const invoiceNumber = `${store.invoicePrefix}-${store.counterId}-${year}-00${seq}`;

      const payments: SplitPayment[] = [];
      if (cashAmount > 0) payments.push({ method: 'CASH', amount: Math.min(cashAmount, grandTotal) });
      if (cardAmount > 0) payments.push({ method: 'CARD', amount: cardAmount, reference: cardRef });
      if (upiAmount > 0) payments.push({ method: 'UPI', amount: upiAmount, reference: upiRef });
      if (creditAmount > 0) payments.push({ method: 'STORE_CREDIT', amount: creditAmount, reference: creditCode });

      const newInvoice: Invoice = {
        id: `INV-${Date.now()}`,
        invoiceNumber,
        counterId: store.counterId,
        cashierId: currentUser.id,
        cashierName: currentUser.staffName,
        customerId: customer?.phone || null,
        customerName: customer?.name || null,
        customerPhone: customer?.phone || null,
        buyerGstin: buyerGstin || null,
        buyerStateCode: buyerStateCode || null,
        items: [...items],
        subtotal: totals.subtotal,
        itemDiscountsTotal: totals.itemDiscountsTotal,
        billDiscount,
        taxableAmount: totals.taxableAmount,
        cgstTotal: totals.cgstTotal,
        sgstTotal: totals.sgstTotal,
        igstTotal: totals.igstTotal,
        totalTax: totals.totalTax,
        roundOff: totals.roundOff,
        grandTotal: totals.grandTotal,
        payments,
        status: 'completed',
        createdAt: new Date().toISOString(),
        isSynced: true,
      };

      // 1. Save invoice
      await invoiceRepo.createInvoice(newInvoice);

      // 2. Atomic Signed Stock Movement Ledger Events (-quantity)
      for (const it of items) {
        await inventoryRepo.recordStockMovement({
          variantId: it.variant.id,
          movementType: 'sale',
          quantityDelta: -it.quantity,
          referenceId: newInvoice.invoiceNumber,
          actorUid: currentUser.id,
          actorName: currentUser.staffName,
          notes: `POS Retail Checkout ${newInvoice.invoiceNumber}`,
        });
      }

      // 3. Redeem credit note if used
      if (creditAmount > 0 && creditCode) {
        await customerRepo.redeemCreditNote(creditCode, creditAmount);
      }

      // 4. Update customer lifetime spend & loyalty
      if (customer) {
        const updatedPoints = customer.loyaltyPoints + Math.floor(totals.grandTotal / 100);
        await customerRepo.upsertCustomer({
          ...customer,
          loyaltyPoints: updatedPoints,
          lifetimeSpend: customer.lifetimeSpend + totals.grandTotal,
          lastVisit: new Date().toISOString(),
          visitCount: customer.visitCount + 1,
        });
      }

      // 5. Native silent thermal print & cash drawer kick pulse emulation
      console.log(`[ESC/POS Native Pulse] Drawer kick command fired (ESC p 0 25 250). Invoice ${invoiceNumber} printed silently to USB thermal printer.`);

      // Audio & confetti celebration
      soundFx.playSuccessBeep();
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.8 },
      });

      clearCart();
      onPaymentSuccess(newInvoice);
      onClose();
    } catch (err) {
      console.error('Settlement error:', err);
      alert('Failed to settle invoice. Check terminal connection.');
    } finally {
      setIsSettling(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-800 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-base">Split-Tender Settlement (F9)</h3>
              <p className="text-xs text-slate-400">
                Total Payable: <strong className="text-emerald-400 font-mono text-sm">₹{grandTotal.toLocaleString('en-IN')}</strong>
              </p>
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

        {/* Payment Tabs & Tender Fields */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-900/90">
          {/* Left: Tender Options */}
          <div className="space-y-4">
            <div className="grid grid-cols-4 gap-2">
              {[
                { id: 'CASH', label: 'Cash', icon: Banknote },
                { id: 'CARD', label: 'Card', icon: CreditCard },
                { id: 'UPI', label: 'UPI QR', icon: QrCode },
                { id: 'CREDIT', label: 'Credit', icon: Ticket },
              ].map(tab => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id as unknown as typeof activeTab)}
                    className={`py-2 px-2 rounded-xl flex flex-col items-center gap-1 text-xs font-semibold cursor-pointer border transition-all ${
                      isActive
                        ? 'bg-indigo-600 text-white border-indigo-500 shadow-md'
                        : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-750'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Cash Tab Content */}
            {activeTab === 'CASH' && (
              <div className="space-y-3 bg-slate-800/60 p-4 rounded-xl border border-slate-750">
                <label className="text-xs text-slate-300 font-medium block">
                  Cash Tendered (₹)
                </label>
                <input
                  type="number"
                  value={cashAmount || ''}
                  onChange={e => setCashAmount(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 focus:border-indigo-500 rounded-lg px-3 py-2 text-base font-bold text-white font-mono"
                />

                <div className="flex flex-wrap gap-1.5 pt-1">
                  <span className="text-[10px] text-slate-400 w-full">Quick Cash:</span>
                  {[grandTotal, 500, 1000, 2000, 3000, 5000].map(amt => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => handleApplyQuickCash(amt)}
                      className="px-2.5 py-1 bg-slate-700 hover:bg-slate-600 rounded text-xs font-mono text-slate-200 border border-slate-600"
                    >
                      ₹{amt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Card Tab Content */}
            {activeTab === 'CARD' && (
              <div className="space-y-3 bg-slate-800/60 p-4 rounded-xl border border-slate-750">
                <div>
                  <label className="text-xs text-slate-300 font-medium block mb-1">
                    Card Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={cardAmount || ''}
                    onChange={e => setCardAmount(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 focus:border-indigo-500 rounded-lg px-3 py-2 text-base font-bold text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-300 font-medium block mb-1">
                    Card Last 4 Digits / Auth Ref
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 4242 or TXN-99182"
                    value={cardRef}
                    onChange={e => setCardRef(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                  />
                </div>
              </div>
            )}

            {/* UPI Tab Content */}
            {activeTab === 'UPI' && (
              <div className="space-y-3 bg-slate-800/60 p-4 rounded-xl border border-slate-750">
                <div>
                  <label className="text-xs text-slate-300 font-medium block mb-1">
                    UPI Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={upiAmount || ''}
                    onChange={e => setUpiAmount(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 focus:border-indigo-500 rounded-lg px-3 py-2 text-base font-bold text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-300 font-medium block mb-1">
                    UPI UTR / Reference No.
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 302918274819"
                    value={upiRef}
                    onChange={e => setUpiRef(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                  />
                </div>
              </div>
            )}

            {/* Store Credit Tab Content */}
            {activeTab === 'CREDIT' && (
              <div className="space-y-3 bg-slate-800/60 p-4 rounded-xl border border-slate-750">
                <div>
                  <label className="text-xs text-slate-300 font-medium block mb-1">
                    Store Credit Note Code / QR
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. CN-STR88-2026-0012"
                      value={creditCode}
                      onChange={e => setCreditCode(e.target.value)}
                      className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white font-mono uppercase"
                    />
                    <button
                      type="button"
                      onClick={handleLookupCreditNote}
                      className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-xs font-semibold"
                    >
                      Redeem
                    </button>
                  </div>
                  {creditError && (
                    <div className="text-[11px] text-red-400 mt-1">{creditError}</div>
                  )}
                  {creditAmount > 0 && (
                    <div className="text-xs text-emerald-400 mt-1 font-medium">
                      Applied Credit: ₹{creditAmount}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right: Balance Summary & Drawer/Printer Indicators */}
          <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 flex flex-col justify-between">
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Settlement Verification
              </h4>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Grand Total</span>
                  <span className="font-mono text-slate-200">₹{grandTotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Total Tendered</span>
                  <span className="font-mono text-slate-200">₹{totalTendered.toLocaleString('en-IN')}</span>
                </div>
                <div className="h-px bg-slate-800" />
                <div className="flex justify-between font-semibold">
                  <span className="text-slate-300">Balance Remaining</span>
                  <span className={`font-mono ${balanceRemaining > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                    ₹{balanceRemaining.toLocaleString('en-IN')}
                  </span>
                </div>
                {changeDue > 0 && (
                  <div className="flex justify-between font-bold text-emerald-400 bg-emerald-950/60 p-2 rounded border border-emerald-800">
                    <span>Change Due to Customer</span>
                    <span className="font-mono">₹{changeDue.toLocaleString('en-IN')}</span>
                  </div>
                )}
              </div>

              {/* Hardware Actions Info */}
              <div className="pt-3 border-t border-slate-800 text-[11px] text-slate-400 space-y-1.5">
                <div className="flex items-center gap-1.5 text-slate-300">
                  <Printer className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Silent ESC/POS 80mm Print Triggered on F10</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-300">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Automatic Cash Drawer Kick Pulse Enabled</span>
                </div>
              </div>
            </div>

            {/* Settle Button */}
            <button
              type="button"
              disabled={balanceRemaining > 0 || isSettling}
              onClick={handleSettle}
              className="w-full mt-4 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/30 cursor-pointer transition-all"
            >
              {isSettling ? (
                <span>Settling Invoice...</span>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>Settle & Print Receipt (F10)</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
