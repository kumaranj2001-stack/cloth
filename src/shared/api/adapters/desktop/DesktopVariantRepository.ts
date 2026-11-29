import { IVariantRepository } from '../../contracts/IRepositories';
import { ApparelVariant } from '../../../../entities/apparel/model/types';
import { INITIAL_VARIANTS } from '../mock/seedData';
import { DesktopApiClient, defaultDesktopClient } from './DesktopApiClient';

export class DesktopVariantRepository implements IVariantRepository {
  private client: DesktopApiClient;
  private localCache: ApparelVariant[] = [...INITIAL_VARIANTS];
  private qrMap: Map<string, ApparelVariant> = new Map();
  private skuMap: Map<string, ApparelVariant> = new Map();

  constructor(client: DesktopApiClient = defaultDesktopClient) {
    this.client = client;
    this.rebuildIndexes();

    // Sync from local desktop service safely without wiping local cache
    this.client.get<ApparelVariant[]>('/variants', this.localCache).then(vars => {
      if (vars && vars.length > 0) {
        const existingIds = new Set(this.localCache.map(v => v.id));
        const missing = vars.filter(v => !existingIds.has(v.id));
        this.localCache = [...this.localCache, ...missing];
        this.rebuildIndexes();
      }
    }).catch(() => {});
  }

  private rebuildIndexes() {
    this.qrMap.clear();
    this.skuMap.clear();
    for (const v of this.localCache) {
      this.qrMap.set(v.qrCodeIdentifier.trim().toUpperCase(), v);
      this.skuMap.set(v.sku.trim().toUpperCase(), v);
    }
  }

  async lookupByQrCode(qrCode: string): Promise<ApparelVariant | null> {
    const normalized = qrCode.trim().toUpperCase();
    // Fast O(1) in-memory check
    const cached = this.qrMap.get(normalized);
    if (cached) return { ...cached };

    // Remote lookup via desktop backend API
    try {
      const hit = await this.client.get<ApparelVariant | null>(
        `/variants/lookup?qr=${encodeURIComponent(normalized)}`,
        null
      );
      if (hit) {
        this.localCache.push(hit);
        this.rebuildIndexes();
        return { ...hit };
      }
    } catch {
      // ignore
    }
    return null;
  }

  async lookupBySku(sku: string): Promise<ApparelVariant | null> {
    const normalized = sku.trim().toUpperCase();
    const cached = this.skuMap.get(normalized);
    if (cached) return { ...cached };

    try {
      const hit = await this.client.get<ApparelVariant | null>(
        `/variants/lookup?sku=${encodeURIComponent(normalized)}`,
        null
      );
      if (hit) {
        this.localCache.push(hit);
        this.rebuildIndexes();
        return { ...hit };
      }
    } catch {
      // ignore
    }
    return null;
  }

  async searchVariants(query: string): Promise<ApparelVariant[]> {
    const q = query.trim().toLowerCase();
    if (!q) return this.localCache.slice(0, 50);

    return this.localCache.filter(v =>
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
    const vars = await this.client.get<ApparelVariant[]>('/variants', this.localCache);
    if (vars && vars.length > 0) {
      this.localCache = vars;
      this.rebuildIndexes();
    }
    return [...this.localCache];
  }

  async getDeltaVariants(lastSyncTimestamp: string): Promise<ApparelVariant[]> {
    const cutoff = new Date(lastSyncTimestamp).getTime();
    return this.localCache.filter(v => new Date(v.updatedAt).getTime() > cutoff);
  }

  async updateStockOnHand(variantId: string, quantityDelta: number): Promise<number> {
    const hit = this.localCache.find(v => v.id === variantId);
    if (!hit) throw new Error('Variant not found');

    hit.stockOnHand = Math.max(0, hit.stockOnHand + quantityDelta);
    hit.updatedAt = new Date().toISOString();
    this.rebuildIndexes();

    await this.client.patch(`/variants/${variantId}/stock`, { delta: quantityDelta });
    return hit.stockOnHand;
  }

  async upsertVariant(variant: ApparelVariant): Promise<void> {
    const idx = this.localCache.findIndex(v => v.id === variant.id);
    if (idx >= 0) {
      this.localCache[idx] = { ...variant, updatedAt: new Date().toISOString() };
    } else {
      this.localCache.push({ ...variant, updatedAt: new Date().toISOString() });
    }
    this.rebuildIndexes();
    await this.client.post('/variants', variant);
  }

  async bulkUpsertVariants(variants: ApparelVariant[]): Promise<void> {
    for (const v of variants) {
      await this.upsertVariant(v);
    }
  }
}
