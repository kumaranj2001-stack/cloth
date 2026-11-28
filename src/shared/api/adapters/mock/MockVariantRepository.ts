import { IVariantRepository } from '../../contracts/IRepositories';
import { ApparelVariant } from '../../../../entities/apparel/model/types';
import { INITIAL_VARIANTS } from './seedData';

export class MockVariantRepository implements IVariantRepository {
  private variants: ApparelVariant[];
  private qrMap: Map<string, ApparelVariant> = new Map();
  private skuMap: Map<string, ApparelVariant> = new Map();

  constructor() {
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('quratech_variants') : null;
    if (saved) {
      try {
        this.variants = JSON.parse(saved);
      } catch {
        this.variants = [...INITIAL_VARIANTS];
      }
    } else {
      this.variants = [...INITIAL_VARIANTS];
      this.saveToStorage();
    }
    this.rebuildIndexes();
  }

  private saveToStorage() {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem('quratech_variants', JSON.stringify(this.variants));
    } catch {
      // ignore quota errors
    }
  }

  private rebuildIndexes() {
    this.qrMap.clear();
    this.skuMap.clear();
    for (const v of this.variants) {
      this.qrMap.set(v.qrCodeIdentifier.trim().toUpperCase(), v);
      this.skuMap.set(v.sku.trim().toUpperCase(), v);
    }
  }

  // O(1) in-memory lookup for sub-200ms QR scan resolution
  async lookupByQrCode(qrCode: string): Promise<ApparelVariant | null> {
    const normalized = qrCode.trim().toUpperCase();
    const hit = this.qrMap.get(normalized);
    if (hit) return { ...hit };
    return null;
  }

  async lookupBySku(sku: string): Promise<ApparelVariant | null> {
    const normalized = sku.trim().toUpperCase();
    const hit = this.skuMap.get(normalized);
    if (hit) return { ...hit };
    return null;
  }

  async searchVariants(query: string): Promise<ApparelVariant[]> {
    const q = query.trim().toLowerCase();
    if (!q) return this.variants.slice(0, 50);

    return this.variants.filter(v =>
      v.styleName.toLowerCase().includes(q) ||
      v.sku.toLowerCase().includes(q) ||
      v.brand.toLowerCase().includes(q) ||
      v.size.toLowerCase() === q ||
      v.color.toLowerCase().includes(q) ||
      v.qrCodeIdentifier.toLowerCase().includes(q) ||
      v.hsnCode.includes(q)
    );
  }

  async getAllVariants(): Promise<ApparelVariant[]> {
    return [...this.variants];
  }

  async getDeltaVariants(lastSyncTimestamp: string): Promise<ApparelVariant[]> {
    const syncDate = new Date(lastSyncTimestamp);
    return this.variants.filter(v => new Date(v.updatedAt) > syncDate);
  }

  async updateStockOnHand(variantId: string, quantityDelta: number): Promise<number> {
    const idx = this.variants.findIndex(v => v.id === variantId);
    if (idx === -1) throw new Error(`Variant ${variantId} not found`);

    const updated = {
      ...this.variants[idx],
      stockOnHand: this.variants[idx].stockOnHand + quantityDelta,
      updatedAt: new Date().toISOString(),
    };

    this.variants[idx] = updated;
    this.rebuildIndexes();
    this.saveToStorage();
    return updated.stockOnHand;
  }

  async upsertVariant(variant: ApparelVariant): Promise<void> {
    const idx = this.variants.findIndex(v => v.id === variant.id);
    const updated = { ...variant, updatedAt: new Date().toISOString() };
    if (idx >= 0) {
      this.variants[idx] = updated;
    } else {
      this.variants.push(updated);
    }
    this.rebuildIndexes();
    this.saveToStorage();
  }

  async bulkUpsertVariants(variants: ApparelVariant[]): Promise<void> {
    for (const v of variants) {
      const idx = this.variants.findIndex(x => x.id === v.id);
      const updated = { ...v, updatedAt: new Date().toISOString() };
      if (idx >= 0) {
        this.variants[idx] = updated;
      } else {
        this.variants.push(updated);
      }
    }
    this.rebuildIndexes();
    this.saveToStorage();
  }
}
