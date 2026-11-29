import React, { useState, useCallback, useRef } from 'react';
import {
  ShoppingCart,
  Clock,
  RefreshCw,
  Scissors,
  FileText,
  FileSpreadsheet,
  CheckCircle2,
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
import { ManualProductEntryBarHandle } from './features/billing/ui/ManualProductEntryBar';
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
import { StockAgingView } from './features/inventory/ui/StockAgingView';
import { ExchangeModal } from './features/exchange/ui/ExchangeModal';
import { AlterationModal } from './features/alteration/ui/AlterationModal';
import { GstReportModal } from './features/compliance/ui/GstReportModal';
import { ZReportModal } from './features/zreport/ui/ZReportModal';
import { CashierPinOverlay } from './features/auth/ui/CashierPinOverlay';
import { CuratechShell } from './curatech/components/layout/CuratechShell';

type NavTab = 'billing' | 'stock_aging';

interface ScanToastNotification {
  id: string;
  title: string;
  details: string;
  sku: string;
  price: number;
}

const MainPosApp: React.FC<{ onReturnToCuratech?: () => void }> = ({ onReturnToCuratech }) => {
  const { variantRepo } = useRepositories();

  // Store & Staff session
  const [store] = useState<StoreProfile>(INITIAL_STORE);
  const [currentUser, setCurrentUser] = useState<UserProfile>(INITIAL_STAFF[2]); // Default Cashier Arjun Verma
  const [activeTab, setActiveTab] = useState<NavTab>('billing');

  // Ref to the Manual Product Entry Bar directly above the cart table
  const manualEntryRef = useRef<ManualProductEntryBarHandle>(null);

  // Active Cart State from Zustand
  const items = useCartStore(state => state.items);
  const addItem = useCartStore(state => state.addItem);
  const clearCart = useCartStore(state => state.clearCart);
  const parkActiveBill = useCartStore(state => state.parkActiveBill);
  const resumeParkedBill = useCartStore(state => state.resumeParkedBill);
  const parkedBills = useCartStore(state => state.parkedBills);
  const selectedItemIndex = useCartStore(state => state.selectedItemIndex);

  // Immediate visual confirmation toast notification
  const [scanToast, setScanToast] = useState<ScanToastNotification | null>(null);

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

  // Unified Scan Resolution Handler for both USB/Bluetooth hardware scanner & camera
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

      if (!variant) {
        // Fallback to searching catalog variants
        const matches = await variantRepo.searchVariants(rawPayload.trim());
        if (matches.length > 0) {
          variant = matches[0];
        }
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

        // Immediate visual confirmation notification
        setScanToast({
          id: String(Date.now()),
          title: `✓ Scanned: ${variant.styleName}`,
          details: `Size: ${variant.size} • Color: ${variant.color}`,
          sku: variant.sku,
          price: variant.baseSellingPrice,
        });
        setTimeout(() => setScanToast(null), 3200);
      } else {
        // Sound error chime & open damaged tag lookup modal
        soundFx.playErrorBeep();
        setDamagedTagQuery(rawPayload.trim());
        setIsDamagedTagOpen(true);
      }
    },
    [addItem, variantRepo, store.negativeStockBilling]
  );

  // Mode A: Hardware USB / Bluetooth HID Keyboard Wedge (<45ms IKI)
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
    // F3 Keyboard Shortcut: Immediately focus the Manual Product Entry Bar!
    onF3ManualEntry: () => {
      if (activeTab !== 'billing') {
        setActiveTab('billing');
      }
      setTimeout(() => {
        manualEntryRef.current?.focusInput();
      }, 50);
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
    onF6LineDiscount: () => {
      if (items.length > 0) {
        setIsLineDiscountOpen(true);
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
    <div className="min-h-screen flex flex-col bg-slate-100/90 text-slate-800">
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
        onReturnToCuratech={onReturnToCuratech}
      />

      {/* Module Sub-Navigation Ribbon (Streamlined without visual clutter) */}
      <div className="bg-white border-b border-slate-200/90 px-4 py-2 flex items-center justify-between select-none shadow-2xs">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('billing')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
              activeTab === 'billing'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>POS Checkout Counter</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('stock_aging')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
              activeTab === 'stock_aging'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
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
            className="px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer border border-slate-200 transition-colors"
          >
            <RefreshCw className="w-3 h-3 text-indigo-600" />
            <span>Exchanges & Credit</span>
          </button>

          <button
            type="button"
            onClick={() => setIsAlterationOpen(true)}
            className="px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer border border-slate-200 transition-colors"
          >
            <Scissors className="w-3 h-3 text-purple-600" />
            <span>Tailor Alterations</span>
          </button>

          <button
            type="button"
            onClick={() => setIsGstReportOpen(true)}
            className="px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer border border-slate-200 transition-colors"
          >
            <FileText className="w-3 h-3 text-emerald-600" />
            <span>GST & CA Reports</span>
          </button>

          <button
            type="button"
            onClick={() => setIsZReportOpen(true)}
            className="px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer border border-slate-200 transition-colors"
          >
            <FileSpreadsheet className="w-3 h-3 text-amber-600" />
            <span>Z-Report</span>
          </button>
        </div>
      </div>

      {/* Main View Body */}
      <main className="flex-1 flex overflow-hidden">
        {activeTab === 'billing' && (
          <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
            <CartTable
              entryBarRef={manualEntryRef}
              onItemAdded={(variant, qty) => {
                setScanToast({
                  id: String(Date.now()),
                  title: `✓ Added to Cart: ${variant.styleName} (${qty}x)`,
                  details: `Size: ${variant.size} • ${variant.brand}`,
                  sku: variant.sku,
                  price: variant.baseSellingPrice * qty,
                });
                setTimeout(() => setScanToast(null), 3200);
              }}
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

        {activeTab === 'stock_aging' && (
          <StockAgingView currentUser={currentUser} />
        )}
      </main>

      {/* Immediate Visual Confirmation Floating Toast */}
      {scanToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-white text-slate-900 px-4 py-3 rounded-2xl shadow-2xl border border-emerald-300 ring-4 ring-emerald-500/10 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="w-9 h-9 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center font-bold shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900">{scanToast.title}</div>
            <div className="text-[11px] text-slate-600 font-medium flex items-center gap-1.5 mt-0.5">
              <span className="font-mono bg-slate-100 text-slate-700 px-1 py-0.2 rounded border border-slate-200 font-bold">
                {scanToast.sku}
              </span>
              <span>{scanToast.details}</span>
              <span>•</span>
              <strong className="font-mono text-slate-900 font-bold">
                ₹{scanToast.price.toLocaleString('en-IN')}
              </strong>
            </div>
          </div>
        </div>
      )}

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

      {/* Mode B Live Camera Scanner */}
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

      {/* Line Discount / Qty */}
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
  const [appMode, setAppMode] = useState<'curatech' | 'retail_pos'>('curatech');

  return (
    <RepositoryProvider>
      {appMode === 'curatech' ? (
        <CuratechShell onSwitchToRetailPos={() => setAppMode('retail_pos')} />
      ) : (
        <MainPosApp onReturnToCuratech={() => setAppMode('curatech')} />
      )}
    </RepositoryProvider>
  );
}

export default App;
