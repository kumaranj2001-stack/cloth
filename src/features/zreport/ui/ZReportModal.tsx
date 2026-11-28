import React, { useState, useEffect } from 'react';
import { X, FileSpreadsheet, DollarSign, Printer, Lock, CheckCircle2 } from 'lucide-react';
import { useRepositories } from '../../../shared/api/RepositoryContext';
import { StoreProfile, UserProfile } from '../../../entities/store/model/types';
import { Invoice } from '../../../entities/invoice/model/types';

interface ZReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  store: StoreProfile;
  currentUser: UserProfile;
}

export const ZReportModal: React.FC<ZReportModalProps> = ({
  isOpen,
  onClose,
  store,
  currentUser,
}) => {
  const { invoiceRepo } = useRepositories();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [openingFloat, setOpeningFloat] = useState<number>(2000); // e.g. ₹2,000 cash float
  const [cashDrops, setCashDrops] = useState<number>(0);
  const [physicalCashCount, setPhysicalCashCount] = useState<number>(0);
  const [isClosed, setIsClosed] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadInvoices();
    }
  }, [isOpen]);

  const loadInvoices = async () => {
    const todayIso = new Date().toISOString();
    const list = await invoiceRepo.getDailyInvoices(store.id, todayIso);
    setInvoices(list);
  };

  if (!isOpen) return null;

  // Aggregate tenders
  let cashRevenue = 0;
  let cardRevenue = 0;
  let upiRevenue = 0;
  let creditRevenue = 0;
  let totalGross = 0;
  let totalTax = 0;

  invoices.forEach(inv => {
    totalGross += inv.grandTotal;
    totalTax += inv.totalTax;
    inv.payments.forEach(p => {
      if (p.method === 'CASH') cashRevenue += p.amount;
      else if (p.method === 'CARD') cardRevenue += p.amount;
      else if (p.method === 'UPI') upiRevenue += p.amount;
      else if (p.method === 'STORE_CREDIT') creditRevenue += p.amount;
    });
  });

  const expectedDrawerCash = openingFloat + cashRevenue - cashDrops;
  const cashDiscrepancy = physicalCashCount > 0 ? physicalCashCount - expectedDrawerCash : 0;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-800 border-b border-slate-700">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="font-bold text-slate-100 text-sm">End-of-Day Z-Report Shift Reconciliation</h3>
              <p className="text-xs text-slate-400">Terminal {store.counterId} Shift Closing & Drawer Audit</p>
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

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs bg-slate-900">
          {/* Shift Details */}
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 grid grid-cols-2 gap-3">
            <div>
              <span className="text-slate-500 block">Date & Shift</span>
              <strong className="text-slate-200">{new Date().toLocaleDateString('en-IN')} (Terminal {store.counterId})</strong>
            </div>
            <div>
              <span className="text-slate-500 block">Reconciling Cashier</span>
              <strong className="text-slate-200">{currentUser.staffName}</strong>
            </div>
          </div>

          {/* Revenue Breakdown */}
          <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-750 space-y-2">
            <h4 className="font-bold text-slate-300 uppercase tracking-wider text-[11px]">
              Tender Settlement Summary ({invoices.length} Invoices)
            </h4>

            <div className="flex justify-between text-slate-300">
              <span>Cash Sales Tendered:</span>
              <span className="font-mono font-bold">₹{cashRevenue.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Card Receipts:</span>
              <span className="font-mono font-bold">₹{cardRevenue.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>UPI Receipts:</span>
              <span className="font-mono font-bold">₹{upiRevenue.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Store Credit Redeemed:</span>
              <span className="font-mono font-bold">₹{creditRevenue.toLocaleString('en-IN')}</span>
            </div>
            <div className="h-px bg-slate-700 my-1" />
            <div className="flex justify-between font-bold text-slate-100 text-sm">
              <span>Gross Shift Sales:</span>
              <span className="font-mono text-emerald-400">₹{totalGross.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>Statutory Output GST Collected:</span>
              <span className="font-mono">₹{totalTax.toFixed(2)}</span>
            </div>
          </div>

          {/* Cash Drawer Reconciliation */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
            <h4 className="font-bold text-slate-300 uppercase tracking-wider text-[11px]">
              Physical Cash Float & Drawer Reconciliation
            </h4>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-400 font-medium block mb-1">Opening Cash Float (₹)</label>
                <input
                  type="number"
                  value={openingFloat}
                  onChange={e => setOpeningFloat(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-slate-400 font-medium block mb-1">Mid-Shift Cash Drops / Safe Dep. (₹)</label>
                <input
                  type="number"
                  value={cashDrops}
                  onChange={e => setCashDrops(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-white font-mono"
                />
              </div>
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">
                Actual Physical Cash Count in Drawer (₹)
              </label>
              <input
                type="number"
                placeholder="Count physical rupee notes..."
                value={physicalCashCount || ''}
                onChange={e => setPhysicalCashCount(Number(e.target.value))}
                className="w-full bg-slate-900 border border-indigo-500 rounded-lg px-3 py-2 text-base font-bold text-white font-mono"
              />
            </div>

            <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 space-y-1">
              <div className="flex justify-between text-slate-400">
                <span>Calculated System Expected Cash:</span>
                <span className="font-mono text-slate-200">₹{expectedDrawerCash.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between font-bold">
                <span>Drawer Discrepancy (Over / Short):</span>
                <span className={`font-mono ${cashDiscrepancy === 0 ? 'text-emerald-400' : cashDiscrepancy > 0 ? 'text-amber-400' : 'text-red-400'}`}>
                  {cashDiscrepancy >= 0 ? `+₹${cashDiscrepancy}` : `-₹${Math.abs(cashDiscrepancy)}`}
                </span>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={handlePrint}
              className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-semibold flex items-center justify-center gap-1.5 border border-slate-700 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Z-Report</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsClosed(true);
                alert('Shift reconciled and closed for Station ' + store.counterId);
                onClose();
              }}
              className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-lg"
            >
              <Lock className="w-4 h-4" />
              <span>Close & Lock Shift</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
