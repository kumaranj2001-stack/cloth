/**
 * Curatech Desktop Billing Backend Service
 * 
 * Standalone Node.js ES Module service using native http & fs modules to persist billing,
 * inventory, customer, and sales order data directly to a local directory on your machine.
 * Eliminates reliance on browser sandbox/localStorage.
 */

import http from 'http';
import fs from 'fs';
import path from 'path';
import url, { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const PORT = Number(process.env.PORT) || 3001;
export const DATA_DIR = process.env.CURATECH_DATA_DIR || path.join(__dirname, '..', 'data', 'curatech_billing_data');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// File Paths
export const FILES = {
  invoices: path.join(DATA_DIR, 'invoices.json'),
  variants: path.join(DATA_DIR, 'variants.json'),
  customers: path.join(DATA_DIR, 'customers.json'),
  stockMovements: path.join(DATA_DIR, 'stock_movements.json'),
  creditNotes: path.join(DATA_DIR, 'credit_notes.json'),
  alterations: path.join(DATA_DIR, 'alterations.json'),
  salesOrders: path.join(DATA_DIR, 'sales_orders.json'),
  storeProfile: path.join(DATA_DIR, 'store_profile.json'),
};

/**
 * Atomic write to disk using temp file + rename to prevent data corruption
 */
export function writeJsonAtomic(filePath, data) {
  const tmpPath = `${filePath}.tmp.${Date.now()}`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, filePath);
}

/**
 * Safe read from disk with fallback
 */
export function readJsonSafe(filePath, defaultVal = []) {
  try {
    if (!fs.existsSync(filePath)) {
      writeJsonAtomic(filePath, defaultVal);
      return defaultVal;
    }
    const content = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(content);
  } catch (err) {
    console.error(`[DesktopService] Error reading ${filePath}:`, err.message);
    return defaultVal;
  }
}

// Initial Seeds Setup
export function initializeSeeds() {
  if (!fs.existsSync(FILES.variants)) {
    const seedVariants = [
      {
        id: 'var-lin-wht-38',
        styleName: 'Italian Linen Spread Collar Shirt',
        sku: 'SHIRT-LIN-WHT-38',
        brand: 'Linen Club',
        category: 'Mens Wear',
        size: '38',
        color: 'White',
        fabric: '100% French Flax Linen',
        hsnCode: '6205',
        mrp: 3499,
        baseSellingPrice: 2799,
        costPrice: 1450,
        stockOnHand: 18,
        minStockAlert: 5,
        qrCodeIdentifier: 'QR-LINEN-WHT-38',
        barcode: '8901234567890',
        inwardDate: '2026-01-10',
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'var-lin-wht-40',
        styleName: 'Italian Linen Spread Collar Shirt',
        sku: 'SHIRT-LIN-WHT-40',
        brand: 'Linen Club',
        category: 'Mens Wear',
        size: '40',
        color: 'White',
        fabric: '100% French Flax Linen',
        hsnCode: '6205',
        mrp: 3499,
        baseSellingPrice: 2799,
        costPrice: 1450,
        stockOnHand: 24,
        minStockAlert: 5,
        qrCodeIdentifier: 'QR-LINEN-WHT-40',
        barcode: '8901234567891',
        inwardDate: '2026-01-10',
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'var-cot-blu-40',
        styleName: 'Supima Egyptian Cotton Formal Shirt',
        sku: 'SHIRT-COT-BLU-40',
        brand: 'Raymond Premium',
        category: 'Mens Wear',
        size: '40',
        color: 'Sky Blue',
        fabric: '100% Supima Cotton',
        hsnCode: '6205',
        mrp: 2999,
        baseSellingPrice: 2399,
        costPrice: 1200,
        stockOnHand: 14,
        minStockAlert: 4,
        qrCodeIdentifier: 'QR-COTTON-BLU-40',
        barcode: '8901234567892',
        inwardDate: '2026-01-15',
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'var-kan-sre-red',
        styleName: 'Pure Kanjeevaram Silk Saree (Gold Zari)',
        sku: 'SAREE-KAN-RED-GLD',
        brand: 'Kumaran Heritage Silks',
        category: 'Traditional & Sarees',
        size: 'Free Size',
        color: 'Crimson Red / Gold',
        fabric: 'Pure Mulberry Silk',
        hsnCode: '5007',
        mrp: 18500,
        baseSellingPrice: 14999,
        costPrice: 8500,
        stockOnHand: 6,
        minStockAlert: 2,
        qrCodeIdentifier: 'QR-KANJI-RED-01',
        barcode: '8901234567893',
        inwardDate: '2026-01-05',
        updatedAt: new Date().toISOString(),
      },
    ];
    writeJsonAtomic(FILES.variants, seedVariants);
  }

  if (!fs.existsSync(FILES.customers)) {
    const seedCustomers = [
      {
        id: 'cust-cash',
        name: 'Cash Customer',
        phone: '9999999999',
        storeCreditBalance: 0,
        totalPurchases: 0,
        lastVisitDate: new Date().toISOString(),
      },
      {
        id: 'cust-rajesh',
        name: 'Rajesh Sundaram',
        phone: '9840123456',
        storeCreditBalance: 1250,
        totalPurchases: 45600,
        lastVisitDate: '2026-02-18',
      },
    ];
    writeJsonAtomic(FILES.customers, seedCustomers);
  }

  ['invoices', 'stockMovements', 'creditNotes', 'alterations', 'salesOrders', 'storeProfile'].forEach(k => {
    if (!fs.existsSync(FILES[k])) {
      writeJsonAtomic(FILES[k], k === 'storeProfile' ? { id: 'STR-001', name: 'Curatech Flagship Store' } : []);
    }
  });
}

initializeSeeds();

function parseRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 1e7) {
        req.connection.destroy();
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!body) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        reject(err);
      }
    });
  });
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Cache-Control': 'no-store, no-cache, must-revalidate',
  });
  res.end(JSON.stringify(data));
}

export const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    });
    res.end();
    return;
  }

  const parsedUrl = new URL(req.url, `http://${req.headers.host || '127.0.0.1'}`);
  const pathname = parsedUrl.pathname;
  const method = req.method;
  const queryParams = Object.fromEntries(parsedUrl.searchParams.entries());

  try {
    // 1. Healthcheck
    if (pathname === '/api/health' && method === 'GET') {
      const stats = {};
      Object.keys(FILES).forEach(k => {
        try {
          const content = fs.readFileSync(FILES[k], 'utf8');
          const parsed = JSON.parse(content);
          stats[k] = Array.isArray(parsed) ? parsed.length : 1;
        } catch {
          stats[k] = 0;
        }
      });

      sendJson(res, 200, {
        status: 'ok',
        service: 'Curatech Desktop Billing Service',
        uptime: process.uptime(),
        dataDirectory: DATA_DIR,
        fileStats: stats,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    // 2. Invoices API
    if (pathname === '/api/invoices') {
      if (method === 'GET') {
        const invoices = readJsonSafe(FILES.invoices);
        const { storeId, date } = queryParams;
        let filtered = invoices;
        if (storeId) {
          filtered = filtered.filter(inv => inv.invoiceNumber && inv.invoiceNumber.startsWith(storeId));
        }
        if (date) {
          filtered = filtered.filter(inv => inv.createdAt && inv.createdAt.startsWith(date));
        }
        sendJson(res, 200, filtered);
        return;
      }
      if (method === 'POST') {
        const invoice = await parseRequestBody(req);
        if (!invoice.id) {
          invoice.id = `INV-${Date.now()}`;
        }
        if (!invoice.createdAt) {
          invoice.createdAt = new Date().toISOString();
        }
        const invoices = readJsonSafe(FILES.invoices);
        invoices.unshift(invoice);
        writeJsonAtomic(FILES.invoices, invoices);
        sendJson(res, 201, invoice);
        return;
      }
    }

    if (pathname.match(/^\/api\/invoices\/([^/]+)\/void$/) && method === 'PATCH') {
      const id = pathname.split('/')[3];
      const { managerId, reason } = await parseRequestBody(req);
      const invoices = readJsonSafe(FILES.invoices);
      const hit = invoices.find(inv => inv.id === id || inv.invoiceNumber === id);
      if (!hit) {
        sendJson(res, 404, { error: 'Invoice not found' });
        return;
      }
      hit.status = 'voided';
      hit.managerOverride = {
        managerId: managerId || 'mgr-authorized',
        managerName: 'Authorized Store Manager',
        reason: reason || 'Customer requested cancellation',
        timestamp: new Date().toISOString(),
      };
      writeJsonAtomic(FILES.invoices, invoices);
      sendJson(res, 200, hit);
      return;
    }

    if (pathname.match(/^\/api\/invoices\/([^/]+)\/sync$/) && method === 'PATCH') {
      const id = pathname.split('/')[3];
      const invoices = readJsonSafe(FILES.invoices);
      const hit = invoices.find(inv => inv.id === id || inv.invoiceNumber === id);
      if (hit) {
        hit.isSynced = true;
        writeJsonAtomic(FILES.invoices, invoices);
      }
      sendJson(res, 200, { success: true });
      return;
    }

    // 3. Variants API
    if (pathname === '/api/variants') {
      if (method === 'GET') {
        const variants = readJsonSafe(FILES.variants);
        const { query } = queryParams;
        if (query) {
          const q = query.trim().toLowerCase();
          const filtered = variants.filter(v =>
            v.styleName.toLowerCase().includes(q) ||
            v.sku.toLowerCase().includes(q) ||
            v.brand.toLowerCase().includes(q) ||
            v.qrCodeIdentifier.toLowerCase().includes(q)
          );
          sendJson(res, 200, filtered);
          return;
        }
        sendJson(res, 200, variants);
        return;
      }
      if (method === 'POST') {
        const variant = await parseRequestBody(req);
        const variants = readJsonSafe(FILES.variants);
        const idx = variants.findIndex(v => v.id === variant.id || v.sku === variant.sku);
        if (idx >= 0) {
          variants[idx] = { ...variants[idx], ...variant, updatedAt: new Date().toISOString() };
        } else {
          variants.push({ ...variant, updatedAt: new Date().toISOString() });
        }
        writeJsonAtomic(FILES.variants, variants);
        sendJson(res, 200, variant);
        return;
      }
    }

    if (pathname === '/api/variants/lookup' && method === 'GET') {
      const { qr, sku } = queryParams;
      const variants = readJsonSafe(FILES.variants);
      let hit = null;
      if (qr) {
        const cleanQr = qr.trim().toUpperCase();
        hit = variants.find(v => v.qrCodeIdentifier.trim().toUpperCase() === cleanQr);
      } else if (sku) {
        const cleanSku = sku.trim().toUpperCase();
        hit = variants.find(v => v.sku.trim().toUpperCase() === cleanSku);
      }
      if (hit) {
        sendJson(res, 200, hit);
      } else {
        sendJson(res, 404, { error: 'Variant not found' });
      }
      return;
    }

    if (pathname.match(/^\/api\/variants\/([^/]+)\/stock$/) && method === 'PATCH') {
      const id = pathname.split('/')[3];
      const { delta } = await parseRequestBody(req);
      const variants = readJsonSafe(FILES.variants);
      const hit = variants.find(v => v.id === id);
      if (!hit) {
        sendJson(res, 404, { error: 'Variant not found' });
        return;
      }
      hit.stockOnHand = Math.max(0, hit.stockOnHand + (Number(delta) || 0));
      hit.updatedAt = new Date().toISOString();
      writeJsonAtomic(FILES.variants, variants);
      sendJson(res, 200, { id: hit.id, stockOnHand: hit.stockOnHand });
      return;
    }

    // 4. Customers API
    if (pathname === '/api/customers') {
      if (method === 'GET') {
        const customers = readJsonSafe(FILES.customers);
        const { phone, query } = queryParams;
        if (phone) {
          const hit = customers.find(c => c.phone === phone.replace(/[^0-9]/g, ''));
          sendJson(res, 200, hit || null);
          return;
        }
        if (query) {
          const q = query.toLowerCase();
          const filtered = customers.filter(c => c.name.toLowerCase().includes(q) || c.phone.includes(q));
          sendJson(res, 200, filtered);
          return;
        }
        sendJson(res, 200, customers);
        return;
      }
      if (method === 'POST') {
        const customer = await parseRequestBody(req);
        const customers = readJsonSafe(FILES.customers);
        const cleanPhone = (customer.phone || '').replace(/[^0-9]/g, '');
        const idx = customers.findIndex(c => c.phone === cleanPhone);
        if (idx >= 0) {
          customers[idx] = { ...customers[idx], ...customer, phone: cleanPhone };
          writeJsonAtomic(FILES.customers, customers);
          sendJson(res, 200, customers[idx]);
        } else {
          const newCust = {
            id: customer.id || `cust-${Date.now()}`,
            ...customer,
            phone: cleanPhone,
            storeCreditBalance: customer.storeCreditBalance || 0,
            totalPurchases: customer.totalPurchases || 0,
          };
          customers.push(newCust);
          writeJsonAtomic(FILES.customers, customers);
          sendJson(res, 201, newCust);
        }
        return;
      }
    }

    // 5. Stock Movements API
    if (pathname === '/api/stock-movements') {
      if (method === 'GET') {
        const movements = readJsonSafe(FILES.stockMovements);
        const { variantId, limit } = queryParams;
        let filtered = movements;
        if (variantId) {
          filtered = filtered.filter(m => m.variantId === variantId);
        }
        const lim = limit ? Number(limit) : 100;
        sendJson(res, 200, filtered.slice(0, lim));
        return;
      }
      if (method === 'POST') {
        const movement = await parseRequestBody(req);
        const fullMovement = {
          ...movement,
          id: `MOV-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          timestamp: new Date().toISOString(),
        };
        const movements = readJsonSafe(FILES.stockMovements);
        movements.unshift(fullMovement);
        writeJsonAtomic(FILES.stockMovements, movements);
        sendJson(res, 201, fullMovement);
        return;
      }
    }

    // 6. Credit Notes API
    if (pathname === '/api/credit-notes') {
      if (method === 'GET') {
        const notes = readJsonSafe(FILES.creditNotes);
        const { code } = queryParams;
        if (code) {
          const hit = notes.find(n => n.creditNoteNumber.toUpperCase() === code.trim().toUpperCase());
          sendJson(res, 200, hit || null);
          return;
        }
        sendJson(res, 200, notes);
        return;
      }
      if (method === 'POST') {
        const note = await parseRequestBody(req);
        const notes = readJsonSafe(FILES.creditNotes);
        notes.unshift(note);
        writeJsonAtomic(FILES.creditNotes, notes);
        sendJson(res, 201, note);
        return;
      }
    }

    if (pathname.match(/^\/api\/credit-notes\/([^/]+)\/redeem$/) && method === 'PATCH') {
      const code = pathname.split('/')[3].toUpperCase();
      const { amount } = await parseRequestBody(req);
      const notes = readJsonSafe(FILES.creditNotes);
      const hit = notes.find(n => n.creditNoteNumber.toUpperCase() === code);
      if (!hit || hit.isRedeemed || hit.remainingAmount < amount) {
        sendJson(res, 400, { error: 'Invalid or insufficient credit note' });
        return;
      }
      hit.remainingAmount -= amount;
      if (hit.remainingAmount <= 0) {
        hit.isRedeemed = true;
        hit.redeemedAt = new Date().toISOString();
      }
      writeJsonAtomic(FILES.creditNotes, notes);
      sendJson(res, 200, hit);
      return;
    }

    // 7. Alterations API
    if (pathname === '/api/alterations') {
      if (method === 'GET') {
        const tickets = readJsonSafe(FILES.alterations);
        const { status } = queryParams;
        if (status && status !== 'all') {
          sendJson(res, 200, tickets.filter(t => t.status === status));
          return;
        }
        sendJson(res, 200, tickets);
        return;
      }
      if (method === 'POST') {
        const ticketData = await parseRequestBody(req);
        const fullTicket = {
          ...ticketData,
          id: `ALT-${Date.now()}`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        const tickets = readJsonSafe(FILES.alterations);
        tickets.unshift(fullTicket);
        writeJsonAtomic(FILES.alterations, tickets);
        sendJson(res, 201, fullTicket);
        return;
      }
    }

    if (pathname.match(/^\/api\/alterations\/([^/]+)$/) && method === 'PATCH') {
      const id = pathname.split('/')[3];
      const { status, notifiedAt } = await parseRequestBody(req);
      const tickets = readJsonSafe(FILES.alterations);
      const hit = tickets.find(t => t.id === id);
      if (!hit) {
        sendJson(res, 404, { error: 'Alteration ticket not found' });
        return;
      }
      if (status) hit.status = status;
      if (notifiedAt) hit.notifiedAt = notifiedAt;
      hit.updatedAt = new Date().toISOString();
      writeJsonAtomic(FILES.alterations, tickets);
      sendJson(res, 200, hit);
      return;
    }

    // 8. Sales Orders API (Curatech ERP integration)
    if (pathname === '/api/sales-orders') {
      if (method === 'GET') {
        const orders = readJsonSafe(FILES.salesOrders);
        sendJson(res, 200, orders);
        return;
      }
      if (method === 'POST') {
        const order = await parseRequestBody(req);
        const orders = readJsonSafe(FILES.salesOrders);
        const idx = orders.findIndex(o => o.id === order.id);
        if (idx >= 0) {
          orders[idx] = { ...orders[idx], ...order, updatedAt: new Date().toISOString() };
        } else {
          orders.unshift({ ...order, createdAt: order.createdAt || new Date().toISOString() });
        }
        writeJsonAtomic(FILES.salesOrders, orders);
        sendJson(res, 200, order);
        return;
      }
    }

    if (pathname.match(/^\/api\/sales-orders\/([^/]+)$/) && method === 'DELETE') {
      const id = pathname.split('/')[3];
      const orders = readJsonSafe(FILES.salesOrders);
      const filtered = orders.filter(o => o.id !== id);
      writeJsonAtomic(FILES.salesOrders, filtered);
      sendJson(res, 200, { success: true });
      return;
    }

    // 9. Full Backup / Export API
    if (pathname === '/api/data/backup' && method === 'GET') {
      const backup = {
        timestamp: new Date().toISOString(),
        version: '2.0.0',
        data: {},
      };
      Object.keys(FILES).forEach(k => {
        backup.data[k] = readJsonSafe(FILES[k], []);
      });
      sendJson(res, 200, backup);
      return;
    }

    // 404 Fallback
    sendJson(res, 404, { error: `Endpoint ${method} ${pathname} not found` });
  } catch (err) {
    console.error('[DesktopService] Unhandled error:', err);
    sendJson(res, 500, { error: 'Internal Server Error', message: err.message });
  }
});

// Auto-run when executed directly via node server/desktopService.js
if (process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('desktopService.js')) {
  server.listen(PORT, '127.0.0.1', () => {
    console.log(`[Curatech Desktop Backend Service] Running at http://127.0.0.1:${PORT}`);
    console.log(`[Curatech Desktop Backend Service] Local Billing Data Directory: ${DATA_DIR}`);
  });
}

export default server;
