import React, { useEffect, useCallback } from 'react';
import { useCuratechStore } from '../../store/curatechStore';
import { CuratechSidebar } from './CuratechSidebar';
import { CuratechHeader } from './CuratechHeader';

// Views
import { DashboardView } from '../views/DashboardView';
import { SalesOrderView } from '../views/SalesOrderView';
import { CustomerView } from '../views/CustomerView';
import { ItemMasterView } from '../views/ItemMasterView';
import { ReportsView } from '../views/ReportsView';
import { GenericModuleView } from '../views/GenericModuleView';

// Modals
import { CreateCustomerModal } from '../modals/CreateCustomerModal';
import { CreateSalesOrderModal } from '../modals/CreateSalesOrderModal';
import { CreateItemModal } from '../modals/CreateItemModal';
import { GlobalSearchModal } from '../modals/GlobalSearchModal';
import { KeyboardShortcutsModal } from '../modals/KeyboardShortcutsModal';
import { TrialBuyNowModal } from '../modals/TrialBuyNowModal';
import { LiveChatWidget } from '../modals/LiveChatWidget';
import { WhatsAppModal } from '../modals/WhatsAppModal';
import { BalanceConfirmationModal } from '../modals/BalanceConfirmationModal';
import { TipsModal } from '../modals/TipsModal';
import { QuickNotesModal } from '../modals/QuickNotesModal';

interface CuratechShellProps {
  onSwitchToRetailPos?: () => void;
}

export const CuratechShell: React.FC<CuratechShellProps> = ({ onSwitchToRetailPos }) => {
  const activeRoute = useCuratechStore((s) => s.activeRoute);
  const setActiveRoute = useCuratechStore((s) => s.setActiveRoute);
  const isSidebarCollapsed = useCuratechStore((s) => s.isSidebarCollapsed);
  const setSidebarCollapsed = useCuratechStore((s) => s.setSidebarCollapsed);
  const toggleSidebar = useCuratechStore((s) => s.toggleSidebar);
  const setIsGlobalSearchOpen = useCuratechStore((s) => s.setIsGlobalSearchOpen);
  const setIsShortcutsModalOpen = useCuratechStore((s) => s.setIsShortcutsModalOpen);
  const setIsCreateCustomerModalOpen = useCuratechStore((s) => s.setIsCreateCustomerModalOpen);
  const setIsCreateSalesOrderModalOpen = useCuratechStore((s) => s.setIsCreateSalesOrderModalOpen);
  const setIsCreateItemModalOpen = useCuratechStore((s) => s.setIsCreateItemModalOpen);

  // Modal open states for conditional mounting
  const isCreateCustomerModalOpen = useCuratechStore((s) => s.isCreateCustomerModalOpen);
  const isCreateSalesOrderModalOpen = useCuratechStore((s) => s.isCreateSalesOrderModalOpen);
  const isCreateItemModalOpen = useCuratechStore((s) => s.isCreateItemModalOpen);
  const isGlobalSearchOpen = useCuratechStore((s) => s.isGlobalSearchOpen);
  const isShortcutsModalOpen = useCuratechStore((s) => s.isShortcutsModalOpen);
  const isTrialBuyNowOpen = useCuratechStore((s) => s.isTrialBuyNowOpen);
  const isLiveChatOpen = useCuratechStore((s) => s.isLiveChatOpen);
  const isWhatsAppModalOpen = useCuratechStore((s) => s.isWhatsAppModalOpen);
  const isBalanceConfirmationOpen = useCuratechStore((s) => s.isBalanceConfirmationOpen);
  const isTipsModalOpen = useCuratechStore((s) => s.isTipsModalOpen);
  const isQuickNotesOpen = useCuratechStore((s) => s.isQuickNotesOpen);

  // Global Keyboard Shortcuts handler
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // Check for Alt shortcuts
      if (e.altKey && !e.ctrlKey && !e.metaKey) {
        switch (e.key.toLowerCase()) {
          case 'n':
            e.preventDefault();
            if (activeRoute === 'customer') {
              setIsCreateCustomerModalOpen(true);
            } else if (activeRoute === 'item-master') {
              setIsCreateItemModalOpen(true);
            } else {
              setIsCreateSalesOrderModalOpen(true);
            }
            break;
          case 's':
            e.preventDefault();
            setIsGlobalSearchOpen(true);
            break;
          case 'd':
            e.preventDefault();
            setActiveRoute('dashboard');
            break;
          case 'c':
            e.preventDefault();
            setActiveRoute('customer');
            break;
          case 'o':
            e.preventDefault();
            setActiveRoute('sales-order');
            break;
          case 'i':
            e.preventDefault();
            setActiveRoute('item-master');
            break;
          case 'r':
            e.preventDefault();
            setActiveRoute('reports');
            break;
          case 'b':
            e.preventDefault();
            toggleSidebar();
            break;
          case 'h':
            e.preventDefault();
            setIsShortcutsModalOpen(true);
            break;
          default:
            break;
        }
      }
    },
    [
      activeRoute,
      setIsCreateCustomerModalOpen,
      setIsCreateItemModalOpen,
      setIsCreateSalesOrderModalOpen,
      setIsGlobalSearchOpen,
      setActiveRoute,
      toggleSidebar,
      setIsShortcutsModalOpen,
    ]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // Mobile viewport auto-collapse on small screens
  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setSidebarCollapsed(true);
    }
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setSidebarCollapsed(true);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [setSidebarCollapsed]);

  // Render view depending on active route
  const renderView = () => {
    switch (activeRoute) {
      case 'dashboard':
        return <DashboardView />;
      case 'sales-order':
        return <SalesOrderView />;
      case 'customer':
        return <CustomerView />;
      case 'item-master':
        return <ItemMasterView />;
      case 'reports':
        return <ReportsView />;
      default:
        return <GenericModuleView route={activeRoute} />;
    }
  };

  return (
    <div className="w-screen h-screen overflow-hidden flex bg-[#F4F6F9] font-sans antialiased text-gray-800 select-none">
      {/* Mobile Drawer Backdrop */}
      {!isSidebarCollapsed && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-40 md:hidden animate-fadeIn"
          onClick={() => setSidebarCollapsed(true)}
        />
      )}

      {/* Region 1: Fixed Left Sidebar / Mobile Drawer */}
      <CuratechSidebar />

      {/* Regions 2 & 3: Header and Main Workspace */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden min-w-0">
        {/* Region 2: Fixed Top Header (~56px) */}
        <CuratechHeader onSwitchToRetailPos={onSwitchToRetailPos} />

        {/* Region 3: Flexible Main Content Workspace with rounded white card */}
        <main className="flex-1 p-2 sm:p-3 overflow-hidden bg-[#F4F6F9] min-w-0">
          <div className="h-full w-full bg-white rounded-lg sm:rounded-xl border border-[#E5E7EB] shadow-xs flex flex-col overflow-hidden relative min-w-0">
            {renderView()}
          </div>
        </main>
      </div>

      {/* Global Modals mounted conditionally on-demand */}
      {isCreateCustomerModalOpen && <CreateCustomerModal />}
      {isCreateSalesOrderModalOpen && <CreateSalesOrderModal />}
      {isCreateItemModalOpen && <CreateItemModal />}
      {isGlobalSearchOpen && <GlobalSearchModal />}
      {isShortcutsModalOpen && <KeyboardShortcutsModal />}
      {isTrialBuyNowOpen && <TrialBuyNowModal />}
      {isLiveChatOpen && <LiveChatWidget />}
      {isWhatsAppModalOpen && <WhatsAppModal />}
      {isBalanceConfirmationOpen && <BalanceConfirmationModal />}
      {isTipsModalOpen && <TipsModal />}
      {isQuickNotesOpen && <QuickNotesModal />}
    </div>
  );
};
