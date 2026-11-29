import { describe, it, expect, beforeEach } from 'vitest';
import { DesktopInvoiceRepository } from '../DesktopInvoiceRepository';
import { DesktopVariantRepository } from '../DesktopVariantRepository';
import { DesktopCustomerRepository } from '../DesktopOtherRepositories';
import { DesktopApiClient } from '../DesktopApiClient';
import { Invoice } from '../../../../../entities/invoice/model/types';

describe('Desktop Repository Adapters', () => {
  let mockClient: DesktopApiClient;

  beforeEach(() => {
    mockClient = new DesktopApiClient('http://localhost:3001/api');
  });

  it('creates an invoice and maintains cached state when offline', async () => {
    const invoiceRepo = new DesktopInvoiceRepository(mockClient);
    const newInvoice: Invoice = {
      id: 'INV-TEST-001',
      invoiceNumber: 'STR-001-20260228-001',
      counterId: 'C1',
      items: [],
      subtotal: 2500,
      itemDiscountsTotal: 0,
      billDiscount: null,
      taxableAmount: 2232.14,
      cgstTotal: 133.93,
      sgstTotal: 133.93,
      igstTotal: 0,
      totalTax: 267.86,
      roundOff: 0,
      grandTotal: 2500,
      payments: [
        {
          method: 'CASH',
          amount: 2500,
        },
      ],
      status: 'completed',
      cashierId: 'usr-1',
      cashierName: 'Cashier Test',
      isSynced: false,
      createdAt: '2026-02-28T10:00:00.000Z',
    };

    const created = await invoiceRepo.createInvoice(newInvoice);
    expect(created.id).toBe('INV-TEST-001');

    const retrieved = await invoiceRepo.getInvoiceById('INV-TEST-001');
    expect(retrieved?.invoiceNumber).toBe('STR-001-20260228-001');

    const byNumber = await invoiceRepo.getInvoiceByNumber('STR-001-20260228-001');
    expect(byNumber?.id).toBe('INV-TEST-001');
  });

  it('looks up variants by QR code and SKU with O(1) in-memory indexing', async () => {
    const variantRepo = new DesktopVariantRepository(mockClient);

    const hitByQr = await variantRepo.lookupByQrCode('QT1:STR88:V88101');
    expect(hitByQr).not.toBeNull();
    expect(hitByQr?.sku).toBe('OXF-SLM-BLU-S');

    const hitBySku = await variantRepo.lookupBySku('OXF-SLM-BLU-M');
    expect(hitBySku).not.toBeNull();
    expect(hitBySku?.brand).toBe('Louis Philippe');

    const miss = await variantRepo.lookupByQrCode('NON-EXISTENT-TAG');
    expect(miss).toBeNull();
  });

  it('manages customer records and store credit balance', async () => {
    const custRepo = new DesktopCustomerRepository(mockClient);
    const customer = await custRepo.upsertCustomer({
      name: 'Priya Sharma',
      phone: '9840999999',
      storeCreditBalance: 500,
      loyaltyPoints: 100,
      lifetimeSpend: 15000,
      lastVisit: new Date().toISOString(),
      visitCount: 3,
    });

    expect(customer.name).toBe('Priya Sharma');

    const retrieved = await custRepo.getByPhone('9840999999');
    expect(retrieved?.name).toBe('Priya Sharma');

    const newCredit = await custRepo.updateStoreCredit('9840999999', 250);
    expect(newCredit).toBe(750);
  });
});
