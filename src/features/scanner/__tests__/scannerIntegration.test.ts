import { describe, it, expect } from 'vitest';
import { parseQrPayload } from '../../../shared/lib/qrParser';
import { MockVariantRepository } from '../../../shared/api/adapters/mock/MockVariantRepository';

describe('QR and Barcode Scanner Integration Engine', () => {
  it('correctly resolves QT1 QR codes to catalog apparel items', async () => {
    const repo = new MockVariantRepository();
    const rawQr = 'QT1:STR88:V88102';
    const parsed = parseQrPayload(rawQr);

    expect(parsed.isValid).toBe(true);
    expect(parsed.variantId).toBe('V88102');

    const variant = await repo.lookupByQrCode(rawQr);
    expect(variant).not.toBeNull();
    expect(variant?.sku).toBe('OXF-SLM-BLU-M');
    expect(variant?.styleName).toBe('Slim-Fit Oxford Shirt');
    expect(variant?.size).toBe('M');
    expect(variant?.baseSellingPrice).toBe(2799);
  });

  it('falls back to SKU lookup when standard 1D barcode is scanned', async () => {
    const repo = new MockVariantRepository();
    const rawSku = 'POLO-PIQ-NVY-M';

    const variant = await repo.lookupBySku(rawSku);
    expect(variant).not.toBeNull();
    expect(variant?.styleName).toBe('Classic Pique Polo Shirt');
    expect(variant?.brand).toBe('Zara');
    expect(variant?.size).toBe('M');
  });

  it('falls back to fuzzy query search if neither QR nor exact SKU is passed', async () => {
    const repo = new MockVariantRepository();
    const query = 'Supima Cotton';

    const matches = await repo.searchVariants(query);
    expect(matches.length).toBeGreaterThan(0);
    expect(matches[0].styleName).toContain('Supima');
  });
});
