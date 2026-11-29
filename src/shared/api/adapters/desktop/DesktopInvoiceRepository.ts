import { IInvoiceRepository } from '../../contracts/IRepositories';
import { Invoice } from '../../../../entities/invoice/model/types';
import { DesktopApiClient, defaultDesktopClient } from './DesktopApiClient';

export class DesktopInvoiceRepository implements IInvoiceRepository {
  private client: DesktopApiClient;
  private localCache: Invoice[] = [];

  constructor(client: DesktopApiClient = defaultDesktopClient) {
    this.client = client;
    // Pre-populate cache asynchronously and merge safely without wiping local creations
    this.client.get<Invoice[]>('/invoices', []).then(invs => {
      if (invs && invs.length > 0) {
        const existingIds = new Set(this.localCache.map(i => i.id));
        const missing = invs.filter(i => !existingIds.has(i.id));
        this.localCache = [...this.localCache, ...missing];
      }
    }).catch(() => {});
  }

  async createInvoice(invoice: Invoice): Promise<Invoice> {
    this.localCache.unshift(invoice);
    return this.client.post<Invoice>('/invoices', invoice, () => invoice);
  }

  async getInvoiceById(id: string): Promise<Invoice | null> {
    const invoices = await this.client.get<Invoice[]>('/invoices', this.localCache);
    const hit = invoices.find(inv => inv.id === id);
    return hit ? { ...hit } : null;
  }

  async getInvoiceByNumber(invoiceNumber: string): Promise<Invoice | null> {
    const invoices = await this.client.get<Invoice[]>('/invoices', this.localCache);
    const hit = invoices.find(inv => inv.invoiceNumber.toLowerCase() === invoiceNumber.trim().toLowerCase());
    return hit ? { ...hit } : null;
  }

  async getDailyInvoices(storeId: string, dateIso: string): Promise<Invoice[]> {
    const targetDate = dateIso.slice(0, 10);
    const invoices = await this.client.get<Invoice[]>(
      `/invoices?storeId=${encodeURIComponent(storeId)}&date=${encodeURIComponent(targetDate)}`,
      this.localCache.filter(inv => inv.invoiceNumber.startsWith(storeId) && inv.createdAt.startsWith(targetDate))
    );
    return invoices;
  }

  async getPendingSyncInvoices(): Promise<Invoice[]> {
    const invoices = await this.client.get<Invoice[]>('/invoices', this.localCache);
    return invoices.filter(inv => !inv.isSynced);
  }

  async markInvoiceSynced(id: string): Promise<void> {
    const hit = this.localCache.find(inv => inv.id === id);
    if (hit) hit.isSynced = true;
    await this.client.patch(`/invoices/${id}/sync`, { isSynced: true });
  }

  async voidInvoice(id: string, managerId: string, reason: string): Promise<Invoice> {
    const hit = this.localCache.find(inv => inv.id === id);
    const override = {
      managerId,
      managerName: 'Authorized Store Manager',
      reason,
      timestamp: new Date().toISOString(),
    };
    if (hit) {
      hit.status = 'voided';
      hit.managerOverride = override;
    }

    return this.client.patch<Invoice>(`/invoices/${id}/void`, { managerId, reason }, () => {
      if (!hit) throw new Error('Invoice not found');
      return { ...hit };
    });
  }
}
