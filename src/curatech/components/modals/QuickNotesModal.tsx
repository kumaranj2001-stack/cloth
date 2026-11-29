import React, { useState } from 'react';
import { X, ClipboardList, Plus, Trash2, CheckSquare } from 'lucide-react';
import { useCuratechStore } from '../../store/curatechStore';

interface NoteItem {
  id: string;
  text: string;
  done: boolean;
}

export const QuickNotesModal: React.FC = () => {
  const isOpen = useCuratechStore((s) => s.isQuickNotesOpen);
  const onClose = () => useCuratechStore.getState().setIsQuickNotesOpen(false);

  const [notes, setNotes] = useState<NoteItem[]>([
    { id: '1', text: 'Follow up with Kumaran Silks on overdue balance ₹25,000', done: false },
    { id: '2', text: 'Audit GSTR-2B IMS reconciliation for March filing', done: false },
    { id: '3', text: 'Confirm arrival of Cotton Oxford fabric shipment from Surat mill', done: true },
  ]);
  const [newNote, setNewNote] = useState('');

  if (!isOpen) return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    setNotes([
      ...notes,
      { id: `note-${Date.now()}`, text: newNote.trim(), done: false },
    ]);
    setNewNote('');
  };

  const toggleDone = (id: string) => {
    setNotes(notes.map((n) => (n.id === id ? { ...n, done: !n.done } : n)));
  };

  const removeNote = (id: string) => {
    setNotes(notes.filter((n) => n.id !== id));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden border border-gray-200 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50/70">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-md bg-[#EDF3FF] flex items-center justify-center text-[#1B59F8]">
              <ClipboardList size={18} />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">Quick Notes & Reminders</h2>
              <p className="text-xs text-gray-500">Scratchpad for billing desk tasks</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-200/60 rounded-md transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleAdd} className="p-4 border-b border-gray-100 flex gap-2">
          <input
            type="text"
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder="Add new task or reminder..."
            className="flex-1 px-3 py-2 text-xs border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#1B59F8]"
            autoFocus
          />
          <button
            type="submit"
            className="px-3 py-2 bg-[#1B59F8] text-white text-xs font-medium rounded-md hover:bg-blue-700 flex items-center gap-1"
          >
            <Plus size={14} /> Add
          </button>
        </form>

        <div className="p-4 space-y-2 max-h-[50vh] overflow-y-auto">
          {notes.map((note) => (
            <div
              key={note.id}
              className="flex items-center justify-between p-2.5 rounded-lg border border-gray-200 bg-gray-50/50 hover:bg-white text-xs group"
            >
              <button
                type="button"
                onClick={() => toggleDone(note.id)}
                className="flex items-center gap-2.5 flex-1 text-left"
              >
                <CheckSquare
                  size={15}
                  className={note.done ? 'text-green-600' : 'text-gray-300'}
                />
                <span
                  className={
                    note.done
                      ? 'line-through text-gray-400'
                      : 'text-gray-800 font-medium'
                  }
                >
                  {note.text}
                </span>
              </button>
              <button
                onClick={() => removeNote(note.id)}
                className="text-gray-400 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>

        <div className="px-6 py-2.5 bg-gray-50 border-t border-gray-200 text-right">
          <button
            onClick={onClose}
            className="text-xs text-gray-500 hover:text-gray-800 font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
