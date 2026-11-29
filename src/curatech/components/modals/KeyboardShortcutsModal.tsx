import React, { useEffect } from 'react';
import { X, Keyboard, Command } from 'lucide-react';
import { useCuratechStore } from '../../store/curatechStore';

export const KeyboardShortcutsModal: React.FC = () => {
  const isOpen = useCuratechStore((s) => s.isShortcutsModalOpen);
  const onClose = () => useCuratechStore.getState().setIsShortcutsModalOpen(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  if (!isOpen) return null;

  const shortcutGroups = [
    {
      group: 'Quick Navigation',
      shortcuts: [
        { keys: ['Alt', 'D'], desc: 'Open Dashboard' },
        { keys: ['Alt', 'C'], desc: 'Go to Customer List' },
        { keys: ['Alt', 'O'], desc: 'Go to Sales Orders' },
        { keys: ['Alt', 'I'], desc: 'Go to Item Master' },
        { keys: ['Alt', 'R'], desc: 'Open BI Reports Hub' },
      ],
    },
    {
      group: 'Creation & Actions',
      shortcuts: [
        { keys: ['Alt', 'N'], desc: 'Create New Customer / Sales Order' },
        { keys: ['Alt', 'S'], desc: 'Focus Global Search' },
        { keys: ['Alt', 'B'], desc: 'Toggle Sidebar Expand/Collapse' },
        { keys: ['Esc'], desc: 'Close Active Modal / Dropdown' },
      ],
    },
    {
      group: 'Data Tables & Forms',
      shortcuts: [
        { keys: ['Tab'], desc: 'Move to next field / button' },
        { keys: ['Shift', 'Tab'], desc: 'Move to previous field' },
        { keys: ['Enter'], desc: 'Submit active form or select item' },
        { keys: ['F3'], desc: 'Focus Manual Barcode / SKU Entry' },
      ],
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-xl overflow-hidden border border-gray-200 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50/70">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-md bg-[#EDF3FF] flex items-center justify-center text-[#1B59F8]">
              <Keyboard size={18} />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">Keyboard Shortcuts</h2>
              <p className="text-xs text-gray-500">
                Speed up billing and ledger operations with desktop hotkeys
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-200/60 rounded-md transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          {shortcutGroups.map((grp) => (
            <div key={grp.group} className="space-y-2.5">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                <Command size={12} className="text-[#1B59F8]" /> {grp.group}
              </h3>
              <div className="bg-gray-50/80 rounded-lg border border-gray-200 divide-y divide-gray-200/70">
                {grp.shortcuts.map((sc, i) => (
                  <div key={i} className="flex items-center justify-between px-4 py-2.5 text-xs">
                    <span className="text-gray-700 font-medium">{sc.desc}</span>
                    <div className="flex items-center gap-1 font-mono">
                      {sc.keys.map((k, ki) => (
                        <kbd
                          key={ki}
                          className="px-2 py-0.5 text-[11px] font-semibold text-gray-800 bg-white border border-gray-300 rounded shadow-2xs"
                        >
                          {k}
                        </kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#1B59F8] text-white text-xs font-medium rounded-md hover:bg-blue-700 transition-colors"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};
