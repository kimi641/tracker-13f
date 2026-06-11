import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, '..', 'data');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(path.join(dataDir, 'tracker.db'));

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS institutions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cik TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS filings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    institution_id INTEGER NOT NULL,
    accession_number TEXT UNIQUE NOT NULL,
    filing_date TEXT NOT NULL,
    quarter TEXT NOT NULL,
    report_date TEXT NOT NULL,
    total_value REAL,
    filing_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (institution_id) REFERENCES institutions(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS holdings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    filing_id INTEGER NOT NULL,
    cusip TEXT,
    ticker TEXT,
    company_name TEXT NOT NULL,
    security_type TEXT DEFAULT 'COM',
    shares INTEGER,
    market_value REAL,
    weight_percent REAL,
    put_call TEXT,
    FOREIGN KEY (filing_id) REFERENCES filings(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_filings_institution ON filings(institution_id);
  CREATE INDEX IF NOT EXISTS idx_filings_quarter ON filings(quarter);
  CREATE INDEX IF NOT EXISTS idx_holdings_filing ON holdings(filing_id);
  CREATE INDEX IF NOT EXISTS idx_holdings_ticker ON holdings(ticker);
`);

export default db;
