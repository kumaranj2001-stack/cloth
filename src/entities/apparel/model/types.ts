export type ApparelSize = 'XS' | 'S' | 'M' | 'L' | 'XL' | '2XL' | '3XL' | '28' | '30' | '32' | '34' | '36' | '38' | '40' | 'Free';
export type FitProfile = 'Slim' | 'Regular' | 'Relaxed' | 'Tailored' | 'Athletic';

export interface ParentStyle {
  id: string; // e.g. "STY-OXF-01"
  name: string; // e.g. "Slim-Fit Oxford Shirt"
  brand: string; // e.g. "Raymond", "Louis Philippe", "Zara", "Qura Cotton"
  category: 'Men' | 'Women' | 'Kids' | 'Unisex';
  subCategory: 'Shirts' | 'T-Shirts' | 'Trousers' | 'Jeans' | 'Kurti' | 'Sarees' | 'Ethnic' | 'Jackets';
  season: 'SS-2026' | 'AW-2026' | 'All-Season';
  fabricComposition: string; // e.g. "100% Giza Cotton"
  hsnCode: string; // e.g. "6205" (woven shirts), "6109" (t-shirts), "6105" (polo)
  supplierId: string;
  createdAt: string;
}

export interface ApparelVariant {
  id: string; // e.g. "V88192"
  qrCodeIdentifier: string; // Compact lookup token: QT1:<storeCode>:<variantId>
  sku: string; // e.g. "OXF-SLM-BLU-M"
  parentStyleId: string;
  // Denormalized style fields for O(1) single-read checkout resolution
  styleName: string;
  brand: string;
  category: string;
  hsnCode: string;
  // Matrix dimensions
  size: ApparelSize;
  color: string; // e.g. "Navy Blue", "Pure White", "Charcoal Grey"
  colorHex: string;
  fit: FitProfile;
  // Financial & inventory fields
  mrp: number; // Maximum Retail Price (tax-inclusive)
  baseSellingPrice: number; // Current store selling price (tax-inclusive)
  wholesaleCostPrice: number; // Cost price for margin calculations
  stockOnHand: number;
  reorderLevel: number;
  taxInclusive: boolean; // Standard true in India
  updatedAt: string; // ISO timestamp for delta sync queries
  inwardDate?: string; // For 30/60/90 days dead-stock aging calculations
}

export type StockMovementType = 'inward' | 'sale' | 'exchange_in' | 'exchange_out' | 'damage' | 'stocktake';

export interface StockMovement {
  id: string;
  variantId: string;
  movementType: StockMovementType;
  quantityDelta: number; // Signed delta: -1 for sale, +1 for return/inward
  referenceId: string; // invoiceId, exchangeId, PO ID
  actorUid: string;
  actorName: string;
  notes?: string;
  timestamp: string;
}
