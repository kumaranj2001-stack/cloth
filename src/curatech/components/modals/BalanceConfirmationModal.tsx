import React, { useRef, useMemo } from 'react';
import { X, Printer, Download, FileText, CheckCircle2 } from 'lucide-react';
import { useCuratechStore } from '../../store/curatechStore';

export const BalanceConfirmationModal: React.FC = () => {
  const isOpen = useCuratechStore((s) => s.isBalanceConfirmationOpen);
  const onClose = () => useCuratechStore.getState().setIsBalanceConfirmationOpen(false);
  const companies = useCuratechStore((s) => s.companies);
  const activeCompanyId = useCuratechStore((s) => s.activeCompanyId);
  const rawCustomers = useCuratechStore((s) => s.customers);
  const activeFinancialYearId = useCuratechStore((s) => s.activeFinancialYearId);

  const printAreaRef = useRef<HTMLDivElement>(null);

  const activeCompany = useMemo(
    () => companies.find((c) => c.id === activeCompanyId) || companies[0],
    [companies, activeCompanyId]
  );

  const customers = useMemo(
    () => rawCustomers.filter((c) => c.companyId === activeCompanyId),
    [rawCustomers, activeCompanyId]
  );

  if (!isOpen) return null;

  // Pick first non-cash customer or default to Cash Sales
  const targetParty = customers.find((c) => c.account !== 'Cash Sales') || customers[0];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-3xl overflow-hidden border border-gray-200 flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-md bg-[#EDF3FF] flex items-center justify-center text-[#1B59F8]">
              <FileText size={18} />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">Balance Confirmation Letter</h2>
              <p className="text-xs text-gray-500">
                Auditor & Statutory Year-End Sundry Debtors Confirmation
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 border border-gray-300 text-gray-700 text-xs font-medium rounded-md hover:bg-gray-100 flex items-center gap-1.5 transition-colors"
            >
              <Printer size={14} /> Print
            </button>
            <button
              onClick={() => alert('Exporting Balance Confirmation statement as PDF...')}
              className="px-3 py-1.5 bg-[#1B59F8] text-white text-xs font-medium rounded-md hover:bg-blue-700 flex items-center gap-1.5 transition-colors"
            >
              <Download size={14} /> Export PDF
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-200 rounded-md transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Printable Document Area */}
        <div className="p-8 overflow-y-auto flex-1 bg-gray-100">
          <div
            ref={printAreaRef}
            className="bg-white p-8 rounded-lg shadow-xs border border-gray-200 max-w-2xl mx-auto space-y-6 text-gray-800"
          >
            {/* Letterhead */}
            <div className="border-b-2 border-gray-800 pb-4 flex justify-between items-start">
              <div>
                <h1 className="text-lg font-bold text-gray-900 uppercase tracking-wide">
                  {activeCompany.legalName}
                </h1>
                <p className="text-xs text-gray-600 mt-0.5">{activeCompany.address}</p>
                <p className="text-xs text-gray-600">
                  GSTIN: <span className="font-mono font-semibold">{activeCompany.gstin}</span> |
                  Phone: {activeCompany.phone}
                </p>
              </div>
              <div className="text-right">
                <span className="text-[11px] font-bold text-[#1B59F8] uppercase tracking-wider block">
                  STATUTORY AUDIT CONFIRMATION
                </span>
                <span className="text-xs text-gray-500">FY: {activeFinancialYearId}</span>
              </div>
            </div>

            {/* Date & Addressee */}
            <div className="flex justify-between items-start text-xs">
              <div>
                <p className="font-bold text-gray-700 mb-1">To:</p>
                <p className="text-sm font-bold text-gray-900">{targetParty?.account}</p>
                <p className="text-gray-600">{targetParty?.address || 'Tamil Nadu, India'}</p>
                <p className="text-gray-600">
                  GSTIN: <span className="font-mono">{targetParty?.gstin || 'Unregistered'}</span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-gray-500">
                  Date: <span className="font-semibold text-gray-800">{new Date().toLocaleDateString('en-IN')}</span>
                </p>
                <p className="text-gray-500">
                  Ref No: <span className="font-mono text-gray-800">BC-{targetParty?.id.slice(-5).toUpperCase()}</span>
                </p>
              </div>
            </div>

            {/* Subject */}
            <div className="bg-gray-50 p-2.5 rounded border border-gray-200 text-xs font-semibold text-gray-800">
              Subject: Confirmation of Ledger Account Balance as on {new Date().toLocaleDateString('en-IN')}
            </div>

            {/* Body */}
            <div className="text-xs text-gray-700 space-y-3 leading-relaxed">
              <p>Dear Sir / Madam,</p>
              <p>
                In connection with the statutory audit and verification of our financial books for the Financial
                Year <strong>{activeFinancialYearId}</strong>, please examine your records and confirm whether
                the balance stated below agrees with your books of account.
              </p>

              {/* Balance Box */}
              <div className="p-4 bg-[#EDF3FF] border border-[#1B59F8]/20 rounded-lg flex items-center justify-between">
                <div>
                  <span className="text-xs text-gray-600 block">Ledger Balance in our books:</span>
                  <span className="text-xl font-bold text-[#1B59F8]">
                    ₹{targetParty ? targetParty.closingBalance.toFixed(2) : '0.00'} {targetParty?.closingBalanceType || 'Dr'}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[11px] text-gray-500 block">Under Account Group:</span>
                  <span className="text-xs font-semibold text-gray-800">
                    {targetParty?.underGroup || 'Sundry Debtors'}
                  </span>
                </div>
              </div>

              <p>
                Please verify the above figure and sign and stamp in the space provided below. If you notice any
                discrepancy, kindly furnish the details along with statement of accounts to our billing desk.
              </p>
            </div>

            {/* Confirmation Stamp Section */}
            <div className="grid grid-cols-2 gap-8 pt-8 border-t border-gray-200 text-xs">
              <div>
                <p className="font-semibold text-gray-900 mb-12">
                  For {activeCompany.legalName}
                </p>
                <p className="text-gray-500 border-t border-gray-300 pt-1 w-44">
                  Authorized Signatory
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-gray-900 mb-12">
                  Party Confirmation & Seal
                </p>
                <p className="text-gray-500 border-t border-gray-300 pt-1 ml-auto w-44">
                  Customer Signature & Stamp
                </p>
              </div>
            </div>

            {/* Bottom note */}
            <div className="pt-2 flex items-center justify-between text-[10px] text-gray-400">
              <span className="flex items-center gap-1">
                <CheckCircle2 size={12} className="text-green-600" /> Generated via Curatech Cloud ERP
              </span>
              <span>Confidential & Proprietary</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
