import { ApparelVariant } from '../../apparel/model/types';

export type PaymentMethod = 'CASH' | 'CARD' | 'UPI' | 'STORE_CREDIT';

export interface SplitPayment {
  method: PaymentMethod;
  amount: number;
  reference?: string; // e.g. UPI transaction ID, Card last 4 digits, or Credit Note number
}

export interface InvoiceItem {
  id: string;
  variant: ApparelVariant;
  quantity: number;
  mrp: number;
  unitSellingPrice: number;
  discountAmount: number; // Line item discount per piece or total
  discountPercent: number;
  effectiveNetPricePerPiece: number; // (unitSellingPrice * quantity - discountAmount) / quantity
  appliedGSTRate: number; // 2025-2026 apparel GST framework: <= 2500 -> 5%, > 2500 -> 18% (or custom/override rate)
  taxableValue: number; // Back-calculated: netValue / (1 + rate/100)
  cgst: number; // 2.5% or 9% for intra-state
  sgst: number; // 2.5% or 9% for intra-state
  igst: number; // 5% or 18% for inter-state
  totalTax: number;
  lineTotal: number; // Tax inclusive net total
}

export type InvoiceStatus = 'completed' | 'voided' | 'exchanged';

export interface Invoice {
  id: string;
  invoiceNumber: string; // Format: {storeCode}-{counterId}-{year}-{sequence} e.g. STR88-C1-2026-000142
  counterId: string; // Terminal station ID
  cashierId: string;
  cashierName: string;
  customerId?: string | null;
  customerName?: string | null;
  customerPhone?: string | null;
  buyerGstin?: string | null; // B2B 15-character GSTIN
  buyerStateCode?: string | null;
  items: InvoiceItem[];
  subtotal: number; // Sum of unitSellingPrice * quantity
  itemDiscountsTotal: number;
  billDiscount: {
    type: 'percent' | 'fixed';
    value: number;
    amount: number;
  } | null;
  taxableAmount: number;
  cgstTotal: number;
  sgstTotal: number;
  igstTotal: number;
  totalTax: number;
  roundOff: number;
  grandTotal: number;
  payments: SplitPayment[];
  status: InvoiceStatus;
  createdAt: string;
  isSynced: boolean; // Offline-first sync status
  managerOverride?: {
    managerId: string;
    managerName: string;
    reason: string;
    timestamp: string;
  } | null;
}

export interface ParkedBill {
  id: string;
  parkedAt: string;
  note: string;
  items: InvoiceItem[];
  customerPhone?: string;
  customerName?: string;
  billDiscount: {
    type: 'percent' | 'fixed';
    value: number;
    amount: number;
  } | null;
}
