/**
 * Indian Apparel GST Calculation Engine (Revised 2025–2026 Statutory Framework)
 * 
 * Chapter 61: Knitted or crocheted apparel (T-shirts 6109, hoodies 6110, polo shirts 6105)
 * Chapter 62: Woven apparel (Men's shirts 6205, trousers 6203, dresses 6204)
 * 
 * Slabs (per-piece net transaction value post-discount):
 * - Effective selling price <= ₹2,500 per piece: 5% GST (2.5% CGST + 2.5% SGST intra-state, or 5% IGST inter-state)
 * - Effective selling price > ₹2,500 per piece: 18% GST (9% CGST + 9% SGST intra-state, or 18% IGST inter-state)
 */

export interface GstCalculationResult {
  appliedRate: number;
  effectiveNetPricePerPiece: number;
  totalNetValue: number;
  taxableValue: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalTax: number;
  lineTotal: number;
}

export function roundTo2(num: number): number {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

/**
 * Validates standard 15-character Indian Goods and Services Tax Identification Number (GSTIN)
 * Format: 2-digit state code + 10-char PAN + 1 entity code + 'Z' + 1 checksum char
 */
export function validateGSTIN(gstin: string): boolean {
  if (!gstin) return false;
  const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  return gstinRegex.test(gstin.trim().toUpperCase());
}

export function extractStateCodeFromGSTIN(gstin: string): string {
  if (!gstin || gstin.length < 2) return '';
  return gstin.trim().slice(0, 2);
}

/**
 * Calculates GST for an individual line item with dynamic threshold re-evaluation.
 * 
 * @param unitPrice Unit selling price (tax-inclusive MRP or discounted store price)
 * @param quantity Number of units
 * @param discountAmount Total discount applied to this line item
 * @param storeStateCode 2-digit state code of billing store (e.g. "27" Maharashtra)
 * @param buyerStateCode 2-digit state code of buyer (if B2B inter-state, e.g. "29" Karnataka)
 * @param taxInclusive Whether the unitPrice is tax-inclusive (standard true in retail apparel)
 */
export function calculateLineItemGST(
  unitPrice: number,
  quantity: number,
  discountAmount: number = 0,
  storeStateCode: string = '27',
  buyerStateCode: string = '27',
  taxInclusive: boolean = true,
  overrideGSTRate?: number
): GstCalculationResult {
  const safeQty = Math.max(1, quantity);
  const grossValue = unitPrice * safeQty;
  const netValue = Math.max(0, grossValue - discountAmount);
  
  // Statutory threshold applies per piece on final net realized value
  const effectiveNetPricePerPiece = roundTo2(netValue / safeQty);
  
  // Threshold boundary is ₹2,500.00 (or custom override if specified)
  const appliedRate: number = overrideGSTRate !== undefined
    ? overrideGSTRate
    : (effectiveNetPricePerPiece <= 2500 ? 5 : 18);
  
  let taxableValue: number;
  let totalTax: number;

  if (taxInclusive) {
    // Back-calculate taxable value from tax-inclusive net amount:
    // NetValue = TaxableValue * (1 + Rate / 100) => TaxableValue = NetValue / (1 + Rate / 100)
    const factor = 1 + appliedRate / 100;
    taxableValue = roundTo2(netValue / factor);
    totalTax = roundTo2(netValue - taxableValue);
  } else {
    // Tax-exclusive
    taxableValue = roundTo2(netValue);
    totalTax = roundTo2(taxableValue * (appliedRate / 100));
  }

  const isIntraState = !buyerStateCode || buyerStateCode.trim() === storeStateCode.trim();

  let cgst = 0;
  let sgst = 0;
  let igst = 0;

  if (isIntraState) {
    // Split tax equally between CGST and SGST
    cgst = roundTo2(totalTax / 2);
    sgst = roundTo2(totalTax - cgst); // Ensure exact sum matches totalTax
  } else {
    // Interstate IGST
    igst = totalTax;
  }

  const lineTotal = taxInclusive ? netValue : roundTo2(taxableValue + totalTax);

  return {
    appliedRate,
    effectiveNetPricePerPiece,
    totalNetValue: netValue,
    taxableValue,
    cgst,
    sgst,
    igst,
    totalTax,
    lineTotal,
  };
}

export interface InvoiceTotals {
  subtotal: number;
  itemDiscountsTotal: number;
  billDiscountAmount: number;
  taxableAmount: number;
  cgstTotal: number;
  sgstTotal: number;
  igstTotal: number;
  totalTax: number;
  roundOff: number;
  grandTotal: number;
}

export function calculateInvoiceTotals(
  items: Array<{
    unitSellingPrice: number;
    quantity: number;
    discountAmount: number;
    appliedGSTRate?: number;
  }>,
  billDiscount: { type: 'percent' | 'fixed'; value: number } | null,
  storeStateCode: string = '27',
  buyerStateCode: string = '27'
): InvoiceTotals {
  let subtotal = 0;
  let itemDiscountsTotal = 0;

  items.forEach(item => {
    subtotal += item.unitSellingPrice * item.quantity;
    itemDiscountsTotal += item.discountAmount;
  });

  const netAfterItemDiscounts = Math.max(0, subtotal - itemDiscountsTotal);
  let billDiscountAmount = 0;

  if (billDiscount) {
    if (billDiscount.type === 'percent') {
      billDiscountAmount = roundTo2((netAfterItemDiscounts * billDiscount.value) / 100);
    } else {
      billDiscountAmount = roundTo2(Math.min(billDiscount.value, netAfterItemDiscounts));
    }
  }

  // Distribute bill discount proportionally across items to accurately determine per-piece tax slab
  let taxableAmount = 0;
  let cgstTotal = 0;
  let sgstTotal = 0;
  let igstTotal = 0;
  let totalTax = 0;

  items.forEach(item => {
    const itemNet = Math.max(0, item.unitSellingPrice * item.quantity - item.discountAmount);
    const itemShareOfBillDiscount = netAfterItemDiscounts > 0 
      ? roundTo2((itemNet / netAfterItemDiscounts) * billDiscountAmount)
      : 0;
    
    const finalItemDiscount = item.discountAmount + itemShareOfBillDiscount;

    const gstRes = calculateLineItemGST(
      item.unitSellingPrice,
      item.quantity,
      finalItemDiscount,
      storeStateCode,
      buyerStateCode,
      true,
      item.appliedGSTRate
    );

    taxableAmount += gstRes.taxableValue;
    cgstTotal += gstRes.cgst;
    sgstTotal += gstRes.sgst;
    igstTotal += gstRes.igst;
    totalTax += gstRes.totalTax;
  });

  const rawGrandTotal = Math.max(0, netAfterItemDiscounts - billDiscountAmount);
  const grandTotal = Math.round(rawGrandTotal);
  const roundOff = roundTo2(grandTotal - rawGrandTotal);

  return {
    subtotal: roundTo2(subtotal),
    itemDiscountsTotal: roundTo2(itemDiscountsTotal),
    billDiscountAmount: roundTo2(billDiscountAmount),
    taxableAmount: roundTo2(taxableAmount),
    cgstTotal: roundTo2(cgstTotal),
    sgstTotal: roundTo2(sgstTotal),
    igstTotal: roundTo2(igstTotal),
    totalTax: roundTo2(totalTax),
    roundOff,
    grandTotal,
  };
}
