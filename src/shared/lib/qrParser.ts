/**
 * QR Code Parser & Compact Immutable Lookup Token Generator
 * 
 * Token Specification:
 * Format: QT1:<storeCode>:<variantId>
 * Example: QT1:STR88:V88192
 * 
 * - Prefix QT1: guarantees version and protocol compliance
 * - Store code isolates multi-tenant lookups
 * - Variant ID: immutable lookup key (no price embedded to prevent tampering and enable live central repricing)
 */

export interface ParsedQrToken {
  isValid: boolean;
  version?: string;
  storeCode?: string;
  variantId?: string;
  rawPayload: string;
}

export function parseQrPayload(rawInput: string): ParsedQrToken {
  const cleaned = rawInput.trim();
  
  if (!cleaned.startsWith('QT1:')) {
    return {
      isValid: false,
      rawPayload: cleaned,
    };
  }

  const parts = cleaned.split(':');
  if (parts.length >= 3 && parts[0] === 'QT1') {
    return {
      isValid: true,
      version: 'QT1',
      storeCode: parts[1],
      variantId: parts.slice(2).join(':'),
      rawPayload: cleaned,
    };
  }

  return {
    isValid: false,
    rawPayload: cleaned,
  };
}

export function generateQrPayload(storeCode: string, variantId: string): string {
  return `QT1:${storeCode.trim().toUpperCase()}:${variantId.trim()}`;
}
