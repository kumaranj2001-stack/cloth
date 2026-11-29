import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Menu,
  FileText,
  ChevronDown,
  Search,
  Headphones,
  Lightbulb,
  ClipboardList,
  Keyboard,
  User,
  Check,
  Building,
  Calendar,
  Sparkles,
  Lock,
  LogOut,
  CreditCard,
  Share2,
  Sliders,
  ShoppingBag,
} from 'lucide-react';
import { useCuratechStore } from '../../store/curatechStore';
import { FinancialYear } from '../../types/erpTypes';

interface CuratechHeaderProps {
  onSwitchToRetailPos?: () => void;
}

export const CuratechHeader: React.FC<CuratechHeaderProps> = ({ onSwitchToRetailPos }) => {
  const isSidebarCollapsed = useCuratechStore((s) => s.isSidebarCollapsed);
  const toggleSidebar = useCuratechStore((s) => s.toggleSidebar);
  const companies = useCuratechStore((s) => s.companies);
  const activeCompanyId = useCuratechStore((s) => s.activeCompanyId);
  const setActiveCompanyId = useCuratechStore((s) => s.setActiveCompanyId);
  const activeFinancialYearId = useCuratechStore((s) => s.activeFinancialYearId);
  const setActiveFinancialYearId = useCuratechStore((s) => s.setActiveFinancialYearId);
  const setIsGlobalSearchOpen = useCuratechStore((s) => s.setIsGlobalSearchOpen);
  const setIsShortcutsModalOpen = useCuratechStore((s) => s.setIsShortcutsModalOpen);
  const setIsTrialBuyNowOpen = useCuratechStore((s) => s.setIsTrialBuyNowOpen);
  const setIsLiveChatOpen = useCuratechStore((s) => s.setIsLiveChatOpen);
  const isSupportDropdownOpen = useCuratechStore((s) => s.isSupportDropdownOpen);
  const setIsSupportDropdownOpen = useCuratechStore((s) => s.setIsSupportDropdownOpen);
  const isUserProfileDropdownOpen = useCuratechStore((s) => s.isUserProfileDropdownOpen);
  const setIsUserProfileDropdownOpen = useCuratechStore((s) => s.setIsUserProfileDropdownOpen);
  const setIsTipsModalOpen = useCuratechStore((s) => s.setIsTipsModalOpen);
  const setIsQuickNotesOpen = useCuratechStore((s) => s.setIsQuickNotesOpen);
  const setActiveRoute = useCuratechStore((s) => s.setActiveRoute);

  const [isCompanyDropdownOpen, setIsCompanyDropdownOpen] = useState(false);
  const companyDropdownRef = useRef<HTMLDivElement>(null);
  const supportDropdownRef = useRef<HTMLDivElement>(null);
  const userDropdownRef = useRef<HTMLDivElement>(null);

  const activeCompany = useMemo(
    () => companies.find((c) => c.id === activeCompanyId) || companies[0],
    [companies, activeCompanyId]
  );

  // Close dropdowns on click outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (companyDropdownRef.current && !companyDropdownRef.current.contains(e.target as Node)) {
        setIsCompanyDropdownOpen(false);
      }
      if (supportDropdownRef.current && !supportDropdownRef.current.contains(e.target as Node)) {
        setIsSupportDropdownOpen(false);
      }
      if (userDropdownRef.current && !userDropdownRef.current.contains(e.target as Node)) {
        setIsUserProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [setIsSupportDropdownOpen, setIsUserProfileDropdownOpen]);

  const FINANCIAL_YEARS: FinancialYear[] = ['2026 - 27', '2025 - 26', '2024 - 25'];

  return (
    <header className="h-14 bg-white border-b border-[#E5E7EB] px-2.5 sm:px-4 flex items-center justify-between select-none z-20 shrink-0 min-w-0">
      {/* LEFT-ALIGNED CONTROLS */}
      <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
        {/* 1. Sidebar collapse/expand toggle */}
        <button
          type="button"
          onClick={toggleSidebar}
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
          title={isSidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* 2. Quick document/activity icon */}
        <button
          type="button"
          onClick={() => setActiveRoute('sales-order')}
          className="hidden sm:inline-flex p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
          title="Recent Documents & Quick Activity"
        >
          <FileText className="w-4 h-4" />
        </button>

        {/* Separator Divider */}
        <div className="hidden sm:block h-5 w-px bg-slate-200" />

        {/* 3. Multi-Company & Financial Year Switcher Dropdown */}
        <div ref={companyDropdownRef} className="relative min-w-0">
          <button
            type="button"
            onClick={() => setIsCompanyDropdownOpen(!isCompanyDropdownOpen)}
            className="flex items-center gap-1 sm:gap-2 px-1.5 sm:px-2.5 py-1 rounded-lg hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all cursor-pointer group min-w-0"
          >
            {/* Financial Year Pill Badge */}
            <span className="text-[10px] sm:text-[11px] font-bold font-mono px-1.5 sm:px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 group-hover:border-slate-300 shrink-0">
              {activeFinancialYearId}
            </span>

            {/* Workspace / Company Name */}
            <span className="text-xs sm:text-[13.5px] font-bold text-slate-800 tracking-tight truncate max-w-[80px] xs:max-w-[120px] sm:max-w-none">
              {activeCompany.name}
            </span>

            <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 transition-transform shrink-0" />
          </button>

          {/* Company & Financial Year Dropdown Menu */}
          {isCompanyDropdownOpen && (
            <div className="absolute left-0 top-full mt-1.5 w-72 bg-white rounded-xl shadow-2xl border border-[#E5E7EB] p-2 z-50 animate-flyout divide-y divide-slate-100">
              {/* Financial Year Selector */}
              <div className="pb-2">
                <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Calendar className="w-3 h-3 text-[#1B59F8]" />
                  <span>Financial Year</span>
                </div>
                <div className="grid grid-cols-3 gap-1 mt-1">
                  {FINANCIAL_YEARS.map((fy) => (
                    <button
                      key={fy}
                      type="button"
                      onClick={() => {
                        setActiveFinancialYearId(fy);
                      }}
                      className={`py-1 text-[11px] font-mono font-bold rounded-md transition-colors cursor-pointer ${
                        activeFinancialYearId === fy
                          ? 'bg-[#1B59F8] text-white shadow-2xs'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200'
                      }`}
                    >
                      {fy}
                    </button>
                  ))}
                </div>
              </div>

              {/* Company Workspaces */}
              <div className="pt-2">
                <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Building className="w-3 h-3 text-[#1B59F8]" />
                    <span>Companies ({companies.length})</span>
                  </span>
                  <span className="text-[10px] text-[#1B59F8] font-bold cursor-pointer hover:underline">
                    + Add New
                  </span>
                </div>

                <div className="space-y-1 mt-1">
                  {companies.map((c) => {
                    const isSelected = c.id === activeCompanyId;
                    return (
                      <div
                        key={c.id}
                        onClick={() => {
                          setActiveCompanyId(c.id);
                          setIsCompanyDropdownOpen(false);
                        }}
                        className={`p-2 rounded-lg cursor-pointer transition-colors flex items-center justify-between ${
                          isSelected ? 'bg-[#EDF3FF] text-[#1B59F8]' : 'hover:bg-slate-50 text-slate-800'
                        }`}
                      >
                        <div>
                          <div className="font-bold text-xs flex items-center gap-1.5">
                            <span>{c.name}</span>
                            {isSelected && <Check className="w-3.5 h-3.5 text-[#1B59F8]" />}
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                            GSTIN: {c.gstin}
                          </div>
                        </div>
                        <span className="text-[10px] font-mono text-slate-500 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                          {c.state.slice(0, 5)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 4. Soft-Pink Trial Countdown Banner with Inline Indigo Buy Now Button */}
        <div className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#FDF2F4] border border-[#FBCFE8] text-xs">
          <span className="text-[#9D174D] font-medium text-[12px]">
            Trial remaining days <strong className="font-bold text-[#831843]">{activeCompany.trialDaysRemaining}</strong>
          </span>
          <button
            type="button"
            onClick={() => setIsTrialBuyNowOpen(true)}
            className="px-2 py-0.5 bg-[#1B59F8] hover:bg-[#1546C4] text-white text-[11px] font-bold rounded cursor-pointer transition-colors shadow-2xs"
          >
            Buy Now
          </button>
        </div>
      </div>

      {/* RIGHT-ALIGNED GLOBAL UTILITIES */}
      <div className="flex items-center gap-2">
        {/* Global Search Magnifying Glass */}
        <button
          type="button"
          onClick={() => setIsGlobalSearchOpen(true)}
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer flex items-center gap-1"
          title="Search Invoices, Parties, SKUs, HSN codes (Alt + S)"
        >
          <Search className="w-4 h-4" />
          <kbd className="hidden lg:inline text-[9.5px] font-mono text-slate-400 bg-slate-100 px-1 py-0.2 rounded border border-slate-200">
            Alt+S
          </kbd>
        </button>

        {/* Soft-Lavender Need Help? Dropdown Button */}
        <div ref={supportDropdownRef} className="relative">
          <button
            type="button"
            onClick={() => setIsSupportDropdownOpen(!isSupportDropdownOpen)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F2EDFD] hover:bg-[#E9E1FC] text-[#6941C6] border border-[#E9D8FD] text-xs font-semibold cursor-pointer transition-colors"
          >
            <Headphones className="w-3.5 h-3.5 text-[#6941C6]" />
            <span className="hidden sm:inline">Need help?</span>
            <ChevronDown className="w-3 h-3 text-[#6941C6]" />
          </button>

          {/* Need Help Dropdown Menu */}
          {isSupportDropdownOpen && (
            <div className="absolute right-0 top-full mt-1.5 w-60 bg-white rounded-xl shadow-2xl border border-[#E5E7EB] p-2 z-50 animate-flyout divide-y divide-slate-100">
              <div className="px-2 py-1.5">
                <div className="text-xs font-bold text-slate-800">Curatech Customer Support</div>
                <div className="text-[11px] text-slate-500">Available Mon - Sat (9 AM - 8 PM)</div>
              </div>

              <div className="py-1 space-y-0.5 text-xs font-medium text-slate-700">
                <div
                  onClick={() => {
                    setIsSupportDropdownOpen(false);
                    setIsLiveChatOpen(true);
                  }}
                  className="px-2.5 py-1.5 rounded-md hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Start Live Chat</span>
                </div>
                <div
                  onClick={() => {
                    setIsSupportDropdownOpen(false);
                    window.open('https://api.whatsapp.com/send?phone=919842177890', '_blank');
                  }}
                  className="px-2.5 py-1.5 rounded-md hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                >
                  <div className="w-3.5 h-3.5 rounded-full bg-[#25D366] text-white flex items-center justify-center text-[8px]">
                    ✓
                  </div>
                  <span>WhatsApp Concierge</span>
                </div>
                <div
                  onClick={() => {
                    setIsSupportDropdownOpen(false);
                    alert('Book Demo: An onboarding accounting specialist will schedule a 30-min guided screen demo.');
                  }}
                  className="px-2.5 py-1.5 rounded-md hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#1B59F8]" />
                  <span>Book Guided Demo</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Retail POS Mode Switcher (if enabled) */}
        {onSwitchToRetailPos && (
          <button
            type="button"
            onClick={onSwitchToRetailPos}
            className="px-2.5 py-1 text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-md flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Switch to QURATECH Retail POS Counter"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Retail POS</span>
          </button>
        )}

        {/* Separator Divider */}
        <div className="hidden sm:block h-5 w-px bg-slate-200 mx-0.5" />

        {/* Icon Cluster: Lightbulb, Clipboard, Keyboard */}
        <div className="hidden sm:flex items-center gap-1">
          {/* Lightbulb (Tips/Product Updates) */}
          <button
            type="button"
            onClick={() => setIsTipsModalOpen(true)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-amber-500 hover:bg-slate-100 transition-colors cursor-pointer"
            title="Product Updates & Tips"
          >
            <Lightbulb className="w-4 h-4" />
          </button>

          {/* Clipboard / Document (Quick Notes / Import Statuses) */}
          <button
            type="button"
            onClick={() => setIsQuickNotesOpen(true)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            title="Quick Notes & Import Activity"
          >
            <ClipboardList className="w-4 h-4" />
          </button>

          {/* Keyboard (Global Shortcuts Cheat Sheet) */}
          <button
            type="button"
            onClick={() => setIsShortcutsModalOpen(true)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-100 transition-colors cursor-pointer"
            title="Keyboard Shortcuts (Alt + N, Alt + S)"
          >
            <Keyboard className="w-4 h-4" />
          </button>
        </div>

        {/* User Profile Avatar with Green Active Status Ring */}
        <div ref={userDropdownRef} className="relative ml-1">
          <button
            type="button"
            onClick={() => setIsUserProfileDropdownOpen(!isUserProfileDropdownOpen)}
            className="relative cursor-pointer focus:outline-none"
            title="User Profile & Settings"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 text-white flex items-center justify-center font-bold text-xs shadow-2xs ring-2 ring-white">
              <span>K</span>
            </div>
            {/* Green Online Status Ring */}
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
          </button>

          {/* User Profile Dropdown Menu */}
          {isUserProfileDropdownOpen && (
            <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-2xl border border-[#E5E7EB] p-2 z-50 animate-flyout divide-y divide-slate-100">
              <div className="px-3 py-2">
                <div className="font-bold text-slate-900 text-[13px]">Kumaran Admin</div>
                <div className="text-[11px] text-slate-400">admin@kumaransilks.in</div>
                <div className="text-[10px] text-emerald-600 font-semibold mt-0.5 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>Active Session • Owner</span>
                </div>
              </div>

              <div className="py-1 space-y-0.5 text-xs text-slate-700 font-medium">
                {onSwitchToRetailPos && (
                  <div
                    onClick={() => {
                      setIsUserProfileDropdownOpen(false);
                      onSwitchToRetailPos();
                    }}
                    className="px-2.5 py-1.5 rounded-md hover:bg-emerald-50 text-emerald-800 flex items-center gap-2 cursor-pointer font-semibold"
                  >
                    <ShoppingBag className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Launch Retail POS Counter</span>
                  </div>
                )}
                <div
                  onClick={() => {
                    setIsUserProfileDropdownOpen(false);
                    setActiveRoute('settings');
                  }}
                  className="px-2.5 py-1.5 rounded-md hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                >
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>My Profile</span>
                </div>

                <div
                  onClick={() => {
                    setIsUserProfileDropdownOpen(false);
                    alert('Security: Password and 2-Factor Authentication settings.');
                  }}
                  className="px-2.5 py-1.5 rounded-md hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Change Password</span>
                </div>

                <div
                  onClick={() => {
                    setIsUserProfileDropdownOpen(false);
                    setIsTrialBuyNowOpen(true);
                  }}
                  className="px-2.5 py-1.5 rounded-md hover:bg-slate-50 flex items-center justify-between cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                    <span>Subscription Plan</span>
                  </div>
                  <span className="text-[10px] bg-indigo-50 text-indigo-700 px-1.5 py-0.2 rounded font-bold">
                    Pro Trial
                  </span>
                </div>

                <div
                  onClick={() => {
                    setIsUserProfileDropdownOpen(false);
                    alert('Active Sessions: Logged in on Windows 11 Chrome (IP: 103.24.88.12).');
                  }}
                  className="px-2.5 py-1.5 rounded-md hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                >
                  <Sliders className="w-3.5 h-3.5 text-slate-400" />
                  <span>Active Sessions</span>
                </div>

                <div
                  onClick={() => {
                    setIsUserProfileDropdownOpen(false);
                    alert('Refer & Earn: Invite fellow chartered accountants or retailers to get 20% discount.');
                  }}
                  className="px-2.5 py-1.5 rounded-md hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5 text-slate-400" />
                  <span>Referrals Program</span>
                </div>
              </div>

              <div className="pt-1">
                <div
                  onClick={() => {
                    setIsUserProfileDropdownOpen(false);
                    alert('Signed out of Curatech ERP session.');
                  }}
                  className="px-2.5 py-1.5 rounded-md hover:bg-red-50 text-red-600 flex items-center gap-2 cursor-pointer font-semibold text-xs"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
