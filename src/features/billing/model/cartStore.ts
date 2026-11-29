import { create } from 'zustand';
import { ApparelVariant, ApparelSize } from '../../../entities/apparel/model/types';
import { InvoiceItem, ParkedBill } from '../../../entities/invoice/model/types';
import { CustomerProfile } from '../../../entities/store/model/types';
import { calculateLineItemGST, calculateInvoiceTotals, InvoiceTotals } from '../../../shared/lib/gstMath';

export interface AddItemOptions {
  quantity?: number;
  unitPrice?: number;
  appliedGSTRate?: number;
  size?: ApparelSize;
  mrp?: number;
}

interface CartState {
  items: InvoiceItem[];
  customer: CustomerProfile | null;
  buyerGstin: string | null;
  buyerStateCode: string | null;
  billDiscount: {
    type: 'percent' | 'fixed';
    value: number;
    amount: number;
  } | null;
  parkedBills: ParkedBill[];
  selectedItemIndex: number;
  lastAddedVariantId: string | null;
  storeStateCode: string;

  // Actions
  setStoreStateCode: (code: string) => void;
  addItem: (variant: ApparelVariant, options?: AddItemOptions) => void;
  updateQuantity: (index: number, quantity: number) => void;
  updateLineDiscount: (index: number, discountAmount: number, discountPercent: number) => void;
  removeItem: (index: number) => void;
  setCustomer: (customer: CustomerProfile | null) => void;
  setBuyerGstin: (gstin: string | null, buyerStateCode: string | null) => void;
  setBillDiscount: (discount: { type: 'percent' | 'fixed'; value: number } | null) => void;
  setSelectedIndex: (index: number) => void;
  clearCart: () => void;
  parkActiveBill: (note?: string) => boolean;
  resumeParkedBill: (parkedId: string) => void;
  discardParkedBill: (parkedId: string) => void;
  getTotals: () => InvoiceTotals;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  customer: null,
  buyerGstin: null,
  buyerStateCode: null,
  billDiscount: null,
  parkedBills: [],
  selectedItemIndex: 0,
  lastAddedVariantId: null,
  storeStateCode: '27', // Default Maharashtra

  setStoreStateCode: (code: string) => set({ storeStateCode: code }),

  addItem: (variant: ApparelVariant, options?: AddItemOptions) => {
    const { items, storeStateCode, buyerStateCode } = get();
    
    // If a custom size was specified that differs from the variant size, adjust variant identity
    const effectiveVariant: ApparelVariant = options?.size && options.size !== variant.size
      ? {
          ...variant,
          id: `${variant.id}-${options.size}`,
          sku: variant.sku.replace(/-[A-Z0-9]+$/, `-${options.size}`),
          size: options.size,
        }
      : variant;

    const addQty = options?.quantity && options.quantity > 0 ? options.quantity : 1;
    const unitPrice = options?.unitPrice !== undefined && options.unitPrice >= 0
      ? options.unitPrice
      : variant.baseSellingPrice;
    const mrp = options?.mrp !== undefined && options.mrp >= 0 ? options.mrp : variant.mrp;
    const customGstRate = options?.appliedGSTRate;

    const existingIndex = items.findIndex(item => item.variant.id === effectiveVariant.id);

    if (existingIndex >= 0) {
      // Increment quantity
      const existing = items[existingIndex];
      const newQty = existing.quantity + addQty;
      const rateToUse = options?.unitPrice !== undefined ? unitPrice : existing.unitSellingPrice;
      const gstRateToUse = customGstRate !== undefined ? customGstRate : existing.appliedGSTRate;

      const gst = calculateLineItemGST(
        rateToUse,
        newQty,
        existing.discountAmount,
        storeStateCode,
        buyerStateCode || storeStateCode,
        true,
        gstRateToUse
      );

      const updatedItems = [...items];
      updatedItems[existingIndex] = {
        ...existing,
        unitSellingPrice: rateToUse,
        quantity: newQty,
        effectiveNetPricePerPiece: gst.effectiveNetPricePerPiece,
        appliedGSTRate: gst.appliedRate,
        taxableValue: gst.taxableValue,
        cgst: gst.cgst,
        sgst: gst.sgst,
        igst: gst.igst,
        totalTax: gst.totalTax,
        lineTotal: gst.lineTotal,
      };

      set({
        items: updatedItems,
        selectedItemIndex: existingIndex,
        lastAddedVariantId: effectiveVariant.id,
      });
    } else {
      // Prepend new item to active cart
      const gst = calculateLineItemGST(
        unitPrice,
        addQty,
        0,
        storeStateCode,
        buyerStateCode || storeStateCode,
        true,
        customGstRate
      );

      const newItem: InvoiceItem = {
        id: `ITEM-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        variant: effectiveVariant,
        quantity: addQty,
        mrp,
        unitSellingPrice: unitPrice,
        discountAmount: 0,
        discountPercent: 0,
        effectiveNetPricePerPiece: gst.effectiveNetPricePerPiece,
        appliedGSTRate: gst.appliedRate,
        taxableValue: gst.taxableValue,
        cgst: gst.cgst,
        sgst: gst.sgst,
        igst: gst.igst,
        totalTax: gst.totalTax,
        lineTotal: gst.lineTotal,
      };

      set({
        items: [newItem, ...items],
        selectedItemIndex: 0,
        lastAddedVariantId: effectiveVariant.id,
      });
    }

    // Reset flash marker after 700ms
    setTimeout(() => {
      if (get().lastAddedVariantId === effectiveVariant.id) {
        set({ lastAddedVariantId: null });
      }
    }, 700);
  },

  updateQuantity: (index: number, quantity: number) => {
    const { items, storeStateCode, buyerStateCode } = get();
    if (index < 0 || index >= items.length) return;

    if (quantity <= 0) {
      get().removeItem(index);
      return;
    }

    const current = items[index];
    const gst = calculateLineItemGST(
      current.unitSellingPrice,
      quantity,
      current.discountAmount,
      storeStateCode,
      buyerStateCode || storeStateCode,
      true
    );

    const updated = [...items];
    updated[index] = {
      ...current,
      quantity,
      effectiveNetPricePerPiece: gst.effectiveNetPricePerPiece,
      appliedGSTRate: gst.appliedRate,
      taxableValue: gst.taxableValue,
      cgst: gst.cgst,
      sgst: gst.sgst,
      igst: gst.igst,
      totalTax: gst.totalTax,
      lineTotal: gst.lineTotal,
    };

    set({ items: updated });
  },

  updateLineDiscount: (index: number, discountAmount: number, discountPercent: number) => {
    const { items, storeStateCode, buyerStateCode } = get();
    if (index < 0 || index >= items.length) return;

    const current = items[index];
    const gst = calculateLineItemGST(
      current.unitSellingPrice,
      current.quantity,
      discountAmount,
      storeStateCode,
      buyerStateCode || storeStateCode,
      true
    );

    const updated = [...items];
    updated[index] = {
      ...current,
      discountAmount,
      discountPercent,
      effectiveNetPricePerPiece: gst.effectiveNetPricePerPiece,
      appliedGSTRate: gst.appliedRate,
      taxableValue: gst.taxableValue,
      cgst: gst.cgst,
      sgst: gst.sgst,
      igst: gst.igst,
      totalTax: gst.totalTax,
      lineTotal: gst.lineTotal,
    };

    set({ items: updated });
  },

  removeItem: (index: number) => {
    const { items, selectedItemIndex } = get();
    const updated = items.filter((_, i) => i !== index);
    const nextIndex = Math.max(0, Math.min(selectedItemIndex, updated.length - 1));
    set({ items: updated, selectedItemIndex: nextIndex });
  },

  setCustomer: (customer: CustomerProfile | null) => {
    set({
      customer,
      buyerGstin: customer?.gstin || null,
      buyerStateCode: customer?.gstin ? customer.gstin.slice(0, 2) : null,
    });
  },

  setBuyerGstin: (gstin: string | null, buyerStateCode: string | null) => {
    set({ buyerGstin: gstin, buyerStateCode });
  },

  setBillDiscount: (discount: { type: 'percent' | 'fixed'; value: number } | null) => {
    if (!discount) {
      set({ billDiscount: null });
      return;
    }
    const totals = get().getTotals();
    const discountAmount = discount.type === 'percent'
      ? (totals.subtotal * discount.value) / 100
      : Math.min(discount.value, totals.subtotal);

    set({
      billDiscount: {
        type: discount.type,
        value: discount.value,
        amount: Math.round(discountAmount * 100) / 100,
      },
    });
  },

  setSelectedIndex: (index: number) => {
    set({ selectedItemIndex: index });
  },

  clearCart: () => {
    set({
      items: [],
      customer: null,
      buyerGstin: null,
      buyerStateCode: null,
      billDiscount: null,
      selectedItemIndex: 0,
      lastAddedVariantId: null,
    });
  },

  parkActiveBill: (note: string = 'Held counter bill') => {
    const { items, customer, billDiscount, parkedBills } = get();
    if (items.length === 0) return false;
    if (parkedBills.length >= 5) {
      return false; // Maximum 5 parked bills
    }

    const newParked: ParkedBill = {
      id: `PARK-${Date.now()}`,
      parkedAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      note: `${note} (${items.length} items)`,
      items: [...items],
      customerPhone: customer?.phone,
      customerName: customer?.name,
      billDiscount,
    };

    set({
      parkedBills: [newParked, ...parkedBills],
      items: [],
      customer: null,
      buyerGstin: null,
      buyerStateCode: null,
      billDiscount: null,
      selectedItemIndex: 0,
    });

    return true;
  },

  resumeParkedBill: (parkedId: string) => {
    const { parkedBills } = get();
    const hit = parkedBills.find(p => p.id === parkedId);
    if (!hit) return;

    set({
      items: [...hit.items],
      billDiscount: hit.billDiscount,
      parkedBills: parkedBills.filter(p => p.id !== parkedId),
      selectedItemIndex: 0,
    });
  },

  discardParkedBill: (parkedId: string) => {
    set(state => ({
      parkedBills: state.parkedBills.filter(p => p.id !== parkedId),
    }));
  },

  getTotals: () => {
    const { items, billDiscount, storeStateCode, buyerStateCode } = get();
    return calculateInvoiceTotals(
      items.map(it => ({
        unitSellingPrice: it.unitSellingPrice,
        quantity: it.quantity,
        discountAmount: it.discountAmount,
      })),
      billDiscount ? { type: billDiscount.type, value: billDiscount.value } : null,
      storeStateCode,
      buyerStateCode || storeStateCode
    );
  },
}));
