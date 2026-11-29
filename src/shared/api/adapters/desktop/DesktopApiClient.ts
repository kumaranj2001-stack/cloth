import { APP_CONFIG } from '../../../config/env';

export class DesktopApiClient {
  private baseUrl: string;
  private isAvailable: boolean | null = null;

  constructor(baseUrl?: string) {
    this.baseUrl = baseUrl || APP_CONFIG.API_BASE_URL;
  }

  async checkHealth(): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/health`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
      });
      const data = await res.json();
      const ok = Boolean(data && data.status === 'ok');
      this.isAvailable = ok;
      return ok;
    } catch {
      this.isAvailable = false;
      return false;
    }
  }

  async get<T>(endpoint: string, fallbackData: T): Promise<T> {
    try {
      const res = await fetch(`${this.baseUrl}${endpoint}`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
      });
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      const json = await res.json();
      this.isAvailable = true;
      return json as T;
    } catch {
      this.isAvailable = false;
      return fallbackData;
    }
  }

  async post<T, B = unknown>(endpoint: string, body: B, fallbackHandler?: (b: B) => T): Promise<T> {
    try {
      const res = await fetch(`${this.baseUrl}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      const json = await res.json();
      this.isAvailable = true;
      return json as T;
    } catch {
      this.isAvailable = false;
      if (fallbackHandler) {
        return fallbackHandler(body);
      }
      return body as unknown as T;
    }
  }

  async patch<T, B = unknown>(endpoint: string, body: B, fallbackHandler?: (b: B) => T): Promise<T> {
    try {
      const res = await fetch(`${this.baseUrl}${endpoint}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      const json = await res.json();
      this.isAvailable = true;
      return json as T;
    } catch {
      this.isAvailable = false;
      if (fallbackHandler) {
        return fallbackHandler(body);
      }
      return body as unknown as T;
    }
  }

  async delete(endpoint: string): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}${endpoint}`, {
        method: 'DELETE',
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}

export const defaultDesktopClient = new DesktopApiClient();
