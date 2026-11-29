import React from 'react';
import {
  Store,
  Wifi,
  WifiOff,
  User,
  PauseCircle,
  Camera,
  Search,
  PlusCircle,
  HelpCircle,
} from 'lucide-react';
import { UserProfile, StoreProfile } from '../../../entities/store/model/types';
import { useCartStore } from '../model/cartStore';

interface BillingHeaderProps {
  store: StoreProfile;
  currentUser: UserProfile;
  isOnline: boolean;
  pendingSyncCount: number;
  onOpenCashierSwitch: () => void;
  onOpenSearch: () => void;
  onOpenCamera: () => void;
  onOpenParkedBills: () => void;
  onOpenHelp: () => void;
  onReturnToCuratech?: () => void;
}

export const BillingHeader: React.FC<BillingHeaderProps> = ({
  store,
  currentUser,
  isOnline,
  pendingSyncCount,
  onOpenCashierSwitch,
  onOpenSearch,
  onOpenCamera,
  onOpenParkedBills,
  onOpenHelp,
  onReturnToCuratech,
}) => {
  const parkedBills = useCartStore(state => state.parkedBills);
  const clearCart = useCartStore(state => state.clearCart);

  return (
    <header className="bg-slate-900 border-b border-slate-800 px-4 py-2.5 flex items-center justify-between shadow-md select-none">
      {/* Brand & Store Information */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold shadow-indigo-500/20 shadow-lg tracking-wider text-base">
          Q
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-100 text-sm tracking-wide">QURATECH POS</span>
            <span className="bg-indigo-950 text-indigo-300 text-[10px] font-mono font-medium px-2 py-0.5 rounded border border-indigo-800">
              Station {store.counterId}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Store className="w-3.5 h-3.5 text-slate-500" />
            <span className="truncate max-w-[200px]" title={store.tradingName}>
              {store.tradingName}
            </span>
            <span className="text-slate-600">|</span>
            <span className="text-[11px] font-mono text-slate-400">GST: {store.gstin}</span>
          </div>
        </div>

        {onReturnToCuratech && (
          <button
            type="button"
            onClick={onReturnToCuratech}
            className="ml-2 px-2.5 py-1 text-xs font-semibold bg-[#1B59F8] hover:bg-blue-600 text-white rounded-md flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
            title="Switch back to Curatech SaaS ERP"
          >
            <span className="w-4 h-4 rounded bg-white text-[#1B59F8] font-bold text-[10px] flex items-center justify-center">c</span>
            <span>Curatech ERP</span>
          </button>
        )}
      </div>

      {/* Central Hardware Scanner Status & Quick Action Bar */}
      <div className="hidden md:flex items-center gap-2 bg-slate-800/80 border border-slate-700/60 rounded-lg p-1">
        {/* Hardware Wedge Mode A Indicator */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 text-xs text-emerald-400 font-medium">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-[11px] tracking-wide">USB/BT SCANNER ACTIVE (&lt;35ms)</span>
        </div>

        <div className="h-4 w-px bg-slate-700" />

        {/* Global Catalog Search (F2) */}
        <button
          type="button"
          onClick={onOpenSearch}
          className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-700/60 hover:bg-slate-700 text-slate-200 rounded text-xs transition-colors cursor-pointer"
        >
          <Search className="w-3.5 h-3.5 text-indigo-400" />
          <span>Search</span>
          <kbd className="bg-slate-900 text-slate-400 px-1 py-0.2 rounded text-[10px] font-mono border border-slate-700">F2</kbd>
        </button>

        {/* Mobile / Tablet Camera Scanner Mode B */}
        <button
          type="button"
          onClick={onOpenCamera}
          className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-700/60 hover:bg-slate-700 text-slate-200 rounded text-xs transition-colors cursor-pointer"
        >
          <Camera className="w-3.5 h-3.5 text-purple-400" />
          <span>Camera</span>
        </button>

        {/* New Bill (F1) */}
        <button
          type="button"
          onClick={() => {
            if (confirm('Start a new bill and reset active items?')) {
              clearCart();
            }
          }}
          className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-700/60 hover:bg-slate-700 text-slate-200 rounded text-xs transition-colors cursor-pointer"
        >
          <PlusCircle className="w-3.5 h-3.5 text-emerald-400" />
          <span>New Bill</span>
          <kbd className="bg-slate-900 text-slate-400 px-1 py-0.2 rounded text-[10px] font-mono border border-slate-700">F1</kbd>
        </button>
      </div>

      {/* Right Controls: Offline Sync, Parked Bills, Cashier Switch */}
      <div className="flex items-center gap-3">
        {/* Offline Queue State Indicator */}
        <div
          className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border ${
            isOnline && pendingSyncCount === 0
              ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800'
              : 'bg-amber-950/60 text-amber-300 border-amber-800'
          }`}
          title={isOnline ? 'Online - Cloud Sync Healthy' : 'Offline Mode Active - Recording local queue'}
        >
          {isOnline ? (
            <Wifi className="w-3.5 h-3.5" />
          ) : (
            <WifiOff className="w-3.5 h-3.5" />
          )}
          <span className="text-[11px] font-medium">
            {pendingSyncCount > 0 ? `${pendingSyncCount} Sync Pending` : 'Online'}
          </span>
        </div>

        {/* Parked Bills Button */}
        <button
          type="button"
          onClick={onOpenParkedBills}
          className="relative flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs text-slate-200 transition-colors cursor-pointer"
          title="Parked Bills (F4 to hold, F5 to resume)"
        >
          <PauseCircle className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden sm:inline">Parked</span>
          {parkedBills.length > 0 && (
            <span className="bg-amber-500 text-slate-950 font-bold text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
              {parkedBills.length}
            </span>
          )}
          <kbd className="hidden sm:inline bg-slate-900 text-slate-400 px-1 py-0.2 rounded text-[9px] font-mono border border-slate-700">F4/F5</kbd>
        </button>

        {/* Fast Cashier PIN Switcher */}
        <button
          type="button"
          onClick={onOpenCashierSwitch}
          className="flex items-center gap-2 pl-2 pr-3 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors cursor-pointer group"
          title="Click or press Shift+L to switch cashier PIN"
        >
          <div className="w-6 h-6 rounded-full bg-indigo-900/80 text-indigo-300 flex items-center justify-center text-xs font-semibold border border-indigo-700">
            <User className="w-3.5 h-3.5" />
          </div>
          <div className="text-left">
            <div className="text-xs font-semibold text-slate-200 group-hover:text-white leading-tight">
              {currentUser.staffName.split(' ')[0]}
            </div>
            <div className="text-[10px] text-slate-400 capitalize leading-tight">
              {currentUser.role.replace('_', ' ')}
            </div>
          </div>
        </button>

        {/* Keyboard Shortcuts Help */}
        <button
          type="button"
          onClick={onOpenHelp}
          className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg bg-slate-800 border border-slate-700 cursor-pointer"
          title="Keyboard Shortcuts Reference"
        >
          <HelpCircle className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
