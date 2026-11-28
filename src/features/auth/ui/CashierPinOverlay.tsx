import React, { useState } from 'react';
import { Lock, Unlock, User, X, Delete } from 'lucide-react';
import { UserProfile } from '../../../entities/store/model/types';
import { useRepositories } from '../../../shared/api/RepositoryContext';
import { soundFx } from '../../../shared/lib/audioChime';

interface CashierPinOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile;
  onUserSwitched: (user: UserProfile) => void;
}

export const CashierPinOverlay: React.FC<CashierPinOverlayProps> = ({
  isOpen,
  onClose,
  currentUser,
  onUserSwitched,
}) => {
  const { storeRepo } = useRepositories();
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleKeyPress = (num: string) => {
    if (pin.length < 6) {
      const nextPin = pin + num;
      setPin(nextPin);
      setErrorMsg(null);
      if (nextPin.length === 4) {
        verifyPin(nextPin);
      }
    }
  };

  const handleBackspace = () => {
    setPin(prev => prev.slice(0, -1));
    setErrorMsg(null);
  };

  const handleClear = () => {
    setPin('');
    setErrorMsg(null);
  };

  const verifyPin = async (inputPin: string) => {
    const user = await storeRepo.getUserByPin(inputPin);
    if (user) {
      soundFx.playSuccessBeep();
      onUserSwitched(user);
      onClose();
    } else {
      soundFx.playErrorBeep();
      setErrorMsg('Invalid Cashier PIN');
      setPin('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
      <div className="w-full max-w-sm bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl flex flex-col items-center">
        {/* Lock Icon */}
        <div className="w-14 h-14 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30 mb-3 shadow-lg">
          <Lock className="w-7 h-7" />
        </div>

        <h3 className="text-base font-bold text-slate-100">
          Fast Cashier PIN Unlock
        </h3>
        <p className="text-xs text-slate-400 mt-0.5 text-center">
          Active: <strong className="text-slate-300">{currentUser.staffName}</strong> ({currentUser.role.replace('_', ' ')})
        </p>

        {/* PIN Dots Display */}
        <div className="flex gap-3 my-5">
          {[0, 1, 2, 3].map(idx => (
            <div
              key={idx}
              className={`w-4 h-4 rounded-full border-2 transition-all ${
                pin.length > idx
                  ? 'bg-indigo-500 border-indigo-400 scale-110 shadow-[0_0_10px_rgba(99,102,241,0.5)]'
                  : 'bg-slate-950 border-slate-700'
              }`}
            />
          ))}
        </div>

        {errorMsg && (
          <div className="text-xs text-red-400 font-semibold mb-3 animate-shake">
            {errorMsg}
          </div>
        )}

        {/* Numeric PIN Pad */}
        <div className="grid grid-cols-3 gap-3 w-full max-w-[260px]">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
            <button
              key={num}
              type="button"
              onClick={() => handleKeyPress(num)}
              className="h-14 rounded-2xl bg-slate-800 hover:bg-slate-700 active:bg-indigo-600 text-white font-bold text-xl border border-slate-700/80 shadow cursor-pointer transition-all active:scale-95 flex items-center justify-center"
            >
              {num}
            </button>
          ))}
          <button
            type="button"
            onClick={handleClear}
            className="h-14 rounded-2xl bg-slate-800/60 hover:bg-slate-800 text-slate-400 font-semibold text-xs border border-slate-700/60 cursor-pointer flex items-center justify-center"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={() => handleKeyPress('0')}
            className="h-14 rounded-2xl bg-slate-800 hover:bg-slate-700 active:bg-indigo-600 text-white font-bold text-xl border border-slate-700/80 shadow cursor-pointer flex items-center justify-center"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            className="h-14 rounded-2xl bg-slate-800/60 hover:bg-slate-800 text-slate-400 border border-slate-700/60 cursor-pointer flex items-center justify-center"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>

        {/* Demo PIN helper chip */}
        <div className="mt-5 p-2 bg-slate-950/80 rounded-lg border border-slate-800 text-[10px] text-slate-400 text-center w-full">
          Demo Staff PINs: Manager: <strong className="text-indigo-300 font-mono">1234</strong> | Cashier: <strong className="text-indigo-300 font-mono">0000</strong> | Owner: <strong className="text-indigo-300 font-mono">9999</strong>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 text-xs text-slate-500 hover:text-slate-300 cursor-pointer"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};
