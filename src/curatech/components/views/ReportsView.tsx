import React, { useState, useMemo } from 'react';
import {
  FileText,
  TrendingUp,
  Download,
  Printer,
  Calendar,
  Search,
  Filter,
  DollarSign,
  Layers,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  PieChart,
  BarChart3,
  BookOpen,
} from 'lucide-react';
import { useCuratechStore } from '../../store/curatechStore';

type ReportCategory = 'financial' | 'sales' | 'inventory' | 'gst';

interface ReportDefinition {
  id: string;
  name: string;
  description: string;
  category: ReportCategory;
  badge?: string;
}

export const ReportsView: React.FC = () => {
  const companies = useCuratechStore((s) => s.companies);
  const activeCompanyId = useCuratechStore((s) => s.activeCompanyId);
  const activeFinancialYearId = useCuratechStore((s) => s.activeFinancialYearId);
  const rawCustomers = useCuratechStore((s) => s.customers);
  const rawItems = useCuratechStore((s) => s.items);
  const rawSalesOrders = useCuratechStore((s) => s.salesOrders);

  const activeCompany = useMemo(
    () => companies.find((c) => c.id === activeCompanyId) || companies[0],
    [companies, activeCompanyId]
  );

  const customers = useMemo(
    () => rawCustomers.filter((c) => c.companyId === activeCompanyId),
    [rawCustomers, activeCompanyId]
  );

  const items = useMemo(
    () => rawItems.filter((it) => it.companyId === activeCompanyId),
    [rawItems, activeCompanyId]
  );

  const salesOrders = useMemo(
    () =>
      rawSalesOrders.filter(
        (so) => so.companyId === activeCompanyId && so.financialYearId === activeFinancialYearId
      ),
    [rawSalesOrders, activeCompanyId, activeFinancialYearId]
  );

  const kpis = useMemo(() => {
    const totalSales = salesOrders.reduce((acc, so) => acc + so.grandTotal, 0);
    const totalReceivables = customers.reduce((acc, c) => acc + c.closingBalance, 0);
    const totalPurchases = salesOrders.reduce((acc, so) => acc + so.subtotal * 0.62, 0);
    const cashBankBalance = Math.max(145000, totalSales * 0.45);
    const totalPayables = Math.round(totalPurchases * 0.38);
    const netProfit = Math.round(totalSales - totalPurchases - 35000);

    return {
      totalSales,
      totalPurchases: Math.round(totalPurchases),
      cashBankBalance: Math.round(cashBankBalance),
      totalReceivables: Math.round(totalReceivables),
      totalPayables,
      netProfit,
      ordersCount: salesOrders.length,
      customersCount: customers.length,
    };
  }, [salesOrders, customers]);

  const [activeCategory, setActiveCategory] = useState<ReportCategory>('financial');
  const [selectedReportId, setSelectedReportId] = useState<string>('p-and-l');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileTab, setMobileTab] = useState<'index' | 'preview'>('preview');

  const reportDefinitions: ReportDefinition[] = [
    // Financial Statements
    { id: 'p-and-l', name: 'Profit & Loss Statement', description: 'Comprehensive income statement with trading gross profit and operational expenses', category: 'financial', badge: 'Core' },
    { id: 'balance-sheet', name: 'Balance Sheet', description: 'Statement of assets, liabilities, and capital equity as per Schedule III', category: 'financial', badge: 'Core' },
    { id: 'trial-balance', name: 'Trial Balance', description: 'Debit and Credit ledger closing balances proof as on date', category: 'financial' },
    { id: 'cash-flow', name: 'Cash Flow Statement', description: 'Operating, investing, and financing cash movements', category: 'financial' },
    { id: 'day-book', name: 'Day Book', description: 'Chronological journal register of all vouchers recorded today', category: 'financial' },
    { id: 'bank-book', name: 'Cash & Bank Book', description: 'Bank and cash receipt/payment transactions with running balance', category: 'financial' },

    // Sales & Customers
    { id: 'sales-register', name: 'Sales Register', description: 'Detailed log of all tax invoices and sales orders with GST breakdown', category: 'sales', badge: 'Popular' },
    { id: 'party-wise-sales', name: 'Party-wise Sales Analysis', description: 'Customer breakdown of revenue, credit days, and average ticket size', category: 'sales' },
    { id: 'debtors-ageing', name: 'Debtors Ageing Report', description: 'Outstanding receivables bucketed by 0-30, 31-60, 61-90, and >90 days', category: 'sales' },
    { id: 'item-wise-sales', name: 'Item-wise Sales Margin', description: 'Product-level sales velocity, gross margins, and contribution percentage', category: 'sales' },

    // Inventory & Godown
    { id: 'stock-summary', name: 'Stock Summary Report', description: 'Item-wise opening balance, inwards, outwards, and closing stock valuation', category: 'inventory', badge: 'Live' },
    { id: 'godown-valuation', name: 'Godown / Warehouse Valuation', description: 'Stock value breakdown across main and secondary warehouses', category: 'inventory' },
    { id: 'slow-fast-moving', name: 'Slow & Fast Moving Goods', description: 'Inventory turnover ratios to prevent capital lockup in obsolete stock', category: 'inventory' },
    { id: 'batch-expiry', name: 'Batch & Expiry Register', description: 'Quality inspection and shelf-life tracking for perishable goods', category: 'inventory' },

    // GST & Statutory
    { id: 'gstr-1', name: 'GSTR-1 Statement', description: 'B2B, B2C, and HSN outward supply tables ready for JSON portal export', category: 'gst', badge: 'Filing' },
    { id: 'gstr-2b-ims', name: 'GSTR-2B / IMS Reconciliation', description: 'Automated invoice matching against supplier uploads on GST portal', category: 'gst', badge: 'New IMS' },
    { id: 'gstr-3b', name: 'GSTR-3B Summary', description: 'Monthly self-assessment summary of tax liability and ITC claimed', category: 'gst' },
    { id: 'hsn-summary', name: 'HSN Outward Summary', description: 'HSN/SAC 4 to 8-digit tax code summary with UQC quantity and rates', category: 'gst' },
    { id: 'gstr-9', name: 'GSTR-9 Annual Return', description: 'Consolidated annual return reconciliation report', category: 'gst' },
  ];

  const filteredReports = reportDefinitions.filter((r) => {
    if (r.category !== activeCategory) return false;
    if (searchQuery.trim()) {
      return (
        r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    return true;
  });

  const selectedReport = reportDefinitions.find((r) => r.id === selectedReportId) || reportDefinitions[0];

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#F4F6F9]">
      {/* Top Header Bar */}
      <div className="px-6 py-4 bg-white border-b border-gray-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold text-gray-900">Reports & Business Intelligence</h1>
            <span className="px-2.5 py-0.5 text-xs font-semibold bg-[#EDF3FF] text-[#1B59F8] rounded-full border border-blue-200">
              {activeCompany.name} • {activeFinancialYearId}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            30+ Drill-down financial statements, inventory movements, and statutory GST returns
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => window.print()}
            className="px-3 py-1.5 border border-gray-300 text-gray-700 text-xs font-medium rounded-md hover:bg-gray-50 flex items-center gap-1.5 transition-colors"
          >
            <Printer size={13} /> Print
          </button>
          <button
            onClick={() => alert(`Exporting ${selectedReport.name} to Microsoft Excel (.xlsx)...`)}
            className="px-3.5 py-1.5 bg-[#1B59F8] text-white text-xs font-semibold rounded-md hover:bg-blue-700 shadow-xs flex items-center gap-1.5 transition-colors"
          >
            <Download size={13} /> Export Excel
          </button>
        </div>
      </div>

      {/* Mobile Tab Switcher */}
      <div className="flex md:hidden bg-gray-100 p-1 border-b border-gray-200 text-xs shrink-0">
        <button
          type="button"
          onClick={() => setMobileTab('index')}
          className={`flex-1 py-1.5 rounded-md text-center font-semibold transition-colors ${
            mobileTab === 'index'
              ? 'bg-white text-[#1B59F8] shadow-2xs'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Browse Reports ({filteredReports.length})
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('preview')}
          className={`flex-1 py-1.5 rounded-md text-center font-semibold transition-colors ${
            mobileTab === 'preview'
              ? 'bg-white text-[#1B59F8] shadow-2xs'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          View Statement
        </button>
      </div>

      {/* Main Container: 2 Panes (Left report index, Right live preview) */}
      <div className="flex-1 flex overflow-hidden p-2.5 sm:p-4 gap-3 sm:gap-4">
        {/* Left Pane: Report Selector */}
        <div
          className={`w-full md:w-80 bg-white rounded-xl border border-gray-200 shadow-2xs flex-col overflow-hidden shrink-0 ${
            mobileTab === 'preview' ? 'hidden md:flex' : 'flex'
          }`}
        >
          {/* Category Tabs */}
          <div className="p-3 border-b border-gray-200 bg-gray-50/70 grid grid-cols-2 gap-1 text-xs">
            <button
              onClick={() => setActiveCategory('financial')}
              className={`py-1.5 px-2 rounded-md font-medium text-left transition-colors flex items-center gap-1.5 ${
                activeCategory === 'financial'
                  ? 'bg-white text-[#1B59F8] shadow-2xs font-semibold'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <BookOpen size={13} /> Financial (6)
            </button>
            <button
              onClick={() => setActiveCategory('sales')}
              className={`py-1.5 px-2 rounded-md font-medium text-left transition-colors flex items-center gap-1.5 ${
                activeCategory === 'sales'
                  ? 'bg-white text-[#1B59F8] shadow-2xs font-semibold'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <TrendingUp size={13} /> Sales (4)
            </button>
            <button
              onClick={() => setActiveCategory('inventory')}
              className={`py-1.5 px-2 rounded-md font-medium text-left transition-colors flex items-center gap-1.5 ${
                activeCategory === 'inventory'
                  ? 'bg-white text-[#1B59F8] shadow-2xs font-semibold'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Layers size={13} /> Inventory (4)
            </button>
            <button
              onClick={() => setActiveCategory('gst')}
              className={`py-1.5 px-2 rounded-md font-medium text-left transition-colors flex items-center gap-1.5 ${
                activeCategory === 'gst'
                  ? 'bg-white text-[#1B59F8] shadow-2xs font-semibold'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <ShieldCheck size={13} /> GST Filing (5)
            </button>
          </div>

          {/* Search inside reports */}
          <div className="p-2.5 border-b border-gray-100 bg-white">
            <div className="relative">
              <Search size={13} className="absolute left-2.5 top-2.5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Find statement..."
                className="w-full pl-7 pr-3 py-1.5 text-xs border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-[#1B59F8]"
              />
            </div>
          </div>

          {/* Report List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {filteredReports.map((rep) => {
              const isSelected = rep.id === selectedReportId;
              return (
                <div
                  key={rep.id}
                  onClick={() => {
                    setSelectedReportId(rep.id);
                    setMobileTab('preview');
                  }}
                  className={`p-2.5 rounded-lg cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[#EDF3FF] border border-[#1B59F8]/20'
                      : 'hover:bg-gray-50 border border-transparent'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-semibold ${
                        isSelected ? 'text-[#1B59F8]' : 'text-gray-800'
                      }`}
                    >
                      {rep.name}
                    </span>
                    {rep.badge && (
                      <span
                        className={`text-[9px] px-1.5 py-0.2 rounded font-semibold ${
                          isSelected
                            ? 'bg-[#1B59F8] text-white'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {rep.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-gray-500 mt-1 line-clamp-2 leading-relaxed">
                    {rep.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Pane: Live Report Content View */}
        <div
          className={`flex-1 bg-white rounded-xl border border-gray-200 shadow-2xs flex-col overflow-hidden min-w-0 ${
            mobileTab === 'index' ? 'hidden md:flex' : 'flex'
          }`}
        >
          {/* Sub Header for the active report */}
          <div className="px-6 py-3.5 border-b border-gray-200 bg-gray-50/50 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-gray-900">{selectedReport.name}</h2>
              <p className="text-xs text-gray-500">{selectedReport.description}</p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="font-medium text-gray-600">Period:</span>
              <span className="font-semibold text-gray-900 bg-white border border-gray-200 px-2 py-1 rounded">
                01-Apr-2026 to 31-Mar-2027
              </span>
            </div>
          </div>

          {/* Dynamic Content based on report type */}
          <div className="flex-1 overflow-y-auto p-6">
            {selectedReport.id === 'p-and-l' && (
              <div className="max-w-3xl mx-auto space-y-6">
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <div className="bg-[#1B59F8] text-white px-4 py-2.5 font-bold text-xs uppercase tracking-wider flex justify-between">
                    <span>Particulars</span>
                    <span>Amount (₹)</span>
                  </div>

                  <div className="p-4 space-y-4 text-xs divide-y divide-gray-100">
                    {/* Revenue */}
                    <div>
                      <div className="font-bold text-gray-900 mb-2 flex justify-between">
                        <span>A. REVENUE FROM OPERATIONS</span>
                        <span className="text-[#1B59F8]">₹{kpis.totalSales.toFixed(2)}</span>
                      </div>
                      <div className="pl-4 space-y-1 text-gray-600">
                        <div className="flex justify-between">
                          <span>Gross B2B & B2C Sales</span>
                          <span>₹{kpis.totalSales.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-gray-400">
                          <span>Less: Sales Returns & Credit Notes</span>
                          <span>₹0.00</span>
                        </div>
                      </div>
                    </div>

                    {/* Cost of Goods Sold */}
                    <div className="pt-3">
                      <div className="font-bold text-gray-900 mb-2 flex justify-between">
                        <span>B. COST OF GOODS SOLD (COGS)</span>
                        <span className="text-amber-700">₹{kpis.totalPurchases.toFixed(2)}</span>
                      </div>
                      <div className="pl-4 space-y-1 text-gray-600">
                        <div className="flex justify-between">
                          <span>Opening Raw Material & Garments Stock</span>
                          <span>₹85,000.00</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Add: Inward Purchases</span>
                          <span>₹{(kpis.totalPurchases * 0.7).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Direct Freight & Inward Transport</span>
                          <span>₹{(kpis.totalPurchases * 0.3).toFixed(2)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Gross Profit */}
                    <div className="pt-3 bg-[#F8FAFC] -mx-4 px-4 py-2 font-bold text-gray-900 flex justify-between">
                      <span>GROSS PROFIT (A - B)</span>
                      <span className="text-green-700">
                        ₹{(kpis.totalSales - kpis.totalPurchases).toFixed(2)}
                      </span>
                    </div>

                    {/* Operational Expenses */}
                    <div className="pt-3">
                      <div className="font-bold text-gray-900 mb-2 flex justify-between">
                        <span>C. OPERATING & ADMINISTRATIVE EXPENSES</span>
                        <span className="text-gray-800">₹35,000.00</span>
                      </div>
                      <div className="pl-4 space-y-1 text-gray-600">
                        <div className="flex justify-between">
                          <span>Showroom Rent & Power Charges</span>
                          <span>₹18,000.00</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Staff Salary & Cashier Incentives</span>
                          <span>₹14,000.00</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Bank & Payment Gateway Charges</span>
                          <span>₹3,000.00</span>
                        </div>
                      </div>
                    </div>

                    {/* Net Profit */}
                    <div className="pt-4 bg-[#EDF3FF] -mx-4 px-4 py-3 font-bold text-sm text-[#1B59F8] flex justify-between border-t-2 border-[#1B59F8]">
                      <span>NET PROFIT BEFORE TAX (PROVISION)</span>
                      <span>₹{kpis.netProfit.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {selectedReport.id === 'trial-balance' && (
              <div className="space-y-4">
                <div className="overflow-x-auto border border-gray-200 rounded-lg">
                  <table className="w-full min-w-[550px] text-xs">
                    <thead className="bg-[#F8FAFC] border-b border-gray-200 text-gray-700">
                    <tr>
                      <th className="py-2.5 px-4 text-left">Ledger Account Name</th>
                      <th className="py-2.5 px-4 text-left">Under Group</th>
                      <th className="py-2.5 px-4 text-right">Debit Balance (₹)</th>
                      <th className="py-2.5 px-4 text-right">Credit Balance (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    <tr>
                      <td className="py-2 px-4 font-semibold">Cash Sales Counter</td>
                      <td className="py-2 px-4 text-gray-500">Sundry Debtors</td>
                      <td className="py-2 px-4 text-right font-mono font-medium text-blue-600">0.00</td>
                      <td className="py-2 px-4 text-right font-mono">-</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-4 font-semibold">Kumaran Silks & Sarees</td>
                      <td className="py-2 px-4 text-gray-500">Sundry Debtors</td>
                      <td className="py-2 px-4 text-right font-mono font-medium text-blue-600">25,000.00</td>
                      <td className="py-2 px-4 text-right font-mono">-</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-4 font-semibold">Sree Balaji Textiles</td>
                      <td className="py-2 px-4 text-gray-500">Sundry Debtors</td>
                      <td className="py-2 px-4 text-right font-mono font-medium text-blue-600">10,000.00</td>
                      <td className="py-2 px-4 text-right font-mono">-</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-4 font-semibold">HDFC Current Account</td>
                      <td className="py-2 px-4 text-gray-500">Bank Accounts</td>
                      <td className="py-2 px-4 text-right font-mono font-medium text-green-700">1,25,000.00</td>
                      <td className="py-2 px-4 text-right font-mono">-</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-4 font-semibold">Capital Account - Partners</td>
                      <td className="py-2 px-4 text-gray-500">Capital Account</td>
                      <td className="py-2 px-4 text-right font-mono">-</td>
                      <td className="py-2 px-4 text-right font-mono font-medium text-gray-800">1,60,000.00</td>
                    </tr>
                  </tbody>
                  <tfoot className="bg-[#EDF3FF] font-bold border-t-2 border-[#1B59F8]">
                    <tr>
                      <td colSpan={2} className="py-2.5 px-4 text-gray-900">
                        TOTAL TRIAL BALANCE (BALANCED)
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono text-[#1B59F8]">₹1,60,000.00</td>
                      <td className="py-2.5 px-4 text-right font-mono text-[#1B59F8]">₹1,60,000.00</td>
                    </tr>
                  </tfoot>
                </table>
                </div>
              </div>
            )}

            {selectedReport.id === 'gstr-1' && (
              <div className="space-y-4">
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-800 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Auto-generated GSTR-1 outward supply statement for GSTIN:{' '}
                    <strong>{activeCompany.gstin}</strong>
                  </span>
                  <button
                    onClick={() => alert('Generating GSTR-1 JSON file for government portal upload...')}
                    className="px-3 py-1 bg-[#1B59F8] text-white rounded font-medium hover:bg-blue-700"
                  >
                    Download JSON for GST Portal
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                  <div className="p-3 border rounded-lg bg-gray-50">
                    <span className="text-[11px] text-gray-500 block">4A - B2B Invoices</span>
                    <span className="text-base font-bold text-gray-900">₹{(kpis.totalSales * 0.65).toFixed(2)}</span>
                  </div>
                  <div className="p-3 border rounded-lg bg-gray-50">
                    <span className="text-[11px] text-gray-500 block">7 - B2C Small Invoices</span>
                    <span className="text-base font-bold text-gray-900">₹{(kpis.totalSales * 0.35).toFixed(2)}</span>
                  </div>
                  <div className="p-3 border rounded-lg bg-gray-50">
                    <span className="text-[11px] text-gray-500 block">12 - HSN Outward Supply</span>
                    <span className="text-base font-bold text-gray-900">{items.length} HSN Codes</span>
                  </div>
                </div>
              </div>
            )}

            {selectedReport.id !== 'p-and-l' &&
              selectedReport.id !== 'trial-balance' &&
              selectedReport.id !== 'gstr-1' && (
                <div className="space-y-4">
                  <div className="border border-gray-200 rounded-lg p-4 bg-gray-50/50">
                    <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider mb-2">
                      Report Statement Preview
                    </h3>
                    <p className="text-xs text-gray-600 mb-4">
                      Showing real-time ledger synchronized data for {activeCompany.name} (FY {activeFinancialYearId}).
                    </p>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left min-w-[500px]">
                        <thead>
                          <tr className="border-b border-gray-200 text-gray-500 font-semibold">
                            <th className="py-2">Reference</th>
                            <th className="py-2">Entity Name</th>
                            <th className="py-2">Category</th>
                            <th className="py-2 text-right">Amount (₹)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {customers.map((c) => (
                            <tr key={c.id}>
                              <td className="py-2 font-mono text-gray-500">{c.id.slice(-6).toUpperCase()}</td>
                              <td className="py-2 font-semibold text-gray-800">{c.account}</td>
                              <td className="py-2 text-gray-500">{c.underGroup}</td>
                              <td className="py-2 text-right font-mono font-semibold text-gray-900">
                                ₹{c.closingBalance.toFixed(2)} {c.closingBalanceType}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
          </div>
        </div>
      </div>
    </div>
  );
};
