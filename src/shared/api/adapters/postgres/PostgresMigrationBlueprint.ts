/**
 * QURATECH PHASE 2 POSTGRESQL / SUPABASE MIGRATION BLUEPRINT
 * 
 * Execution Steps:
 * 1. Schema Definition & Indexing:
 *    Execute the DDL below in PostgreSQL 15+ or Supabase.
 * 2. Data Migration:
 *    Run the ETL script to convert Firestore collections into relational tables.
 * 3. Parity & Dual-Write Verification:
 *    Compare calculateInvoiceTotals() and stock movements against ledger totals.
 * 4. Cutover:
 *    Swap the injected classes in RepositoryContext.tsx from Firestore to Postgres/Supabase.
 */

export const POSTGRES_DDL = `
-- 1. Stores Table
CREATE TABLE stores (
    id VARCHAR(32) PRIMARY KEY,
    trading_name VARCHAR(255) NOT NULL,
    gstin VARCHAR(15) NOT NULL,
    state_code VARCHAR(2) NOT NULL,
    state_name VARCHAR(64) NOT NULL,
    address TEXT NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(100),
    invoice_prefix VARCHAR(16) NOT NULL,
    counter_id VARCHAR(8) NOT NULL,
    receipt_footer TEXT,
    negative_stock_billing BOOLEAN DEFAULT TRUE,
    exchange_window_days INT DEFAULT 15,
    manager_pin_threshold_percent NUMERIC(5,2) DEFAULT 15.00,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Parent Styles
CREATE TABLE parent_styles (
    id VARCHAR(64) PRIMARY KEY,
    store_id VARCHAR(32) REFERENCES stores(id),
    name VARCHAR(255) NOT NULL,
    brand VARCHAR(128) NOT NULL,
    category VARCHAR(64) NOT NULL,
    sub_category VARCHAR(64) NOT NULL,
    season VARCHAR(32) NOT NULL,
    fabric_composition VARCHAR(255) NOT NULL,
    hsn_code VARCHAR(16) NOT NULL,
    supplier_id VARCHAR(64),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Variants (with B-Tree Indexes on QR Token and SKU for <200ms lookup)
CREATE TABLE apparel_variants (
    id VARCHAR(64) PRIMARY KEY,
    store_id VARCHAR(32) REFERENCES stores(id),
    parent_style_id VARCHAR(64) REFERENCES parent_styles(id),
    qr_code_identifier VARCHAR(128) UNIQUE NOT NULL,
    sku VARCHAR(128) UNIQUE NOT NULL,
    style_name VARCHAR(255) NOT NULL,
    brand VARCHAR(128) NOT NULL,
    category VARCHAR(64) NOT NULL,
    hsn_code VARCHAR(16) NOT NULL,
    size VARCHAR(16) NOT NULL,
    color VARCHAR(64) NOT NULL,
    color_hex VARCHAR(16),
    fit VARCHAR(32) NOT NULL,
    mrp NUMERIC(10,2) NOT NULL,
    base_selling_price NUMERIC(10,2) NOT NULL,
    wholesale_cost_price NUMERIC(10,2) NOT NULL,
    stock_on_hand INT DEFAULT 0,
    reorder_level INT DEFAULT 5,
    tax_inclusive BOOLEAN DEFAULT TRUE,
    inward_date TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_variants_qr ON apparel_variants(qr_code_identifier);
CREATE INDEX idx_variants_sku ON apparel_variants(sku);
CREATE INDEX idx_variants_delta ON apparel_variants(store_id, updated_at ASC);
CREATE INDEX idx_variants_matrix ON apparel_variants(parent_style_id, size, color);

-- 4. Invoices
CREATE TABLE invoices (
    id VARCHAR(64) PRIMARY KEY,
    store_id VARCHAR(32) REFERENCES stores(id),
    invoice_number VARCHAR(64) UNIQUE NOT NULL,
    counter_id VARCHAR(16) NOT NULL,
    cashier_id VARCHAR(64) NOT NULL,
    cashier_name VARCHAR(128) NOT NULL,
    customer_phone VARCHAR(20),
    customer_name VARCHAR(128),
    buyer_gstin VARCHAR(15),
    buyer_state_code VARCHAR(2),
    subtotal NUMERIC(12,2) NOT NULL,
    item_discounts_total NUMERIC(12,2) DEFAULT 0,
    bill_discount_type VARCHAR(16),
    bill_discount_value NUMERIC(10,2),
    bill_discount_amount NUMERIC(10,2) DEFAULT 0,
    taxable_amount NUMERIC(12,2) NOT NULL,
    cgst_total NUMERIC(10,2) DEFAULT 0,
    sgst_total NUMERIC(10,2) DEFAULT 0,
    igst_total NUMERIC(10,2) DEFAULT 0,
    total_tax NUMERIC(12,2) NOT NULL,
    round_off NUMERIC(6,2) DEFAULT 0,
    grand_total NUMERIC(12,2) NOT NULL,
    status VARCHAR(32) DEFAULT 'completed',
    manager_override_id VARCHAR(64),
    manager_override_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_invoices_store_created ON invoices(store_id, created_at DESC);

-- 5. Invoice Line Items
CREATE TABLE invoice_items (
    id VARCHAR(64) PRIMARY KEY,
    invoice_id VARCHAR(64) REFERENCES invoices(id) ON DELETE RESTRICT,
    variant_id VARCHAR(64) REFERENCES apparel_variants(id),
    sku VARCHAR(128) NOT NULL,
    hsn_code VARCHAR(16) NOT NULL,
    quantity INT NOT NULL,
    mrp NUMERIC(10,2) NOT NULL,
    unit_selling_price NUMERIC(10,2) NOT NULL,
    discount_amount NUMERIC(10,2) DEFAULT 0,
    effective_net_price NUMERIC(10,2) NOT NULL,
    applied_gst_rate INT NOT NULL,
    taxable_value NUMERIC(10,2) NOT NULL,
    cgst NUMERIC(10,2) DEFAULT 0,
    sgst NUMERIC(10,2) DEFAULT 0,
    igst NUMERIC(10,2) DEFAULT 0,
    total_tax NUMERIC(10,2) NOT NULL,
    line_total NUMERIC(10,2) NOT NULL
);

-- 6. Stock Movement Immutable Audit Ledger
CREATE TABLE stock_movements (
    id VARCHAR(64) PRIMARY KEY,
    variant_id VARCHAR(64) REFERENCES apparel_variants(id),
    movement_type VARCHAR(32) NOT NULL, -- inward, sale, exchange_in, exchange_out, damage, stocktake
    quantity_delta INT NOT NULL, -- Signed integer: -1 for sale, +1 for inward
    reference_id VARCHAR(64) NOT NULL,
    actor_uid VARCHAR(64) NOT NULL,
    actor_name VARCHAR(128) NOT NULL,
    notes TEXT,
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_movements_variant ON stock_movements(variant_id, timestamp DESC);
`;
