export type FinancialYear = '2026 - 27' | '2025 - 26' | '2024 - 25';

export interface Company {
  id: string;
  name: string; // e.g. "Kumaran"
  legalName: string; // e.g. "Kumaran Textiles & Garments Pvt Ltd"
  gstin: string;
  state: string;
  stateCode: string;
  city: string;
  address: string;
  pincode: string;
  phone: string;
  email: string;
  currency: string;
  trialDaysRemaining: number;
}

export type PartyGroup = 'Sundry Debtors' | 'Sundry Creditors';

export interface CustomerParty {
  id: string;
  companyId: string;
  account: string; // e.g. "Cash Sales", "Kumaran Silks & Sarees"
  printName: string;
  underGroup: PartyGroup;
  mobileNo: string;
  email: string;
  city: string;
  state: string;
  stateCode: string;
  gstin?: string;
  pan?: string;
  openingBalance: number;
  openingBalanceType: 'Dr' | 'Cr';
  closingBalance: number;
  closingBalanceType: 'Dr' | 'Cr';
  status: 'Active' | 'Inactive';
  creditLimit: number;
  creditDays: number;
  address: string;
  pincode: string;
  isFavorite?: boolean;
  createdAt: string;
}

export interface ItemUnit {
  id: string;
  name: string; // e.g. "Pcs", "Box", "Kg", "Mtr", "Doz"
  symbol: string;
  formalName: string;
  decimalPlaces: number;
}

export interface ItemCategory {
  id: string;
  name: string; // e.g. "Mens Wear", "Sarees", "Fabrics"
}

export interface ItemGroup {
  id: string;
  name: string; // e.g. "Garments", "Raw Cotton", "Accessories"
}

export interface ItemMasterRecord {
  id: string;
  companyId: string;
  name: string; // e.g. "Pure Cotton Oxford Shirt"
  sku: string; // e.g. "SHIRT-OXF-001"
  hsnSacCode: string; // e.g. "6205"
  group: string;
  category: string;
  unit: string;
  sellingPrice: number;
  purchasePrice: number;
  gstRate: number; // 0, 5, 12, 18, 28
  cessRate: number;
  openingStock: number;
  currentStock: number;
  minStockAlert: number;
  warehouseLocation?: string;
}

export interface SalesOrderItem {
  id: string;
  itemId: string;
  itemName: string;
  hsnCode: string;
  quantity: number;
  unit: string;
  rate: number;
  discountPercent: number;
  taxableAmount: number;
  gstRate: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalAmount: number;
}

export type SalesOrderStatus = 'Draft' | 'Confirmed' | 'Converted' | 'Cancelled';

export interface SalesOrder {
  id: string;
  companyId: string;
  financialYearId: FinancialYear;
  orderNumber: string; // e.g. "SO-2026-001"
  orderDate: string; // ISO date
  dueDate: string; // ISO date
  customerId: string;
  customerName: string;
  customerGstin?: string;
  billingAddress: string;
  shippingAddress: string;
  stateOfSupply: string;
  items: SalesOrderItem[];
  subtotal: number;
  taxableAmount: number;
  cgstTotal: number;
  sgstTotal: number;
  igstTotal: number;
  roundOff: number;
  grandTotal: number;
  status: SalesOrderStatus;
  paymentTerms?: string;
  referenceNo?: string;
  termsConditions?: string;
  notes?: string;
  convertedInvoiceNo?: string;
  createdAt: string;
}

export interface LedgerEntry {
  id: string;
  companyId: string;
  financialYearId: FinancialYear;
  date: string;
  voucherType: 'Sales Order' | 'Sales Invoice' | 'Payment' | 'Receipt' | 'Contra' | 'Journal';
  voucherNo: string;
  partyId?: string;
  partyName: string;
  debit: number;
  credit: number;
  runningBalance: number;
  narration: string;
}

export interface DashboardKPISummary {
  totalSales: number;
  totalPurchases: number;
  cashBankBalance: number;
  totalReceivables: number;
  totalPayables: number;
  netProfit: number;
  ordersCount: number;
  customersCount: number;
}

export type NavigationRoute =
  | 'dashboard'
  | 'customer'
  | 'vendor'
  | 'account-master'
  | 'item-master'
  | 'item-group'
  | 'item-category'
  | 'item-unit'
  | 'sales-order'
  | 'sales-invoice'
  | 'quotation'
  | 'delivery-challan'
  | 'sales-return'
  | 'purchase-bill'
  | 'purchase-order'
  | 'expenses'
  | 'receipt'
  | 'payment'
  | 'contra'
  | 'bank-recon'
  | 'journal'
  | 'reports'
  | 'stock-adjustment'
  | 'stock-journal'
  | 'job-work'
  | 'gst-filing'
  | 'settings';
