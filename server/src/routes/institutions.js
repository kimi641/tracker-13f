import { Router } from 'express';
import db from '../db.js';

const router = Router();

// GET /api/institutions - list all institutions
router.get('/', (req, res) => {
  try {
    const institutions = db.prepare(`
      SELECT i.*,
        (SELECT COUNT(*) FROM filings f WHERE f.institution_id = i.id) as filing_count,
        (SELECT MAX(f.quarter) FROM filings f WHERE f.institution_id = i.id) as latest_quarter,
        (SELECT f.total_value FROM filings f WHERE f.institution_id = i.id ORDER BY f.quarter DESC LIMIT 1) as latest_total_value,
        (SELECT f.filing_date FROM filings f WHERE f.institution_id = i.id ORDER BY f.quarter DESC LIMIT 1) as latest_filing_date
      FROM institutions i
      ORDER BY i.name
    `).all();

    res.json({ success: true, data: institutions });
  } catch (err) {
    console.error('Error fetching institutions:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/institutions/:id - single institution with filings summary
router.get('/:id', (req, res) => {
  try {
    const institution = db.prepare('SELECT * FROM institutions WHERE id = ?').get(req.params.id);
    if (!institution) {
      return res.status(404).json({ success: false, error: 'Institution not found' });
    }

    const filings = db.prepare(`
      SELECT f.*, (SELECT COUNT(*) FROM holdings h WHERE h.filing_id = f.id) as holding_count
      FROM filings f
      WHERE f.institution_id = ?
      ORDER BY f.quarter DESC
    `).all(institution.id);

    res.json({ success: true, data: { ...institution, filings } });
  } catch (err) {
    console.error('Error fetching institution:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/institutions/:id/filings - all filings for an institution
router.get('/:id/filings', (req, res) => {
  try {
    const filings = db.prepare(`
      SELECT f.*, (SELECT COUNT(*) FROM holdings h WHERE h.filing_id = f.id) as holding_count
      FROM filings f
      WHERE f.institution_id = ?
      ORDER BY f.quarter DESC
    `).all(req.params.id);

    res.json({ success: true, data: filings });
  } catch (err) {
    console.error('Error fetching filings:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/institutions/:id/trend - top holdings trend data for Recharts
router.get('/:id/trend', (req, res) => {
  try {
    const topN = parseInt(req.query.top) || 10;

    // Get all filings for this institution ordered by quarter
    const filings = db.prepare(`
      SELECT id, quarter FROM filings
      WHERE institution_id = ?
      ORDER BY quarter ASC
    `).all(req.params.id);

    if (filings.length === 0) {
      return res.json({ success: true, data: { quarters: [], holdings: [] } });
    }

    // Find the most common tickers across all filings (top N by latest quarter value)
    const latestFiling = filings[filings.length - 1];
    const topTickers = db.prepare(`
      SELECT ticker, company_name, market_value
      FROM holdings
      WHERE filing_id = ?
      ORDER BY market_value DESC
      LIMIT ?
    `).all(latestFiling.id, topN);

    // For each top ticker, get its value across all quarters
    const quarters = filings.map(f => f.quarter);
    const holdings = topTickers.map(({ ticker, company_name }) => {
      const values = filings.map(filing => {
        const row = db.prepare(`
          SELECT market_value FROM holdings
          WHERE filing_id = ? AND ticker = ?
        `).get(filing.id, ticker);
        return row ? row.market_value : 0;
      });

      return {
        ticker,
        companyName: company_name,
        data: values,
      };
    });

    res.json({
      success: true,
      data: { quarters, holdings },
    });
  } catch (err) {
    console.error('Error fetching trend:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
