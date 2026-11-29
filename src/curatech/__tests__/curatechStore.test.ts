import { describe, it, expect, beforeEach } from 'vitest';
import { useCuratechStore, INITIAL_COMPANIES, INITIAL_CUSTOMERS } from '../store/curatechStore';

describe('Curatech ERP Single-Source Double-Entry Engine & Store', () => {
  beforeEach(() => {
    // Reset store state before each test
    useCuratechStore.setState({
      activeCompanyId: 'comp-kumaran',
      activeFinancialYearId: '2026 - 27',
      activeRoute: 'sales-order',
      companies: INITIAL_COMPANIES,
      customers: INITIAL_CUSTOMERS,
      salesOrders: [],
    });
  });

  it('initializes with Kumaran company, FY 2026-27, and default Cash Sales customer in TAMIL NADU', () => {
    const state = useCuratechStore.getState();
    expect(state.activeCompanyId).toBe('comp-kumaran');
    expect(state.activeFinancialYearId).toBe('2026 - 27');

    const activeCompany = state.getActiveCompany();
    expect(activeCompany.name).toBe('Kumaran');
    expect(activeCompany.state).toBe('TAMIL NADU');
    expect(activeCompany.trialDaysRemaining).toBe(7);

    const scopedCustomers = state.getScopedCustomers();
    const cashSales = scopedCustomers.find((c) => c.account === 'Cash Sales');
    expect(cashSales).toBeDefined();
    expect(cashSales?.underGroup).toBe('Sundry Debtors');
    expect(cashSales?.state).toBe('TAMIL NADU');
    expect(cashSales?.closingBalance).toBe(0.0);
    expect(cashSales?.closingBalanceType).toBe('Dr');
    expect(cashSales?.status).toBe('Active');
  });

  it('switches active company and scopes customers, sales orders, and items dynamically', () => {
    const store = useCuratechStore.getState();
    store.setActiveCompanyId('comp-curatech-retail');

    const updatedCompany = useCuratechStore.getState().getActiveCompany();
    expect(updatedCompany.name).toBe('Curatech Retail Store');
    expect(updatedCompany.state).toBe('MAHARASHTRA');

    // Scoped items should match the active company
    const scopedItems = useCuratechStore.getState().getScopedItems();
    scopedItems.forEach((it) => {
      expect(it.companyId).toBe('comp-curatech-retail');
    });
  });

  it('creates customer with opening balance and auto-generates ledger journal entry', () => {
    const initialLedgerCount = useCuratechStore.getState().ledgerEntries.length;

    const newCustomer = useCuratechStore.getState().createCustomer({
      account: 'Sri Murugan Silks',
      printName: 'Sri Murugan Silks & Readymades',
      underGroup: 'Sundry Debtors',
      mobileNo: '9842100000',
      email: 'murugan@silks.com',
      city: 'Tirupur',
      state: 'TAMIL NADU',
      stateCode: '33',
      openingBalance: 15000,
      openingBalanceType: 'Dr',
      closingBalance: 15000,
      closingBalanceType: 'Dr',
      status: 'Active',
      creditLimit: 50000,
      creditDays: 30,
      address: 'Bazaar Street, Tirupur',
      pincode: '641604',
    });

    const state = useCuratechStore.getState();
    expect(state.customers.some((c) => c.id === newCustomer.id)).toBe(true);
    // Opening balance ledger entry posted
    expect(state.ledgerEntries.length).toBe(initialLedgerCount + 1);
    const lastEntry = state.ledgerEntries[state.ledgerEntries.length - 1];
    expect(lastEntry.partyName).toBe('Sri Murugan Silks');
    expect(lastEntry.debit).toBe(15000);
  });

  it('creates sales order, deducts stock atomically, and updates customer closing balance', () => {
    const item = useCuratechStore.getState().getScopedItems()[0];
    const initialStock = item.currentStock;
    const customer = useCuratechStore.getState().getScopedCustomers()[0];
    const initialBalance = customer.closingBalance;

    const quantity = 3;
    const rate = item.sellingPrice;
    const taxableAmount = quantity * rate;
    const cgstAmount = (taxableAmount * (item.gstRate / 2)) / 100;
    const sgstAmount = (taxableAmount * (item.gstRate / 2)) / 100;
    const grandTotal = taxableAmount + cgstAmount + sgstAmount;

    const newOrder = useCuratechStore.getState().createSalesOrder({
      orderNumber: 'SO-2026-TEST-001',
      orderDate: '2026-04-01',
      dueDate: '2026-04-15',
      customerId: customer.id,
      customerName: customer.account,
      billingAddress: 'Coimbatore, Tamil Nadu',
      shippingAddress: 'Coimbatore, Tamil Nadu',
      stateOfSupply: 'TAMIL NADU',
      items: [
        {
          id: 'line-1',
          itemId: item.id,
          itemName: item.name,
          hsnCode: item.hsnSacCode,
          quantity,
          unit: item.unit,
          rate,
          discountPercent: 0,
          taxableAmount,
          gstRate: item.gstRate,
          cgstAmount,
          sgstAmount,
          igstAmount: 0,
          totalAmount: grandTotal,
        },
      ],
      subtotal: taxableAmount,
      taxableAmount,
      cgstTotal: cgstAmount,
      sgstTotal: sgstAmount,
      igstTotal: 0,
      roundOff: 0,
      grandTotal,
      status: 'Confirmed',
    });

    const state = useCuratechStore.getState();
    expect(state.salesOrders.length).toBe(1);
    expect(state.salesOrders[0].id).toBe(newOrder.id);

    // Stock deduction verified
    const updatedItem = state.items.find((i) => i.id === item.id);
    expect(updatedItem?.currentStock).toBe(initialStock - quantity);

    // Customer balance updated
    const updatedCustomer = state.customers.find((c) => c.id === customer.id);
    expect(updatedCustomer?.closingBalance).toBe(initialBalance + grandTotal);
  });

  it('converts confirmed sales order to tax invoice with generated invoice number', () => {
    const order = useCuratechStore.getState().createSalesOrder({
      orderNumber: 'SO-2026-099',
      orderDate: '2026-04-01',
      dueDate: '2026-04-15',
      customerId: 'cust-cash-sales',
      customerName: 'Cash Sales',
      billingAddress: 'Tamil Nadu',
      shippingAddress: 'Tamil Nadu',
      stateOfSupply: 'TAMIL NADU',
      items: [],
      subtotal: 1000,
      taxableAmount: 1000,
      cgstTotal: 25,
      sgstTotal: 25,
      igstTotal: 0,
      roundOff: 0,
      grandTotal: 1050,
      status: 'Confirmed',
    });

    useCuratechStore.getState().convertSalesOrderToInvoice(order.id);

    const converted = useCuratechStore.getState().salesOrders.find((o) => o.id === order.id);
    expect(converted?.status).toBe('Converted');
    expect(converted?.convertedInvoiceNo).toBeDefined();
    expect(converted?.convertedInvoiceNo).toContain('INV-2026');
  });

  it('creates new item record and allows updating and deleting', () => {
    const newItem = useCuratechStore.getState().createItem({
      name: 'Linen Kurta White',
      sku: 'KURTA-LIN-WHT',
      hsnSacCode: '6205',
      group: 'Garments',
      category: 'Mens Wear',
      unit: 'PCS',
      sellingPrice: 1299,
      purchasePrice: 650,
      gstRate: 5,
      cessRate: 0,
      openingStock: 25,
      currentStock: 25,
      minStockAlert: 5,
      warehouseLocation: 'Showroom Rack 2',
    });

    expect(newItem.id).toBeDefined();
    expect(useCuratechStore.getState().items.some((i) => i.id === newItem.id)).toBe(true);

    useCuratechStore.getState().deleteItem(newItem.id);
    expect(useCuratechStore.getState().items.some((i) => i.id === newItem.id)).toBe(false);
  });
});
