-- ═══════════════════════════════════════════════════════════════════════════
-- frourá · φρουρά — Database Schema for Supabase
-- Run this in your Supabase SQL Editor (Dashboard → SQL Editor → New Query)
-- ═══════════════════════════════════════════════════════════════════════════

-- ── Clinics (authentication) ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS clinics (
    id            BIGSERIAL PRIMARY KEY,
    username      TEXT UNIQUE NOT NULL,
    password      TEXT NOT NULL,       -- plain text for now; use bcrypt in production
    clinic_name   TEXT NOT NULL,
    doctor_name   TEXT NOT NULL,
    reg_no        TEXT,                -- Medical council registration
    specialty     TEXT DEFAULT 'General Practice',
    phone         TEXT,
    email         TEXT,
    address       TEXT,
    city          TEXT DEFAULT 'Bengaluru',
    state         TEXT DEFAULT 'Karnataka',
    avatar_url    TEXT,
    created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ── Patients ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS patients (
    id            BIGSERIAL PRIMARY KEY,
    clinic_id     BIGINT REFERENCES clinics(id) ON DELETE CASCADE,
    name          TEXT NOT NULL,
    age           INTEGER,
    gender        TEXT,
    phone         TEXT,
    blood_group   TEXT,
    abha_id       TEXT,
    address       TEXT,
    notes         TEXT,               -- allergies, chronic conditions
    dpdp_consent  BOOLEAN DEFAULT FALSE,
    consent_date  TIMESTAMPTZ,
    avatar_url    TEXT,
    created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ── OPD Queue (daily queue, one row per visit) ────────────────────────────────
CREATE TABLE IF NOT EXISTS opd_queue (
    id            BIGSERIAL PRIMARY KEY,
    clinic_id     BIGINT REFERENCES clinics(id) ON DELETE CASCADE,
    patient_id    BIGINT REFERENCES patients(id) ON DELETE CASCADE,
    date          DATE DEFAULT CURRENT_DATE,
    time_in       TIME DEFAULT CURRENT_TIME,
    token_no      INTEGER,
    complaint     TEXT,
    status        TEXT DEFAULT 'waiting',  -- waiting | in-progress | done | no-show
    fee           NUMERIC(10,2) DEFAULT 0,
    pay_method    TEXT DEFAULT 'Cash',     -- Cash | UPI | Card | Credit
    paid          BOOLEAN DEFAULT FALSE,
    notes         TEXT,
    created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ── Prescriptions ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS prescriptions (
    id            BIGSERIAL PRIMARY KEY,
    clinic_id     BIGINT REFERENCES clinics(id) ON DELETE CASCADE,
    patient_id    BIGINT REFERENCES patients(id) ON DELETE CASCADE,
    opd_id        BIGINT REFERENCES opd_queue(id) ON DELETE SET NULL,
    complaint     TEXT,
    diagnosis     TEXT,
    content       TEXT NOT NULL,      -- full prescription text
    follow_up     DATE,
    created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ── Inventory ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS inventory (
    id            BIGSERIAL PRIMARY KEY,
    clinic_id     BIGINT REFERENCES clinics(id) ON DELETE CASCADE,
    name          TEXT NOT NULL,
    batch_no      TEXT,
    expiry_date   DATE,
    quantity      INTEGER DEFAULT 0,
    max_quantity  INTEGER DEFAULT 100,  -- for stock % calculation
    reorder_at    INTEGER DEFAULT 20,   -- reorder when qty drops below this
    unit          TEXT DEFAULT 'tablet',
    created_at    TIMESTAMPTZ DEFAULT NOW(),
    updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- Computed column helper view
CREATE OR REPLACE VIEW inventory_with_pct AS
SELECT *,
  CASE WHEN max_quantity > 0
    THEN ROUND((quantity::numeric / max_quantity) * 100)
    ELSE 0
  END AS stock_pct
FROM inventory;

-- ── Billing / Transactions ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS transactions (
    id            BIGSERIAL PRIMARY KEY,
    clinic_id     BIGINT REFERENCES clinics(id) ON DELETE CASCADE,
    patient_id    BIGINT REFERENCES patients(id) ON DELETE SET NULL,
    opd_id        BIGINT REFERENCES opd_queue(id) ON DELETE SET NULL,
    type          TEXT NOT NULL,       -- credit | debit
    amount        NUMERIC(10,2) NOT NULL,
    method        TEXT DEFAULT 'Cash', -- Cash | UPI | Card | Credit | Transfer
    description   TEXT,
    pending       BOOLEAN DEFAULT FALSE,
    created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ── Compliance ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS compliance_items (
    id            BIGSERIAL PRIMARY KEY,
    clinic_id     BIGINT REFERENCES clinics(id) ON DELETE CASCADE,
    category      TEXT NOT NULL,       -- cea | dpdp | waste
    title         TEXT NOT NULL,
    detail        TEXT,
    done          BOOLEAN DEFAULT FALSE,
    due_date      DATE,
    updated_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS waste_log (
    id            BIGSERIAL PRIMARY KEY,
    clinic_id     BIGINT REFERENCES clinics(id) ON DELETE CASCADE,
    waste_type    TEXT NOT NULL,
    quantity_kg   NUMERIC(6,2),
    method        TEXT,
    logged_at     TIMESTAMPTZ DEFAULT NOW()
);

-- ── Indexes ───────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_patients_clinic ON patients(clinic_id);
CREATE INDEX IF NOT EXISTS idx_opd_clinic_date ON opd_queue(clinic_id, date);
CREATE INDEX IF NOT EXISTS idx_prescriptions_clinic ON prescriptions(clinic_id);
CREATE INDEX IF NOT EXISTS idx_inventory_clinic ON inventory(clinic_id);
CREATE INDEX IF NOT EXISTS idx_transactions_clinic ON transactions(clinic_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_compliance_clinic ON compliance_items(clinic_id);
CREATE INDEX IF NOT EXISTS idx_waste_clinic ON waste_log(clinic_id, logged_at DESC);

-- ── Row Level Security ────────────────────────────────────────────────────────
-- NOTE: Since we're doing username/password auth (not Supabase Auth),
-- we use open policies for now. For production, migrate to Supabase Auth
-- and restrict to auth.uid() per clinic.

ALTER TABLE clinics ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE opd_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE waste_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "allow_all_clinics" ON clinics FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_patients" ON patients FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_opd" ON opd_queue FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_prescriptions" ON prescriptions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_inventory" ON inventory FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_transactions" ON transactions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_compliance" ON compliance_items FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_waste" ON waste_log FOR ALL USING (true) WITH CHECK (true);

-- ── Seed: Default compliance checklist for new clinics ────────────────────────
-- (Call this after inserting a clinic — pass the clinic_id)
CREATE OR REPLACE FUNCTION seed_compliance(p_clinic_id BIGINT)
RETURNS void AS $$
BEGIN
  INSERT INTO compliance_items (clinic_id, category, title, detail, done) VALUES
    (p_clinic_id, 'cea', 'Registration Certificate', 'Karnataka Clinical Establishments Act', false),
    (p_clinic_id, 'cea', 'Doctor Qualification Display', 'Certificate at clinic entrance', false),
    (p_clinic_id, 'cea', 'Biomedical Waste Agreement', 'Registered with authorized collector', false),
    (p_clinic_id, 'cea', 'Fire Safety Certificate', 'Karnataka Fire Services', false),
    (p_clinic_id, 'cea', 'Signage in Kannada', 'Clinic name in regional language', false),
    (p_clinic_id, 'dpdp', 'Patient Consent Management', 'Digital consent per patient per DPDP Act 2023', false),
    (p_clinic_id, 'dpdp', 'Data Encryption at Rest', 'AES-256 on all patient records', false),
    (p_clinic_id, 'dpdp', 'Breach Notification Protocol', 'Response plan documented', false),
    (p_clinic_id, 'dpdp', 'Data Deletion Mechanism', 'Patient can request deletion within 72h', false);
END;
$$ LANGUAGE plpgsql;

-- ── Seed: Default inventory for new clinics ───────────────────────────────────
CREATE OR REPLACE FUNCTION seed_inventory(p_clinic_id BIGINT)
RETURNS void AS $$
BEGIN
  INSERT INTO inventory (clinic_id, name, max_quantity, quantity, reorder_at, unit) VALUES
    (p_clinic_id, 'Paracetamol 500mg', 500, 60, 100, 'tablet'),
    (p_clinic_id, 'Metformin 500mg', 400, 100, 80, 'tablet'),
    (p_clinic_id, 'Amoxicillin 250mg', 300, 25, 60, 'capsule'),
    (p_clinic_id, 'Amlodipine 5mg', 400, 260, 80, 'tablet'),
    (p_clinic_id, 'Omeprazole 20mg', 400, 312, 80, 'capsule'),
    (p_clinic_id, 'Betadine Solution 500ml', 20, 7, 5, 'bottle');
END;
$$ LANGUAGE plpgsql;

-- ═══════════════════════════════════════════════════════════════════════════
-- HOW TO USE
-- 1. Create a new Supabase project at supabase.com
-- 2. Go to SQL Editor → New Query → paste this entire file → Run
-- 3. Copy your project URL and anon key
-- 4. Paste them into froura-config.js (or use environment variables)
-- ═══════════════════════════════════════════════════════════════════════════
