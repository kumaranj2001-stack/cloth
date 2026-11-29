import {
  IInventoryRepository,
  ICustomerRepository,
  IStoreRepository,
  IAlterationRepository,
} from '../../contracts/IRepositories';
import { ApparelVariant, StockMovement } from '../../../../entities/apparel/model/types';
import { CustomerProfile, StoreProfile, UserProfile } from '../../../../entities/store/model/types';
import { StoreCreditNote } from '../../../../entities/exchange/model/types';
import { AlterationTicket } from '../../../../entities/alteration/model/types';
import {
  INITIAL_CUSTOMERS,
  INITIAL_STORE,
  INITIAL_STAFF,
  INITIAL_ALTERATIONS,
  INITIAL_CREDIT_NOTES,
  INITIAL_VARIANTS,
} from '../mock/seedData';
import { DesktopApiClient, defaultDesktopClient } from './DesktopApiClient';

export class DesktopInventoryRepository implements IInventoryRepository {
  private client: DesktopApiClient;
  private movements: StockMovement[] = [];

  constructor(client: DesktopApiClient = defaultDesktopClient) {
    this.client = client;
    this.client.get<StockMovement[]>('/stock-movements', []).then(m => {
      this.movements = m;
    }).catch(() => {});
  }

  async recordStockMovement(movement: Omit<StockMovement, 'id' | 'timestamp'>): Promise<StockMovement> {
    const fullMovement: StockMovement = {
      ...movement,
      id: `MOV-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
    };
    this.movements.unshift(fullMovement);
    return this.client.post<StockMovement>('/stock-movements', fullMovement, () => fullMovement);
  }

  async getStockMovements(variantId?: string, limit: number = 100): Promise<StockMovement[]> {
    const endpoint = variantId
      ? `/stock-movements?variantId=${encodeURIComponent(variantId)}&limit=${limit}`
      : `/stock-movements?limit=${limit}`;
    const data = await this.client.get<StockMovement[]>(endpoint, this.movements);
    return data;
  }

  async getAgingStock(daysThreshold: number): Promise<ApparelVariant[]> {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - daysThreshold);
    return INITIAL_VARIANTS.filter(v => {
      const d = v.inwardDate ? new Date(v.inwardDate) : new Date(v.updatedAt);
      return d <= cutoff && v.stockOnHand > 0;
    });
  }
}

export class DesktopCustomerRepository implements ICustomerRepository {
  private client: DesktopApiClient;
  private customers: CustomerProfile[] = [...INITIAL_CUSTOMERS];
  private creditNotes: StoreCreditNote[] = [...INITIAL_CREDIT_NOTES];

  constructor(client: DesktopApiClient = defaultDesktopClient) {
    this.client = client;
    this.client.get<CustomerProfile[]>('/customers', this.customers).then(custs => {
      if (custs && custs.length > 0) this.customers = custs;
    }).catch(() => {});
    this.client.get<StoreCreditNote[]>('/credit-notes', this.creditNotes).then(notes => {
      if (notes && notes.length > 0) this.creditNotes = notes;
    }).catch(() => {});
  }

  async getByPhone(phone: string): Promise<CustomerProfile | null> {
    const clean = phone.replace(/[^0-9]/g, '');
    const hit = this.customers.find(c => c.phone === clean);
    if (hit) return { ...hit };
    return this.client.get<CustomerProfile | null>(`/customers?phone=${clean}`, null);
  }

  async upsertCustomer(customer: CustomerProfile): Promise<CustomerProfile> {
    const idx = this.customers.findIndex(c => c.phone === customer.phone);
    if (idx >= 0) {
      this.customers[idx] = { ...this.customers[idx], ...customer };
    } else {
      this.customers.push(customer);
    }
    return this.client.post<CustomerProfile>('/customers', customer, () => customer);
  }

  async updateStoreCredit(phone: string, deltaAmount: number): Promise<number> {
    const cust = await this.getByPhone(phone);
    if (!cust) throw new Error('Customer not found');
    cust.storeCreditBalance = Math.max(0, cust.storeCreditBalance + deltaAmount);
    await this.upsertCustomer(cust);
    return cust.storeCreditBalance;
  }

  async searchCustomers(query: string): Promise<CustomerProfile[]> {
    const q = query.trim().toLowerCase();
    if (!q) return this.customers.slice(0, 10);
    return this.customers.filter(c => c.name.toLowerCase().includes(q) || c.phone.includes(q));
  }

  async getCreditNote(code: string): Promise<StoreCreditNote | null> {
    const normalized = code.trim().toUpperCase();
    const hit = this.creditNotes.find(n => n.code.toUpperCase() === normalized);
    if (hit) return { ...hit };
    return this.client.get<StoreCreditNote | null>(`/credit-notes?code=${encodeURIComponent(normalized)}`, null);
  }

  async createCreditNote(creditNote: StoreCreditNote): Promise<StoreCreditNote> {
    this.creditNotes.unshift(creditNote);
    return this.client.post<StoreCreditNote>('/credit-notes', creditNote, () => creditNote);
  }

  async redeemCreditNote(code: string, amount: number): Promise<boolean> {
    const note = await this.getCreditNote(code);
    if (!note || note.isRedeemed || note.remainingBalance < amount) return false;

    note.remainingBalance -= amount;
    if (note.remainingBalance <= 0) {
      note.isRedeemed = true;
    }
    await this.client.patch(`/credit-notes/${code}/redeem`, { amount });
    return true;
  }
}

export class DesktopStoreRepository implements IStoreRepository {
  private store: StoreProfile = { ...INITIAL_STORE };
  private staff: UserProfile[] = [...INITIAL_STAFF];

  async getStoreProfile(_storeId: string): Promise<StoreProfile> {
    return { ...this.store };
  }

  async updateStoreProfile(profile: Partial<StoreProfile>): Promise<StoreProfile> {
    this.store = { ...this.store, ...profile };
    return { ...this.store };
  }

  async getUserByPin(pin: string): Promise<UserProfile | null> {
    const targetHash =
      pin === '1234'
        ? 'hash-arjun-1234'
        : pin === '9999'
        ? 'hash-priya-9999'
        : pin === '4321'
        ? 'hash-rahul-4321'
        : null;

    if (!targetHash) return null;
    const user = this.staff.find(u => u.pinHash === targetHash);
    return user ? { ...user } : null;
  }

  async getAllStaff(): Promise<UserProfile[]> {
    return [...this.staff];
  }
}

export class DesktopAlterationRepository implements IAlterationRepository {
  private client: DesktopApiClient;
  private tickets: AlterationTicket[] = [...INITIAL_ALTERATIONS];

  constructor(client: DesktopApiClient = defaultDesktopClient) {
    this.client = client;
    this.client.get<AlterationTicket[]>('/alterations', this.tickets).then(t => {
      if (t && t.length > 0) this.tickets = t;
    }).catch(() => {});
  }

  async createTicket(ticket: Omit<AlterationTicket, 'id' | 'createdAt' | 'updatedAt'>): Promise<AlterationTicket> {
    const fullTicket: AlterationTicket = {
      ...ticket,
      id: `ALT-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.tickets.unshift(fullTicket);
    return this.client.post<AlterationTicket>('/alterations', fullTicket, () => fullTicket);
  }

  async getTicketById(id: string): Promise<AlterationTicket | null> {
    const hit = this.tickets.find(t => t.id === id || t.ticketNumber === id);
    return hit ? { ...hit } : null;
  }

  async getAllTickets(status?: string): Promise<AlterationTicket[]> {
    const endpoint = status && status !== 'all' ? `/alterations?status=${encodeURIComponent(status)}` : '/alterations';
    const tickets = await this.client.get<AlterationTicket[]>(endpoint, this.tickets);
    return tickets;
  }

  async updateStatus(id: string, status: AlterationTicket['status']): Promise<AlterationTicket> {
    const hit = this.tickets.find(t => t.id === id);
    if (!hit) throw new Error('Alteration ticket not found');
    hit.status = status;
    hit.updatedAt = new Date().toISOString();
    return this.client.patch<AlterationTicket>(`/alterations/${id}`, { status }, () => hit);
  }

  async markWhatsAppNotified(id: string): Promise<void> {
    const hit = this.tickets.find(t => t.id === id);
    if (hit) {
      hit.notifiedAt = new Date().toISOString();
    }
    await this.client.patch(`/alterations/${id}`, { notifiedAt: new Date().toISOString() });
  }
}
