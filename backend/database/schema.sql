CREATE TABLE IF NOT EXISTS companies (
    company_number TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    name_normalized TEXT NOT NULL,
    old_name TEXT,
    old_name_normalized TEXT,

    state TEXT NOT NULL CHECK (
        state IN (
            'Andhra Pradesh',
            'Delhi',
            'Gujarat',
            'Karnataka',
            'Kerala',
            'Maharashtra',
            'Rajasthan',
            'Tamil Nadu',
            'Telangana',
            'Uttar Pradesh',
            'West Bengal'
        )
    ),

    incorporated TEXT NOT NULL,

    status TEXT NOT NULL CHECK (
        status IN (
            'Active',
            'Amalgamated',
            'Strike Off',
            'Under Liquidation'
        )
    ),

    paid_up_capital_inr INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_companies_company_number ON companies(company_number);
CREATE INDEX IF NOT EXISTS idx_companies_name_normalized ON companies(name_normalized);
CREATE INDEX IF NOT EXISTS idx_companies_old_name_normalized ON companies(old_name_normalized);
CREATE INDEX IF NOT EXISTS idx_companies_state ON companies(state);
CREATE INDEX IF NOT EXISTS idx_companies_status ON companies(status);
CREATE INDEX IF NOT EXISTS idx_companies_incorporated ON companies(incorporated);
CREATE INDEX IF NOT EXISTS idx_companies_paid_up_capital_inr ON companies(paid_up_capital_inr);

-- Full-text search index synced with companies (external content FTS5)
CREATE VIRTUAL TABLE IF NOT EXISTS companies_fts USING fts5(
    company_number,
    name_normalized,
    old_name_normalized,
    content='companies',
    content_rowid='rowid',
    tokenize='unicode61'
);

CREATE TRIGGER IF NOT EXISTS companies_ai AFTER INSERT ON companies BEGIN
    INSERT INTO companies_fts(rowid, company_number, name_normalized, old_name_normalized)
    VALUES (new.rowid, new.company_number, new.name_normalized, new.old_name_normalized);
END;

CREATE TRIGGER IF NOT EXISTS companies_ad AFTER DELETE ON companies BEGIN
    INSERT INTO companies_fts(companies_fts, rowid, company_number, name_normalized, old_name_normalized)
    VALUES ('delete', old.rowid, old.company_number, old.name_normalized, old.old_name_normalized);
END;

CREATE TRIGGER IF NOT EXISTS companies_au AFTER UPDATE ON companies BEGIN
    INSERT INTO companies_fts(companies_fts, rowid, company_number, name_normalized, old_name_normalized)
    VALUES ('delete', old.rowid, old.company_number, old.name_normalized, old.old_name_normalized);
    INSERT INTO companies_fts(rowid, company_number, name_normalized, old_name_normalized)
    VALUES (new.rowid, new.company_number, new.name_normalized, new.old_name_normalized);
END;
