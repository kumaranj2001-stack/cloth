export interface ReturnItem {
  variantId: string;
  sku: string;
  styleName: string;
  size: string;
  color: string;
  quantity: number;
  reason: 'wrong_size' | 'fabric_defect' | 'color_mismatch' | 'customer_choice';
  refundValue: number;
}

export interface ReplacementItem {
  variantId: string;
  sku: string;
  styleName: string;
  size: string;
  color: string;
  quantity: number;
  price: number;
}

export interface StoreCreditNote {
  code: string; // e.g. CN-STR88-2026-0042
  qrCode: string; // QT1:STR88:CN:0042
  customerPhone: string;
  customerName: string;
  amount: number;
  remainingBalance: number;
  issuedAt: string;
  validUntil: string;
  isRedeemed: boolean;
}

export interface GarmentExchange {
  id: string;
  originalInvoiceId: string;
  originalInvoiceNumber: string;
  returnedItems: ReturnItem[];
  replacementItems: ReplacementItem[];
  differentialAmount: number; // positive = customer pays extra, negative = store issues credit note/refund
  issuedCreditNote?: StoreCreditNote | null;
  settlementPayment?: {
    method: 'CASH' | 'CARD' | 'UPI' | 'STORE_CREDIT';
    amount: number;
  } | null;
  authorizingManagerId: string;
  authorizingManagerName: string;
  timestamp: string;
}
