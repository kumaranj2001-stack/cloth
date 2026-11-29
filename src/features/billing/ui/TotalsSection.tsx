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
    <div className="w-full lg:w-96 bg-slate-50/80 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-slate-200 select-none">
      {/* Customer & Loyalty Bar */}
      <div className="p-3 bg-white border-b border-slate-200">
        {customer ? (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xs border border-emerald-200">
                <UserCheck className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <span>{customer.name}</span>
                  <span className="text-[10px] text-slate-500 font-mono">({customer.phone})</span>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-slate-500 mt-0.5">
                  <span className="text-amber-600 font-semibold">Points: {customer.loyaltyPoints}</span>
                  {customer.storeCreditBalance > 0 && (
                    <span className="text-emerald-700 font-bold bg-emerald-50 px-1 rounded border border-emerald-200">
                      Credit: ₹{customer.storeCreditBalance}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setCustomer(null)}
              className="text-[10px] text-slate-400 hover:text-red-600 underline cursor-pointer"
            >
              Detach
            </button>
          </div>
        ) : (
          <form onSubmit={handlePhoneLookup} className="flex gap-2">
            <div className="relative flex-1">
              <Phone className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                type="tel"
                placeholder="Customer Phone (10 digits)..."
                value={phoneInput}
                onChange={e => setPhoneInput(e.target.value)}
                maxLength={10}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
            <button
              type="submit"
              disabled={customerLookupLoading}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold cursor-pointer border border-slate-300 transition-colors"
            >
              {customerLookupLoading ? '...' : 'Attach'}
            </button>
          </form>
        )}
      </div>

      {/* Financial Breakdown Section */}
      <div className="p-4 flex-1 flex flex-col justify-center space-y-2.5 text-xs">
        {/* Gross Subtotal */}
        <div className="flex justify-between text-slate-600">
          <span>Items Gross Subtotal</span>
          <span className="font-mono font-semibold text-slate-900">₹{totals.subtotal.toLocaleString('en-IN')}</span>
        </div>

        {/* Item Discounts */}
        {totals.itemDiscountsTotal > 0 && (
          <div className="flex justify-between text-amber-700">
            <span>Line Item Discounts</span>
            <span className="font-mono font-semibold">-₹{totals.itemDiscountsTotal.toLocaleString('en-IN')}</span>
          </div>
        )}

        {/* Bill Master Discount */}
        <div className="flex justify-between items-center text-slate-600">
          <div className="flex items-center gap-1.5">
            <span>Bill Discount</span>
            <button
              type="button"
              onClick={onOpenBillDiscount}
              className="text-[10px] bg-slate-100 hover:bg-slate-200 text-indigo-700 font-bold px-1.5 py-0.5 rounded border border-slate-300 cursor-pointer"
            >
              F8 {billDiscount ? `(${billDiscount.value}${billDiscount.type === 'percent' ? '%' : '₹'})` : 'Apply'}
            </button>
          </div>
          <span className="font-mono font-semibold text-amber-700">
            {totals.billDiscountAmount > 0 ? `-₹${totals.billDiscountAmount.toLocaleString('en-IN')}` : '₹0.00'}
          </span>
        </div>

        <div className="h-px bg-slate-200 my-1" />

        {/* Taxable Amount */}
        <div className="flex justify-between text-slate-500 text-[11px]">
          <span>Net Taxable Base Value</span>
          <span className="font-mono text-slate-700">₹{totals.taxableAmount.toLocaleString('en-IN')}</span>
        </div>

        {/* Statutory GST Split */}
        <div className="flex justify-between text-slate-500 text-[11px]">
          <span>
            CGST + SGST (Intra-state)
          </span>
          <span className="font-mono text-slate-700">
            ₹{(totals.cgstTotal + totals.sgstTotal).toLocaleString('en-IN')}
          </span>
        </div>

        {totals.igstTotal > 0 && (
          <div className="flex justify-between text-slate-500 text-[11px]">
            <span>IGST (Inter-state)</span>
            <span className="font-mono text-slate-700">₹{totals.igstTotal.toLocaleString('en-IN')}</span>
          </div>
        )}

        {/* Round-off */}
        <div className="flex justify-between text-slate-500 text-[11px]">
          <span>Round-Off</span>
          <span className="font-mono text-slate-700">
            {totals.roundOff >= 0 ? `+₹${totals.roundOff}` : `-₹${Math.abs(totals.roundOff)}`}
          </span>
        </div>

        {/* Grand Total Display */}
        <div className="pt-2">
          <div className="bg-gradient-to-br from-indigo-50/90 to-slate-50 border border-indigo-200 rounded-xl p-3.5 flex items-center justify-between shadow-xs">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-700">
                Grand Total Payable
              </div>
              <div className="text-2xl font-black text-slate-900 font-mono tracking-tight">
                ₹{totals.grandTotal.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="text-right">
              <span className="text-[11px] bg-white text-indigo-700 px-2 py-0.5 rounded-full font-mono font-bold border border-indigo-200 shadow-2xs">
                {items.reduce((acc, it) => acc + it.quantity, 0)} Items
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Checkout Controls */}
      <div className="p-3 bg-white border-t border-slate-200 grid grid-cols-3 gap-2">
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
          className="col-span-1 py-3 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 rounded-xl text-xs font-bold flex flex-col items-center justify-center gap-1 border border-slate-300 cursor-pointer transition-colors"
        >
          <Pause className="w-4 h-4 text-amber-600" />
          <span>Hold (F4)</span>
        </button>

        <button
          type="button"
          disabled={items.length === 0}
          onClick={onOpenPayment}
          className="col-span-2 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-sm shadow-emerald-600/20 cursor-pointer transition-all"
        >
          <CreditCard className="w-4 h-4" />
          <span>Pay & Settle (F9)</span>
        </button>
      </div>
    </div>
  );
};
