export interface StoreProfile {
  id: string;
  tradingName: string;
  gstin: string; // 15-character GSTIN (e.g., 27AABCT3518Q1ZV)
  stateCode: string; // 2-digit state code (e.g., "27" Maharashtra, "29" Karnataka, "07" Delhi)
  stateName: string;
  address: string;
  phone: string;
  email: string;
  invoicePrefix: string; // e.g. "STR88"
  counterId: string; // e.g. "C1", "C2"
  receiptFooter: string;
  negativeStockBilling: boolean; // allow billing when stock is 0 or negative (with warning)
  exchangeWindowDays: number; // e.g. 15 or 30 days
  managerPinThresholdPercent: number; // e.g. 15% discount requires manager override
  updatedAt: string;
}

export type StaffRole = 'owner' | 'store_manager' | 'cashier' | 'inventory_clerk';

export interface UserProfile {
  id: string;
  staffName: string;
  role: StaffRole;
  pinHash: string; // SHA-256 hash of 4 or 6 digit PIN
  storeId: string;
  active: boolean;
  lastLogin: string;
}

export interface CustomerProfile {
  phone: string; // Primary Key
  name: string;
  email?: string;
  gstin?: string; // Optional 15-character B2B buyer GSTIN
  loyaltyPoints: number;
  storeCreditBalance: number;
  lifetimeSpend: number;
  lastVisit: string;
  visitCount: number;
}
