import React, { useState, useEffect } from 'react';
import { Scissors, X, Plus, CheckCircle, MessageSquare, Clock, User } from 'lucide-react';
import { useRepositories } from '../../../shared/api/RepositoryContext';
import { AlterationTicket, AlterationStatus } from '../../../entities/alteration/model/types';
import { StoreProfile } from '../../../entities/store/model/types';

interface AlterationModalProps {
  isOpen: boolean;
  onClose: () => void;
  store: StoreProfile;
}

export const AlterationModal: React.FC<AlterationModalProps> = ({
  isOpen,
  onClose,
  store,
}) => {
  const { alterationRepo } = useRepositories();
  const [tickets, setTickets] = useState<AlterationTicket[]>([]);
  const [activeTab, setActiveTab] = useState<'board' | 'create'>('board');

  // Form State
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [garmentDescription, setGarmentDescription] = useState('');
  const [tailoringInstructions, setTailoringInstructions] = useState('');
  const [assignedTailor, setAssignedTailor] = useState('Master Ramesh (Station 1)');
  const [promisedDueDate, setPromisedDueDate] = useState('');

  useEffect(() => {
    if (isOpen) {
      loadTickets();
    }
  }, [isOpen]);

  const loadTickets = async () => {
    const list = await alterationRepo.getAllTickets();
    setTickets(list);
  };

  if (!isOpen) return null;

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerPhone || !garmentDescription || !tailoringInstructions) {
      alert('Please fill customer phone, garment description, and alteration instructions.');
      return;
    }

    const seq = Math.floor(100 + Math.random() * 900);
    const ticketNumber = `ALT-${store.invoicePrefix}-00${seq}`;

    await alterationRepo.createTicket({
      ticketNumber,
      invoiceId: `INV-${Date.now()}`,
      invoiceNumber: invoiceNumber || 'OVER-THE-COUNTER',
      customerName: customerName || 'Valued Customer',
      customerPhone,
      garmentDescription,
      tailoringInstructions,
      assignedTailor,
      promisedDueDate: promisedDueDate || new Date(Date.now() + 86400000 * 2).toISOString(),
      status: 'pending',
    });

    // Reset form
    setInvoiceNumber('');
    setCustomerName('');
    setCustomerPhone('');
    setGarmentDescription('');
    setTailoringInstructions('');
    setActiveTab('board');
    loadTickets();
  };

  const handleUpdateStatus = async (ticketId: string, nextStatus: AlterationStatus) => {
    const updated = await alterationRepo.updateStatus(ticketId, nextStatus);

    // If marked ready, simulate WhatsApp pickup alert
    if (nextStatus === 'ready' && !updated.notifiedAt) {
      await alterationRepo.markWhatsAppNotified(ticketId);
      alert(`WhatsApp pickup notification automatically dispatched to ${updated.customerPhone}: "Your tailored ${updated.garmentDescription} is ready for trial/pickup at ${store.tradingName}!"`);
    }

    loadTickets();
  };

  const getStatusBadge = (status: AlterationStatus) => {
    switch (status) {
      case 'pending':
        return <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded text-[10px] font-bold border border-slate-700">Pending</span>;
      case 'in_progress':
        return <span className="bg-amber-950 text-amber-400 px-2 py-0.5 rounded text-[10px] font-bold border border-amber-800">In Progress</span>;
      case 'ready':
        return <span className="bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded text-[10px] font-bold border border-emerald-800">Ready for Pickup</span>;
      case 'delivered':
        return <span className="bg-slate-900 text-slate-500 px-2 py-0.5 rounded text-[10px] font-bold">Delivered</span>;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-4xl bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-800 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
              <Scissors className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-base">Tailoring Alterations & Workshop Board</h3>
              <p className="text-xs text-slate-400">Twin voucher tracking and automated WhatsApp ready notifications</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex bg-slate-900 p-0.5 rounded-lg border border-slate-700 text-xs">
              <button
                type="button"
                onClick={() => setActiveTab('board')}
                className={`px-3 py-1 rounded font-semibold cursor-pointer ${
                  activeTab === 'board' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Workshop Board ({tickets.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('create')}
                className={`px-3 py-1 rounded font-semibold cursor-pointer ${
                  activeTab === 'create' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                + New Ticket
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-900">
          {activeTab === 'create' ? (
            /* Create Alteration Ticket Form */
            <form onSubmit={handleCreateTicket} className="max-w-xl mx-auto space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Customer Phone (WhatsApp)</label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="e.g. 9820012345"
                    value={customerPhone}
                    onChange={e => setCustomerPhone(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Customer Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Rajesh Malhotra"
                    value={customerName}
                    onChange={e => setCustomerName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Garment Description</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Louis Philippe Sky Blue Oxford Shirt (Size L)"
                  value={garmentDescription}
                  onChange={e => setGarmentDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Tailoring & Alteration Instructions</label>
                <textarea
                  required
                  rows={3}
                  placeholder="e.g. Shorten sleeves by 1.25 inches. Taper cuffs and side seams snug."
                  value={tailoringInstructions}
                  onChange={e => setTailoringInstructions(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Assigned Workshop Tailor</label>
                  <select
                    value={assignedTailor}
                    onChange={e => setAssignedTailor(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
                  >
                    <option value="Master Ramesh (Station 1)">Master Ramesh (Station 1)</option>
                    <option value="Tailor Salim (Station 2)">Tailor Salim (Station 2)</option>
                    <option value="Master Govind (Station 3)">Master Govind (Station 3)</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Promised Due Date</label>
                  <input
                    type="date"
                    value={promisedDueDate}
                    onChange={e => setPromisedDueDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold cursor-pointer shadow-lg"
              >
                Print Twin Voucher & Dispatch to Tailor Queue
              </button>
            </form>
          ) : (
            /* Workshop Kanban Board Columns */
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(['pending', 'in_progress', 'ready'] as const).map(colStatus => {
                const colTickets = tickets.filter(t => t.status === colStatus);
                const colTitle = colStatus === 'pending'
                  ? 'Pending Queue'
                  : colStatus === 'in_progress'
                  ? 'On Stitching Table'
                  : 'Ready for Trial / Pickup';

                return (
                  <div
                    key={colStatus}
                    className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 flex flex-col"
                  >
                    <div className="flex justify-between items-center pb-3 border-b border-slate-800 mb-3">
                      <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wide">
                        {colTitle}
                      </h4>
                      <span className="bg-slate-800 text-slate-300 text-[10px] font-mono px-2 py-0.5 rounded font-bold">
                        {colTickets.length}
                      </span>
                    </div>

                    <div className="flex-1 space-y-3 overflow-y-auto">
                      {colTickets.length === 0 ? (
                        <div className="text-center py-8 text-slate-600 text-xs">
                          Queue is clear
                        </div>
                      ) : (
                        colTickets.map(ticket => (
                          <div
                            key={ticket.id}
                            className="bg-slate-900 border border-slate-750 hover:border-slate-600 rounded-xl p-3 text-xs space-y-2 shadow-sm transition-all"
                          >
                            <div className="flex justify-between items-center">
                              <span className="font-mono text-[10px] font-bold text-indigo-400">
                                {ticket.ticketNumber}
                              </span>
                              {getStatusBadge(ticket.status)}
                            </div>

                            <div>
                              <strong className="text-slate-100 block">{ticket.garmentDescription}</strong>
                              <p className="text-slate-400 text-[11px] mt-0.5">{ticket.tailoringInstructions}</p>
                            </div>

                            <div className="bg-slate-950 p-2 rounded border border-slate-800 text-[10px] text-slate-400 space-y-0.5">
                              <div>Customer: <strong className="text-slate-200">{ticket.customerName}</strong> ({ticket.customerPhone})</div>
                              <div>Tailor: <span className="text-slate-300">{ticket.assignedTailor}</span></div>
                              {ticket.notifiedAt && (
                                <div className="text-emerald-400 flex items-center gap-1 font-medium">
                                  <MessageSquare className="w-3 h-3" />
                                  <span>WhatsApp alert sent</span>
                                </div>
                              )}
                            </div>

                            {/* Workshop Action Buttons */}
                            <div className="flex gap-1.5 pt-1">
                              {ticket.status === 'pending' && (
                                <button
                                  type="button"
                                  onClick={() => handleUpdateStatus(ticket.id, 'in_progress')}
                                  className="flex-1 py-1 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold rounded text-[10px] cursor-pointer"
                                >
                                  Start Stitching
                                </button>
                              )}
                              {ticket.status === 'in_progress' && (
                                <button
                                  type="button"
                                  onClick={() => handleUpdateStatus(ticket.id, 'ready')}
                                  className="flex-1 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded text-[10px] cursor-pointer flex items-center justify-center gap-1"
                                >
                                  <CheckCircle className="w-3 h-3" />
                                  <span>Mark Ready & WhatsApp</span>
                                </button>
                              )}
                              {ticket.status === 'ready' && (
                                <button
                                  type="button"
                                  onClick={() => handleUpdateStatus(ticket.id, 'delivered')}
                                  className="flex-1 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded text-[10px] cursor-pointer"
                                >
                                  Mark Delivered
                                </button>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
