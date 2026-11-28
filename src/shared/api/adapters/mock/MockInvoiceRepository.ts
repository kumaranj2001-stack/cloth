import { IInvoiceRepository } from '../../contracts/IRepositories';
import { Invoice } from '../../../../entities/invoice/model/types';

export class MockInvoiceRepository implements IInvoiceRepository {
  private invoices: Invoice[] = [];

  constructor() {
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('quratech_invoices') : null;
    if (saved) {
      try {
        this.invoices = JSON.parse(saved);
      } catch {
        this.invoices = [];
      }
    }
  }

  private saveToStorage() {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem('quratech_invoices', JSON.stringify(this.invoices));
    } catch {
      // storage quota handling
    }
  }

  async createInvoice(invoice: Invoice): Promise<Invoice> {
    this.invoices.unshift(invoice);
    this.saveToStorage();
    return invoice;
  }

  async getInvoiceById(id: string): Promise<Invoice | null> {
    const hit = this.invoices.find(inv => inv.id === id);
    return hit ? { ...hit } : null;
  }

  async getInvoiceByNumber(invoiceNumber: string): Promise<Invoice | null> {
    const hit = this.invoices.find(inv => inv.invoiceNumber.toLowerCase() === invoiceNumber.trim().toLowerCase());
    return hit ? { ...hit } : null;
  }

  async getDailyInvoices(storeId: string, dateIso: string): Promise<Invoice[]> {
    const targetDate = dateIso.slice(0, 10);
    return this.invoices.filter(inv => 
      inv.invoiceNumber.startsWith(storeId) && inv.createdAt.startsWith(targetDate)
    );
  }

  async getPendingSyncInvoices(): Promise<Invoice[]> {
    return this.invoices.filter(inv => !inv.isSynced);
  }

  async markInvoiceSynced(id: string): Promise<void> {
    const hit = this.invoices.find(inv => inv.id === id);
    if (hit) {
      hit.isSynced = true;
      this.saveToStorage();
    }
  }

  async voidInvoice(id: string, managerId: string, reason: string): Promise<Invoice> {
    const hit = this.invoices.find(inv => inv.id === id);
    if (!hit) throw new Error('Invoice not found');
    hit.status = 'voided';
    hit.managerOverride = {
      managerId,
      managerName: 'Authorized Manager',
      reason,
      timestamp: new Date().toISOString(),
    };
    this.saveToStorage();
    return { ...hit };
  }
}
