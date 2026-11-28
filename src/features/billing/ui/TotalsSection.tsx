import React, { useState } from 'react';
import { CreditCard, Tag, UserCheck, Phone, CheckCircle2, Pause } from 'lucide-react';
import { useCartStore } from '../model/cartStore';
import { useRepositories } from '../../../shared/api/RepositoryContext';

interface TotalsSectionProps {
  onOpenPayment: () => void;
  onOpenBillDiscount: () => void;
}

export const TotalsSection: React.FC<TotalsSectionProps> = ({
  onOpenPayment,
  onOpenBillDiscount,
}) => {
  const { customerRepo } = useRepositories();
  const items = useCartStore(state => state.items);
  const customer = useCartStore(state => state.customer);
  const setCustomer = useCartStore(state => state.setCustomer);
  const billDiscount = useCartStore(state => state.billDiscount);
  const parkActiveBill = useCartStore(state => state.parkActiveBill);
  const getTotals = useCartStore(state => state.getTotals);

  const [phoneInput, setPhoneInput] = useState('');
  const [customerLookupLoading, setCustomerLookupLoading] = useState(false);

  const totals = getTotals();

  const handlePhoneLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneInput.trim()) return;

    setCustomerLookupLoading(true);
    try {
      const hit = await customerRepo.getByPhone(phoneInput.trim());
      if (hit) {
        setCustomer(hit);
      } else {
        // Create new guest customer
        const newCust = await customerRepo.upsertCustomer({
          phone: phoneInput.trim(),
          name: 'Walk-in Customer',
          loyaltyPoints: 0,
          storeCreditBalance: 0,
          lifetimeSpend: 0,
          lastVisit: new Date().toISOString(),
          visitCount: 1,
        });
        setCustomer(newCust);
      }
      setPhoneInput('');
    } finally {
      setCustomerLookupLoading(false);
    }
  };

  return (
    <div className="w-full lg:w-96 bg-slate-900 flex flex-col justify-between border-t lg:border-t-0 select-none">
      {/* Customer & Loyalty Bar */}
      <div className="p-3 bg-slate-900/90 border-b border-slate-800">
        {customer ? (
          <div className="bg-slate-800/80 border border-slate-700 rounded-lg p-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-emerald-950 text-emerald-400 flex items-center justify-center font-bold text-xs border border-emerald-800">
                <UserCheck className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-100 flex items-center gap-1.5">
                  <span>{customer.name}</span>
                  <span className="text-[10px] text-slate-400 font-mono">({customer.phone})</span>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                  <span className="text-amber-400 font-medium">Points: {customer.loyaltyPoints}</span>
                  {customer.storeCreditBalance > 0 && (
                    <span className="text-emerald-400 font-bold bg-emerald-950/80 px-1 rounded border border-emerald-800">
                      Credit: ₹{customer.storeCreditBalance}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setCustomer(null)}
              className="text-[10px] text-slate-400 hover:text-red-400 underline cursor-pointer"
            >
              Detach
            </button>
          </div>
        ) : (
          <form onSubmit={handlePhoneLookup} className="flex gap-2">
            <div className="relative flex-1">
              <Phone className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
              <input
                type="tel"
                placeholder="Customer Phone (10 digits)..."
                value={phoneInput}
                onChange={e => setPhoneInput(e.target.value)}
                maxLength={10}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
            <button
              type="submit"
              disabled={customerLookupLoading}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium cursor-pointer border border-slate-700 transition-colors"
            >
              {customerLookupLoading ? '...' : 'Attach'}
            </button>
          </form>
        )}
      </div>

      {/* Financial Breakdown Section */}
      <div className="p-4 flex-1 flex flex-col justify-center space-y-2 text-xs">
        {/* Gross Subtotal */}
        <div className="flex justify-between text-slate-400">
          <span>Items Gross Subtotal</span>
          <span className="font-mono text-slate-300">₹{totals.subtotal.toLocaleString('en-IN')}</span>
        </div>

        {/* Item Discounts */}
        {totals.itemDiscountsTotal > 0 && (
          <div className="flex justify-between text-amber-400">
            <span>Line Item Discounts</span>
            <span className="font-mono">-₹{totals.itemDiscountsTotal.toLocaleString('en-IN')}</span>
          </div>
        )}

        {/* Bill Master Discount */}
        <div className="flex justify-between items-center text-slate-400">
          <div className="flex items-center gap-1.5">
            <span>Bill Discount</span>
            <button
              type="button"
              onClick={onOpenBillDiscount}
              className="text-[10px] bg-slate-800 hover:bg-slate-700 text-indigo-400 px-1.5 py-0.5 rounded border border-slate-700 cursor-pointer"
            >
              F8 {billDiscount ? `(${billDiscount.value}${billDiscount.type === 'percent' ? '%' : '₹'})` : 'Apply'}
            </button>
          </div>
          <span className="font-mono text-amber-400">
            {totals.billDiscountAmount > 0 ? `-₹${totals.billDiscountAmount.toLocaleString('en-IN')}` : '₹0.00'}
          </span>
        </div>

        <div className="h-px bg-slate-800 my-1" />

        {/* Taxable Amount */}
        <div className="flex justify-between text-slate-400 text-[11px]">
          <span>Net Taxable Base Value</span>
          <span className="font-mono text-slate-300">₹{totals.taxableAmount.toLocaleString('en-IN')}</span>
        </div>

        {/* Statutory GST Split */}
        <div className="flex justify-between text-slate-400 text-[11px]">
          <span>
            CGST + SGST (Intra-state)
          </span>
          <span className="font-mono text-slate-300">
            ₹{(totals.cgstTotal + totals.sgstTotal).toLocaleString('en-IN')}
          </span>
        </div>

        {totals.igstTotal > 0 && (
          <div className="flex justify-between text-slate-400 text-[11px]">
            <span>IGST (Inter-state)</span>
            <span className="font-mono text-slate-300">₹{totals.igstTotal.toLocaleString('en-IN')}</span>
          </div>
        )}

        {/* Round-off */}
        <div className="flex justify-between text-slate-400 text-[11px]">
          <span>Round-Off</span>
          <span className="font-mono text-slate-300">
            {totals.roundOff >= 0 ? `+₹${totals.roundOff}` : `-₹${Math.abs(totals.roundOff)}`}
          </span>
        </div>

        {/* Grand Total Display */}
        <div className="pt-2">
          <div className="bg-emerald-950/50 border border-emerald-600/40 rounded-xl p-3 flex items-center justify-between shadow-lg">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                Grand Total Payable
              </div>
              <div className="text-2xl font-black text-white font-mono tracking-tight">
                ₹{totals.grandTotal.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="text-right">
              <span className="text-[11px] bg-emerald-900/80 text-emerald-300 px-2 py-0.5 rounded font-mono border border-emerald-700">
                {items.reduce((acc, it) => acc + it.quantity, 0)} Items
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Checkout Controls */}
      <div className="p-3 bg-slate-900 border-t border-slate-800 grid grid-cols-3 gap-2">
        <button
          type="button"
          disabled={items.length === 0}
          onClick={() => {
            if (parkActiveBill()) {
              alert('Bill parked in local memory. Press F5 to resume anytime.');
            } else {
              alert('Cannot park: max 5 parked bills or empty cart.');
            }
          }}
          className="col-span-1 py-3 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-300 rounded-xl text-xs font-semibold flex flex-col items-center justify-center gap-1 border border-slate-700 cursor-pointer transition-colors"
        >
          <Pause className="w-4 h-4 text-amber-400" />
          <span>Hold (F4)</span>
        </button>

        <button
          type="button"
          disabled={items.length === 0}
          onClick={onOpenPayment}
          className="col-span-2 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/30 cursor-pointer transition-all hover:scale-[1.01]"
        >
          <CreditCard className="w-4 h-4" />
          <span>Pay & Settle (F9)</span>
        </button>
      </div>
    </div>
  );
};
