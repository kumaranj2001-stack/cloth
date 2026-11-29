/**
 * Safe local storage wrapper that guards against DOMException: SecurityError
 * in private/incognito browsing modes, iframes, or restricted browser environments.
 */
export const safeStorage = {
  getItem(key: string): string | null {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return null;
      return window.localStorage.getItem(key);
    } catch (err) {
      console.warn(`[safeStorage] getItem failed for "${key}":`, err);
      return null;
    }
  },

  setItem(key: string, value: string): boolean {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return false;
      window.localStorage.setItem(key, value);
      return true;
    } catch (err) {
      console.warn(`[safeStorage] setItem failed for "${key}":`, err);
      return false;
    }
  },

  removeItem(key: string): void {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return;
      window.localStorage.removeItem(key);
    } catch (err) {
      console.warn(`[safeStorage] removeItem failed for "${key}":`, err);
    }
  },
};
