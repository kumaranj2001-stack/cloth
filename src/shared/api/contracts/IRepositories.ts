import { ApparelVariant, StockMovement } from '../../../entities/apparel/model/types';
import { Invoice } from '../../../entities/invoice/model/types';
import { CustomerProfile, StoreProfile, UserProfile } from '../../../entities/store/model/types';
import { GarmentExchange, StoreCreditNote } from '../../../entities/exchange/model/types';
import { AlterationTicket } from '../../../entities/alteration/model/types';

export interface IVariantRepository {
  lookupByQrCode(qrCode: string): Promise<ApparelVariant | null>;
  lookupBySku(sku: string): Promise<ApparelVariant | null>;
  searchVariants(query: string): Promise<ApparelVariant[]>;
  getAllVariants(): Promise<ApparelVariant[]>;
  getDeltaVariants(lastSyncTimestamp: string): Promise<ApparelVariant[]>;
  updateStockOnHand(variantId: string, quantityDelta: number): Promise<number>;
  upsertVariant(variant: ApparelVariant): Promise<void>;
  bulkUpsertVariants(variants: ApparelVariant[]): Promise<void>;
}

export interface IInvoiceRepository {
  createInvoice(invoice: Invoice): Promise<Invoice>;
  getInvoiceById(id: string): Promise<Invoice | null>;
  getInvoiceByNumber(invoiceNumber: string): Promise<Invoice | null>;
  getDailyInvoices(storeId: string, dateIso: string): Promise<Invoice[]>;
  getPendingSyncInvoices(): Promise<Invoice[]>;
  markInvoiceSynced(id: string): Promise<void>;
  voidInvoice(id: string, managerId: string, reason: string): Promise<Invoice>;
}

export interface IInventoryRepository {
  recordStockMovement(movement: Omit<StockMovement, 'id' | 'timestamp'>): Promise<StockMovement>;
  getStockMovements(variantId?: string, limit?: number): Promise<StockMovement[]>;
  getAgingStock(daysThreshold: number): Promise<ApparelVariant[]>;
}

export interface ICustomerRepository {
  getByPhone(phone: string): Promise<CustomerProfile | null>;
  upsertCustomer(customer: CustomerProfile): Promise<CustomerProfile>;
  updateStoreCredit(phone: string, deltaAmount: number): Promise<number>;
  searchCustomers(query: string): Promise<CustomerProfile[]>;
  getCreditNote(code: string): Promise<StoreCreditNote | null>;
  createCreditNote(creditNote: StoreCreditNote): Promise<StoreCreditNote>;
  redeemCreditNote(code: string, amount: number): Promise<boolean>;
}

export interface IStoreRepository {
  getStoreProfile(storeId: string): Promise<StoreProfile>;
  updateStoreProfile(profile: Partial<StoreProfile>): Promise<StoreProfile>;
  getUserByPin(pin: string): Promise<UserProfile | null>;
  getAllStaff(): Promise<UserProfile[]>;
}

export interface IAlterationRepository {
  createTicket(ticket: Omit<AlterationTicket, 'id' | 'createdAt' | 'updatedAt'>): Promise<AlterationTicket>;
  getTicketById(id: string): Promise<AlterationTicket | null>;
  getAllTickets(status?: string): Promise<AlterationTicket[]>;
  updateStatus(id: string, status: AlterationTicket['status']): Promise<AlterationTicket>;
  markWhatsAppNotified(id: string): Promise<void>;
}
