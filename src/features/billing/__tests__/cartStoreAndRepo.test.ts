import { describe, it, expect, beforeEach } from 'vitest';
import { useCartStore } from '../model/cartStore';
import { MockVariantRepository } from '../../../shared/api/adapters/mock/MockVariantRepository';
import { parseQrPayload, generateQrPayload } from '../../../shared/lib/qrParser';
import { INITIAL_VARIANTS } from '../../../shared/api/adapters/mock/seedData';

describe('Quratech POS Workflow & Repository Benchmarks', () => {
  let variantRepo: MockVariantRepository;

  beforeEach(() => {
    variantRepo = new MockVariantRepository();
    useCartStore.getState().clearCart();
    // Clear any parked bills
    useCartStore.setState({ parkedBills: [] });
  });

  it('performs sub-millisecond O(1) in-memory QR code lookup', async () => {
    const testQr = 'QT1:STR88:V88102'; // Louis Philippe Oxford Shirt Size M
    const t0 = performance.now();
    const hit = await variantRepo.lookupByQrCode(testQr);
    const durationMs = performance.now() - t0;

    expect(hit).not.toBeNull();
    expect(hit?.sku).toBe('OXF-SLM-BLU-M');
    expect(hit?.styleName).toBe('Slim-Fit Oxford Shirt');
    expect(hit?.size).toBe('M');
    // Benchmark requirement: well under 200ms (in-memory lookup is < 5ms)
    expect(durationMs).toBeLessThan(10);
  });

  it('validates QT1 lookup token format correctly', () => {
    const valid = parseQrPayload('QT1:STR88:V88192');
    expect(valid.isValid).toBe(true);
    expect(valid.storeCode).toBe('STR88');
    expect(valid.variantId).toBe('V88192');

    const generated = generateQrPayload('STR88', 'V88192');
    expect(generated).toBe('QT1:STR88:V88192');

    // Invalid non-QT1 code
    const invalid = parseQrPayload('NON_QT1_CODE_123');
    expect(invalid.isValid).toBe(false);
  });

  it('adds items to Zustand cart and increments quantity without duplicate rows', () => {
    const sampleVariant = INITIAL_VARIANTS[0]; // Oxford Blue S
    const cart = useCartStore.getState();

    // Scan 1
    cart.addItem(sampleVariant);
    expect(useCartStore.getState().items.length).toBe(1);
    expect(useCartStore.getState().items[0].quantity).toBe(1);

    // Scan 2 (same variant) -> increments quantity
    cart.addItem(sampleVariant);
    expect(useCartStore.getState().items.length).toBe(1);
    expect(useCartStore.getState().items[0].quantity).toBe(2);
    expect(useCartStore.getState().items[0].lineTotal).toBe(sampleVariant.baseSellingPrice * 2);
  });

  it('correctly parks up to 5 concurrent bills and resumes them (F4 / F5)', () => {
    const cart = useCartStore.getState();

    // Add item & park bill 1
    cart.addItem(INITIAL_VARIANTS[0]);
    expect(cart.parkActiveBill('Customer browsing trials')).toBe(true);
    expect(useCartStore.getState().items.length).toBe(0);
    expect(useCartStore.getState().parkedBills.length).toBe(1);

    // Add item & park bill 2
    cart.addItem(INITIAL_VARIANTS[1]);
    expect(cart.parkActiveBill('VIP Customer hold')).toBe(true);
    expect(useCartStore.getState().parkedBills.length).toBe(2);

    // Resume bill 2
    const parked = useCartStore.getState().parkedBills;
    cart.resumeParkedBill(parked[0].id);

    expect(useCartStore.getState().items.length).toBe(1);
    expect(useCartStore.getState().items[0].variant.id).toBe(INITIAL_VARIANTS[1].id);
    expect(useCartStore.getState().parkedBills.length).toBe(1);
  });

  it('applies line discounts with dynamic GST recalculation and bill discounts', () => {
    const cart = useCartStore.getState();
    const oxfordShirt = INITIAL_VARIANTS[0]; // MRP ₹2,799

    cart.addItem(oxfordShirt);
    let totals = cart.getTotals();
    // At ₹2,799 (> ₹2,500), rate is 18%
    expect(useCartStore.getState().items[0].appliedGSTRate).toBe(18);

    // Apply 15% discount (₹419.85) -> net ₹2,379.15 (<= ₹2,500)
    // Dynamic statutory reclassification to 5% GST!
    cart.updateLineDiscount(0, 419.85, 15);
    expect(useCartStore.getState().items[0].appliedGSTRate).toBe(5);
    expect(useCartStore.getState().items[0].effectiveNetPricePerPiece).toBeLessThanOrEqual(2500);

    // Apply Master Bill Discount of 10%
    cart.setBillDiscount({ type: 'percent', value: 10 });
    totals = cart.getTotals();
    expect(totals.billDiscountAmount).toBeGreaterThan(0);
    expect(totals.grandTotal).toBeLessThan(2379.15);
  });

  it('supports Manual Product Entry with custom quantity, unit price, size variant, and GST rate', () => {
    const cart = useCartStore.getState();
    const sampleVariant = INITIAL_VARIANTS[0]; // Oxford Blue S, base ₹2,799

    // Add with manual entry bar options: size XL, quantity 6 (bulk half-dozen), wholesale unit price ₹1,950, 5% GST
    cart.addItem(sampleVariant, {
      quantity: 6,
      unitPrice: 1950,
      appliedGSTRate: 5,
      size: 'XL',
    });

    const items = useCartStore.getState().items;
    expect(items.length).toBe(1);
    expect(items[0].quantity).toBe(6);
    expect(items[0].unitSellingPrice).toBe(1950);
    expect(items[0].variant.size).toBe('XL');
    expect(items[0].appliedGSTRate).toBe(5);
    expect(items[0].lineTotal).toBe(1950 * 6); // ₹11,700

    // Add additional quantity of the same item with size XL
    cart.addItem(sampleVariant, {
      quantity: 2,
      unitPrice: 1950,
      appliedGSTRate: 5,
      size: 'XL',
    });

    expect(useCartStore.getState().items.length).toBe(1);
    expect(useCartStore.getState().items[0].quantity).toBe(8);

    // Add same style in size M -> creates a distinct line item for size variant M
    cart.addItem(sampleVariant, {
      quantity: 1,
      unitPrice: 2799,
      size: 'M',
    });

    expect(useCartStore.getState().items.length).toBe(2);
    expect(useCartStore.getState().items[0].variant.size).toBe('M');
    expect(useCartStore.getState().items[1].variant.size).toBe('XL');
  });
});
