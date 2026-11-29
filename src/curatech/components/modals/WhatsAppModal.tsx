import React from 'react';
import { X, MessageSquare, ExternalLink, QrCode, Phone, Clock } from 'lucide-react';
import { useCuratechStore } from '../../store/curatechStore';

export const WhatsAppModal: React.FC = () => {
  const isOpen = useCuratechStore((s) => s.isWhatsAppModalOpen);
  const onClose = () => useCuratechStore.getState().setIsWhatsAppModalOpen(false);

  if (!isOpen) return null;

  const phone = '+91 98421 77890';
  const waUrl = 'https://wa.me/919842177890?text=Hello%20Curatech%20Support,%20I%20need%20assistance%20with%20my%20billing%20account';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden border border-gray-200 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#25D366] text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-full bg-white text-[#25D366] flex items-center justify-center font-bold">
              <MessageSquare size={20} />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">WhatsApp Support</h2>
              <p className="text-xs text-green-100">Direct Chat with Curatech ERP Specialists</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-md transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 text-center space-y-5">
          <div className="mx-auto w-40 h-40 bg-gray-50 border-2 border-dashed border-[#25D366]/40 rounded-xl flex flex-col items-center justify-center p-3">
            {/* SVG QR Code Simulation */}
            <div className="w-28 h-28 bg-[#1E293B] rounded-lg p-2 flex items-center justify-center text-white">
              <QrCode size={92} className="text-[#25D366]" />
            </div>
            <span className="text-[10px] text-gray-500 mt-1 font-mono">Scan to chat</span>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900">Curatech Official Support Desk</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Instant responses on billing queries, E-Way Bill sync, GST filing, and data import
            </p>
          </div>

          <div className="bg-gray-50 rounded-lg p-3 text-left space-y-2 text-xs text-gray-600 border border-gray-200/70">
            <div className="flex items-center gap-2">
              <Phone size={13} className="text-[#25D366]" />
              <span className="font-semibold text-gray-800">{phone}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={13} className="text-gray-400" />
              <span>Monday – Saturday: 9:00 AM – 8:00 PM IST</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 bg-[#25D366] text-white font-semibold text-xs rounded-lg hover:bg-emerald-600 transition-colors flex items-center justify-center gap-2 shadow-xs"
            >
              <MessageSquare size={15} /> Open WhatsApp Web
              <ExternalLink size={13} />
            </a>
            <button
              onClick={onClose}
              className="w-full py-2 border border-gray-300 text-gray-600 font-medium text-xs rounded-lg hover:bg-gray-100 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
