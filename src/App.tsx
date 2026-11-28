import React, { useState, useCallback } from 'react';
import {
  ShoppingCart,
  Grid,
  Clock,
  RefreshCw,
  Scissors,
  FileText,
  FileSpreadsheet,
} from 'lucide-react';
import { RepositoryProvider, useRepositories } from './shared/api/RepositoryContext';
import { useCartStore } from './features/billing/model/cartStore';
import { INITIAL_STORE, INITIAL_STAFF } from './shared/api/adapters/mock/seedData';
import { UserProfile, StoreProfile } from './entities/store/model/types';
import { ApparelVariant } from './entities/apparel/model/types';
import { Invoice } from './entities/invoice/model/types';
import { parseQrPayload } from './shared/lib/qrParser';
import { soundFx } from './shared/lib/audioChime';
import { usePosKeyboardShortcuts } from './shared/lib/keyboardShortcuts';
import { useHardwareScanner } from './features/scanner/hooks/useHardwareScanner';

// Billing Feature Components
import { BillingHeader } from './features/billing/ui/BillingHeader';
import { CartTable } from './features/billing/ui/CartTable';
import { TotalsSection } from './features/billing/ui/TotalsSection';
import { PaymentModal } from './features/billing/ui/PaymentModal';
import { LineDiscountModal } from './features/billing/ui/LineDiscountModal';
import { BillDiscountModal } from './features/billing/ui/BillDiscountModal';
import { ParkedBillsModal } from './features/billing/ui/ParkedBillsModal';
import { KeyboardHelpModal } from './features/billing/ui/KeyboardHelpModal';
import { ThermalReceiptModal } from './features/billing/ui/ThermalReceiptModal';
import { A4InvoiceModal } from './features/billing/ui/A4InvoiceModal';

// Scanner Modals
import { CameraScannerModal } from './features/scanner/ui/CameraScannerModal';
import { ManualSearchModal } from './features/scanner/ui/ManualSearchModal';

// Operations & Compliance Modals/Views
import { Matrix2DGrid } from './features/inventory/ui/Matrix2DGrid';
import { StockAgingView } from './features/inventory/ui/StockAgingView';
import { ExchangeModal } from './features/exchange/ui/ExchangeModal';
import { AlterationModal } from './features/alteration/ui/AlterationModal';
import { GstReportModal } from './features/compliance/ui/GstReportModal';
import { ZReportModal } from './features/zreport/ui/ZReportModal';
import { CashierPinOverlay } from './features/auth/ui/CashierPinOverlay';

type NavTab = 'billing' | 'inventory_matrix' | 'stock_aging';

const MainPosApp: React.FC = () => {
  const { variantRepo } = useRepositories();

  // Store & Staff session
  const [store] = useState<StoreProfile>(INITIAL_STORE);
  const [currentUser, setCurrentUser] = useState<UserProfile>(INITIAL_STAFF[2]); // Default Cashier Arjun Verma
  const [activeTab, setActiveTab] = useState<NavTab>('billing');

  // Active Cart State from Zustand
  const items = useCartStore(state => state.items);
  const addItem = useCartStore(state => state.addItem);
  const clearCart = useCartStore(state => state.clearCart);
  const parkActiveBill = useCartStore(state => state.parkActiveBill);
  const resumeParkedBill = useCartStore(state => state.resumeParkedBill);
  const parkedBills = useCartStore(state => state.parkedBills);
  const selectedItemIndex = useCartStore(state => state.selectedItemIndex);

  // Modals Visibility
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [isLineDiscountOpen, setIsLineDiscountOpen] = useState(false);
  const [isBillDiscountOpen, setIsBillDiscountOpen] = useState(false);
  const [isParkedBillsOpen, setIsParkedBillsOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isCashierSwitchOpen, setIsCashierSwitchOpen] = useState(false);
  const [isExchangeOpen, setIsExchangeOpen] = useState(false);
  const [isAlterationOpen, setIsAlterationOpen] = useState(false);
  const [isGstReportOpen, setIsGstReportOpen] = useState(false);
  const [isZReportOpen, setIsZReportOpen] = useState(false);

  // Unrecognized/Damaged tag lookup fallback
  const [damagedTagQuery, setDamagedTagQuery] = useState('');
  const [isDamagedTagOpen, setIsDamagedTagOpen] = useState(false);

  // Completed Invoice Modal state
  const [completedInvoice, setCompletedInvoice] = useState<Invoice | null>(null);
  const [isA4InvoiceOpen, setIsA4InvoiceOpen] = useState(false);

  // Offline Sync State
  const [isOnline] = useState(true);
  const [pendingSyncCount] = useState(0);

  // Unified Scan Resolution Handler
  const handleResolveScan = useCallback(
    async (rawPayload: string) => {
      const parsed = parseQrPayload(rawPayload);

      let variant: ApparelVariant | null = null;

      if (parsed.isValid && parsed.variantId) {
        // Fast O(1) in-memory lookup by QR token
        variant = await variantRepo.lookupByQrCode(parsed.rawPayload);
      }

      if (!variant) {
        // Fallback to SKU lookup
        variant = await variantRepo.lookupBySku(rawPayload.trim());
      }

      if (variant) {
        // Check negative stock flag
        if (variant.stockOnHand <= 0 && !store.negativeStockBilling) {
          soundFx.playErrorBeep();
          alert(`Stock for ${variant.styleName} (${variant.sku}) is 0. Store policy prohibits negative-stock billing.`);
          return;
        }

        addItem(variant);
        soundFx.playSuccessBeep();
      } else {
        // Sound error chime & open damaged tag lookup modal
        soundFx.playErrorBeep();
        setDamagedTagQuery(rawPayload.trim());
        setIsDamagedTagOpen(true);
      }
    },
    [addItem, variantRepo, store.negativeStockBilling]
  );

  // Mode A: Hardware USB / Bluetooth HID Keyboard Wedge (<35ms IKI)
  useHardwareScanner({
    onScan: handleResolveScan,
    enabled: activeTab === 'billing' && !isSearchOpen && !isPaymentOpen && !isCashierSwitchOpen,
  });

  // Global POS Keyboard Shortcuts (F1 - F10 & Esc)
  usePosKeyboardShortcuts({
    onF1NewBill: () => {
      if (items.length > 0) {
        if (confirm('Start a new bill and reset active counter cart?')) {
          clearCart();
        }
      } else {
        clearCart();
      }
    },
    onF2Search: () => setIsSearchOpen(true),
    onF3LineDiscount: () => {
      if (items.length > 0) {
        setIsLineDiscountOpen(true);
      }
    },
    onF4ParkBill: () => {
      if (items.length > 0) {
        if (parkActiveBill()) {
          soundFx.playSuccessBeep();
        }
      }
    },
    onF5ResumeBill: () => {
      if (parkedBills.length > 0) {
        resumeParkedBill(parkedBills[0].id);
        soundFx.playSuccessBeep();
      }
    },
    onF8BillDiscount: () => setIsBillDiscountOpen(true),
    onF9Payment: () => {
      if (items.length > 0) {
        setIsPaymentOpen(true);
      }
    },
    onF10Settle: () => {
      if (items.length > 0 && !isPaymentOpen) {
        setIsPaymentOpen(true);
      }
    },
    onEscClose: () => {
      setIsSearchOpen(false);
      setIsCameraOpen(false);
      setIsPaymentOpen(false);
      setIsLineDiscountOpen(false);
      setIsBillDiscountOpen(false);
      setIsParkedBillsOpen(false);
      setIsHelpOpen(false);
      setIsCashierSwitchOpen(false);
      setIsExchangeOpen(false);
      setIsAlterationOpen(false);
      setIsGstReportOpen(false);
      setIsZReportOpen(false);
      setIsDamagedTagOpen(false);
      setCompletedInvoice(null);
      setIsA4InvoiceOpen(false);
    },
  });

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      {/* Universal POS Header */}
      <BillingHeader
        store={store}
        currentUser={currentUser}
        isOnline={isOnline}
        pendingSyncCount={pendingSyncCount}
        onOpenCashierSwitch={() => setIsCashierSwitchOpen(true)}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenCamera={() => setIsCameraOpen(true)}
        onOpenParkedBills={() => setIsParkedBillsOpen(true)}
        onOpenHelp={() => setIsHelpOpen(true)}
      />

      {/* Module Navigation Ribbon */}
      <div className="bg-slate-900 border-b border-slate-800 px-4 py-1.5 flex items-center justify-between select-none">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('billing')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === 'billing'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>POS Checkout Counter</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('inventory_matrix')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === 'inventory_matrix'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span>2D Style Matrix & Hang-Tags</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('stock_aging')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === 'stock_aging'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Dead-Stock Aging & Audits</span>
          </button>
        </div>

        {/* Quick Operations Launchers */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsExchangeOpen(true)}
            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium flex items-center gap-1 cursor-pointer border border-slate-750 transition-colors"
          >
            <RefreshCw className="w-3 h-3 text-indigo-400" />
            <span>Exchanges & Credit</span>
          </button>

          <button
            type="button"
            onClick={() => setIsAlterationOpen(true)}
            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium flex items-center gap-1 cursor-pointer border border-slate-750 transition-colors"
          >
            <Scissors className="w-3 h-3 text-purple-400" />
            <span>Tailor Alterations</span>
          </button>

          <button
            type="button"
            onClick={() => setIsGstReportOpen(true)}
            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium flex items-center gap-1 cursor-pointer border border-slate-750 transition-colors"
          >
            <FileText className="w-3 h-3 text-emerald-400" />
            <span>GST & CA Reports</span>
          </button>

          <button
            type="button"
            onClick={() => setIsZReportOpen(true)}
            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium flex items-center gap-1 cursor-pointer border border-slate-750 transition-colors"
          >
            <FileSpreadsheet className="w-3 h-3 text-amber-400" />
            <span>Z-Report</span>
          </button>
        </div>
      </div>

      {/* Main View Body */}
      <main className="flex-1 flex overflow-hidden">
        {activeTab === 'billing' && (
          <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
            <CartTable
              onOpenLineDiscount={idx => {
                useCartStore.getState().setSelectedIndex(idx);
                setIsLineDiscountOpen(true);
              }}
            />
            <TotalsSection
              onOpenPayment={() => setIsPaymentOpen(true)}
              onOpenBillDiscount={() => setIsBillDiscountOpen(true)}
            />
          </div>
        )}

        {activeTab === 'inventory_matrix' && (
          <Matrix2DGrid currentUser={currentUser} store={store} />
        )}

        {activeTab === 'stock_aging' && (
          <StockAgingView currentUser={currentUser} />
        )}
      </main>

      {/* Modal Dialogs */}
      {/* F2 Variant Search */}
      <ManualSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectVariant={addItem}
      />

      {/* Damaged Tag Search Fallback */}
      <ManualSearchModal
        isOpen={isDamagedTagOpen}
        onClose={() => setIsDamagedTagOpen(false)}
        onSelectVariant={addItem}
        initialQuery={damagedTagQuery}
        isDamagedTagFlow={true}
      />

      {/* Mode B Camera Scanner */}
      <CameraScannerModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onScan={handleResolveScan}
      />

      {/* F9 Split Tender Settlement */}
      <PaymentModal
        isOpen={isPaymentOpen}
        onClose={() => setIsPaymentOpen(false)}
        store={store}
        currentUser={currentUser}
        onPaymentSuccess={invoice => {
          setCompletedInvoice(invoice);
        }}
      />

      {/* F3 Line Discount / Qty */}
      <LineDiscountModal
        isOpen={isLineDiscountOpen}
        onClose={() => setIsLineDiscountOpen(false)}
        itemIndex={selectedItemIndex}
      />

      {/* F8 Bill Discount */}
      <BillDiscountModal
        isOpen={isBillDiscountOpen}
        onClose={() => setIsBillDiscountOpen(false)}
      />

      {/* F4 / F5 Parked Bills */}
      <ParkedBillsModal
        isOpen={isParkedBillsOpen}
        onClose={() => setIsParkedBillsOpen(false)}
      />

      {/* Keyboard Shortcuts Reference */}
      <KeyboardHelpModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
      />

      {/* Fast Cashier PIN Overlay */}
      <CashierPinOverlay
        isOpen={isCashierSwitchOpen}
        onClose={() => setIsCashierSwitchOpen(false)}
        currentUser={currentUser}
        onUserSwitched={user => setCurrentUser(user)}
      />

      {/* Size Exchange & Return */}
      <ExchangeModal
        isOpen={isExchangeOpen}
        onClose={() => setIsExchangeOpen(false)}
        store={store}
        currentUser={currentUser}
      />

      {/* Tailor Alterations */}
      <AlterationModal
        isOpen={isAlterationOpen}
        onClose={() => setIsAlterationOpen(false)}
        store={store}
      />

      {/* Statutory GST & CA Report */}
      <GstReportModal
        isOpen={isGstReportOpen}
        onClose={() => setIsGstReportOpen(false)}
        store={store}
      />

      {/* End of Day Z-Report */}
      <ZReportModal
        isOpen={isZReportOpen}
        onClose={() => setIsZReportOpen(false)}
        store={store}
        currentUser={currentUser}
      />

      {/* Thermal Receipt Preview Modal upon settlement */}
      {completedInvoice && (
        <ThermalReceiptModal
          isOpen={Boolean(completedInvoice)}
          onClose={() => setCompletedInvoice(null)}
          invoice={completedInvoice}
          store={store}
          onOpenA4={() => setIsA4InvoiceOpen(true)}
        />
      )}

      {/* A4 B2B Tax Invoice Modal */}
      {completedInvoice && isA4InvoiceOpen && (
        <A4InvoiceModal
          isOpen={isA4InvoiceOpen}
          onClose={() => setIsA4InvoiceOpen(false)}
          invoice={completedInvoice}
          store={store}
        />
      )}
    </div>
  );
};

export function App() {
  return (
    <RepositoryProvider>
      <MainPosApp />
    </RepositoryProvider>
  );
}

export default App;
