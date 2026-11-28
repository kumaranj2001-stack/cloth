import { describe, it, expect } from 'vitest';
import {
  calculateLineItemGST,
  calculateInvoiceTotals,
  validateGSTIN,
  extractStateCodeFromGSTIN,
} from '../gstMath';

describe('Indian Apparel GST Engine (2025-2026 Framework)', () => {
  it('correctly reclassifies a ₹2,800 jacket discounted to ₹2,380 from 18% to 5% GST', () => {
    // ₹2,800 MRP with 15% discount (₹420) => net ₹2,380
    // Net is <= ₹2,500, so statutory rate MUST be 5%
    const res = calculateLineItemGST(2800, 1, 420, '27', '27', true);

    expect(res.appliedRate).toBe(5);
    expect(res.effectiveNetPricePerPiece).toBe(2380);
    expect(res.totalNetValue).toBe(2380);
    expect(res.taxableValue).toBe(2266.67);
    expect(res.totalTax).toBe(113.33);
    // Intra-state split
    expect(res.cgst + res.sgst).toBe(113.33);
    expect(res.cgst).toBe(56.67);
    expect(res.sgst).toBe(56.66);
    expect(res.igst).toBe(0);
    expect(res.lineTotal).toBe(2380);
  });

  it('allocates 5% IGST for interstate transaction <= ₹2,500', () => {
    // Store in Maharashtra (27), Buyer in Karnataka (29)
    const res = calculateLineItemGST(2000, 1, 0, '27', '29', true);

    expect(res.appliedRate).toBe(5);
    expect(res.taxableValue).toBe(1904.76);
    expect(res.totalTax).toBe(95.24);
    expect(res.cgst).toBe(0);
    expect(res.sgst).toBe(0);
    expect(res.igst).toBe(95.24);
  });

  it('applies 18% GST for garments exceeding ₹2,500 threshold', () => {
    // Kurti or Blazer sold at ₹3,500
    const res = calculateLineItemGST(3500, 1, 0, '27', '27', true);

    expect(res.appliedRate).toBe(18);
    // 3500 / 1.18 = 2966.10
    expect(res.taxableValue).toBe(2966.1);
    expect(res.totalTax).toBe(533.9);
    expect(res.cgst).toBe(266.95);
    expect(res.sgst).toBe(266.95);
    expect(res.lineTotal).toBe(3500);
  });

  it('calculates invoice totals with bill discounts and round-off', () => {
    const items = [
      { unitSellingPrice: 2000, quantity: 1, discountAmount: 0 },
      { unitSellingPrice: 3000, quantity: 1, discountAmount: 0 },
    ];
    // 10% bill discount
    const totals = calculateInvoiceTotals(items, { type: 'percent', value: 10 }, '27', '27');

    expect(totals.subtotal).toBe(5000);
    expect(totals.billDiscountAmount).toBe(500);
    expect(totals.grandTotal).toBe(4500);
    expect(totals.roundOff).toBe(0);
  });

  it('validates 15-character GSTIN and extracts state code correctly', () => {
    expect(validateGSTIN('27AABCT3518Q1ZV')).toBe(true);
    expect(extractStateCodeFromGSTIN('27AABCT3518Q1ZV')).toBe('27');

    // Invalid GSTINs
    expect(validateGSTIN('12345')).toBe(false);
    expect(validateGSTIN('27AABCT3518Q1Z')).toBe(false); // only 14 chars
  });
});
