"""
Curatech Desktop Billing Backend Service (Python implementation)

Standalone Python 3 service using native http.server and json modules to persist
billing data directly to a specific directory on your machine.
"""

import os
import json
import time
from pathlib import Path
from http.server import HTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs

PORT = int(os.environ.get('PORT', 3001))
DEFAULT_DATA_DIR = Path(__file__).resolve().parent.parent / 'data' / 'curatech_billing_data'
DATA_DIR = Path(os.environ.get('CURATECH_DATA_DIR', DEFAULT_DATA_DIR))
DATA_DIR.mkdir(parents=True, exist_ok=True)

FILES = {
    'invoices': DATA_DIR / 'invoices.json',
    'variants': DATA_DIR / 'variants.json',
    'customers': DATA_DIR / 'customers.json',
    'stock_movements': DATA_DIR / 'stock_movements.json',
    'credit_notes': DATA_DIR / 'credit_notes.json',
    'alterations': DATA_DIR / 'alterations.json',
    'sales_orders': DATA_DIR / 'sales_orders.json',
}

def write_json_atomic(file_path: Path, data):
    tmp_path = file_path.with_suffix(f'.tmp.{int(time.time()*1000)}')
    with open(tmp_path, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2)
    os.replace(tmp_path, file_path)

def read_json_safe(file_path: Path, default=None):
    if default is None:
        default = []
    if not file_path.exists():
        write_json_atomic(file_path, default)
        return default
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            return json.load(f)
    except Exception as e:
        print(f"[Python Desktop Service] Error reading {file_path}: {e}")
        return default

class CuratechRequestHandler(BaseHTTPRequestHandler):
    def _send_cors_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')

    def _send_json(self, status_code, data):
        self.send_response(status_code)
        self.send_header('Content-Type', 'application/json')
        self._send_cors_headers()
        self.end_headers()
        self.wfile.write(json.dumps(data).encode('utf-8'))

    def do_OPTIONS(self):
        self.send_response(204)
        self._send_cors_headers()
        self.end_headers()

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path
        params = parse_qs(parsed.query)

        if path == '/api/health':
            stats = {k: len(read_json_safe(v)) for k, v in FILES.items()}
            self._send_json(200, {
                'status': 'ok',
                'service': 'Curatech Desktop Billing Service (Python)',
                'dataDirectory': str(DATA_DIR),
                'fileStats': stats,
            })
            return

        if path == '/api/invoices':
            invoices = read_json_safe(FILES['invoices'])
            self._send_json(200, invoices)
            return

        if path == '/api/variants':
            variants = read_json_safe(FILES['variants'])
            self._send_json(200, variants)
            return

        if path == '/api/customers':
            customers = read_json_safe(FILES['customers'])
            self._send_json(200, customers)
            return

        if path == '/api/sales-orders':
            orders = read_json_safe(FILES['sales_orders'])
            self._send_json(200, orders)
            return

        self._send_json(404, {'error': f'Endpoint GET {path} not found'})

    def do_POST(self):
        parsed = urlparse(self.path)
        path = parsed.path
        content_length = int(self.headers.get('Content-Length', 0))
        body = self.rfile.read(content_length)
        payload = json.loads(body.decode('utf-8')) if body else {}

        if path == '/api/invoices':
            invoices = read_json_safe(FILES['invoices'])
            if 'id' not in payload:
                payload['id'] = f"INV-{int(time.time()*1000)}"
            invoices.insert(0, payload)
            write_json_atomic(FILES['invoices'], invoices)
            self._send_json(201, payload)
            return

        if path == '/api/customers':
            customers = read_json_safe(FILES['customers'])
            customers.append(payload)
            write_json_atomic(FILES['customers'], customers)
            self._send_json(201, payload)
            return

        self._send_json(404, {'error': f'Endpoint POST {path} not found'})

def run_server():
    server_address = ('127.0.0.1', PORT)
    httpd = HTTPServer(server_address, CuratechRequestHandler)
    print(f"[Curatech Desktop Backend Service] Python server running at http://127.0.0.1:{PORT}")
    print(f"[Curatech Desktop Backend Service] Billing Data Directory: {DATA_DIR}")
    httpd.serve_forever()

if __name__ == '__main__':
    run_server()
