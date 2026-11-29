import React from 'react';
import {
  FileText,
  Plus,
  Download,
  Printer,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldAlert,
  Building,
  CreditCard,
  Layers,
  ArrowDownLeft,
  ArrowUpRight,
  Repeat,
  Sliders,
  Settings as SettingsIcon,
} from 'lucide-react';
import { useMunimStore } from '../../store/munimStore';
import { NavigationRoute } from '../../types/erpTypes';

interface GenericModuleViewProps {
  route: NavigationRoute;
}

export const GenericModuleView: React.FC<GenericModuleViewProps> = ({ route }) => {
  const activeCompany = useMunimStore((s) => s.getActiveCompany());
  const activeFinancialYearId = useMunimStore((s) => s.activeFinancialYearId);
  const setIsCreateCustomerModalOpen = useMunimStore((s) => s.setIsCreateCustomerModalOpen);
  const setIsCreateSalesOrderModalOpen = useMunimStore((s) => s.setIsCreateSalesOrderModalOpen);
  const setIsCreateItemModalOpen = useMunimStore((s) => s.setIsCreateItemModalOpen);

  const getModuleConfig = (r: NavigationRoute) => {
    switch (r) {
      case 'account-master':
        return {
          title: 'Account Master',
          subtitle: 'Chart of Accounts, Ledger Groups, Bank & Cash with UPI QR setup',
          actionText: '+ Create Ledger',
          onAction: () => alert('New Ledger Creation Wizard'),
          kpis: [
            { label: 'Total Ledgers', value: '42 Active Accounts' },
            { label: 'Bank Accounts', value: '2 Linked Accounts' },
            { label: 'Primary Cash Drawer', value: '₹24,500.00' },
          ],
          records: [
            { col1: 'HDFC Current A/c - 502000123456', col2: 'Bank Accounts', col3: '₹1,25,000.00 Dr', status: 'Reconciled' },
            { col1: 'SBI Overdraft A/c - 3311224455', col2: 'Bank OD A/c', col3: '₹50,000.00 Cr', status: 'Active' },
            { col1: 'Petty Cash Coimbatore Branch', col2: 'Cash-in-hand', col3: '₹12,450.00 Dr', status: 'Verified' },
            { col1: 'Input CGST @ 2.5%', col2: 'Duties & Taxes', col3: '₹4,890.00 Dr', status: 'Active' },
            { col1: 'Input SGST @ 2.5%', col2: 'Duties & Taxes', col3: '₹4,890.00 Dr', status: 'Active' },
          ],
        };
      case 'purchase-bill':
      case 'purchase-order':
        return {
          title: 'Purchase Bill / Invoices',
          subtitle: 'Inward material bills with ITC claiming, vendor Debit Notes & Purchase Orders',
          actionText: '+ Create Purchase Bill',
          onAction: () => alert('New Purchase Bill Entry with AI invoice OCR'),
          kpis: [
            { label: 'Total Inward Bills', value: '18 Vouchers' },
            { label: 'Pending Payment', value: '₹34,800.00' },
            { label: 'Eligible ITC', value: '₹9,780.00' },
          ],
          records: [
            { col1: 'PB-2026-081 — Balaji Fabrics & Textile Mill', col2: 'Cotton Oxford Raw Fabric', col3: '₹45,000.00', status: 'Verified' },
            { col1: 'PB-2026-080 — Surat Yarn Traders', col2: 'Polyester Thread Cones', col3: '₹18,500.00', status: 'Paid' },
            { col1: 'PB-2026-079 — Royal Buttons & Zippers Ltd', col2: 'Horn Buttons & Concealed Zippers', col3: '₹6,400.00', status: 'Pending' },
          ],
        };
      case 'expenses':
        return {
          title: 'Direct & Indirect Expenses',
          subtitle: 'GST/RCM operational overheads, showroom rent, power, and staff wages',
          actionText: '+ Record Expense',
          onAction: () => alert('Record Operational Expense'),
          kpis: [
            { label: 'Total MTD Expenses', value: '₹35,000.00' },
            { label: 'RCM Eligible', value: '₹3,400.00' },
            { label: 'Cash Outflow', value: '₹14,200.00' },
          ],
          records: [
            { col1: 'EXP-104 — Showroom Rent (Commercial Complex)', col2: 'Indirect Expense', col3: '₹18,000.00', status: 'Settled' },
            { col1: 'EXP-103 — TNEB Electricity Power Charges', col2: 'Utility Expense', col3: '₹4,200.00', status: 'Paid' },
            { col1: 'EXP-102 — Packaging Boxes & Hangtag Printing', col2: 'Direct Expense', col3: '₹6,800.00', status: 'Settled' },
          ],
        };
      case 'receipt':
        return {
          title: 'Customer Receipt Voucher',
          subtitle: 'Bill-by-bill customer settlement, advance deposits, and UPI settlements',
          actionText: '+ Record Receipt',
          onAction: () => alert('Record Customer Receipt'),
          kpis: [
            { label: 'Total Receipts (MTD)', value: '₹1,18,000.00' },
            { label: 'Direct UPI Inward', value: '₹72,000.00' },
            { label: 'Cheques in Clearance', value: '₹15,000.00' },
          ],
          records: [
            { col1: 'REC-089 — Kumaran Silks & Sarees', col2: 'Settlement against SO-2026-001', col3: '₹25,000.00', status: 'Cleared' },
            { col1: 'REC-088 — Sree Balaji Textiles', col2: 'Advance Part Payment', col3: '₹10,000.00', status: 'Cleared' },
          ],
        };
      case 'payment':
        return {
          title: 'Vendor Payment Voucher',
          subtitle: 'Against-bill settlements, TDS deduction, and outward RTGS/NEFT transfers',
          actionText: '+ Make Payment',
          onAction: () => alert('Record Vendor Payment'),
          kpis: [
            { label: 'Total Payments (MTD)', value: '₹58,000.00' },
            { label: 'TDS Deducted (194Q)', value: '₹580.00' },
            { label: 'Bank RTGS Outward', value: '₹48,000.00' },
          ],
          records: [
            { col1: 'PAY-045 — Balaji Fabrics Mill', col2: 'NEFT to HDFC Bank A/c', col3: '₹35,000.00', status: 'Transferred' },
            { col1: 'PAY-044 — Royal Buttons Ltd', col2: 'IMPS Outward Settlement', col3: '₹6,400.00', status: 'Success' },
          ],
        };
      case 'contra':
        return {
          title: 'Contra Voucher',
          subtitle: 'Cash deposit into bank, cash withdrawal for drawer, and inter-bank transfers',
          actionText: '+ Record Contra Entry',
          onAction: () => alert('New Contra Transfer'),
          kpis: [
            { label: 'Contra Transferred', value: '₹45,000.00' },
            { label: 'Cash Drawer Deposited', value: '₹30,000.00' },
            { label: 'Inter-Bank Transfer', value: '₹15,000.00' },
          ],
          records: [
            { col1: 'CTR-021 — Cash Deposit into HDFC A/c', col2: 'Cash Drawer -> HDFC Bank', col3: '₹30,000.00', status: 'Verified' },
            { col1: 'CTR-020 — HDFC Current to SBI OD', col2: 'Inter-Bank Transfer', col3: '₹15,000.00', status: 'Verified' },
          ],
        };
      case 'bank-recon':
        return {
          title: 'Bank Statement Reconciliation (BRS)',
          subtitle: 'Auto-match book entries against bank statements with Excel / CSV statement parser',
          actionText: 'Upload Bank Statement',
          onAction: () => alert('Upload Bank Statement CSV/Excel'),
          kpis: [
            { label: 'Book Balance', value: '₹1,25,000.00' },
            { label: 'Bank Statement Balance', value: '₹1,25,000.00' },
            { label: 'Difference', value: '₹0.00 (Matched)' },
          ],
          records: [
            { col1: 'HDFC Statement Row #1029 — UPI QR Settlement', col2: 'Matched with REC-089', col3: '₹25,000.00', status: 'Matched' },
            { col1: 'HDFC Statement Row #1028 — Vendor NEFT Transfer', col2: 'Matched with PAY-045', col3: '₹35,000.00', status: 'Matched' },
          ],
        };
      case 'journal':
        return {
          title: 'Journal Voucher',
          subtitle: 'Manual double-entry adjustments, depreciation, bad debts, and year-end closing entries',
          actionText: '+ New Journal Voucher',
          onAction: () => alert('Create Journal Voucher'),
          kpis: [
            { label: 'Total Adjustment Entries', value: '14 Vouchers' },
            { label: 'Debit Total', value: '₹35,000.00' },
            { label: 'Credit Total', value: '₹35,000.00' },
          ],
          records: [
            { col1: 'JV-005 — Monthly Machinery Depreciation', col2: 'Depreciation A/c Dr to Sewing Machinery', col3: '₹3,500.00', status: 'Posted' },
            { col1: 'JV-004 — Year-End Inventory Shrinkage', col2: 'Stock Loss Dr to Trading Inventory', col3: '₹1,200.00', status: 'Posted' },
          ],
        };
      case 'stock-adjustment':
        return {
          title: 'Stock Adjustment',
          subtitle: 'Physical inventory audit, damage, expiry, shrinkage, and quality adjustments',
          actionText: '+ Adjust Stock',
          onAction: () => alert('Physical Stock Adjustment'),
          kpis: [
            { label: 'Physical Audit Status', value: 'Complete' },
            { label: 'Total Discrepancy', value: '-2 Pieces' },
            { label: 'Net Adjustment Value', value: '₹-1,200.00' },
          ],
          records: [
            { col1: 'ADJ-012 — Cotton Oxford Shirt (SHIRT-OXF-001)', col2: 'Fabric Defect / Damaged in Transit', col3: '-2 Pcs', status: 'Approved' },
          ],
        };
      case 'stock-journal':
        return {
          title: 'Stock Journal & Godown Transfer',
          subtitle: 'Inter-godown transfers and Bill of Materials (BOM) manufacturing consumption',
          actionText: '+ Inter-Godown Transfer',
          onAction: () => alert('Inter-Godown Transfer'),
          kpis: [
            { label: 'Main Warehouse Stock', value: '185 Pcs' },
            { label: 'Retail Showroom Display', value: '80 Pcs' },
            { label: 'In-Transit Stock', value: '0 Pcs' },
          ],
          records: [
            { col1: 'STJ-008 — Transfer Main Godown to Retail Rack', col2: '50 Pcs Pure Cotton Oxford Shirts', col3: 'Completed', status: 'Transferred' },
          ],
        };
      case 'job-work':
        return {
          title: 'Job Work Register',
          subtitle: 'Job Work Out, Job Work In, dyeing/tailoring wastage tracking & challan reconciliation',
          actionText: '+ Job Work Challan',
          onAction: () => alert('New Job Work Outward Challan'),
          kpis: [
            { label: 'Active Job Workers', value: '3 Units' },
            { label: 'Material with Job Worker', value: '350 Metres' },
            { label: 'Permitted Wastage', value: '2.5%' },
          ],
          records: [
            { col1: 'JW-OUT-004 — Sri Lakshmi Dyeing Works', col2: '200 Mtr Grey Cotton Fabric for Indigo Dyeing', col3: 'Due in 4 Days', status: 'In Process' },
          ],
        };
      case 'gst-filing':
        return {
          title: 'Statutory GST Filing Portal',
          subtitle: 'Direct GST portal integration for GSTR-1, GSTR-2B, and GSTR-3B monthly compliance',
          actionText: 'Connect GST Portal',
          onAction: () => alert('Direct GST API Authentication Dialog'),
          kpis: [
            { label: 'GSTIN Verified', value: activeCompany.gstin },
            { label: 'Current Filing Status', value: 'GSTR-3B Filed (On Time)' },
            { label: 'Available Cash Ledger', value: '₹8,450.00' },
          ],
          records: [
            { col1: 'GSTR-1 Outward Supply (March 2026)', col2: 'ARN: AA330326001234F', col3: 'Filed on 11-Apr-2026', status: 'Success' },
            { col1: 'GSTR-3B Monthly Return (March 2026)', col2: 'ARN: AB330326009876Q', col3: 'Filed on 20-Apr-2026', status: 'Success' },
          ],
        };
      case 'settings':
      default:
        return {
          title: 'Company & ERP Settings',
          subtitle: 'Company details, Invoice Print templates, Tax APIs, User RBAC & Tally Bridge',
          actionText: 'Save Configuration',
          onAction: () => alert('Settings Saved Successfully'),
          kpis: [
            { label: 'Active Company', value: activeCompany.name },
            { label: 'Current Financial Year', value: activeFinancialYearId },
            { label: 'Cloud Backup', value: 'Automated (Every 6 hrs)' },
          ],
          records: [
            { col1: 'Tax Invoice Template', col2: 'A4 Modern Elegant Template with UPI QR', col3: 'Default', status: 'Active' },
            { col1: 'E-Invoice IRN & E-Way Bill', col2: 'NIC Direct API Bridge Configured', col3: 'Production', status: 'Connected' },
            { col1: 'Tally Prime Auto-Sync', col2: 'Tally XML Bridge Port 9000', col3: 'Enabled', status: 'Syncing' },
            { col1: 'User Roles & Permissions', col2: 'Admin (1), Cashier (2), CA Auditor (1)', col3: '4 Users', status: 'Secure' },
          ],
        };
    }
  };

  const config = getModuleConfig(route);

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-white">
      {/* Top Header */}
      <div className="px-3 sm:px-6 py-3 sm:py-4 border-b border-gray-200 flex flex-wrap items-center justify-between gap-2.5 shrink-0 bg-white">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-bold text-gray-900">{config.title}</h1>
            <span className="px-2 py-0.5 text-xs font-semibold bg-[#EDF3FF] text-[#1B59F8] rounded-full border border-blue-200">
              {activeCompany.name} • {activeFinancialYearId}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">{config.subtitle}</p>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            onClick={() => window.print()}
            className="px-3 py-1.5 border border-gray-300 text-gray-700 text-xs font-medium rounded-md hover:bg-gray-50 flex items-center gap-1.5 transition-colors"
          >
            <Printer size={13} /> Print
          </button>
          <button
            onClick={() => alert(`Exporting ${config.title} data...`)}
            className="px-3 py-1.5 border border-gray-300 text-gray-700 text-xs font-medium rounded-md hover:bg-gray-50 flex items-center gap-1.5 transition-colors"
          >
            <Download size={13} /> Export
          </button>
          <button
            onClick={config.onAction}
            className="px-4 py-1.5 bg-[#1B59F8] text-white text-xs font-semibold rounded-md hover:bg-blue-700 shadow-xs flex items-center gap-1.5 transition-colors"
          >
            <Plus size={15} /> {config.actionText}
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="px-3 sm:px-6 py-2.5 sm:py-3 bg-[#F8FAFC] border-b border-gray-200 grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4 shrink-0">
        {config.kpis.map((kpi, idx) => (
          <div key={idx} className="bg-white p-3 rounded-lg border border-gray-200 shadow-2xs">
            <span className="text-[11px] text-gray-500 font-medium block">{kpi.label}</span>
            <span className="text-sm font-bold text-gray-900 mt-0.5 block">{kpi.value}</span>
          </div>
        ))}
      </div>

      {/* Main Records List */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-6">
        <div className="border border-gray-200 rounded-xl overflow-hidden shadow-2xs">
          <div className="px-4 py-3 bg-gray-50/80 border-b border-gray-200 flex items-center justify-between text-xs font-semibold text-gray-600">
            <span>Register & Log Details</span>
            <span>Status / Verification</span>
          </div>
          <div className="divide-y divide-gray-100">
            {config.records.map((rec, i) => (
              <div
                key={i}
                className="px-4 py-3.5 flex items-center justify-between hover:bg-gray-50/80 transition-colors text-xs"
              >
                <div>
                  <div className="font-semibold text-gray-900">{rec.col1}</div>
                  <div className="text-[11px] text-gray-500 mt-0.5">{rec.col2}</div>
                </div>
                <div className="flex items-center space-x-4">
                  <span className="font-bold text-gray-800 font-mono">{rec.col3}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-[#1B59F8] border border-blue-200">
                    {rec.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer bar */}
      <div className="px-3 sm:px-6 py-2 sm:py-2.5 bg-gray-50 border-t border-gray-200 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500 shrink-0">
        <div>
          Showing {config.records.length} Records • Scoped to {activeCompany.name}
        </div>
        <div className="font-mono text-[11px] text-gray-400">
          SHORTCUTS: <span className="text-gray-700 font-semibold">ALT + N</span> Create • <span className="text-gray-700 font-semibold">ESC</span> Dismiss
        </div>
      </div>
    </div>
  );
};
