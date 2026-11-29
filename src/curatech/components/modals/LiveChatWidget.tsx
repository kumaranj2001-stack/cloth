import React, { useState } from 'react';
import { X, Send, Bot, User, CheckCheck, PhoneCall, Paperclip } from 'lucide-react';
import { useCuratechStore } from '../../store/curatechStore';

interface ChatMessage {
  id: string;
  sender: 'agent' | 'user';
  text: string;
  time: string;
}

export const LiveChatWidget: React.FC = () => {
  const isOpen = useCuratechStore((s) => s.isLiveChatOpen);
  const onClose = () => useCuratechStore.getState().setIsLiveChatOpen(false);
  const isOnline = useCuratechStore((s) => s.isLiveChatOnline);

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      sender: 'agent',
      text: 'Namaste! Welcome to Curatech Support. I am Priya. How can I assist you with your billing, GST e-invoices, or inventory today?',
      time: '10:00 AM',
    },
  ]);

  if (!isOpen) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: input.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    // Simulate agent reply
    setTimeout(() => {
      const replies = [
        'Thank you for reaching out! You can easily convert any Sales Order into a Tax Invoice by clicking "Convert" in the actions menu.',
        'To import parties or inventory items from Excel or Tally, use the "Import" button right on the header toolbar.',
        'Our support team is reviewing your query. You can also contact our helpline at +91 98421 77890 for instant screen sharing assistance.',
      ];
      const botMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: 'agent',
        text: replies[Math.floor(Math.random() * replies.length)],
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, botMsg]);
    }, 900);
  };

  return (
    <div className="fixed bottom-2 right-2 sm:bottom-5 sm:right-5 z-50 w-[calc(100vw-16px)] sm:w-96 max-h-[85vh] bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col h-[520px] animate-slideUp">
      {/* Header */}
      <div className="bg-[#1B59F8] text-white px-4 py-3.5 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center font-bold text-white text-sm">
              <Bot size={20} />
            </div>
            <span
              className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-[#1B59F8] ${
                isOnline ? 'bg-green-400' : 'bg-red-400'
              }`}
            />
          </div>
          <div>
            <div className="text-sm font-semibold flex items-center gap-1.5">
              <span>Curatech Help Desk</span>
              <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded text-white font-normal">
                {isOnline ? 'Online' : 'Offline'}
              </span>
            </div>
            <p className="text-[11px] text-blue-100">Typically replies within 2 minutes</p>
          </div>
        </div>
        <div className="flex items-center space-x-1">
          <a
            href="tel:+919842177890"
            title="Call Support"
            className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-md transition-colors"
          >
            <PhoneCall size={16} />
          </a>
          <button
            onClick={onClose}
            className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-md transition-colors"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F8FAFC]">
        <div className="text-center my-1">
          <span className="text-[10px] uppercase font-bold text-gray-400 bg-white px-2 py-0.5 rounded-full border border-gray-200">
            Today
          </span>
        </div>
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-end gap-2 ${
              m.sender === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            {m.sender === 'agent' && (
              <div className="w-6 h-6 rounded-full bg-[#1B59F8] text-white flex items-center justify-center text-[10px] shrink-0 font-bold">
                M
              </div>
            )}
            <div
              className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 text-xs shadow-2xs ${
                m.sender === 'user'
                  ? 'bg-[#1B59F8] text-white rounded-br-xs'
                  : 'bg-white text-gray-800 border border-gray-200 rounded-bl-xs'
              }`}
            >
              <p className="leading-relaxed">{m.text}</p>
              <div
                className={`text-[9px] mt-1 text-right flex items-center justify-end gap-1 ${
                  m.sender === 'user' ? 'text-blue-100' : 'text-gray-400'
                }`}
              >
                <span>{m.time}</span>
                {m.sender === 'user' && <CheckCheck size={11} />}
              </div>
            </div>
            {m.sender === 'user' && (
              <div className="w-6 h-6 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center text-[10px] shrink-0 font-bold">
                <User size={12} />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Canned Quick Actions */}
      <div className="px-3 py-1.5 bg-gray-50 border-t border-gray-100 flex items-center gap-1.5 overflow-x-auto text-[11px] text-[#1B59F8]">
        <button
          onClick={() => setInput('How to create a Sales Order?')}
          className="whitespace-nowrap px-2.5 py-1 bg-white border border-gray-200 rounded-full hover:bg-blue-50 transition-colors"
        >
          Sales Order Guide
        </button>
        <button
          onClick={() => setInput('How to file GSTR-1?')}
          className="whitespace-nowrap px-2.5 py-1 bg-white border border-gray-200 rounded-full hover:bg-blue-50 transition-colors"
        >
          GST Filing
        </button>
        <button
          onClick={() => setInput('Tally data import')}
          className="whitespace-nowrap px-2.5 py-1 bg-white border border-gray-200 rounded-full hover:bg-blue-50 transition-colors"
        >
          Tally Import
        </button>
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="p-3 bg-white border-t border-gray-200 flex items-center gap-2">
        <button
          type="button"
          className="p-1.5 text-gray-400 hover:text-gray-600 rounded-md"
          title="Attach Document"
        >
          <Paperclip size={16} />
        </button>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your question..."
          className="flex-1 text-xs text-gray-800 placeholder-gray-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          className="w-8 h-8 rounded-full bg-[#1B59F8] text-white flex items-center justify-center hover:bg-blue-700 disabled:opacity-40 transition-colors"
        >
          <Send size={14} />
        </button>
      </form>
    </div>
  );
};
