import { create } from 'zustand';
import { defaultDesktopClient } from '../../shared/api/adapters/desktop/DesktopApiClient';
import {
  Company,
  FinancialYear,
  CustomerParty,
  ItemMasterRecord,
  SalesOrder,
  LedgerEntry,
  DashboardKPISummary,
  NavigationRoute,
  ItemGroup,
  ItemCategory,
  ItemUnit,
} from '../types/erpTypes';

export const INITIAL_COMPANIES: Company[] = [
  {
    id: 'comp-kumaran',
    name: 'Kumaran',
    legalName: 'Kumaran Textiles & Garments Pvt Ltd',
    gstin: '33AABCK8912P1ZA',
    state: 'TAMIL NADU',
    stateCode: '33',
    city: 'Coimbatore',
    address: '104, Avinashi Road, Peelamedu, Coimbatore, TN 641004',
    pincode: '641004',
    phone: '+91 98421 77890',
    email: 'billing@kumarantextiles.com',
    currency: '₹',
    trialDaysRemaining: 7,
  },
  {
    id: 'comp-curatech-retail',
    name: 'Curatech Retail Store',
    legalName: 'Curatech Multi-Brand Apparels LLP',
    gstin: '27AABCT3518Q1ZV',
    state: 'MAHARASHTRA',
    stateCode: '27',
    city: 'Mumbai',
    address: 'Shop 42, Phoenix Mills, Lower Parel, Mumbai, MH 400013',
    pincode: '400013',
    phone: '+91 98200 12345',
    email: 'accounts@curatechapp.com',
    currency: '₹',
    trialDaysRemaining: 14,
  },
  {
    id: 'comp-balaji',
    name: 'Balaji Fabrics',
    legalName: 'Balaji Fabrics & Textile Mill',
    gstin: '24AABCB1234M1Z2',
    state: 'GUJARAT',
    stateCode: '24',
    city: 'Surat',
    address: 'Plot 12, Ring Road Textile Market, Surat, GJ 395002',
    pincode: '395002',
    phone: '+91 99090 88765',
    email: 'info@balajifabrics.in',
    currency: '₹',
    trialDaysRemaining: 21,
  },
];

export const INITIAL_ITEM_GROUPS: ItemGroup[] = [
  { id: 'grp-1', name: 'Garments' },
  { id: 'grp-2', name: 'Fabrics & Cotton' },
  { id: 'grp-3', name: 'Traditional & Sarees' },
  { id: 'grp-4', name: 'Accessories' },
];

export const INITIAL_ITEM_CATEGORIES: ItemCategory[] = [
  { id: 'cat-1', name: 'Mens Wear' },
  { id: 'cat-2', name: 'Womens Wear' },
  { id: 'cat-3', name: 'Kids Wear' },
  { id: 'cat-4', name: 'Uniforms' },
];

export const INITIAL_ITEM_UNITS: ItemUnit[] = [
  { id: 'unt-1', name: 'Pcs', symbol: 'PCS', formalName: 'Pieces', decimalPlaces: 0 },
  { id: 'unt-2', name: 'Box', symbol: 'BOX', formalName: 'Boxes', decimalPlaces: 0 },
  { id: 'unt-3', name: 'Mtr', symbol: 'MTR', formalName: 'Metres', decimalPlaces: 2 },
  { id: 'unt-4', name: 'Doz', symbol: 'DOZ', formalName: 'Dozens', decimalPlaces: 1 },
];

export const INITIAL_CUSTOMERS: CustomerParty[] = [
  // Exact specified default customer record from Curatech Customer Master
  {
    id: 'cust-cash-sales',
    companyId: 'comp-kumaran',
    account: 'Cash Sales',
    printName: 'Cash Sales Counter',
    underGroup: 'Sundry Debtors',
    mobileNo: '-',
    email: '-',
    city: '-',
    state: 'TAMIL NADU',
    stateCode: '33',
    openingBalance: 0.0,
    openingBalanceType: 'Dr',
    closingBalance: 0.0,
    closingBalanceType: 'Dr',
    status: 'Active',
    creditLimit: 0,
    creditDays: 0,
    address: 'Counter Cash Desk',
    pincode: '641004',
    isFavorite: false,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'cust-kumaran-silks',
    companyId: 'comp-kumaran',
    account: 'Kumaran Silks & Sarees',
    printName: 'Kumaran Silks & Sarees Store',
    underGroup: 'Sundry Debtors',
    mobileNo: '98421 55678',
    email: 'orders@kumaransilks.in',
    city: 'Coimbatore',
    state: 'TAMIL NADU',
    stateCode: '33',
    gstin: '33AAACK4421M1ZR',
    pan: 'AAACK4421M',
    openingBalance: 25000.0,
    openingBalanceType: 'Dr',
    closingBalance: 142850.0,
    closingBalanceType: 'Dr',
    status: 'Active',
    creditLimit: 500000,
    creditDays: 30,
    address: '42, Cross Cut Road, Gandhipuram',
    pincode: '641012',
    isFavorite: true,
    createdAt: '2026-01-10T00:00:00.000Z',
  },
  {
    id: 'cust-balaji-textiles',
    companyId: 'comp-kumaran',
    account: 'Sree Balaji Textiles',
    printName: 'Sree Balaji Textiles Agency',
    underGroup: 'Sundry Debtors',
    mobileNo: '94432 11980',
    email: 'balaji.tirupur@gmail.com',
    city: 'Tirupur',
    state: 'TAMIL NADU',
    stateCode: '33',
    gstin: '33AABCS9912B1Z7',
    pan: 'AABCS9912B',
    openingBalance: 10000.0,
    openingBalanceType: 'Dr',
    closingBalance: 86400.0,
    closingBalanceType: 'Dr',
    status: 'Active',
    creditLimit: 300000,
    creditDays: 21,
    address: '15, Kumaran Road, Near Railway Station',
    pincode: '641601',
    isFavorite: false,
    createdAt: '2026-01-15T00:00:00.000Z',
  },
  {
    id: 'cust-arunachala',
    companyId: 'comp-kumaran',
    account: 'Arunachala Apparels',
    printName: 'Arunachala Apparels Retail Chain',
    underGroup: 'Sundry Debtors',
    mobileNo: '98840 99123',
    email: 'purchase@arunachala.com',
    city: 'Chennai',
    state: 'TAMIL NADU',
    stateCode: '33',
    gstin: '33AACCA8810K1ZX',
    pan: 'AACCA8810K',
    openingBalance: 0.0,
    openingBalanceType: 'Dr',
    closingBalance: 54200.0,
    closingBalanceType: 'Dr',
    status: 'Active',
    creditLimit: 250000,
    creditDays: 15,
    address: '88, Pondy Bazaar, T. Nagar',
    pincode: '600017',
    isFavorite: false,
    createdAt: '2026-02-01T00:00:00.000Z',
  },
  {
    id: 'cust-royal-fabrics',
    companyId: 'comp-kumaran',
    account: 'Royal Fabrics Ltd',
    printName: 'Royal Fabrics Karnataka Ltd',
    underGroup: 'Sundry Debtors',
    mobileNo: '98200 44321',
    email: 'finance@royalfabrics.in',
    city: 'Bengaluru',
    state: 'KARNATAKA',
    stateCode: '29',
    gstin: '29AABCR1290L1ZO',
    pan: 'AABCR1290L',
    openingBalance: 15000.0,
    openingBalanceType: 'Dr',
    closingBalance: 218000.0,
    closingBalanceType: 'Dr',
    status: 'Active',
    creditLimit: 1000000,
    creditDays: 45,
    address: 'Plot 24, Peenya Industrial Area 2nd Stage',
    pincode: '560058',
    isFavorite: false,
    createdAt: '2026-02-10T00:00:00.000Z',
  },
];

export const INITIAL_ITEMS: ItemMasterRecord[] = [
  {
    id: 'itm-1',
    companyId: 'comp-kumaran',
    name: 'Pure Giza Cotton Shirt (Full Sleeve)',
    sku: 'GIZA-SHRT-001',
    hsnSacCode: '6205',
    group: 'Garments',
    category: 'Mens Wear',
    unit: 'Pcs',
    sellingPrice: 1850,
    purchasePrice: 1100,
    gstRate: 5,
    cessRate: 0,
    openingStock: 150,
    currentStock: 140,
    minStockAlert: 20,
    warehouseLocation: 'Main Godown R-12',
  },
  {
    id: 'itm-2',
    companyId: 'comp-kumaran',
    name: 'Classic Pique Polo T-Shirt',
    sku: 'POLO-PIQ-002',
    hsnSacCode: '6105',
    group: 'Garments',
    category: 'Mens Wear',
    unit: 'Pcs',
    sellingPrice: 950,
    purchasePrice: 520,
    gstRate: 5,
    cessRate: 0,
    openingStock: 100,
    currentStock: 85,
    minStockAlert: 15,
    warehouseLocation: 'Main Godown R-08',
  },
  {
    id: 'itm-3',
    companyId: 'comp-kumaran',
    name: 'Kanchipuram Silk Zari Saree',
    sku: 'KANCHI-SLK-003',
    hsnSacCode: '5007',
    group: 'Sarees',
    category: 'Traditional',
    unit: 'Pcs',
    sellingPrice: 14500,
    purchasePrice: 9200,
    gstRate: 5,
    cessRate: 0,
    openingStock: 35,
    currentStock: 32,
    minStockAlert: 5,
    warehouseLocation: 'Vault Section V-01',
  },
  {
    id: 'itm-4',
    companyId: 'comp-kumaran',
    name: 'Chino Slim Stretch Trousers',
    sku: 'CHINO-SLM-004',
    hsnSacCode: '6203',
    group: 'Garments',
    category: 'Mens Wear',
    unit: 'Pcs',
    sellingPrice: 2200,
    purchasePrice: 1350,
    gstRate: 5,
    cessRate: 0,
    openingStock: 70,
    currentStock: 60,
    minStockAlert: 12,
    warehouseLocation: 'Rack B-03',
  },
  {
    id: 'itm-5',
    companyId: 'comp-kumaran',
    name: 'Italian Wool-Blend Blazer',
    sku: 'BLZ-WOL-005',
    hsnSacCode: '6203',
    group: 'Garments',
    category: 'Mens Wear',
    unit: 'Pcs',
    sellingPrice: 6500,
    purchasePrice: 3800,
    gstRate: 18,
    cessRate: 0,
    openingStock: 22,
    currentStock: 18,
    minStockAlert: 4,
    warehouseLocation: 'Hanger Section H-02',
  },
];

export interface CuratechState {
  // Scoping context
  activeCompanyId: string;
  activeFinancialYearId: FinancialYear;
  activeRoute: NavigationRoute;

  // Shell UI states
  isSidebarCollapsed: boolean;
  expandedMenus: Record<string, boolean>;
  flyoutItemMasterOpen: boolean;
  globalSearchQuery: string;

  // Master Data
  companies: Company[];
  customers: CustomerParty[];
  items: ItemMasterRecord[];
  salesOrders: SalesOrder[];
  itemGroups: ItemGroup[];
  itemCategories: ItemCategory[];
  itemUnits: ItemUnit[];
  ledgerEntries: LedgerEntry[];

  // Global UI Modals
  isCreateCustomerModalOpen: boolean;
  isCreateSalesOrderModalOpen: boolean;
  isCreateItemModalOpen: boolean;
  isGlobalSearchOpen: boolean;
  isShortcutsModalOpen: boolean;
  isCompanySwitcherOpen: boolean;
  isLiveChatOpen: boolean;
  isWhatsAppModalOpen: boolean;
  isTrialBuyNowOpen: boolean;
  isBalanceConfirmationOpen: boolean;
  isTipsModalOpen: boolean;
  isQuickNotesOpen: boolean;
  isSupportDropdownOpen: boolean;
  isUserProfileDropdownOpen: boolean;
  customerFilterStatus: string;
  customerFilterState: string;
  customerSearchQuery: string;

  // Live Chat state
  isLiveChatOnline: boolean;

  // Actions
  setActiveRoute: (route: NavigationRoute) => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSubmenu: (menuKey: string) => void;
  setFlyoutItemMasterOpen: (open: boolean) => void;
  setActiveCompanyId: (companyId: string) => void;
  setActiveFinancialYearId: (fy: FinancialYear) => void;

  // Customer actions
  createCustomer: (customer: Omit<CustomerParty, 'id' | 'createdAt' | 'companyId'>) => CustomerParty;
  updateCustomer: (id: string, customer: Partial<CustomerParty>) => void;
  deleteCustomer: (id: string) => void;
  toggleCustomerFavorite: (id: string) => void;
  setCustomerFilterStatus: (status: string) => void;
  setCustomerFilterState: (state: string) => void;
  setCustomerSearchQuery: (query: string) => void;

  // Sales Order actions
  createSalesOrder: (order: Omit<SalesOrder, 'id' | 'createdAt' | 'companyId' | 'financialYearId'>) => SalesOrder;
  updateSalesOrder: (id: string, order: Partial<SalesOrder>) => void;
  deleteSalesOrder: (id: string) => void;
  convertSalesOrderToInvoice: (id: string) => void;

  // Item Master actions
  createItem: (item: Omit<ItemMasterRecord, 'id' | 'companyId'>) => ItemMasterRecord;
  updateItem: (id: string, item: Partial<ItemMasterRecord>) => void;
  deleteItem: (id: string) => void;
  createItemGroup: (name: string) => void;
  createItemCategory: (name: string) => void;
  createItemUnit: (unit: Omit<ItemUnit, 'id'>) => void;

  // Modal open/close helpers
  setIsCreateCustomerModalOpen: (open: boolean) => void;
  setIsCreateSalesOrderModalOpen: (open: boolean) => void;
  setIsCreateItemModalOpen: (open: boolean) => void;
  setIsGlobalSearchOpen: (open: boolean) => void;
  setIsShortcutsModalOpen: (open: boolean) => void;
  setIsCompanySwitcherOpen: (open: boolean) => void;
  setIsLiveChatOpen: (open: boolean) => void;
  setIsWhatsAppModalOpen: (open: boolean) => void;
  setIsTrialBuyNowOpen: (open: boolean) => void;
  setIsBalanceConfirmationOpen: (open: boolean) => void;
  setIsTipsModalOpen: (open: boolean) => void;
  setIsQuickNotesOpen: (open: boolean) => void;
  setIsSupportDropdownOpen: (open: boolean) => void;
  setIsUserProfileDropdownOpen: (open: boolean) => void;
  setGlobalSearchQuery: (q: string) => void;

  // Computed getters
  getActiveCompany: () => Company;
  getScopedCustomers: () => CustomerParty[];
  getScopedSalesOrders: () => SalesOrder[];
  getScopedItems: () => ItemMasterRecord[];
  getDashboardKPIs: () => DashboardKPISummary;
}

export const useCuratechStore = create<CuratechState>((set, get) => ({
  activeCompanyId: 'comp-kumaran',
  activeFinancialYearId: '2026 - 27',
  activeRoute: 'sales-order', // Default to sales-order empty state or customer view as requested

  isSidebarCollapsed: false,
  expandedMenus: {
    master: true,
    transactions: true,
    accounting: false,
    inventory: false,
  },
  flyoutItemMasterOpen: false,
  globalSearchQuery: '',

  companies: INITIAL_COMPANIES,
  customers: INITIAL_CUSTOMERS,
  items: INITIAL_ITEMS,
  salesOrders: [], // Starts clean and empty as specified by Curatech Sales Order workflow!
  itemGroups: INITIAL_ITEM_GROUPS,
  itemCategories: INITIAL_ITEM_CATEGORIES,
  itemUnits: INITIAL_ITEM_UNITS,
  ledgerEntries: [
    {
      id: 'led-1',
      companyId: 'comp-kumaran',
      financialYearId: '2026 - 27',
      date: '2026-01-01',
      voucherType: 'Journal',
      voucherNo: 'OP-001',
      partyId: 'cust-kumaran-silks',
      partyName: 'Kumaran Silks & Sarees',
      debit: 25000,
      credit: 0,
      runningBalance: 25000,
      narration: 'Opening balance brought forward',
    },
    {
      id: 'led-2',
      companyId: 'comp-kumaran',
      financialYearId: '2026 - 27',
      date: '2026-01-01',
      voucherType: 'Journal',
      voucherNo: 'OP-002',
      partyId: 'cust-balaji-textiles',
      partyName: 'Sree Balaji Textiles',
      debit: 10000,
      credit: 0,
      runningBalance: 10000,
      narration: 'Opening balance brought forward',
    },
  ],

  // Modals
  isCreateCustomerModalOpen: false,
  isCreateSalesOrderModalOpen: false,
  isCreateItemModalOpen: false,
  isGlobalSearchOpen: false,
  isShortcutsModalOpen: false,
  isCompanySwitcherOpen: false,
  isLiveChatOpen: false,
  isWhatsAppModalOpen: false,
  isTrialBuyNowOpen: false,
  isBalanceConfirmationOpen: false,
  isTipsModalOpen: false,
  isQuickNotesOpen: false,
  isSupportDropdownOpen: false,
  isUserProfileDropdownOpen: false,
  customerFilterStatus: 'All',
  customerFilterState: 'All',
  customerSearchQuery: '',
  isLiveChatOnline: true,

  // Navigation & Shell
  setActiveRoute: (route) => set((state) => (state.activeRoute === route ? state : { activeRoute: route })),
  toggleSidebar: () => set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),
  setSidebarCollapsed: (collapsed) =>
    set((state) => (state.isSidebarCollapsed === collapsed ? state : { isSidebarCollapsed: collapsed })),
  toggleSubmenu: (menuKey) =>
    set((state) => ({
      expandedMenus: {
        ...state.expandedMenus,
        [menuKey]: !state.expandedMenus[menuKey],
      },
    })),
  setFlyoutItemMasterOpen: (open) => set({ flyoutItemMasterOpen: open }),
  setActiveCompanyId: (companyId) => set({ activeCompanyId: companyId }),
  setActiveFinancialYearId: (fy) => set({ activeFinancialYearId: fy }),

  // Customer actions
  createCustomer: (customerData) => {
    const { activeCompanyId, customers, ledgerEntries, activeFinancialYearId } = get();
    const newId = `cust-${Date.now()}`;
    const newCustomer: CustomerParty = {
      ...customerData,
      id: newId,
      companyId: activeCompanyId,
      createdAt: new Date().toISOString(),
    };

    // If opening balance > 0, post automatic initial ledger entry
    const newLedgers = [...ledgerEntries];
    if (newCustomer.openingBalance > 0) {
      newLedgers.push({
        id: `led-${Date.now()}`,
        companyId: activeCompanyId,
        financialYearId: activeFinancialYearId,
        date: new Date().toISOString().slice(0, 10),
        voucherType: 'Journal',
        voucherNo: `OPB-${newCustomer.account.slice(0, 3).toUpperCase()}`,
        partyId: newId,
        partyName: newCustomer.account,
        debit: newCustomer.openingBalanceType === 'Dr' ? newCustomer.openingBalance : 0,
        credit: newCustomer.openingBalanceType === 'Cr' ? newCustomer.openingBalance : 0,
        runningBalance: newCustomer.openingBalance,
        narration: 'Opening balance setup in Customer Master',
      });
    }

    set({
      customers: [newCustomer, ...customers],
      ledgerEntries: newLedgers,
      isCreateCustomerModalOpen: false,
    });

    // Asynchronously persist directly to desktop backend file system
    defaultDesktopClient
      .post('/customers', {
        id: newCustomer.id,
        name: newCustomer.account,
        phone: newCustomer.mobileNo,
        city: newCustomer.city,
        state: newCustomer.state,
        gstin: newCustomer.gstin,
      })
      .catch(() => {});

    return newCustomer;
  },

  updateCustomer: (id, customerData) =>
    set((state) => ({
      customers: state.customers.map((c) => (c.id === id ? { ...c, ...customerData } : c)),
    })),

  deleteCustomer: (id) =>
    set((state) => ({
      customers: state.customers.filter((c) => c.id !== id),
    })),

  toggleCustomerFavorite: (id) =>
    set((state) => ({
      customers: state.customers.map((c) =>
        c.id === id ? { ...c, isFavorite: !c.isFavorite } : c
      ),
    })),

  setCustomerFilterStatus: (status) => set({ customerFilterStatus: status }),
  setCustomerFilterState: (stateVal) => set({ customerFilterState: stateVal }),
  setCustomerSearchQuery: (query) => set({ customerSearchQuery: query }),

  // Sales Order actions
  createSalesOrder: (orderData) => {
    const { activeCompanyId, activeFinancialYearId, salesOrders, customers, items } = get();
    const newId = `so-${Date.now()}`;
    const newOrder: SalesOrder = {
      ...orderData,
      id: newId,
      companyId: activeCompanyId,
      financialYearId: activeFinancialYearId,
      createdAt: new Date().toISOString(),
    };

    // Update customer closing balance atomically
    const updatedCustomers = customers.map((c) => {
      if (c.id === newOrder.customerId) {
        return {
          ...c,
          closingBalance: c.closingBalance + newOrder.grandTotal,
        };
      }
      return c;
    });

    // Deduct allocated stock in inventory
    const updatedItems = items.map((itm) => {
      const matched = newOrder.items.find((line) => line.itemId === itm.id);
      if (matched) {
        return {
          ...itm,
          currentStock: Math.max(0, itm.currentStock - matched.quantity),
        };
      }
      return itm;
    });

    set({
      salesOrders: [newOrder, ...salesOrders],
      customers: updatedCustomers,
      items: updatedItems,
      isCreateSalesOrderModalOpen: false,
    });

    // Asynchronously persist directly to desktop backend file system
    defaultDesktopClient.post('/sales-orders', newOrder).catch(() => {});

    return newOrder;
  },

  updateSalesOrder: (id, orderData) =>
    set((state) => ({
      salesOrders: state.salesOrders.map((o) => (o.id === id ? { ...o, ...orderData } : o)),
    })),

  deleteSalesOrder: (id) =>
    set((state) => ({
      salesOrders: state.salesOrders.filter((o) => o.id !== id),
    })),

  convertSalesOrderToInvoice: (id) => {
    const { salesOrders } = get();
    const order = salesOrders.find((o) => o.id === id);
    if (!order) return;

    const invoiceNo = `INV-2026-${order.orderNumber.replace(/[^0-9]/g, '').slice(-3) || '001'}`;
    set({
      salesOrders: salesOrders.map((o) =>
        o.id === id ? { ...o, status: 'Converted', convertedInvoiceNo: invoiceNo } : o
      ),
    });
  },

  // Item actions
  createItem: (itemData) => {
    const { activeCompanyId, items } = get();
    const newId = `itm-${Date.now()}`;
    const newItem: ItemMasterRecord = {
      ...itemData,
      id: newId,
      companyId: activeCompanyId,
    };
    set({
      items: [newItem, ...items],
      isCreateItemModalOpen: false,
    });
    return newItem;
  },

  updateItem: (id, itemData) =>
    set((state) => ({
      items: state.items.map((it) => (it.id === id ? { ...it, ...itemData } : it)),
    })),

  deleteItem: (id) =>
    set((state) => ({
      items: state.items.filter((it) => it.id !== id),
    })),

  createItemGroup: (name) =>
    set((state) => ({
      itemGroups: [...state.itemGroups, { id: `grp-${Date.now()}`, name }],
    })),

  createItemCategory: (name) =>
    set((state) => ({
      itemCategories: [...state.itemCategories, { id: `cat-${Date.now()}`, name }],
    })),

  createItemUnit: (unit) =>
    set((state) => ({
      itemUnits: [...state.itemUnits, { ...unit, id: `unt-${Date.now()}` }],
    })),

  // Modals state setters (guarded against redundant state triggers)
  setIsCreateCustomerModalOpen: (open) => set((s) => (s.isCreateCustomerModalOpen === open ? s : { isCreateCustomerModalOpen: open })),
  setIsCreateSalesOrderModalOpen: (open) => set((s) => (s.isCreateSalesOrderModalOpen === open ? s : { isCreateSalesOrderModalOpen: open })),
  setIsCreateItemModalOpen: (open) => set((s) => (s.isCreateItemModalOpen === open ? s : { isCreateItemModalOpen: open })),
  setIsGlobalSearchOpen: (open) => set((s) => (s.isGlobalSearchOpen === open ? s : { isGlobalSearchOpen: open })),
  setIsShortcutsModalOpen: (open) => set((s) => (s.isShortcutsModalOpen === open ? s : { isShortcutsModalOpen: open })),
  setIsCompanySwitcherOpen: (open) => set((s) => (s.isCompanySwitcherOpen === open ? s : { isCompanySwitcherOpen: open })),
  setIsLiveChatOpen: (open) => set((s) => (s.isLiveChatOpen === open ? s : { isLiveChatOpen: open })),
  setIsWhatsAppModalOpen: (open) => set((s) => (s.isWhatsAppModalOpen === open ? s : { isWhatsAppModalOpen: open })),
  setIsTrialBuyNowOpen: (open) => set((s) => (s.isTrialBuyNowOpen === open ? s : { isTrialBuyNowOpen: open })),
  setIsBalanceConfirmationOpen: (open) => set((s) => (s.isBalanceConfirmationOpen === open ? s : { isBalanceConfirmationOpen: open })),
  setIsTipsModalOpen: (open) => set((s) => (s.isTipsModalOpen === open ? s : { isTipsModalOpen: open })),
  setIsQuickNotesOpen: (open) => set((s) => (s.isQuickNotesOpen === open ? s : { isQuickNotesOpen: open })),
  setIsSupportDropdownOpen: (open) => set((s) => (s.isSupportDropdownOpen === open ? s : { isSupportDropdownOpen: open })),
  setIsUserProfileDropdownOpen: (open) => set((s) => (s.isUserProfileDropdownOpen === open ? s : { isUserProfileDropdownOpen: open })),
  setGlobalSearchQuery: (q) => set((s) => (s.globalSearchQuery === q ? s : { globalSearchQuery: q })),

  // Computed Getters
  getActiveCompany: () => {
    const { companies, activeCompanyId } = get();
    return companies.find((c) => c.id === activeCompanyId) || companies[0];
  },

  getScopedCustomers: () => {
    const { customers, activeCompanyId, customerFilterStatus, customerFilterState, customerSearchQuery } = get();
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
  },

  getScopedSalesOrders: () => {
    const { salesOrders, activeCompanyId, activeFinancialYearId } = get();
    return salesOrders.filter(
      (so) => so.companyId === activeCompanyId && so.financialYearId === activeFinancialYearId
    );
  },

  getScopedItems: () => {
    const { items, activeCompanyId } = get();
    return items.filter((it) => it.companyId === activeCompanyId);
  },

  getDashboardKPIs: () => {
    const { salesOrders, customers, activeCompanyId, activeFinancialYearId } = get();
    const scopedOrders = salesOrders.filter(
      (so) => so.companyId === activeCompanyId && so.financialYearId === activeFinancialYearId
    );
    const scopedCustomers = customers.filter((c) => c.companyId === activeCompanyId);

    const totalSales = scopedOrders.reduce((acc, so) => acc + so.grandTotal, 0);
    const totalReceivables = scopedCustomers.reduce((acc, c) => acc + c.closingBalance, 0);
    const totalPurchases = scopedOrders.reduce((acc, so) => acc + so.subtotal * 0.62, 0);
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
      ordersCount: scopedOrders.length,
      customersCount: scopedCustomers.length,
    };
  },
}));



