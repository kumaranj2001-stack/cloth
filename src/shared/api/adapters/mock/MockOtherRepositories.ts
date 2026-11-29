import { IInventoryRepository, ICustomerRepository, IStoreRepository, IAlterationRepository } from '../../contracts/IRepositories';
import { ApparelVariant, StockMovement } from '../../../../entities/apparel/model/types';
import { CustomerProfile, StoreProfile, UserProfile } from '../../../../entities/store/model/types';
import { StoreCreditNote } from '../../../../entities/exchange/model/types';
import { AlterationTicket } from '../../../../entities/alteration/model/types';
import { INITIAL_CUSTOMERS, INITIAL_STORE, INITIAL_STAFF, INITIAL_ALTERATIONS, INITIAL_CREDIT_NOTES, INITIAL_VARIANTS } from './seedData';
import { safeStorage } from '../../../lib/safeStorage';

export class MockInventoryRepository implements IInventoryRepository {
  private movements: StockMovement[] = [];

  constructor() {
    const saved = safeStorage.getItem('quratech_stock_movements');
    if (saved) {
      try {
        this.movements = JSON.parse(saved);
      } catch {
        this.movements = [];
      }
    }
  }

  private save() {
    safeStorage.setItem('quratech_stock_movements', JSON.stringify(this.movements));
  }

  async recordStockMovement(movement: Omit<StockMovement, 'id' | 'timestamp'>): Promise<StockMovement> {
    const fullMovement: StockMovement = {
      ...movement,
      id: `MOV-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
    };
    this.movements.unshift(fullMovement);
    this.save();
    return fullMovement;
  }

  async getStockMovements(variantId?: string, limit: number = 100): Promise<StockMovement[]> {
    if (variantId) {
      return this.movements.filter(m => m.variantId === variantId).slice(0, limit);
    }
    return this.movements.slice(0, limit);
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

export class MockCustomerRepository implements ICustomerRepository {
  private customers: CustomerProfile[];
  private creditNotes: StoreCreditNote[];

  constructor() {
    let parsedCust: CustomerProfile[] | null = null;
    let parsedNotes: StoreCreditNote[] | null = null;
    try {
      const savedCust = safeStorage.getItem('quratech_customers');
      if (savedCust) parsedCust = JSON.parse(savedCust);
    } catch {
      parsedCust = null;
    }
    try {
      const savedNotes = safeStorage.getItem('quratech_credit_notes');
      if (savedNotes) parsedNotes = JSON.parse(savedNotes);
    } catch {
      parsedNotes = null;
    }
    this.customers = parsedCust || [...INITIAL_CUSTOMERS];
    this.creditNotes = parsedNotes || [...INITIAL_CREDIT_NOTES];
  }

  private save() {
    safeStorage.setItem('quratech_customers', JSON.stringify(this.customers));
    safeStorage.setItem('quratech_credit_notes', JSON.stringify(this.creditNotes));
  }

  async getByPhone(phone: string): Promise<CustomerProfile | null> {
    const clean = phone.replace(/[^0-9]/g, '');
    const hit = this.customers.find(c => c.phone === clean);
    return hit ? { ...hit } : null;
  }

  async upsertCustomer(customer: CustomerProfile): Promise<CustomerProfile> {
    const idx = this.customers.findIndex(c => c.phone === customer.phone);
    if (idx >= 0) {
      this.customers[idx] = customer;
    } else {
      this.customers.push(customer);
    }
    this.save();
    return customer;
  }

  async updateStoreCredit(phone: string, deltaAmount: number): Promise<number> {
    const customer = await this.getByPhone(phone);
    if (!customer) throw new Error('Customer not found');
    customer.storeCreditBalance = Math.max(0, customer.storeCreditBalance + deltaAmount);
    await this.upsertCustomer(customer);
    return customer.storeCreditBalance;
  }

  async searchCustomers(query: string): Promise<CustomerProfile[]> {
    const q = query.trim().toLowerCase();
    if (!q) return this.customers.slice(0, 10);
    return this.customers.filter(c => c.phone.includes(q) || c.name.toLowerCase().includes(q));
  }

  async getCreditNote(code: string): Promise<StoreCreditNote | null> {
    const hit = this.creditNotes.find(cn => cn.code.toUpperCase() === code.trim().toUpperCase());
    return hit ? { ...hit } : null;
  }

  async createCreditNote(creditNote: StoreCreditNote): Promise<StoreCreditNote> {
    this.creditNotes.unshift(creditNote);
    this.save();
    return creditNote;
  }

  async redeemCreditNote(code: string, amount: number): Promise<boolean> {
    const hit = this.creditNotes.find(cn => cn.code.toUpperCase() === code.trim().toUpperCase());
    if (!hit || hit.isRedeemed || hit.remainingBalance < amount) return false;
    hit.remainingBalance -= amount;
    if (hit.remainingBalance <= 0) {
      hit.isRedeemed = true;
    }
    this.save();
    return true;
  }
}

export class MockStoreRepository implements IStoreRepository {
  private store: StoreProfile = { ...INITIAL_STORE };
  private staff: UserProfile[] = [...INITIAL_STAFF];

  async getStoreProfile(_storeId: string): Promise<StoreProfile> {
    return { ...this.store };
  }

  async updateStoreProfile(profile: Partial<StoreProfile>): Promise<StoreProfile> {
    this.store = { ...this.store, ...profile, updatedAt: new Date().toISOString() };
    return { ...this.store };
  }

  async getUserByPin(pin: string): Promise<UserProfile | null> {
    // Quick SHA-256 equivalent matching for demo or standard hashes
    const pinHashes: Record<string, string> = {
      '9999': '3acb584984f88126786c2e82f5044439c2c62c3e414c552093be818eecf9c2d7', // owner
      '1234': '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4', // manager
      '0000': '9af15b336e6a9619928537df30b2e6a2376569fcf9d7e773eccede65606529a0', // cashier
      '1111': '0ffe1abd1a08215353c233d6e009613e95eec4253832a761af28ff37ac5ab67e', // inventory clerk
    };

    const targetHash = pinHashes[pin];
    if (!targetHash) return null;

    const user = this.staff.find(u => u.pinHash === targetHash);
    return user ? { ...user } : null;
  }

  async getAllStaff(): Promise<UserProfile[]> {
    return [...this.staff];
  }
}

export class MockAlterationRepository implements IAlterationRepository {
  private tickets: AlterationTicket[];

  constructor() {
    let parsedTickets: AlterationTicket[] | null = null;
    try {
      const saved = safeStorage.getItem('quratech_alterations');
      if (saved) parsedTickets = JSON.parse(saved);
    } catch {
      parsedTickets = null;
    }
    this.tickets = parsedTickets || [...INITIAL_ALTERATIONS];
  }

  private save() {
    safeStorage.setItem('quratech_alterations', JSON.stringify(this.tickets));
  }

  async createTicket(ticket: Omit<AlterationTicket, 'id' | 'createdAt' | 'updatedAt'>): Promise<AlterationTicket> {
    const fullTicket: AlterationTicket = {
      ...ticket,
      id: `ALT-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.tickets.unshift(fullTicket);
    this.save();
    return fullTicket;
  }

  async getTicketById(id: string): Promise<AlterationTicket | null> {
    const hit = this.tickets.find(t => t.id === id || t.ticketNumber === id);
    return hit ? { ...hit } : null;
  }

  async getAllTickets(status?: string): Promise<AlterationTicket[]> {
    if (status && status !== 'all') {
      return this.tickets.filter(t => t.status === status);
    }
    return [...this.tickets];
  }

  async updateStatus(id: string, status: AlterationTicket['status']): Promise<AlterationTicket> {
    const hit = this.tickets.find(t => t.id === id);
    if (!hit) throw new Error('Alteration ticket not found');
    hit.status = status;
    hit.updatedAt = new Date().toISOString();
    this.save();
    return { ...hit };
  }

  async markWhatsAppNotified(id: string): Promise<void> {
    const hit = this.tickets.find(t => t.id === id);
    if (hit) {
      hit.notifiedAt = new Date().toISOString();
      this.save();
    }
  }
}
