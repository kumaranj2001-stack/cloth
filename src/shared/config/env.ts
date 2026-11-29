/**
 * Typed environment configuration with guaranteed non-undefined fallbacks.
 * Prevents missing key errors or undefined crashes in production.
 */
export const APP_CONFIG = {
  APP_NAME: (import.meta.env.VITE_APP_NAME as string) || 'Curatech POS Billing System',
  APP_VERSION: (import.meta.env.VITE_APP_VERSION as string) || '2.0.0',
  API_BASE_URL: (import.meta.env.VITE_API_BASE_URL as string) || 'http://localhost:3001/api',
  DESKTOP_SERVICE_PORT: Number(import.meta.env.VITE_DESKTOP_SERVICE_PORT) || 3001,
  FALLBACK_TO_LOCAL: import.meta.env.VITE_FALLBACK_TO_LOCAL !== 'false',
  IS_PRODUCTION: import.meta.env.PROD ?? false,
  BASE_URL: import.meta.env.BASE_URL || '/',
} as const;
