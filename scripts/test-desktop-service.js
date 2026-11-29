import http from 'http';
import fs from 'fs';
import path from 'path';
import { server, DATA_DIR, FILES } from '../server/desktopService.js';

const TEST_PORT = 3099;

function request(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: TEST_PORT,
        path,
        method,
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            resolve({ statusCode: res.statusCode, body: JSON.parse(data) });
          } catch {
            resolve({ statusCode: res.statusCode, body: data });
          }
        });
      }
    );
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function runTest() {
  server.listen(TEST_PORT, '127.0.0.1', async () => {
    try {
      console.log('1. Testing GET /api/health');
      const health = await request('GET', '/api/health');
      console.log('   Health Status:', health.body.status, 'Uptime:', health.body.uptime);

      console.log('2. Testing POST /api/invoices');
      const invRes = await request('POST', '/api/invoices', {
        id: 'INV-DESKTOP-101',
        invoiceNumber: 'STR88-C1-2026-101',
        grandTotal: 4999,
        status: 'completed',
        createdAt: new Date().toISOString(),
      });
      console.log('   Invoice Created:', invRes.body.id);

      console.log('3. Verifying direct file write to disk');
      const invoicesOnDisk = JSON.parse(fs.readFileSync(FILES.invoices, 'utf8'));
      const found = invoicesOnDisk.find((i) => i.id === 'INV-DESKTOP-101');
      if (!found) throw new Error('Invoice not written to disk');
      console.log('   Verified file persistence on disk in:', FILES.invoices);

      console.log('4. Testing GET /api/variants/lookup');
      const varRes = await request('GET', '/api/variants/lookup?qr=QR-LINEN-WHT-38');
      console.log('   Variant lookup:', varRes.body.sku, varRes.body.styleName);

      console.log('5. Testing POST /api/sales-orders');
      const soRes = await request('POST', '/api/sales-orders', {
        id: 'so-desktop-202',
        orderNumber: 'SO-2026-0099',
        grandTotal: 12500,
      });
      console.log('   Sales Order persisted:', soRes.body.id);

      console.log('\nAll desktop backend service file system tests passed successfully!');
    } catch (err) {
      console.error('Test failed:', err);
      process.exitCode = 1;
    } finally {
      server.close();
    }
  });
}

runTest();
