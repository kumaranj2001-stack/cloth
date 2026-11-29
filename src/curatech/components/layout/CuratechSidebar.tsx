import React, { useState, useRef } from 'react';
import {
  LayoutDashboard,
  Users,
  Package,
  Layers,
  ShoppingCart,
  ShoppingBag,
  CreditCard,
  Receipt,
  ArrowRightLeft,
  BookOpen,
  FileSpreadsheet,
  SlidersHorizontal,
  FolderGit2,
  Hammer,
  MessageSquare,
  FileCheck2,
  Download,
  Settings,
  ChevronDown,
  ChevronRight,
  Plus,
  Building,
  Wallet,
  PhoneCall,
  X,
} from 'lucide-react';
import { useCuratechStore } from '../../store/curatechStore';
import { NavigationRoute } from '../../types/erpTypes';

export const CuratechSidebar: React.FC = () => {
  const isSidebarCollapsed = useCuratechStore((s) => s.isSidebarCollapsed);
  const setSidebarCollapsed = useCuratechStore((s) => s.setSidebarCollapsed);
  const activeRoute = useCuratechStore((s) => s.activeRoute);
  const setActiveRoute = useCuratechStore((s) => s.setActiveRoute);
  const expandedMenus = useCuratechStore((s) => s.expandedMenus);
  const toggleSubmenu = useCuratechStore((s) => s.toggleSubmenu);
  const flyoutItemMasterOpen = useCuratechStore((s) => s.flyoutItemMasterOpen);
  const setFlyoutItemMasterOpen = useCuratechStore((s) => s.setFlyoutItemMasterOpen);
  const setIsCreateCustomerModalOpen = useCuratechStore((s) => s.setIsCreateCustomerModalOpen);
  const setIsCreateSalesOrderModalOpen = useCuratechStore((s) => s.setIsCreateSalesOrderModalOpen);
  const setIsCreateItemModalOpen = useCuratechStore((s) => s.setIsCreateItemModalOpen);
  const setIsLiveChatOpen = useCuratechStore((s) => s.setIsLiveChatOpen);
  const setIsWhatsAppModalOpen = useCuratechStore((s) => s.setIsWhatsAppModalOpen);
  const isLiveChatOnline = useCuratechStore((s) => s.isLiveChatOnline);

  const handleNavClick = (route: NavigationRoute) => {
    setActiveRoute(route);
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setSidebarCollapsed(true);
    }
  };

  const [flyoutPosition, setFlyoutPosition] = useState({ top: 0, left: 240 });
  const itemMasterRef = useRef<HTMLDivElement>(null);
  const flyoutTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleOpenItemMasterFlyout = () => {
    if (flyoutTimerRef.current) clearTimeout(flyoutTimerRef.current);
    if (itemMasterRef.current) {
      const rect = itemMasterRef.current.getBoundingClientRect();
      setFlyoutPosition({
        top: Math.max(10, rect.top - 10),
        left: isSidebarCollapsed ? 64 : 230,
      });
    }
    setFlyoutItemMasterOpen(true);
  };

  const handleCloseItemMasterFlyoutDelayed = () => {
    flyoutTimerRef.current = setTimeout(() => {
      setFlyoutItemMasterOpen(false);
    }, 250);
  };

  const isPartyActive = activeRoute === 'customer' || activeRoute === 'vendor';
  const isSalesActive =
    activeRoute === 'sales-order' ||
    activeRoute === 'sales-invoice' ||
    activeRoute === 'quotation' ||
    activeRoute === 'delivery-challan' ||
    activeRoute === 'sales-return';
  const isItemActive =
    activeRoute === 'item-master' ||
    activeRoute === 'item-group' ||
    activeRoute === 'item-category' ||
    activeRoute === 'item-unit';

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 md:relative flex flex-col bg-white border-r border-[#E5E7EB] transition-all duration-200 select-none shadow-xl md:shadow-none ${
        isSidebarCollapsed
          ? '-translate-x-full md:translate-x-0 md:w-16'
          : 'translate-x-0 w-[240px] md:w-[235px]'
      }`}
    >
      {/* 1. Top Brand Logo Lockup */}
      <div className="h-14 flex items-center justify-between px-4 border-b border-[#E5E7EB] shrink-0 bg-white">
        <div
          onClick={() => handleNavClick('dashboard')}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          {/* Curatech Character / Mascot Logo */}
          <div className="w-8 h-8 rounded-lg bg-[#1B59F8] flex items-center justify-center text-white font-bold text-base shadow-xs shadow-blue-500/20 group-hover:scale-105 transition-transform">
            <span className="tracking-tighter">c</span>
          </div>

          {(!isSidebarCollapsed || (typeof window !== 'undefined' && window.innerWidth < 768)) && (
            <div className="flex flex-col leading-tight">
              <span className="text-[17px] font-black tracking-tight text-[#1B59F8] font-sans">
                curatech
              </span>
              <span className="text-[9.5px] font-semibold text-slate-400 uppercase tracking-wider">
                Billing & Accounting
              </span>
            </div>
          )}
        </div>

        {/* Mobile Close Button */}
        <button
          type="button"
          onClick={() => setSidebarCollapsed(true)}
          className="p-1.5 text-gray-400 hover:text-gray-700 md:hidden rounded-md cursor-pointer"
          title="Close Sidebar Menu"
        >
          <X size={18} />
        </button>
      </div>

      {/* 2. Middle Scrollable Categorized Navigation Tree */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden py-3 px-2 space-y-4">
        {/* Top-Level Dashboard */}
        <div>
          <button
            type="button"
            onClick={() => handleNavClick('dashboard')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
              activeRoute === 'dashboard'
                ? 'bg-[#EDF3FF] text-[#1B59F8] font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
            title="Dashboard Overview"
          >
            <LayoutDashboard className={`w-4 h-4 shrink-0 ${activeRoute === 'dashboard' ? 'text-[#1B59F8]' : 'text-slate-500'}`} />
            {!isSidebarCollapsed && <span>Dashboard</span>}
          </button>
        </div>

        {/* SECTION 1: MASTER */}
        <div className="space-y-1">
          {!isSidebarCollapsed && (
            <div className="px-3 text-[10.5px] font-bold text-slate-400 uppercase tracking-wider">
              MASTER
            </div>
          )}

          {/* Account Master */}
          <div className="group">
            <button
              type="button"
              onClick={() => handleNavClick('account-master')}
              className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-[13px] font-medium cursor-pointer transition-colors ${
                activeRoute === 'account-master'
                  ? 'bg-[#EDF3FF] text-[#1B59F8] font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-3">
                <BookOpen className="w-4 h-4 text-slate-500 shrink-0" />
                {!isSidebarCollapsed && <span>Account Master</span>}
              </div>
              {!isSidebarCollapsed && (
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600" />
              )}
            </button>
          </div>

          {/* Party Master (Active Soft Ice Blue on Customer Route) */}
          <div className="space-y-0.5">
            <button
              type="button"
              onClick={() => {
                if (isSidebarCollapsed) {
                  handleNavClick('customer');
                } else {
                  toggleSubmenu('party');
                }
              }}
              className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-[13px] font-medium cursor-pointer transition-colors ${
                isPartyActive
                  ? 'bg-[#EDF3FF] text-[#1B59F8] font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-3">
                <Users className={`w-4 h-4 shrink-0 ${isPartyActive ? 'text-[#1B59F8]' : 'text-slate-500'}`} />
                {!isSidebarCollapsed && <span>Party Master</span>}
              </div>
              {!isSidebarCollapsed && (
                <div className="flex items-center gap-1">
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsCreateCustomerModalOpen(true);
                    }}
                    className="p-0.5 rounded hover:bg-blue-100 text-[#1B59F8] opacity-80 hover:opacity-100"
                    title="Quick Add Customer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </div>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                      expandedMenus['party'] ? 'rotate-180' : ''
                    }`}
                  />
                </div>
              )}
            </button>

            {/* Submenu for Party Master */}
            {!isSidebarCollapsed && (expandedMenus['party'] || isPartyActive) && (
              <div className="pl-9 pr-2 py-0.5 space-y-0.5 border-l border-slate-100 ml-5">
                <button
                  type="button"
                  onClick={() => handleNavClick('customer')}
                  className={`w-full flex items-center justify-between px-2 py-1.5 rounded-md text-[12.5px] cursor-pointer transition-colors ${
                    activeRoute === 'customer'
                      ? 'text-[#1B59F8] font-bold bg-[#EDF3FF]/70'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <span>Customer</span>
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsCreateCustomerModalOpen(true);
                    }}
                    className="p-0.5 rounded hover:bg-blue-200 text-[#1B59F8]"
                    title="Create Customer"
                  >
                    <Plus className="w-3 h-3" />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleNavClick('vendor')}
                  className={`w-full flex items-center justify-between px-2 py-1.5 rounded-md text-[12.5px] cursor-pointer transition-colors ${
                    activeRoute === 'vendor'
                      ? 'text-[#1B59F8] font-bold bg-[#EDF3FF]/70'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <span>Vendor</span>
                </button>
              </div>
            )}
          </div>

          {/* Item Master with Floating Flyout Menu */}
          <div
            ref={itemMasterRef}
            onMouseEnter={handleOpenItemMasterFlyout}
            onMouseLeave={handleCloseItemMasterFlyoutDelayed}
            className="relative"
          >
            <button
              type="button"
              onClick={() => {
                handleNavClick('item-master');
                setFlyoutItemMasterOpen(!flyoutItemMasterOpen);
              }}
              className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-[13px] font-medium cursor-pointer transition-colors ${
                isItemActive
                  ? 'bg-[#EDF3FF] text-[#1B59F8] font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-3">
                <Package className={`w-4 h-4 shrink-0 ${isItemActive ? 'text-[#1B59F8]' : 'text-slate-500'}`} />
                {!isSidebarCollapsed && <span>Item Master</span>}
              </div>
              {!isSidebarCollapsed && (
                <div className="flex items-center gap-1">
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsCreateItemModalOpen(true);
                    }}
                    className="p-0.5 rounded hover:bg-blue-100 text-[#1B59F8]"
                    title="Quick Add Item"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                </div>
              )}
            </button>
          </div>
        </div>

        {/* SECTION 2: TRANSACTIONS */}
        <div className="space-y-1">
          {!isSidebarCollapsed && (
            <div className="px-3 text-[10.5px] font-bold text-slate-400 uppercase tracking-wider">
              TRANSACTIONS
            </div>
          )}

          {/* Sales (Active Soft Ice Blue on Sales Order Route) */}
          <div className="space-y-0.5">
            <button
              type="button"
              onClick={() => {
                if (isSidebarCollapsed) {
                  handleNavClick('sales-order');
                } else {
                  toggleSubmenu('sales');
                }
              }}
              className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-[13px] font-medium cursor-pointer transition-colors ${
                isSalesActive
                  ? 'bg-[#EDF3FF] text-[#1B59F8] font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-3">
                <ShoppingCart className={`w-4 h-4 shrink-0 ${isSalesActive ? 'text-[#1B59F8]' : 'text-slate-500'}`} />
                {!isSidebarCollapsed && <span>Sales</span>}
              </div>
              {!isSidebarCollapsed && (
                <div className="flex items-center gap-1">
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsCreateSalesOrderModalOpen(true);
                    }}
                    className="p-0.5 rounded hover:bg-blue-100 text-[#1B59F8]"
                    title="Quick Add Sales Order"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </div>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                      expandedMenus['sales'] ? 'rotate-180' : ''
                    }`}
                  />
                </div>
              )}
            </button>

            {/* Sales Subitems */}
            {!isSidebarCollapsed && (expandedMenus['sales'] || isSalesActive) && (
              <div className="pl-9 pr-2 py-0.5 space-y-0.5 border-l border-slate-100 ml-5">
                <button
                  type="button"
                  onClick={() => handleNavClick('sales-order')}
                  className={`w-full flex items-center justify-between px-2 py-1.5 rounded-md text-[12.5px] cursor-pointer transition-colors ${
                    activeRoute === 'sales-order'
                      ? 'text-[#1B59F8] font-bold bg-[#EDF3FF]/70'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <span>Sales Order</span>
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsCreateSalesOrderModalOpen(true);
                    }}
                    className="p-0.5 rounded hover:bg-blue-200 text-[#1B59F8]"
                    title="Create Sales Order"
                  >
                    <Plus className="w-3 h-3" />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleNavClick('sales-invoice')}
                  className={`w-full flex items-center justify-between px-2 py-1.5 rounded-md text-[12.5px] cursor-pointer transition-colors ${
                    activeRoute === 'sales-invoice'
                      ? 'text-[#1B59F8] font-bold bg-[#EDF3FF]/70'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <span>Sales Invoice</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleNavClick('quotation')}
                  className={`w-full flex items-center justify-between px-2 py-1.5 rounded-md text-[12.5px] cursor-pointer transition-colors ${
                    activeRoute === 'quotation'
                      ? 'text-[#1B59F8] font-bold bg-[#EDF3FF]/70'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <span>Quotation / Estimate</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleNavClick('delivery-challan')}
                  className={`w-full flex items-center justify-between px-2 py-1.5 rounded-md text-[12.5px] cursor-pointer transition-colors ${
                    activeRoute === 'delivery-challan'
                      ? 'text-[#1B59F8] font-bold bg-[#EDF3FF]/70'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <span>Delivery Challan</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleNavClick('sales-return')}
                  className={`w-full flex items-center justify-between px-2 py-1.5 rounded-md text-[12.5px] cursor-pointer transition-colors ${
                    activeRoute === 'sales-return'
                      ? 'text-[#1B59F8] font-bold bg-[#EDF3FF]/70'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <span>Sales Return / Credit Note</span>
                </button>
              </div>
            )}
          </div>

          {/* Purchase */}
          <div className="space-y-0.5">
            <button
              type="button"
              onClick={() => handleNavClick('purchase-bill')}
              className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-[13px] font-medium cursor-pointer transition-colors ${
                activeRoute === 'purchase-bill' || activeRoute === 'purchase-order'
                  ? 'bg-[#EDF3FF] text-[#1B59F8] font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-4 h-4 text-slate-500 shrink-0" />
                {!isSidebarCollapsed && <span>Purchase</span>}
              </div>
              {!isSidebarCollapsed && (
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              )}
            </button>
          </div>

          {/* Expenses */}
          <div>
            <button
              type="button"
              onClick={() => handleNavClick('expenses')}
              className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-[13px] font-medium cursor-pointer transition-colors ${
                activeRoute === 'expenses'
                  ? 'bg-[#EDF3FF] text-[#1B59F8] font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-3">
                <Receipt className="w-4 h-4 text-slate-500 shrink-0" />
                {!isSidebarCollapsed && <span>Expenses</span>}
              </div>
              {!isSidebarCollapsed && (
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNavClick('expenses');
                  }}
                  className="p-0.5 rounded hover:bg-blue-100 text-[#1B59F8]"
                  title="Add Expense"
                >
                  <Plus className="w-3.5 h-3.5" />
                </div>
              )}
            </button>
          </div>
        </div>

        {/* SECTION 3: CORE ACCOUNTING */}
        <div className="space-y-1">
          {!isSidebarCollapsed && (
            <div className="px-3 text-[10.5px] font-bold text-slate-400 uppercase tracking-wider">
              CORE ACCOUNTING
            </div>
          )}

          {/* Receipt */}
          <button
            type="button"
            onClick={() => handleNavClick('receipt')}
            className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-[13px] font-medium cursor-pointer transition-colors ${
              activeRoute === 'receipt'
                ? 'bg-[#EDF3FF] text-[#1B59F8] font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <CreditCard className="w-4 h-4 text-slate-500 shrink-0" />
              {!isSidebarCollapsed && <span>Receipt</span>}
            </div>
            {!isSidebarCollapsed && (
              <Plus className="w-3.5 h-3.5 text-slate-400 hover:text-[#1B59F8]" />
            )}
          </button>

          {/* Payment */}
          <button
            type="button"
            onClick={() => handleNavClick('payment')}
            className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-[13px] font-medium cursor-pointer transition-colors ${
              activeRoute === 'payment'
                ? 'bg-[#EDF3FF] text-[#1B59F8] font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <Wallet className="w-4 h-4 text-slate-500 shrink-0" />
              {!isSidebarCollapsed && <span>Payment</span>}
            </div>
            {!isSidebarCollapsed && (
              <Plus className="w-3.5 h-3.5 text-slate-400 hover:text-[#1B59F8]" />
            )}
          </button>

          {/* Contra Entry */}
          <button
            type="button"
            onClick={() => handleNavClick('contra')}
            className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-[13px] font-medium cursor-pointer transition-colors ${
              activeRoute === 'contra'
                ? 'bg-[#EDF3FF] text-[#1B59F8] font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <ArrowRightLeft className="w-4 h-4 text-slate-500 shrink-0" />
              {!isSidebarCollapsed && <span>Contra Entry</span>}
            </div>
            {!isSidebarCollapsed && (
              <Plus className="w-3.5 h-3.5 text-slate-400 hover:text-[#1B59F8]" />
            )}
          </button>

          {/* Bank Reconciliation */}
          <button
            type="button"
            onClick={() => handleNavClick('bank-recon')}
            className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-[13px] font-medium cursor-pointer transition-colors ${
              activeRoute === 'bank-recon'
                ? 'bg-[#EDF3FF] text-[#1B59F8] font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <Building className="w-4 h-4 text-slate-500 shrink-0" />
              {!isSidebarCollapsed && <span>Bank Reconciliation</span>}
            </div>
          </button>

          {/* Journal Voucher */}
          <button
            type="button"
            onClick={() => handleNavClick('journal')}
            className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-[13px] font-medium cursor-pointer transition-colors ${
              activeRoute === 'journal'
                ? 'bg-[#EDF3FF] text-[#1B59F8] font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <BookOpen className="w-4 h-4 text-slate-500 shrink-0" />
              {!isSidebarCollapsed && <span>Journal Voucher</span>}
            </div>
            {!isSidebarCollapsed && (
              <Plus className="w-3.5 h-3.5 text-slate-400 hover:text-[#1B59F8]" />
            )}
          </button>
        </div>

        {/* SECTION 4: BUSINESS REVIEW */}
        <div className="space-y-1">
          {!isSidebarCollapsed && (
            <div className="px-3 text-[10.5px] font-bold text-slate-400 uppercase tracking-wider">
              BUSINESS REVIEW
            </div>
          )}

          {/* Reports */}
          <button
            type="button"
            onClick={() => handleNavClick('reports')}
            className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-[13px] font-medium cursor-pointer transition-colors ${
              activeRoute === 'reports'
                ? 'bg-[#EDF3FF] text-[#1B59F8] font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <FileSpreadsheet className={`w-4 h-4 shrink-0 ${activeRoute === 'reports' ? 'text-[#1B59F8]' : 'text-slate-500'}`} />
              {!isSidebarCollapsed && <span>Reports</span>}
            </div>
            {!isSidebarCollapsed && (
              <span className="text-[10px] font-mono bg-blue-50 text-[#1B59F8] px-1.5 py-0.2 rounded font-bold">
                30+
              </span>
            )}
          </button>
        </div>

        {/* SECTION 5: INVENTORY */}
        <div className="space-y-1">
          {!isSidebarCollapsed && (
            <div className="px-3 text-[10.5px] font-bold text-slate-400 uppercase tracking-wider">
              INVENTORY
            </div>
          )}

          {/* Stock Adjustment */}
          <button
            type="button"
            onClick={() => handleNavClick('stock-adjustment')}
            className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-[13px] font-medium cursor-pointer transition-colors ${
              activeRoute === 'stock-adjustment'
                ? 'bg-[#EDF3FF] text-[#1B59F8] font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <SlidersHorizontal className="w-4 h-4 text-slate-500 shrink-0" />
              {!isSidebarCollapsed && <span>Stock Adjustment</span>}
            </div>
            {!isSidebarCollapsed && <Plus className="w-3.5 h-3.5 text-slate-400 hover:text-[#1B59F8]" />}
          </button>

          {/* Stock Journal */}
          <button
            type="button"
            onClick={() => handleNavClick('stock-journal')}
            className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-[13px] font-medium cursor-pointer transition-colors ${
              activeRoute === 'stock-journal'
                ? 'bg-[#EDF3FF] text-[#1B59F8] font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <FolderGit2 className="w-4 h-4 text-slate-500 shrink-0" />
              {!isSidebarCollapsed && <span>Stock Journal</span>}
            </div>
            {!isSidebarCollapsed && <Plus className="w-3.5 h-3.5 text-slate-400 hover:text-[#1B59F8]" />}
          </button>

          {/* Job Work */}
          <button
            type="button"
            onClick={() => handleNavClick('job-work')}
            className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-[13px] font-medium cursor-pointer transition-colors ${
              activeRoute === 'job-work'
                ? 'bg-[#EDF3FF] text-[#1B59F8] font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <Hammer className="w-4 h-4 text-slate-500 shrink-0" />
              {!isSidebarCollapsed && <span>Job Work</span>}
            </div>
            {!isSidebarCollapsed && <ChevronRight className="w-3.5 h-3.5 text-slate-400" />}
          </button>
        </div>
      </div>

      {/* 3. Pinned Utility Card at Bottom of Left Sidebar */}
      <div className="p-2 border-t border-[#E5E7EB] shrink-0 bg-white">
        {!isSidebarCollapsed ? (
          <div className="rounded-xl border border-[#D7E5FF] bg-[#F7FAFF] p-2 space-y-1.5 shadow-2xs">
            {/* Live Chat */}
            <div
              onClick={() => setIsLiveChatOpen(true)}
              className="flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-white text-xs font-semibold text-slate-700 cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-2">
                <MessageSquare className="w-3.5 h-3.5 text-[#1B59F8]" />
                <span>Live chat</span>
              </div>
              <span
                className={`text-[9.5px] px-1.5 py-0.2 rounded-full font-bold flex items-center gap-1 ${
                  isLiveChatOnline
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-red-50 text-red-600 border border-red-200'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${isLiveChatOnline ? 'bg-emerald-500' : 'bg-red-500'}`} />
                {isLiveChatOnline ? 'Online' : 'Offline'}
              </span>
            </div>

            {/* WhatsApp Support */}
            <div
              onClick={() => setIsWhatsAppModalOpen(true)}
              className="flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-white text-xs font-semibold text-slate-700 cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-2">
                <div className="w-3.5 h-3.5 rounded-full bg-[#25D366] flex items-center justify-center text-white text-[8px]">
                  ✓
                </div>
                <span>Whatsapp</span>
              </div>
              <span className="text-[10px] text-emerald-600 font-bold">Helpdesk</span>
            </div>

            {/* Try GST Filing */}
            <div
              onClick={() => handleNavClick('gst-filing')}
              className="flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-white text-xs font-semibold text-slate-700 cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-3.5 h-3.5 text-purple-600" />
                <span>Try GST Filing</span>
              </div>
              <span className="text-[9.5px] bg-purple-50 text-purple-700 px-1 rounded font-bold border border-purple-200">
                New
              </span>
            </div>

            {/* Download Desktop App */}
            <div
              onClick={() => alert('Curatech Desktop App installer: Available for Windows (x64) and macOS (Apple Silicon & Intel).')}
              className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-white text-xs font-semibold text-slate-700 cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-slate-600" />
              <span>Download Desktop App</span>
            </div>

            {/* Settings */}
            <div
              onClick={() => handleNavClick('settings')}
              className={`flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-white text-xs font-semibold cursor-pointer transition-colors ${
                activeRoute === 'settings' ? 'text-[#1B59F8] bg-white' : 'text-slate-700'
              }`}
            >
              <Settings className="w-3.5 h-3.5 text-slate-600" />
              <span>Settings</span>
            </div>
          </div>
        ) : (
          /* Collapsed bottom icons */
          <div className="flex flex-col items-center gap-2 py-1">
            <button
              type="button"
              onClick={() => setIsLiveChatOpen(true)}
              className="p-2 rounded-lg hover:bg-slate-100 text-[#1B59F8]"
              title="Live Chat (Online)"
            >
              <MessageSquare className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsWhatsAppModalOpen(true)}
              className="p-2 rounded-lg hover:bg-slate-100 text-emerald-600"
              title="WhatsApp Support"
            >
              <PhoneCall className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('settings')}
              className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"
              title="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* 4. Item Master Floating Flyout Menu as explicitly requested */}
      {flyoutItemMasterOpen && (
        <div
          onMouseEnter={() => {
            if (flyoutTimerRef.current) clearTimeout(flyoutTimerRef.current);
          }}
          onMouseLeave={handleCloseItemMasterFlyoutDelayed}
          style={{ top: `${flyoutPosition.top}px`, left: `${flyoutPosition.left}px` }}
          className="fixed w-52 bg-white rounded-xl shadow-2xl border border-[#E5E7EB] p-1.5 z-50 animate-flyout divide-y divide-slate-100"
        >
          <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Item Master Modules
          </div>

          <div className="py-1 space-y-0.5">
            {/* Item + */}
            <div
              onClick={() => {
                handleNavClick('item-master');
                setFlyoutItemMasterOpen(false);
              }}
              className="flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-[#EDF3FF] text-[13px] text-slate-700 hover:text-[#1B59F8] font-medium cursor-pointer transition-colors group"
            >
              <div className="flex items-center gap-2">
                <Package className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#1B59F8]" />
                <span>Item</span>
              </div>
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  setFlyoutItemMasterOpen(false);
                  setIsCreateItemModalOpen(true);
                }}
                className="w-5 h-5 rounded hover:bg-blue-200 flex items-center justify-center text-[#1B59F8]"
                title="Create Item"
              >
                <Plus className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Item Group + */}
            <div
              onClick={() => {
                handleNavClick('item-group');
                setFlyoutItemMasterOpen(false);
              }}
              className="flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-[#EDF3FF] text-[13px] text-slate-700 hover:text-[#1B59F8] font-medium cursor-pointer transition-colors group"
            >
              <div className="flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#1B59F8]" />
                <span>Item Group</span>
              </div>
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  setFlyoutItemMasterOpen(false);
                  const name = prompt('Enter New Item Group Name:');
                  if (name) useCuratechStore.getState().createItemGroup(name);
                }}
                className="w-5 h-5 rounded hover:bg-blue-200 flex items-center justify-center text-[#1B59F8]"
                title="Create Item Group"
              >
                <Plus className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Item Category + */}
            <div
              onClick={() => {
                handleNavClick('item-category');
                setFlyoutItemMasterOpen(false);
              }}
              className="flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-[#EDF3FF] text-[13px] text-slate-700 hover:text-[#1B59F8] font-medium cursor-pointer transition-colors group"
            >
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#1B59F8]" />
                <span>Item Category</span>
              </div>
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  setFlyoutItemMasterOpen(false);
                  const name = prompt('Enter New Item Category Name:');
                  if (name) useCuratechStore.getState().createItemCategory(name);
                }}
                className="w-5 h-5 rounded hover:bg-blue-200 flex items-center justify-center text-[#1B59F8]"
                title="Create Item Category"
              >
                <Plus className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Unit + */}
            <div
              onClick={() => {
                handleNavClick('item-unit');
                setFlyoutItemMasterOpen(false);
              }}
              className="flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-[#EDF3FF] text-[13px] text-slate-700 hover:text-[#1B59F8] font-medium cursor-pointer transition-colors group"
            >
              <div className="flex items-center gap-2">
                <BookOpen className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#1B59F8]" />
                <span>Unit</span>
              </div>
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  setFlyoutItemMasterOpen(false);
                  const symbol = prompt('Enter Unit Symbol (e.g. PCS, MTR):');
                  if (symbol) {
                    useCuratechStore.getState().createItemUnit({
                      name: symbol,
                      symbol: symbol.toUpperCase(),
                      formalName: symbol,
                      decimalPlaces: 0,
                    });
                  }
                }}
                className="w-5 h-5 rounded hover:bg-blue-200 flex items-center justify-center text-[#1B59F8]"
                title="Create Unit"
              >
                <Plus className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
