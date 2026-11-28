import React, { useState, useEffect } from 'react';
import { X, Download, FileText, CheckCircle2 } from 'lucide-react';
import { useRepositories } from '../../../shared/api/RepositoryContext';
import { StoreProfile } from '../../../entities/store/model/types';
import { Invoice } from '../../../entities/invoice/model/types';

interface GstReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  store: StoreProfile;
}

export const GstReportModal: React.FC<GstReportModalProps> = ({
  isOpen,
  onClose,
  store,
}) => {
  const { invoiceRepo } = useRepositories();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [selectedMonth, setSelectedMonth] = useState('2026-02');

  useEffect(() => {
    if (isOpen) {
      loadInvoices();
    }
  }, [isOpen]);

  const loadInvoices = async () => {
    const all = await invoiceRepo.getDailyInvoices(store.id, new Date().toISOString());
    setInvoices(all);
  };

  if (!isOpen) return null;

  // Compute HSN summaries (Chapters 61 & 62)
  const hsnTable: Record<string, { desc: string; qty: number; taxable: number; cgst: number; sgst: number; igst: number; totalTax: number }> = {
    '6205': { desc: "Men's Woven Shirts", qty: 0, taxable: 0, cgst: 0, sgst: 0, igst: 0, totalTax: 0 },
    '6105': { desc: "Men's Knitted Polo", qty: 0, taxable: 0, cgst: 0, sgst: 0, igst: 0, totalTax: 0 },
    '6109': { desc: 'Knitted T-Shirts', qty: 0, taxable: 0, cgst: 0, sgst: 0, igst: 0, totalTax: 0 },
    '6203': { desc: "Trousers & Blazers", qty: 0, taxable: 0, cgst: 0, sgst: 0, igst: 0, totalTax: 0 },
    '6204': { desc: "Women's Ethnic Wear", qty: 0, taxable: 0, cgst: 0, sgst: 0, igst: 0, totalTax: 0 },
  };

  let b2bTotalTaxable = 0;
  let b2cTotalTaxable = 0;
  let totalOutputCGST = 0;
  let totalOutputSGST = 0;
  let totalOutputIGST = 0;

  invoices.forEach(inv => {
    const isB2B = Boolean(inv.buyerGstin);
    if (isB2B) b2bTotalTaxable += inv.taxableAmount;
    else b2cTotalTaxable += inv.taxableAmount;

    totalOutputCGST += inv.cgstTotal;
    totalOutputSGST += inv.sgstTotal;
    totalOutputIGST += inv.igstTotal;

    inv.items.forEach(it => {
      const code = it.variant.hsnCode || '6205';
      if (!hsnTable[code]) {
        hsnTable[code] = { desc: 'Apparel Article', qty: 0, taxable: 0, cgst: 0, sgst: 0, igst: 0, totalTax: 0 };
      }
      hsnTable[code].qty += it.quantity;
      hsnTable[code].taxable += it.taxableValue;
      hsnTable[code].cgst += it.cgst;
      hsnTable[code].sgst += it.sgst;
      hsnTable[code].igst += it.igst;
      hsnTable[code].totalTax += it.totalTax;
    });
  });

  const exportGstr1Json = () => {
    const gstr1Payload = {
      gstin: store.gstin,
      fp: '022026', // Return Period
      gt: b2bTotalTaxable + b2cTotalTaxable,
      cur_gt: b2bTotalTaxable + b2cTotalTaxable,
      b2b: invoices.filter(i => i.buyerGstin).map(i => ({
        ctin: i.buyerGstin,
        inv: [
          {
            inum: i.invoiceNumber,
            idt: i.createdAt.slice(0, 10),
            val: i.grandTotal,
            pos: i.buyerStateCode || store.stateCode,
            itms: i.items.map((it, idx) => ({
              num: idx + 1,
              itm_det: {
                rt: it.appliedGSTRate,
                txval: it.taxableValue,
                iamt: it.igst,
                camt: it.cgst,
                samt: it.sgst,
              },
            })),
          },
        ],
      })),
      b2cs: [
        {
          sply_ty: 'INTRA',
          txval: b2cTotalTaxable,
          rt: 5,
          camt: totalOutputCGST,
          samt: totalOutputSGST,
        },
      ],
      hsn: {
        data: Object.entries(hsnTable).map(([hsn, d], idx) => ({
          num: idx + 1,
          hsn_sc: hsn,
          desc: d.desc,
          uqc: 'PCS',
          qty: d.qty,
          val: d.taxable + d.totalTax,
          txval: d.taxable,
          iamt: d.igst,
          camt: d.cgst,
          samt: d.sgst,
        })),
      },
    };

    const blob = new Blob([JSON.stringify(gstr1Payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `GSTR-1-${store.gstin}-${selectedMonth}.json`;
    a.click();
  };

  const exportCaCsv = () => {
    let csv = 'Invoice Number,Date,Type,Buyer GSTIN,Taxable Value,CGST,SGST,IGST,Total Tax,Grand Total\n';
    invoices.forEach(i => {
      csv += `"${i.invoiceNumber}","${i.createdAt.slice(0, 10)}","${i.buyerGstin ? 'B2B' : 'B2C'}","${i.buyerGstin || ''}",${i.taxableAmount.toFixed(2)},${i.cgstTotal.toFixed(2)},${i.sgstTotal.toFixed(2)},${i.igstTotal.toFixed(2)},${i.totalTax.toFixed(2)},${i.grandTotal.toFixed(2)}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CA-Sales-Ledger-${store.invoicePrefix}-${selectedMonth}.csv`;
    a.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-4xl bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-800 border-b border-slate-700">
          <div className="flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="font-bold text-slate-100 text-sm">Statutory Indian Apparel GST Compliance & CA Export</h3>
              <p className="text-xs text-slate-400">Chapters 61 & 62 HSN Summary, GSTR-1, GSTR-3B & Chartered Accountant Ledgers</p>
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
        <div className="p-6 overflow-y-auto space-y-6 bg-slate-900 text-xs">
          {/* Top KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
              <span className="text-slate-400 text-[11px] block">Total Taxable Value</span>
              <strong className="text-lg font-bold text-slate-100 font-mono">
                ₹{(b2bTotalTaxable + b2cTotalTaxable).toLocaleString('en-IN')}
              </strong>
            </div>
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
              <span className="text-slate-400 text-[11px] block">Output CGST (Central)</span>
              <strong className="text-lg font-bold text-indigo-400 font-mono">
                ₹{totalOutputCGST.toFixed(2)}
              </strong>
            </div>
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
              <span className="text-slate-400 text-[11px] block">Output SGST (State)</span>
              <strong className="text-lg font-bold text-indigo-400 font-mono">
                ₹{totalOutputSGST.toFixed(2)}
              </strong>
            </div>
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
              <span className="text-slate-400 text-[11px] block">Output IGST (Interstate)</span>
              <strong className="text-lg font-bold text-purple-400 font-mono">
                ₹{totalOutputIGST.toFixed(2)}
              </strong>
            </div>
          </div>

          {/* HSN Summary Table */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
            <div className="px-4 py-3 bg-slate-850 font-bold text-slate-200 border-b border-slate-800 flex justify-between items-center">
              <span>HSN Chapter-wise Tax Breakdown (Revised 2025-2026 Framework)</span>
              <span className="text-slate-400 font-normal text-[11px]">Slabs: 5% (&le; ₹2,500) & 18% (&gt; ₹2,500)</span>
            </div>

            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[10px] text-slate-400 uppercase font-semibold">
                  <th className="py-2.5 px-3">HSN</th>
                  <th className="py-2.5 px-3">Description</th>
                  <th className="py-2.5 px-3 text-center">Qty</th>
                  <th className="py-2.5 px-3 text-right">Taxable (₹)</th>
                  <th className="py-2.5 px-3 text-right">CGST (₹)</th>
                  <th className="py-2.5 px-3 text-right">SGST (₹)</th>
                  <th className="py-2.5 px-3 text-right">Total Tax (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850 font-mono text-[11px]">
                {Object.entries(hsnTable).map(([hsn, d]) => (
                  <tr key={hsn} className="hover:bg-slate-900/50">
                    <td className="py-2.5 px-3 font-bold text-indigo-400">{hsn}</td>
                    <td className="py-2.5 px-3 font-sans text-slate-300">{d.desc}</td>
                    <td className="py-2.5 px-3 text-center text-slate-200">{d.qty}</td>
                    <td className="py-2.5 px-3 text-right text-slate-200">₹{d.taxable.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-right text-slate-400">₹{d.cgst.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-right text-slate-400">₹{d.sgst.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-right font-bold text-emerald-400">₹{d.totalTax.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Export Action Bar */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-slate-800/80 p-4 rounded-xl border border-slate-750">
            <div>
              <h4 className="font-bold text-slate-200 text-xs">One-Click Statutory Export</h4>
              <p className="text-[11px] text-slate-400">Standard GST portal format JSON and Chartered Accountant audit spreadsheets</p>
            </div>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={exportGstr1Json}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold flex items-center gap-2 cursor-pointer shadow"
              >
                <Download className="w-4 h-4" />
                <span>Export GSTR-1 JSON</span>
              </button>

              <button
                type="button"
                onClick={exportCaCsv}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold flex items-center gap-2 cursor-pointer shadow"
              >
                <Download className="w-4 h-4" />
                <span>Export CA CSV</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
