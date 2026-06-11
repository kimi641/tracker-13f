import { Router } from 'express';
import db from '../db.js';

const router = Router();

// GET /api/holdings?institution_id=1&quarter=2025Q1
// Get holdings for a specific institution and quarter
router.get('/', (req, res) => {
  try {
    const { institution_id, quarter, filing_id } = req.query;

    let filing;
    if (filing_id) {
      filing = db.prepare('SELECT * FROM filings WHERE id = ?').get(filing_id);
    } else if (institution_id && quarter) {
      filing = db.prepare(
        'SELECT * FROM filings WHERE institution_id = ? AND quarter = ?'
      ).get(institution_id, quarter);
    } else {
      return res.status(400).json({
        success: false,
        error: 'Provide filing_id or both institution_id and quarter',
      });
    }

    if (!filing) {
      return res.status(404).json({ success: false, error: 'Filing not found' });
    }

    const holdings = db.prepare(`
      SELECT * FROM holdings
      WHERE filing_id = ?
      ORDER BY market_value DESC
    `).all(filing.id);

    const institution = db.prepare('SELECT * FROM institutions WHERE id = ?').get(filing.institution_id);

    res.json({
      success: true,
      data: {
        institution,
        filing,
        holdings,
        totalValue: filing.total_value,
        holdingCount: holdings.length,
      },
    });
  } catch (err) {
    console.error('Error fetching holdings:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/holdings/compare?institution_id=1&q1=2024Q4&q2=2025Q1
// Compare holdings between two quarters
router.get('/compare', (req, res) => {
  try {
    const { institution_id, q1, q2 } = req.query;

    if (!institution_id || !q1 || !q2) {
      return res.status(400).json({
        success: false,
        error: 'Provide institution_id, q1 (previous quarter), and q2 (current quarter)',
      });
    }

    const filing1 = db.prepare(
      'SELECT * FROM filings WHERE institution_id = ? AND quarter = ?'
    ).get(institution_id, q1);

    const filing2 = db.prepare(
      'SELECT * FROM filings WHERE institution_id = ? AND quarter = ?'
    ).get(institution_id, q2);

    if (!filing1 || !filing2) {
      return res.status(404).json({
        success: false,
        error: 'One or both filings not found for the specified quarters',
      });
    }

    // Get holdings for both quarters
    const holdings1 = db.prepare(
      'SELECT * FROM holdings WHERE filing_id = ? ORDER BY market_value DESC'
    ).all(filing1.id);

    const holdings2 = db.prepare(
      'SELECT * FROM holdings WHERE filing_id = ? ORDER BY market_value DESC'
    ).all(filing2.id);

    // Build maps keyed by ticker (fall back to company name)
    const map1 = new Map();
    for (const h of holdings1) {
      const key = h.ticker || h.company_name;
      map1.set(key, h);
    }

    const map2 = new Map();
    for (const h of holdings2) {
      const key = h.ticker || h.company_name;
      map2.set(key, h);
    }

    const newPositions = [];      // in q2 but not in q1
    const closedPositions = [];   // in q1 but not in q2
    const increased = [];         // in both, value increased
    const decreased = [];         // in both, value decreased or same
    const unchanged = [];         // in both, value unchanged

    // Find new positions (in q2, not in q1)
    for (const [key, h2] of map2) {
      if (!map1.has(key)) {
        newPositions.push({
          ticker: h2.ticker,
          companyName: h2.company_name,
          shares: h2.shares,
          marketValue: h2.market_value,
          weightPercent: h2.weight_percent,
        });
      }
    }

    // Find closed positions (in q1, not in q2)
    for (const [key, h1] of map1) {
      if (!map2.has(key)) {
        closedPositions.push({
          ticker: h1.ticker,
          companyName: h1.company_name,
          shares: h1.shares,
          marketValue: h1.market_value,
          weightPercent: h1.weight_percent,
        });
      }
    }

    // Find changed positions
    for (const [key, h1] of map1) {
      const h2 = map2.get(key);
      if (!h2) continue;

      const sharesChange = h2.shares - h1.shares;
      const valueChange = h2.market_value - h1.market_value;
      const weightChange = h2.weight_percent - h1.weight_percent;
      const sharesChangePct = h1.shares > 0 ? (sharesChange / h1.shares) * 100 : 0;
      const valueChangePct = h1.market_value > 0 ? (valueChange / h1.market_value) * 100 : 0;

      const entry = {
        ticker: h1.ticker,
        companyName: h1.company_name,
        prevShares: h1.shares,
        currShares: h2.shares,
        sharesChange,
        sharesChangePct: Math.round(sharesChangePct * 10) / 10,
        prevValue: h1.market_value,
        currValue: h2.market_value,
        valueChange,
        valueChangePct: Math.round(valueChangePct * 10) / 10,
        prevWeight: h1.weight_percent,
        currWeight: h2.weight_percent,
        weightChange: Math.round(weightChange * 10) / 10,
      };

      if (valueChange > 0.01) {
        increased.push(entry);
      } else if (valueChange < -0.01) {
        decreased.push(entry);
      } else {
        unchanged.push(entry);
      }
    }

    // Sort each category
    const sortByValueChange = (a, b) => Math.abs(b.valueChange) - Math.abs(a.valueChange);
    newPositions.sort((a, b) => b.marketValue - a.marketValue);
    closedPositions.sort((a, b) => b.marketValue - a.marketValue);
    increased.sort(sortByValueChange);
    decreased.sort(sortByValueChange);

    const institution = db.prepare('SELECT * FROM institutions WHERE id = ?').get(institution_id);

    res.json({
      success: true,
      data: {
        institution,
        q1: { quarter: q1, filingDate: filing1.filing_date, totalValue: filing1.total_value },
        q2: { quarter: q2, filingDate: filing2.filing_date, totalValue: filing2.total_value },
        summary: {
          newCount: newPositions.length,
          closedCount: closedPositions.length,
          increasedCount: increased.length,
          decreasedCount: decreased.length,
          unchangedCount: unchanged.length,
          totalValueChange: filing2.total_value - filing1.total_value,
          newTotalValue: newPositions.reduce((s, h) => s + h.marketValue, 0),
          closedTotalValue: closedPositions.reduce((s, h) => s + h.marketValue, 0),
        },
        newPositions,
        closedPositions,
        increased,
        decreased,
        unchanged,
      },
    });
  } catch (err) {
    console.error('Error comparing holdings:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
