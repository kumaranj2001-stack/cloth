import React, { useState, useMemo } from 'react';
import {
  Plus,
  Upload,
  Calendar,
  MessageSquare,
  Video,
  Mail,
  FileText,
  Search,
  Eye,
  ArrowRight,
  Trash2,
} from 'lucide-react';
import { useCuratechStore } from '../../store/curatechStore';
import { SalesOrder } from '../../types/erpTypes';

export const SalesOrderView: React.FC = () => {
  const rawSalesOrders = useCuratechStore((s) => s.salesOrders);
  const companies = useCuratechStore((s) => s.companies);
  const activeCompanyId = useCuratechStore((s) => s.activeCompanyId);
  const activeFinancialYearId = useCuratechStore((s) => s.activeFinancialYearId);
  const setIsCreateSalesOrderModalOpen = useCuratechStore((s) => s.setIsCreateSalesOrderModalOpen);
  const setIsLiveChatOpen = useCuratechStore((s) => s.setIsLiveChatOpen);
  const setIsWhatsAppModalOpen = useCuratechStore((s) => s.setIsWhatsAppModalOpen);
  const deleteSalesOrder = useCuratechStore((s) => s.deleteSalesOrder);
  const convertSalesOrderToInvoice = useCuratechStore((s) => s.convertSalesOrderToInvoice);

  const [forceEmptyStateView, setForceEmptyStateView] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const activeCompany = useMemo(
    () => companies.find((c) => c.id === activeCompanyId) || companies[0],
    [companies, activeCompanyId]
  );

  const salesOrders = useMemo(
    () =>
      rawSalesOrders.filter(
        (so) => so.companyId === activeCompanyId && so.financialYearId === activeFinancialYearId
      ),
    [rawSalesOrders, activeCompanyId, activeFinancialYearId]
  );

  const isEmpty = salesOrders.length === 0 || forceEmptyStateView;

  const filteredOrders = salesOrders.filter(
    (so) =>
      so.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      so.customerName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-full flex flex-col bg-white rounded-xl border border-[#E5E7EB] overflow-hidden">
      {/* Top Page Sub-Header for Sales Order */}
      <div className="h-13 px-5 border-b border-[#E5E7EB] flex items-center justify-between shrink-0 bg-white">
        <div className="flex items-center gap-3">
          <h1 className="text-[17px] font-bold text-slate-900 tracking-tight">
            Sales Order
          </h1>
          <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
            {activeCompany.name} • {activeFinancialYearId}
          </span>
        </div>

        {/* Action Controls & Preview Toggle */}
        <div className="flex items-center gap-2">
          {salesOrders.length > 0 && (
            <button
              type="button"
              onClick={() => setForceEmptyStateView(!forceEmptyStateView)}
              className="text-xs font-semibold px-2.5 py-1 text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors"
            >
              {forceEmptyStateView ? 'Show Populated Orders' : 'Preview Empty State'}
            </button>
          )}

          <button
            type="button"
            onClick={() => alert('Import Sales Orders: Accepts Excel (.xlsx), CSV, and Tally XML format.')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer transition-colors shadow-2xs"
          >
            <Upload className="w-3.5 h-3.5 text-slate-500" />
            <span>Import</span>
          </button>

          <button
            type="button"
            onClick={() => setIsCreateSalesOrderModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1B59F8] hover:bg-[#1546C4] text-white text-xs font-bold cursor-pointer transition-colors shadow-2xs"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>+ Create Sales Order</span>
          </button>
        </div>
      </div>

      {/* WORKSPACE CONTENT AREA */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden p-6 flex flex-col justify-between">
        {isEmpty ? (
          /* =========================================================================
             A. AUTHENTIC SALES ORDER EMPTY STATE (Curatech Sales Order)
             ========================================================================= */
          <div className="flex-1 flex flex-col items-center justify-center my-auto text-center max-w-3xl mx-auto w-full py-4">
            {/* Flat Vector Illustration of Gray Document in Blue Inbox Tray */}
            <div className="relative w-44 h-40 mb-6 flex items-center justify-center">
              <svg
                width="168"
                height="150"
                viewBox="0 0 168 150"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="drop-shadow-xs"
              >
                {/* Back Tray Wall */}
                <path
                  d="M24 64L44 28H124L144 64H24Z"
                  fill="#EBF2FE"
                  stroke="#93C5FD"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />

                {/* White Document Paper sticking out */}
                <g filter="url(#shadow)">
                  <rect
                    x="50"
                    y="14"
                    width="68"
                    height="84"
                    rx="4"
                    fill="#FFFFFF"
                    stroke="#CBD5E1"
                    strokeWidth="2"
                  />
                  {/* Folded paper corner */}
                  <path
                    d="M106 14L118 26H106V14Z"
                    fill="#E2E8F0"
                  />
                  {/* Document Content Lines */}
                  <line x1="60" y1="32" x2="98" y2="32" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="60" y1="42" x2="108" y2="42" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
                  <line x1="60" y1="52" x2="108" y2="52" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
                  <line x1="60" y1="62" x2="90" y2="62" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
                  {/* Little blue badge check on paper */}
                  <circle cx="98" cy="74" r="7" fill="#1B59F8" />
                  <path d="M95 74L97 76L101 72" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </g>

                {/* Front Blue Inbox Tray */}
                <path
                  d="M16 64L28 126C28.5 128.5 30.5 130 33 130H135C137.5 130 139.5 128.5 140 126L152 64H116L108 84H60L52 64H16Z"
                  fill="#1B59F8"
                  fillOpacity="0.95"
                />
                {/* Front Tray Cutout Trim */}
                <path
                  d="M52 64L60 84H108L116 64"
                  stroke="#60A5FA"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                {/* Metallic Tray Handles / Accents */}
                <line x1="32" y1="96" x2="42" y2="96" stroke="#93C5FD" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="126" y1="96" x2="136" y2="96" stroke="#93C5FD" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </div>

            {/* Bold Heading */}
            <h2 className="text-[20px] font-bold text-slate-800 tracking-tight mb-1.5">
              Record your sales orders!
            </h2>

            {/* Muted Subtext */}
            <p className="text-[13px] text-slate-500 max-w-md leading-relaxed mb-6 font-normal">
              Create sales orders and convert them to sales invoice or delivery challan.
            </p>

            {/* Side-by-side CTA Buttons */}
            <div className="flex items-center gap-3 mb-10">
              <button
                type="button"
                onClick={() => setIsCreateSalesOrderModalOpen(true)}
                className="px-5 py-2.5 rounded-lg bg-[#1B59F8] hover:bg-[#1546C4] text-white text-[13.5px] font-bold cursor-pointer transition-colors shadow-sm shadow-blue-500/20"
              >
                + Create Sales Order
              </button>

              <button
                type="button"
                onClick={() => alert('Import Sales Orders: Upload file to bulk import orders.')}
                className="px-5 py-2.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 text-[13.5px] font-bold cursor-pointer border border-[#E5E7EB] transition-colors shadow-2xs"
              >
                Import
              </button>
            </div>

            {/* Bottom-Centered Light-Gray Bordered Support Box */}
            <div className="w-full max-w-2xl bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-2xs">
              <h3 className="text-[13.5px] font-bold text-slate-800 mb-4 tracking-tight">
                Do you need help? We've got your back
              </h3>

              {/* 6-Column Horizontal Grid of Clickable Mini-Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                {/* 1. Book Demo */}
                <div
                  onClick={() => alert('Book Demo: Schedule a 1-on-1 walkthrough with an ERP consultant.')}
                  className="flex flex-col items-center justify-center p-3 rounded-xl bg-[#F0F5FF] hover:bg-[#E4EEFF] border border-[#D0E2FF] cursor-pointer transition-all hover:scale-102 group"
                >
                  <div className="w-8 h-8 rounded-full bg-blue-500/15 text-[#1B59F8] flex items-center justify-center mb-2">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <span className="text-[11.5px] font-bold text-blue-900 leading-tight">
                    Book Demo
                  </span>
                </div>

                {/* 2. Live Chat */}
                <div
                  onClick={() => setIsLiveChatOpen(true)}
                  className="flex flex-col items-center justify-center p-3 rounded-xl bg-[#FAF5FF] hover:bg-[#F3E8FF] border border-[#E9D5FF] cursor-pointer transition-all hover:scale-102 group"
                >
                  <div className="w-8 h-8 rounded-full bg-purple-500/15 text-purple-600 flex items-center justify-center mb-2">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <span className="text-[11.5px] font-bold text-purple-900 leading-tight">
                    Live Chat
                  </span>
                </div>

                {/* 3. Video Tutorial */}
                <div
                  onClick={() => alert('Video Tutorials: Opening Curatech Academy video series.')}
                  className="flex flex-col items-center justify-center p-3 rounded-xl bg-[#FFF1F2] hover:bg-[#FFE4E6] border border-[#FECDD3] cursor-pointer transition-all hover:scale-102 group"
                >
                  <div className="w-8 h-8 rounded-full bg-rose-500/15 text-rose-600 flex items-center justify-center mb-2">
                    <Video className="w-4 h-4" />
                  </div>
                  <span className="text-[11.5px] font-bold text-rose-900 leading-tight">
                    Video Tutorial
                  </span>
                </div>

                {/* 4. Email Us */}
                <div
                  onClick={() => window.open('mailto:support@curatechapp.com')}
                  className="flex flex-col items-center justify-center p-3 rounded-xl bg-[#F0FDF4] hover:bg-[#DCFCE7] border border-[#BBF7D0] cursor-pointer transition-all hover:scale-102 group"
                >
                  <div className="w-8 h-8 rounded-full bg-emerald-500/15 text-emerald-600 flex items-center justify-center mb-2">
                    <Mail className="w-4 h-4" />
                  </div>
                  <span className="text-[11.5px] font-bold text-emerald-900 leading-tight">
                    Email Us
                  </span>
                </div>

                {/* 5. Whatsapp Chat */}
                <div
                  onClick={() => setIsWhatsAppModalOpen(true)}
                  className="flex flex-col items-center justify-center p-3 rounded-xl bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#A7F3D0] cursor-pointer transition-all hover:scale-102 group"
                >
                  <div className="w-8 h-8 rounded-full bg-[#25D366]/20 text-[#25D366] flex items-center justify-center mb-2 font-bold text-xs">
                    W
                  </div>
                  <span className="text-[11.5px] font-bold text-emerald-950 leading-tight">
                    Whatsapp Chat
                  </span>
                </div>

                {/* 6. Documentation */}
                <div
                  onClick={() => alert('Documentation: Complete GST rules, sales order workflows, and API guides.')}
                  className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 cursor-pointer transition-all hover:scale-102 group"
                >
                  <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center mb-2">
                    <FileText className="w-4 h-4" />
                  </div>
                  <span className="text-[11.5px] font-bold text-slate-800 leading-tight">
                    Documentation
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* =========================================================================
             B. POPULATED SALES ORDER LIST VIEW
             ========================================================================= */
          <div className="flex-1 flex flex-col space-y-4">
            {/* Table Filter & Utility Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 p-3 rounded-xl border border-slate-200">
              <div className="relative flex-1 min-w-[240px] max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search sales orders by number or customer..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#1B59F8] focus:ring-1 focus:ring-[#1B59F8]"
                />
              </div>

              <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                <span className="text-slate-500 font-mono">
                  Showing {filteredOrders.length} of {salesOrders.length} Orders
                </span>
              </div>
            </div>

            {/* Sales Orders Table */}
            <div className="flex-1 border border-[#E5E7EB] rounded-xl overflow-x-auto bg-white">
              <table className="w-full min-w-[700px] text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F8FAFC] text-slate-600 uppercase text-[11px] font-bold border-b border-[#E5E7EB]">
                    <th className="py-3 px-4">Order No.</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Customer Account</th>
                    <th className="py-3 px-4">Items</th>
                    <th className="py-3 px-4 text-right">Taxable</th>
                    <th className="py-3 px-4 text-right">Total (₹)</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredOrders.map((order) => {
                    const isConverted = order.status === 'Converted';
                    return (
                      <tr key={order.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-[#1B59F8]">
                          {order.orderNumber}
                        </td>
                        <td className="py-3 px-4 text-slate-600 font-mono">
                          {order.orderDate}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900">{order.customerName}</div>
                          {order.customerGstin && (
                            <div className="text-[10px] text-slate-400 font-mono">
                              GST: {order.customerGstin}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-slate-600">
                          {order.items.length} Line Item{order.items.length !== 1 ? 's' : ''}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-slate-700">
                          ₹{order.taxableAmount.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 text-[13px]">
                          ₹{order.grandTotal.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              isConverted
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : order.status === 'Confirmed'
                                ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                : 'bg-slate-100 text-slate-700 border border-slate-200'
                            }`}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {!isConverted ? (
                              <button
                                type="button"
                                onClick={() => convertSalesOrderToInvoice(order.id)}
                                className="px-2 py-1 rounded-md bg-[#EDF3FF] hover:bg-blue-100 text-[#1B59F8] text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                                title="Convert to Tax Invoice"
                              >
                                <span>To Invoice</span>
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            ) : (
                              <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 font-bold">
                                {order.convertedInvoiceNo}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                alert(`Sales Order ${order.orderNumber}\nCustomer: ${order.customerName}\nAmount: ₹${order.grandTotal}\nItems: ${order.items.map(i => i.itemName + ' (Qty: ' + i.quantity + ')').join(', ')}`);
                              }}
                              className="p-1 text-slate-400 hover:text-slate-800 rounded hover:bg-slate-100 cursor-pointer"
                              title="View Order Details"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteSalesOrder(order.id)}
                              className="p-1 text-slate-400 hover:text-red-600 rounded hover:bg-slate-100 cursor-pointer"
                              title="Delete Order"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
