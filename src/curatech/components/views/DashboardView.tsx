import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Users,
  Wallet,
  AlertTriangle,
  Plus,
  ArrowUpRight,
  FileText,
  Package,
  Calendar,
  Layers,
  Sparkles,
} from 'lucide-react';
import { useCuratechStore } from '../../store/curatechStore';

export const DashboardView: React.FC = () => {
  const companies = useCuratechStore((s) => s.companies);
  const activeCompanyId = useCuratechStore((s) => s.activeCompanyId);
  const activeFinancialYearId = useCuratechStore((s) => s.activeFinancialYearId);
  const rawItems = useCuratechStore((s) => s.items);
  const rawSalesOrders = useCuratechStore((s) => s.salesOrders);
  const rawCustomers = useCuratechStore((s) => s.customers);

  const activeCompany = useMemo(
    () => companies.find((c) => c.id === activeCompanyId) || companies[0],
    [companies, activeCompanyId]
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

  const customers = useMemo(
    () => rawCustomers.filter((c) => c.companyId === activeCompanyId),
    [rawCustomers, activeCompanyId]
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

  const setIsCreateCustomerModalOpen = useCuratechStore((s) => s.setIsCreateCustomerModalOpen);
  const setIsCreateSalesOrderModalOpen = useCuratechStore((s) => s.setIsCreateSalesOrderModalOpen);
  const setIsCreateItemModalOpen = useCuratechStore((s) => s.setIsCreateItemModalOpen);
  const setActiveRoute = useCuratechStore((s) => s.setActiveRoute);

  const [dateRange, setDateRange] = useState('This FY (2026-27)');

  // Filter low stock items
  const lowStockItems = items.filter((it) => it.currentStock <= it.minStockAlert);

  // Monthly sales simulation data
  const monthlyData = [
    { month: 'Apr', sales: 45000, purchases: 28000 },
    { month: 'May', sales: 62000, purchases: 39000 },
    { month: 'Jun', sales: 78000, purchases: 44000 },
    { month: 'Jul', sales: 91000, purchases: 52000 },
    { month: 'Aug', sales: 84000, purchases: 49000 },
    { month: 'Sep', sales: 110000, purchases: 68000 },
    { month: 'Oct', sales: 135000, purchases: 76000 },
    { month: 'Nov', sales: kpis.totalSales > 0 ? kpis.totalSales : 98000, purchases: kpis.totalPurchases > 0 ? kpis.totalPurchases : 58000 },
  ];

  const maxVal = Math.max(...monthlyData.map((d) => Math.max(d.sales, d.purchases)), 140000);

  return (
    <div className="flex-1 overflow-y-auto p-3 sm:p-6 space-y-4 sm:space-y-6">
      {/* Top Header Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-gray-200">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">Executive Dashboard</h1>
            <span className="px-2 py-0.5 text-xs font-semibold bg-[#EDF3FF] text-[#1B59F8] rounded-full border border-blue-200">
              {activeCompany.name} • {activeFinancialYearId}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            Real-time synchronization across General Ledger, Sales Orders, and Godown Stock
          </p>
        </div>

        {/* Top Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center bg-gray-100 rounded-md p-0.5 border border-gray-200 text-xs">
            {['This Month', 'This Quarter', 'This FY (2026-27)'].map((range) => (
              <button
                key={range}
                onClick={() => setDateRange(range)}
                className={`px-3 py-1 rounded-sm font-medium transition-colors ${
                  dateRange === range
                    ? 'bg-white text-gray-900 shadow-2xs font-semibold'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {range}
              </button>
            ))}
          </div>

          <button
            onClick={() => setIsCreateSalesOrderModalOpen(true)}
            className="px-3.5 py-1.5 bg-[#1B59F8] text-white text-xs font-semibold rounded-md hover:bg-blue-700 shadow-xs flex items-center gap-1.5 transition-colors"
          >
            <Plus size={14} /> New Order
          </button>
          <button
            onClick={() => setIsCreateCustomerModalOpen(true)}
            className="px-3 py-1.5 bg-white border border-gray-300 text-gray-700 text-xs font-medium rounded-md hover:bg-gray-50 flex items-center gap-1.5 transition-colors"
          >
            <Users size={14} /> New Party
          </button>
        </div>
      </div>

      {/* 6 Core KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
        {/* KPI 1: Sales */}
        <div
          onClick={() => setActiveRoute('sales-order')}
          className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs hover:border-[#1B59F8]/50 hover:shadow-xs transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
            <span className="font-semibold text-gray-700">Total Sales</span>
            <div className="w-7 h-7 rounded-md bg-blue-50 text-[#1B59F8] flex items-center justify-center">
              <ShoppingCart size={15} />
            </div>
          </div>
          <div className="text-xl font-bold text-gray-900 group-hover:text-[#1B59F8] transition-colors">
            ₹{kpis.totalSales.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="mt-2 flex items-center text-[11px] text-green-600 font-medium">
            <TrendingUp size={13} className="mr-1" />
            <span>+14.8% vs last month</span>
          </div>
          <div className="mt-1 text-[10px] text-gray-400 font-mono">
            {kpis.ordersCount} Sales Orders
          </div>
        </div>

        {/* KPI 2: Purchases */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs hover:border-gray-300 transition-all">
          <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
            <span className="font-semibold text-gray-700">Total Purchases</span>
            <div className="w-7 h-7 rounded-md bg-amber-50 text-amber-600 flex items-center justify-center">
              <FileText size={15} />
            </div>
          </div>
          <div className="text-xl font-bold text-gray-900">
            ₹{kpis.totalPurchases.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="mt-2 flex items-center text-[11px] text-gray-500 font-medium">
            <Calendar size={13} className="mr-1 text-gray-400" />
            <span>Input Tax Credit active</span>
          </div>
          <div className="mt-1 text-[10px] text-gray-400 font-mono">18 Inward Bills</div>
        </div>

        {/* KPI 3: Cash / Bank */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs hover:border-gray-300 transition-all">
          <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
            <span className="font-semibold text-gray-700">Cash & Bank</span>
            <div className="w-7 h-7 rounded-md bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Wallet size={15} />
            </div>
          </div>
          <div className="text-xl font-bold text-emerald-600">
            ₹{kpis.cashBankBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="mt-2 flex items-center text-[11px] text-emerald-600 font-medium">
            <TrendingUp size={13} className="mr-1" />
            <span>Liquid Reserves</span>
          </div>
          <div className="mt-1 text-[10px] text-gray-400 font-mono">HDFC + Cash Drawer</div>
        </div>

        {/* KPI 4: Receivables (Sundry Debtors) */}
        <div
          onClick={() => setActiveRoute('customer')}
          className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs hover:border-[#1B59F8]/50 hover:shadow-xs transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
            <span className="font-semibold text-gray-700">Receivables</span>
            <div className="w-7 h-7 rounded-md bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Users size={15} />
            </div>
          </div>
          <div className="text-xl font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">
            ₹{kpis.totalReceivables.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="mt-2 flex items-center text-[11px] text-amber-600 font-medium">
            <AlertTriangle size={13} className="mr-1" />
            <span>Ageing &gt; 30d: ₹12,000</span>
          </div>
          <div className="mt-1 text-[10px] text-gray-400 font-mono">
            {kpis.customersCount} Parties
          </div>
        </div>

        {/* KPI 5: Payables */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs hover:border-gray-300 transition-all">
          <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
            <span className="font-semibold text-gray-700">Payables</span>
            <div className="w-7 h-7 rounded-md bg-rose-50 text-rose-600 flex items-center justify-center">
              <DollarSign size={15} />
            </div>
          </div>
          <div className="text-xl font-bold text-gray-900">
            ₹{kpis.totalPayables.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="mt-2 flex items-center text-[11px] text-gray-500 font-medium">
            <TrendingDown size={13} className="mr-1 text-gray-400" />
            <span>Due in 15 days</span>
          </div>
          <div className="mt-1 text-[10px] text-gray-400 font-mono">4 Mills / Vendors</div>
        </div>

        {/* KPI 6: Net Profit */}
        <div className="bg-linear-to-br from-blue-50/50 to-indigo-50/50 p-4 rounded-xl border border-blue-200 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
            <span className="font-semibold text-gray-800">Net Profit</span>
            <div className="w-7 h-7 rounded-md bg-[#1B59F8] text-white flex items-center justify-center">
              <Sparkles size={15} />
            </div>
          </div>
          <div className="text-xl font-bold text-[#1B59F8]">
            ₹{kpis.netProfit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="mt-2 flex items-center text-[11px] text-green-600 font-semibold">
            <TrendingUp size={13} className="mr-1" />
            <span>22.4% Net Margin</span>
          </div>
          <div className="mt-1 text-[10px] text-gray-500 font-mono">After Opex & GST</div>
        </div>
      </div>

      {/* Middle Section: Chart & Low Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Trend Visualizer (2 Cols) */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900">Monthly Sales vs Purchases Trend</h3>
              <p className="text-xs text-gray-500">Financial Year {activeFinancialYearId} comparison</p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-gray-600 font-medium">
                <span className="w-3 h-3 rounded-xs bg-[#1B59F8]" /> Sales
              </span>
              <span className="flex items-center gap-1.5 text-gray-600 font-medium">
                <span className="w-3 h-3 rounded-xs bg-amber-400" /> Purchases
              </span>
            </div>
          </div>

          {/* Clean HTML / SVG Bar Visualization */}
          <div className="h-56 pt-4 flex items-end justify-between gap-3 border-b border-gray-200 pb-2">
            {monthlyData.map((d) => {
              const salesHeight = Math.max(12, Math.round((d.sales / maxVal) * 190));
              const purchasesHeight = Math.max(10, Math.round((d.purchases / maxVal) * 190));
              return (
                <div key={d.month} className="flex-1 flex flex-col items-center gap-1 group relative">
                  {/* Tooltip on hover */}
                  <div className="absolute -top-12 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900 text-white text-[10px] rounded px-2 py-1 pointer-events-none whitespace-nowrap z-20 shadow-md">
                    Sales: ₹{d.sales.toLocaleString('en-IN')} | Purchases: ₹{d.purchases.toLocaleString('en-IN')}
                  </div>
                  <div className="w-full flex items-end justify-center gap-1 h-48">
                    <div
                      style={{ height: `${salesHeight}px` }}
                      className="w-1/2 bg-[#1B59F8] rounded-t-sm hover:brightness-110 transition-all"
                    />
                    <div
                      style={{ height: `${purchasesHeight}px` }}
                      className="w-1/2 bg-amber-400 rounded-t-sm hover:brightness-110 transition-all"
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-gray-500 mt-1">{d.month}</span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-3 text-xs text-gray-500">
            <span>YTD Revenue Growth: +18.2%</span>
            <button
              onClick={() => setActiveRoute('reports')}
              className="text-[#1B59F8] font-semibold hover:underline flex items-center gap-1"
            >
              View Detailed P&L Report <ArrowUpRight size={13} />
            </button>
          </div>
        </div>

        {/* Low-Stock Alerts & Godown Summary (1 Col) */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <AlertTriangle size={16} className="text-amber-500" />
                <h3 className="text-sm font-bold text-gray-900">Low-Stock Watchlist</h3>
              </div>
              <span className="text-[11px] px-2 py-0.5 rounded-full font-bold bg-amber-100 text-amber-800">
                {lowStockItems.length} items critical
              </span>
            </div>
            <p className="text-xs text-gray-500 mb-4">
              Items at or below minimum safety stock threshold
            </p>

            <div className="space-y-2.5 max-h-56 overflow-y-auto">
              {lowStockItems.length > 0 ? (
                lowStockItems.map((it) => (
                  <div
                    key={it.id}
                    className="p-2.5 rounded-lg border border-amber-200 bg-amber-50/50 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-semibold text-gray-900">{it.name}</div>
                      <div className="text-[11px] text-gray-500 font-mono">
                        SKU: {it.sku} • {it.warehouseLocation || 'Main Godown'}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-red-600">
                        {it.currentStock} {it.unit}
                      </div>
                      <div className="text-[10px] text-gray-400">Min: {it.minStockAlert}</div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-6 text-center text-xs text-gray-400">
                  <Package size={24} className="mx-auto mb-1 text-gray-300" />
                  All inventory items are currently above safety threshold!
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 mt-4 flex items-center justify-between">
            <button
              onClick={() => setIsCreateItemModalOpen(true)}
              className="text-xs text-[#1B59F8] font-semibold hover:underline flex items-center gap-1"
            >
              <Plus size={13} /> Add New SKU
            </button>
            <button
              onClick={() => setActiveRoute('item-master')}
              className="text-xs text-gray-600 font-medium hover:text-gray-900"
            >
              Stock Register &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Orders & Quick Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders (2 Cols) */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900">Recent Sales Orders</h3>
              <p className="text-xs text-gray-500">Live feed of registered transactions</p>
            </div>
            <button
              onClick={() => setActiveRoute('sales-order')}
              className="text-xs text-[#1B59F8] font-semibold hover:underline flex items-center gap-1"
            >
              View All Orders <ArrowUpRight size={13} />
            </button>
          </div>

          {salesOrders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-400 uppercase tracking-wider text-[10px]">
                    <th className="py-2">Order No</th>
                    <th className="py-2">Customer Party</th>
                    <th className="py-2">Date</th>
                    <th className="py-2">Status</th>
                    <th className="py-2 text-right">Amount (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {salesOrders.slice(0, 5).map((so) => (
                    <tr key={so.id} className="hover:bg-gray-50">
                      <td className="py-2.5 font-semibold text-gray-800">{so.orderNumber}</td>
                      <td className="py-2.5 text-gray-700">{so.customerName}</td>
                      <td className="py-2.5 text-gray-500">{so.orderDate}</td>
                      <td className="py-2.5">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            so.status === 'Converted'
                              ? 'bg-blue-100 text-blue-700'
                              : so.status === 'Confirmed'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {so.status}
                        </span>
                      </td>
                      <td className="py-2.5 text-right font-bold text-gray-900">
                        ₹{so.grandTotal.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-gray-400">
              <FileText size={28} className="mx-auto mb-2 text-gray-300" />
              <p>No sales orders created yet for this period.</p>
              <button
                onClick={() => setIsCreateSalesOrderModalOpen(true)}
                className="mt-2 text-xs font-semibold text-[#1B59F8] hover:underline"
              >
                + Create First Sales Order
              </button>
            </div>
          )}
        </div>

        {/* Quick ERP Shortcuts */}
        <div className="bg-[#F8FAFC] rounded-xl border border-gray-200 p-5 shadow-2xs">
          <h3 className="text-sm font-bold text-gray-900 mb-1">Quick Desk Shortcuts</h3>
          <p className="text-xs text-gray-500 mb-4">Fast actions to streamline day-to-day work</p>

          <div className="space-y-2">
            <button
              onClick={() => setIsCreateSalesOrderModalOpen(true)}
              className="w-full p-2.5 bg-white border border-gray-200 hover:border-[#1B59F8] rounded-lg text-left flex items-center justify-between text-xs group transition-colors shadow-2xs"
            >
              <span className="font-semibold text-gray-800 group-hover:text-[#1B59F8] flex items-center gap-2">
                <FileText size={14} className="text-[#1B59F8]" /> Create Sales Order
              </span>
              <span className="font-mono text-[10px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
                Alt+N
              </span>
            </button>

            <button
              onClick={() => setIsCreateCustomerModalOpen(true)}
              className="w-full p-2.5 bg-white border border-gray-200 hover:border-[#1B59F8] rounded-lg text-left flex items-center justify-between text-xs group transition-colors shadow-2xs"
            >
              <span className="font-semibold text-gray-800 group-hover:text-[#1B59F8] flex items-center gap-2">
                <Users size={14} className="text-green-600" /> Register Customer / Debtor
              </span>
              <span className="font-mono text-[10px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
                Party
              </span>
            </button>

            <button
              onClick={() => setIsCreateItemModalOpen(true)}
              className="w-full p-2.5 bg-white border border-gray-200 hover:border-[#1B59F8] rounded-lg text-left flex items-center justify-between text-xs group transition-colors shadow-2xs"
            >
              <span className="font-semibold text-gray-800 group-hover:text-[#1B59F8] flex items-center gap-2">
                <Package size={14} className="text-amber-600" /> Add New Inventory Item
              </span>
              <span className="font-mono text-[10px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
                SKU
              </span>
            </button>

            <button
              onClick={() => setActiveRoute('reports')}
              className="w-full p-2.5 bg-white border border-gray-200 hover:border-[#1B59F8] rounded-lg text-left flex items-center justify-between text-xs group transition-colors shadow-2xs"
            >
              <span className="font-semibold text-gray-800 group-hover:text-[#1B59F8] flex items-center gap-2">
                <Layers size={14} className="text-purple-600" /> Statutory GSTR-1 & 3B
              </span>
              <span className="font-mono text-[10px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
                GST
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
