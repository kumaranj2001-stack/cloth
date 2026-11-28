export type AlterationStatus = 'pending' | 'in_progress' | 'ready' | 'delivered';

export interface AlterationTicket {
  id: string;
  ticketNumber: string; // Format: ALT-STR88-00128
  invoiceId: string;
  invoiceNumber: string;
  customerName: string;
  customerPhone: string;
  garmentDescription: string; // e.g. "Raymond Oxford Blue Shirt (Size L)"
  tailoringInstructions: string; // e.g. "Shorten sleeves by 1 inch; take in waist 1.5 inches"
  assignedTailor: string; // e.g. "Master Ramesh", "Tailor Salim"
  promisedDueDate: string; // ISO date
  status: AlterationStatus;
  createdAt: string;
  updatedAt: string;
  notifiedAt?: string; // WhatsApp notification timestamp
}
