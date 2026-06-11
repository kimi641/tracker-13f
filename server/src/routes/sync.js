import { Router } from 'express';
import db from '../db.js';
import { get13FFilings, fetchAndParse13F } from '../services/edgar.js';

const router = Router();

let syncStatus = { running: false, progress: '', lastSync: null, error: null };

// GET /api/sync/status
router.get('/status', (req, res) => {
  res.json({ success: true, data: syncStatus });
});

// POST /api/sync - trigger sync for all institutions or a specific one
router.post('/', async (req, res) => {
  if (syncStatus.running) {
    return res.status(409).json({
      success: false,
      error: 'Sync already in progress',
      data: syncStatus,
    });
  }

  // Start sync in background
  syncStatus = { running: true, progress: 'Starting sync...', lastSync: null, error: null };
  res.json({ success: true, message: 'Sync started', data: syncStatus });

  try {
    const institutions = db.prepare('SELECT * FROM institutions').all();
    let totalNew = 0;
    let totalUpdated = 0;

    for (const inst of institutions) {
      syncStatus.progress = `Fetching filings for ${inst.name}...`;
      console.log(`Syncing ${inst.name} (CIK: ${inst.cik})...`);

      try {
        const thirteenFFilings = await get13FFilings(inst.cik);

        // Only take the 3 most recent 13F filings
        const recentFilings = thirteenFFilings.slice(0, 3);

        for (const f of recentFilings) {
          // Determine quarter from report date
          const reportDate = new Date(f.reportDate);
          const quarter = `${reportDate.getFullYear()}Q${Math.ceil((reportDate.getMonth() + 1) / 3)}`;

          // Check if filing already exists
          const existing = db.prepare(
            'SELECT id FROM filings WHERE accession_number = ?'
          ).get(f.accessionNumber);

          if (existing) {
            console.log(`  Filing ${f.accessionNumber} already exists, skipping.`);
            continue;
          }

          syncStatus.progress = `Parsing 13F filing ${quarter} for ${inst.name}...`;

          // Fetch and parse the filing document
          const { holdings, totalValue } = await fetchAndParse13F(f.primaryDocUrl);

          if (holdings.length === 0) {
            console.log(`  No holdings found in ${f.accessionNumber}, trying alternate URL...`);
            // Try the full text version
            const altResult = await fetchAndParse13F(f.filingUrl);
            if (altResult.holdings.length === 0) {
              console.log(`  Still no holdings found, skipping.`);
              continue;
            }
            // Use alt result
            const insertFiling = db.prepare(
              `INSERT INTO filings (institution_id, accession_number, filing_date, quarter, report_date, total_value, filing_url)
               VALUES (?, ?, ?, ?, ?, ?, ?)`
            );
            const filingResult = insertFiling.run(
              inst.id, f.accessionNumber, f.filingDate, quarter, f.reportDate,
              altResult.totalValue, f.filingUrl
            );
            const filingId = filingResult.lastInsertRowid;

            const insertHolding = db.prepare(
              `INSERT INTO holdings (filing_id, cusip, ticker, company_name, security_type, shares, market_value, weight_percent, put_call)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
            );

            const insertMany = db.transaction((items) => {
              for (const h of items) {
                insertHolding.run(filingId, h.cusip, h.ticker, h.companyName, h.securityType, h.shares, h.marketValue, h.weightPercent, h.putCall);
              }
            });

            insertMany(altResult.holdings);
            totalNew++;
          } else {
            const insertFiling = db.prepare(
              `INSERT INTO filings (institution_id, accession_number, filing_date, quarter, report_date, total_value, filing_url)
               VALUES (?, ?, ?, ?, ?, ?, ?)`
            );
            const filingResult = insertFiling.run(
              inst.id, f.accessionNumber, f.filingDate, quarter, f.reportDate,
              totalValue, f.filingUrl
            );
            const filingId = filingResult.lastInsertRowid;

            const insertHolding = db.prepare(
              `INSERT INTO holdings (filing_id, cusip, ticker, company_name, security_type, shares, market_value, weight_percent, put_call)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
            );

            const insertMany = db.transaction((items) => {
              for (const h of items) {
                insertHolding.run(filingId, h.cusip, h.ticker, h.companyName, h.securityType, h.shares, h.marketValue, h.weightPercent, h.putCall);
              }
            });

            insertMany(holdings);
            totalNew++;
          }

          // Rate limit: SEC allows 10 requests/sec, be conservative
          await new Promise(r => setTimeout(r, 500));
        }
      } catch (err) {
        console.error(`  Error syncing ${inst.name}:`, err.message);
        // Continue with next institution
      }

      await new Promise(r => setTimeout(r, 500));
    }

    syncStatus = {
      running: false,
      progress: `Sync complete. Added ${totalNew} new filings, updated ${totalUpdated}.`,
      lastSync: new Date().toISOString(),
      error: null,
    };
    console.log(syncStatus.progress);
  } catch (err) {
    console.error('Sync error:', err);
    syncStatus = {
      running: false,
      progress: 'Sync failed',
      lastSync: null,
      error: err.message,
    };
  }
});

export default router;
