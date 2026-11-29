import React, { useState, useMemo } from 'react';
import {
  Star,
  HelpCircle,
  Plus,
  Upload,
  Download,
  RotateCcw,
  SlidersHorizontal,
  Maximize2,
  Filter,
  MoreVertical,
  ChevronDown,
  Search,
  Check,
  Edit2,
  FileText,
  FileCheck2,
  Trash2,
  CheckSquare,
  Square,
  ArrowUpDown,
} from 'lucide-react';
import { useCuratechStore } from '../../store/curatechStore';
import { CustomerParty } from '../../types/erpTypes';

export const CustomerView: React.FC = () => {
  const customers = useCuratechStore((s) => s.customers);
  const activeCompanyId = useCuratechStore((s) => s.activeCompanyId);
  const customerFilterStatus = useCuratechStore((s) => s.customerFilterStatus);
  const setCustomerFilterStatus = useCuratechStore((s) => s.setCustomerFilterStatus);
  const customerFilterState = useCuratechStore((s) => s.customerFilterState);
  const setCustomerFilterState = useCuratechStore((s) => s.setCustomerFilterState);
  const customerSearchQuery = useCuratechStore((s) => s.customerSearchQuery);
  const setCustomerSearchQuery = useCuratechStore((s) => s.setCustomerSearchQuery);
  const setIsCreateCustomerModalOpen = useCuratechStore((s) => s.setIsCreateCustomerModalOpen);
  const setIsBalanceConfirmationOpen = useCuratechStore((s) => s.setIsBalanceConfirmationOpen);
  const deleteCustomer = useCuratechStore((s) => s.deleteCustomer);
  const toggleCustomerFavorite = useCuratechStore((s) => s.toggleCustomerFavorite);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [sortField, setSortField] = useState<keyof CustomerParty>('account');
  const [sortAsc, setSortAsc] = useState(true);
  const [isMoreReportOpen, setIsMoreReportOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isColumnVisibilityOpen, setIsColumnVisibilityOpen] = useState(false);

  // Column visibility state
  const [visibleColumns, setVisibleColumns] = useState({
    mobileNo: true,
    underGroup: true,
    city: true,
    state: true,
    openingBalance: true,
    closingBalance: true,
    status: true,
  });

  const scopedCustomers = useMemo(() => {
    return customers.filter((c) => {
      if (c.companyId !== activeCompanyId) return false;
      if (customerFilterStatus !== 'All' && c.status !== customerFilterStatus) return false;
      if (customerFilterState !== 'All' && c.state !== customerFilterState) return false;
      if (customerSearchQuery.trim()) {
        const q = customerSearchQuery.toLowerCase();
        const matches =
          c.account.toLowerCase().includes(q) ||
          c.mobileNo.toLowerCase().includes(q) ||
          c.city.toLowerCase().includes(q) ||
          c.state.toLowerCase().includes(q) ||
          (c.gstin && c.gstin.toLowerCase().includes(q));
        if (!matches) return false;
      }
      return true;
    });
  }, [customers, activeCompanyId, customerFilterStatus, customerFilterState, customerSearchQuery]);

  // Sorting
  const sortedCustomers = [...scopedCustomers].sort((a, b) => {
    const valA = a[sortField];
    const valB = b[sortField];
    if (typeof valA === 'string' && typeof valB === 'string') {
      return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
    }
    if (typeof valA === 'number' && typeof valB === 'number') {
      return sortAsc ? valA - valB : valB - valA;
    }
    return 0;
  });

  const handleSelectAll = () => {
    if (selectedIds.length === scopedCustomers.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(scopedCustomers.map((c) => c.id));
    }
  };

  const handleSelectRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSort = (field: keyof CustomerParty) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  return (
    <div className="h-full flex flex-col bg-white rounded-xl border border-[#E5E7EB] overflow-hidden">
      {/* 1. TOP PAGE-HEADER BAR */}
      <div className="min-h-14 py-2 px-3 sm:px-5 border-b border-[#E5E7EB] flex flex-wrap items-center justify-between gap-2 shrink-0 bg-white">
        {/* Left-Aligned Title, Divider, Star, Help */}
        <div className="flex items-center gap-3">
          <h1 className="text-[19px] font-bold text-slate-900 tracking-tight">
            Customer
          </h1>

          <div className="h-4 w-px bg-slate-300" />

          {/* Favorite Star Icon */}
          <button
            type="button"
            onClick={() => alert('Starred Customer module to favorites.')}
            className="p-1 rounded text-slate-400 hover:text-amber-500 hover:bg-slate-50 transition-colors cursor-pointer"
            title="Mark as Favorite"
          >
            <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
          </button>

          {/* Help Question-Mark Icon */}
          <button
            type="button"
            onClick={() => alert('Customer Master Help: Manage Sundry Debtors, GSTIN verification, credit limits, and balance confirmation.')}
            className="p-1 rounded text-slate-400 hover:text-[#1B59F8] hover:bg-slate-50 transition-colors cursor-pointer"
            title="Customer Module Guide"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>

        {/* Right-Aligned Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Balance Confirmation Report Button */}
          <button
            type="button"
            onClick={() => setIsBalanceConfirmationOpen(true)}
            className="px-2.5 sm:px-3 py-1.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer transition-colors shadow-2xs"
          >
            <span className="hidden sm:inline">Balance Confirmation Report</span>
            <span className="sm:hidden">Confirm Bal.</span>
          </button>

          {/* Import Button */}
          <button
            type="button"
            onClick={() => alert('Import Customers: Accepts Excel (.xlsx) / CSV template with standard fields.')}
            className="px-3 py-1.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer transition-colors shadow-2xs"
          >
            Import
          </button>

          {/* More Report Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsMoreReportOpen(!isMoreReportOpen)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer transition-colors shadow-2xs"
            >
              <span>More Report</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
            </button>

            {isMoreReportOpen && (
              <div className="absolute right-0 top-full mt-1 w-52 bg-white rounded-xl shadow-xl border border-[#E5E7EB] p-1.5 z-40 text-xs font-semibold text-slate-700 divide-y divide-slate-100 animate-flyout">
                <div
                  onClick={() => {
                    setIsMoreReportOpen(false);
                    alert('Customer Statement of Accounts & Detailed Ledger.');
                  }}
                  className="px-3 py-2 rounded-lg hover:bg-slate-50 cursor-pointer flex items-center justify-between"
                >
                  <span>Customer Ledger</span>
                  <FileText className="w-3.5 h-3.5 text-slate-400" />
                </div>
                <div
                  onClick={() => {
                    setIsMoreReportOpen(false);
                    alert('Debtors Outstanding & Bill-wise Ageing Analysis.');
                  }}
                  className="px-3 py-2 rounded-lg hover:bg-slate-50 cursor-pointer flex items-center justify-between"
                >
                  <span>Outstanding Ageing</span>
                  <FileText className="w-3.5 h-3.5 text-slate-400" />
                </div>
                <div
                  onClick={() => {
                    setIsMoreReportOpen(false);
                    alert('Party-wise Sales & Turnover Summary.');
                  }}
                  className="px-3 py-2 rounded-lg hover:bg-slate-50 cursor-pointer flex items-center justify-between"
                >
                  <span>Party-wise Sales Report</span>
                  <FileText className="w-3.5 h-3.5 text-slate-400" />
                </div>
              </div>
            )}
          </div>

          {/* Solid Primary Brand Blue Button: + Create Customer */}
          <button
            type="button"
            onClick={() => setIsCreateCustomerModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1B59F8] hover:bg-[#1546C4] text-white text-xs font-bold cursor-pointer transition-colors shadow-xs shadow-blue-500/20"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>+ Create Customer</span>
          </button>
        </div>
      </div>

      {/* 2. RIGHT-ALIGNED TABLE UTILITY TOOLBAR */}
      <div className="px-5 py-2.5 bg-white border-b border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3 shrink-0">
        {/* Left search within customers */}
        <div className="relative w-64">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search account, mobile, city..."
            value={customerSearchQuery}
            onChange={(e) => setCustomerSearchQuery(e.target.value)}
            className="w-full bg-[#F8FAFC] border border-[#E5E7EB] focus:border-[#1B59F8] rounded-lg pl-8 pr-3 py-1 text-xs text-slate-800 placeholder-slate-400 focus:outline-none"
          />
        </div>

        {/* Right utility icons: Export, Sort/Reset, Column Visibility, Fullscreen, More Filter */}
        <div className="flex items-center gap-1.5">
          {/* Export / Excel */}
          <button
            type="button"
            onClick={() => alert('Exporting customer list to Excel (.xlsx)...')}
            className="p-1.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            title="Export to Excel"
          >
            <Download className="w-4 h-4" />
          </button>

          {/* Sort / Reset */}
          <button
            type="button"
            onClick={() => {
              setSortField('account');
              setSortAsc(true);
              setCustomerFilterStatus('All');
              setCustomerFilterState('All');
              setCustomerSearchQuery('');
            }}
            className="p-1.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            title="Reset Filters & Sorting"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Column Visibility Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsColumnVisibilityOpen(!isColumnVisibilityOpen)}
              className="p-1.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
              title="Column Visibility"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>

            {isColumnVisibilityOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-48 bg-white rounded-xl shadow-xl border border-[#E5E7EB] p-3 z-40 space-y-2 animate-flyout text-xs">
                <div className="font-bold text-slate-800 text-[11px] uppercase tracking-wider pb-1 border-b border-slate-100">
                  Toggle Columns
                </div>
                {Object.keys(visibleColumns).map((colKey) => (
                  <label key={colKey} className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={visibleColumns[colKey as keyof typeof visibleColumns]}
                      onChange={() =>
                        setVisibleColumns((prev) => ({
                          ...prev,
                          [colKey]: !prev[colKey as keyof typeof visibleColumns],
                        }))
                      }
                      className="rounded text-[#1B59F8] focus:ring-blue-500"
                    />
                    <span className="capitalize">{colKey.replace(/([A-Z])/g, ' $1')}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Fullscreen Expand */}
          <button
            type="button"
            onClick={() => {
              if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen();
              } else {
                document.exitFullscreen();
              }
            }}
            className="p-1.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            title="Toggle Fullscreen"
          >
            <Maximize2 className="w-4 h-4" />
          </button>

          {/* More Filter Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer transition-colors ${
                customerFilterStatus !== 'All' || customerFilterState !== 'All'
                  ? 'bg-blue-50 border-blue-300 text-[#1B59F8]'
                  : 'bg-white border-[#E5E7EB] text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              <span>More Filter</span>
              {(customerFilterStatus !== 'All' || customerFilterState !== 'All') && (
                <span className="w-2 h-2 rounded-full bg-[#1B59F8]" />
              )}
            </button>

            {isFilterOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-64 bg-white rounded-xl shadow-2xl border border-[#E5E7EB] p-4 z-40 space-y-3 animate-flyout text-xs">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <span className="font-bold text-slate-900">Filter Customers</span>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomerFilterStatus('All');
                      setCustomerFilterState('All');
                    }}
                    className="text-[11px] text-[#1B59F8] font-bold hover:underline"
                  >
                    Clear All
                  </button>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">
                    Status
                  </label>
                  <select
                    value={customerFilterStatus}
                    onChange={(e) => setCustomerFilterStatus(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-1.5 text-xs font-medium text-slate-800"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">
                    State
                  </label>
                  <select
                    value={customerFilterState}
                    onChange={(e) => setCustomerFilterState(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-1.5 text-xs font-medium text-slate-800"
                  >
                    <option value="All">All States</option>
                    <option value="TAMIL NADU">TAMIL NADU</option>
                    <option value="KARNATAKA">KARNATAKA</option>
                    <option value="MAHARASHTRA">MAHARASHTRA</option>
                    <option value="GUJARAT">GUJARAT</option>
                  </select>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setIsFilterOpen(false)}
                    className="w-full py-1.5 bg-[#1B59F8] text-white rounded-lg font-bold text-xs"
                  >
                    Apply Filters
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. FULL-WIDTH BORDERED DATA TABLE WITH SOFT BLUE-GRAY HEADER */}
      <div className="flex-1 overflow-auto bg-white">
        <table className="w-full min-w-[850px] text-left text-xs border-collapse">
          <thead>
            {/* Header row with soft blue-gray styling */}
            <tr className="bg-[#EDF3FF]/60 text-slate-700 text-[12px] font-bold border-b border-[#E5E7EB] sticky top-0 z-10 backdrop-blur-xs">
              {/* Multi-Select Checkbox */}
              <th className="py-3 px-4 w-10 text-center">
                <button
                  type="button"
                  onClick={handleSelectAll}
                  className="cursor-pointer text-slate-500 hover:text-[#1B59F8]"
                >
                  {selectedIds.length === scopedCustomers.length && scopedCustomers.length > 0 ? (
                    <CheckSquare className="w-4 h-4 text-[#1B59F8]" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-400" />
                  )}
                </button>
              </th>

              {/* Account (Sortable with 3-dot column menu) */}
              <th className="py-3 px-3">
                <div className="flex items-center justify-between gap-1 group">
                  <div
                    onClick={() => handleSort('account')}
                    className="flex items-center gap-1 cursor-pointer hover:text-[#1B59F8]"
                  >
                    <span>Account</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400 opacity-60 group-hover:opacity-100" />
                  </div>
                  <MoreVertical className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100 cursor-pointer" />
                </div>
              </th>

              {/* Mobile No. */}
              {visibleColumns.mobileNo && (
                <th className="py-3 px-3">
                  <div className="flex items-center justify-between gap-1 group">
                    <span className="cursor-pointer" onClick={() => handleSort('mobileNo')}>Mobile No.</span>
                    <MoreVertical className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100" />
                  </div>
                </th>
              )}

              {/* Under Group */}
              {visibleColumns.underGroup && (
                <th className="py-3 px-3">
                  <div className="flex items-center justify-between gap-1 group">
                    <span>Under Group</span>
                    <MoreVertical className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100" />
                  </div>
                </th>
              )}

              {/* City */}
              {visibleColumns.city && (
                <th className="py-3 px-3">
                  <div className="flex items-center justify-between gap-1 group">
                    <span className="cursor-pointer" onClick={() => handleSort('city')}>City</span>
                    <MoreVertical className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100" />
                  </div>
                </th>
              )}

              {/* State */}
              {visibleColumns.state && (
                <th className="py-3 px-3">
                  <div className="flex items-center justify-between gap-1 group">
                    <span className="cursor-pointer" onClick={() => handleSort('state')}>State</span>
                    <MoreVertical className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100" />
                  </div>
                </th>
              )}

              {/* Opening Balance */}
              {visibleColumns.openingBalance && (
                <th className="py-3 px-3 text-right">
                  <div className="flex items-center justify-end gap-1 group">
                    <span className="cursor-pointer" onClick={() => handleSort('openingBalance')}>Opening Balance</span>
                    <MoreVertical className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100" />
                  </div>
                </th>
              )}

              {/* Closing Balance (₹) */}
              {visibleColumns.closingBalance && (
                <th className="py-3 px-3 text-right">
                  <div className="flex items-center justify-end gap-1 group">
                    <span className="cursor-pointer text-[#1B59F8]" onClick={() => handleSort('closingBalance')}>
                      Closing Balance (₹)
                    </span>
                    <MoreVertical className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100" />
                  </div>
                </th>
              )}

              {/* Status */}
              {visibleColumns.status && (
                <th className="py-3 px-3 text-center">
                  <div className="flex items-center justify-center gap-1 group">
                    <span>Status</span>
                    <MoreVertical className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100" />
                  </div>
                </th>
              )}

              {/* Actions */}
              <th className="py-3 px-4 text-center w-20">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 font-medium">
            {sortedCustomers.map((c) => {
              const isSelected = selectedIds.includes(c.id);
              return (
                <tr
                  key={c.id}
                  className={`transition-colors cursor-pointer ${
                    isSelected ? 'bg-blue-50/50' : 'hover:bg-slate-50/80'
                  }`}
                  onClick={() => handleSelectRow(c.id)}
                >
                  {/* Select Checkbox */}
                  <td className="py-3 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => handleSelectRow(c.id)}
                      className="cursor-pointer text-slate-400 hover:text-[#1B59F8]"
                    >
                      {isSelected ? (
                        <CheckSquare className="w-4 h-4 text-[#1B59F8]" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-300" />
                      )}
                    </button>
                  </td>

                  {/* Account Name */}
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 hover:text-[#1B59F8] transition-colors">
                        {c.account}
                      </span>
                      {c.isFavorite && (
                        <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                      )}
                    </div>
                    {c.gstin && (
                      <div className="text-[10px] text-slate-400 font-mono">
                        GST: {c.gstin}
                      </div>
                    )}
                  </td>

                  {/* Mobile No. */}
                  {visibleColumns.mobileNo && (
                    <td className="py-3 px-3 text-slate-600 font-mono">
                      {c.mobileNo}
                    </td>
                  )}

                  {/* Under Group */}
                  {visibleColumns.underGroup && (
                    <td className="py-3 px-3 text-slate-700">
                      <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[11px] font-semibold border border-slate-200">
                        {c.underGroup}
                      </span>
                    </td>
                  )}

                  {/* City */}
                  {visibleColumns.city && (
                    <td className="py-3 px-3 text-slate-600">
                      {c.city}
                    </td>
                  )}

                  {/* State */}
                  {visibleColumns.state && (
                    <td className="py-3 px-3 text-slate-800 font-semibold uppercase tracking-wider text-[11px]">
                      {c.state}
                    </td>
                  )}

                  {/* Opening Balance */}
                  {visibleColumns.openingBalance && (
                    <td className="py-3 px-3 text-right font-mono text-slate-600">
                      {c.openingBalance.toFixed(2)}
                    </td>
                  )}

                  {/* Closing Balance (₹) (e.g. 0.00 Dr in primary blue!) */}
                  {visibleColumns.closingBalance && (
                    <td className="py-3 px-3 text-right font-mono font-bold text-[#1B59F8] text-[13px]">
                      {c.closingBalance.toFixed(2)} {c.closingBalanceType}
                    </td>
                  )}

                  {/* Status Pill Badge */}
                  {visibleColumns.status && (
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          c.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-100 text-slate-500 border border-slate-200'
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>
                  )}

                  {/* Row Actions */}
                  <td className="py-3 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-center gap-1 text-slate-400">
                      <button
                        type="button"
                        onClick={() => {
                          alert(`Ledger statement for ${c.account}:\nOpening: ₹${c.openingBalance}\nClosing: ₹${c.closingBalance} ${c.closingBalanceType}`);
                        }}
                        className="p-1 hover:text-[#1B59F8] rounded hover:bg-slate-100 cursor-pointer"
                        title="View Ledger Statement"
                      >
                        <FileText className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCustomer(c.id)}
                        className="p-1 hover:text-red-600 rounded hover:bg-slate-100 cursor-pointer"
                        title="Delete Party"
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

      {/* 4. BOTTOM RECORD-COUNT FOOTER */}
      <div className="h-10 px-5 border-t border-[#E5E7EB] bg-white flex items-center justify-between text-xs text-slate-500 shrink-0">
        <div>
          <span>1-{sortedCustomers.length} of {sortedCustomers.length} Records</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] text-slate-400">Page 1 of 1</span>
        </div>
      </div>

      {/* 5. PINNED BOTTOM KEYBOARD-SHORTCUT STRIP */}
      <div className="h-7 px-5 bg-[#F8FAFC] border-t border-[#E5E7EB] flex items-center justify-between text-[11px] text-slate-600 font-mono shrink-0 select-none">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-500 tracking-wider">SHORTCUTS:</span>
          <span className="bg-white border border-slate-300 px-1.5 py-0.2 rounded text-slate-800 font-bold shadow-2xs">
            ALT + N
          </span>
          <span className="text-slate-700 font-sans font-medium">Create Customer</span>
        </div>

        <div className="hidden sm:flex items-center gap-3 text-slate-400">
          <span>ALT + S Search</span>
          <span>•</span>
          <span>ESC Dismiss</span>
        </div>
      </div>
    </div>
  );
};
