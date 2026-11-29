import { useEffect } from 'react';

export interface ShortcutHandlers {
  onF1NewBill?: () => void;
  onF2Search?: () => void;
  onF3ManualEntry?: () => void;
  onF3LineDiscount?: () => void;
  onF4ParkBill?: () => void;
  onF5ResumeBill?: () => void;
  onF6LineDiscount?: () => void;
  onF8BillDiscount?: () => void;
  onF9Payment?: () => void;
  onF10Settle?: () => void;
  onEscClose?: () => void;
}

export function usePosKeyboardShortcuts(handlers: ShortcutHandlers) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default browser shortcuts for POS functional keys
      switch (e.key) {
        case 'F1':
          e.preventDefault();
          handlers.onF1NewBill?.();
          break;
        case 'F2':
          e.preventDefault();
          handlers.onF2Search?.();
          break;
        case 'F3':
          e.preventDefault();
          if (handlers.onF3ManualEntry) {
            handlers.onF3ManualEntry();
          } else {
            handlers.onF3LineDiscount?.();
          }
          break;
        case 'F4':
          e.preventDefault();
          handlers.onF4ParkBill?.();
          break;
        case 'F5':
          e.preventDefault();
          handlers.onF5ResumeBill?.();
          break;
        case 'F6':
          e.preventDefault();
          handlers.onF6LineDiscount?.();
          break;
        case 'F8':
          e.preventDefault();
          handlers.onF8BillDiscount?.();
          break;
        case 'F9':
          e.preventDefault();
          handlers.onF9Payment?.();
          break;
        case 'F10':
          e.preventDefault();
          handlers.onF10Settle?.();
          break;
        case 'Escape':
          handlers.onEscClose?.();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handlers]);
}
