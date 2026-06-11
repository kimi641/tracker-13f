import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getInstitution, getInstitutionFilings, compareHoldings } from '../api';
import './QuarterlyComparison.css';

function formatDollar(value) {
  if (!value && value !== 0) return 'N/A';
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1e9) return `${sign}$${(abs / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `${sign}$${(abs / 1e3).toFixed(1)}K`;
  return `${sign}$${abs.toFixed(0)}`;
}

function formatShares(shares) {
  if (!shares && shares !== 0) return 'N/A';
  if (shares >= 1e6) return `${(shares / 1e6).toFixed(2)}M`;
  if (shares >= 1e3) return `${(shares / 1e3).toFixed(0)}K`;
  return shares.toLocaleString();
}

function ChangeBadge({ value, isPercent }) {
  if (!value && value !== 0) return null;
  const cls = value > 0 ? 'value-positive' : value < 0 ? 'value-negative' : 'value-neutral';
  const sign = value > 0 ? '+' : '';
  const display = isPercent ? `${sign}${value.toFixed(1)}%` : `${sign}${formatDollar(value)}`;
  return <span className={cls}>{display}</span>;
}

export default function QuarterlyComparison() {
  const { id } = useParams();
  const [institution, setInstitution] = useState(null);
  const [filings, setFilings] = useState([]);
  const [q1, setQ1] = useState('');
  const [q2, setQ2] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comparing, setComparing] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('increased');

  useEffect(() => {
    Promise.all([
      getInstitution(id),
      getInstitutionFilings(id),
    ])
      .then(([instData, filingsData]) => {
        setInstitution(instData.data);
        const f = filingsData.data;
        setFilings(f);
        // Set q2 = latest, q1 = second latest
        if (f.length >= 2) {
          setQ2(f[0].quarter);
          setQ1(f[1].quarter);
        } else if (f.length === 1) {
          setQ2(f[0].quarter);
          setQ1(f[0].quarter);
        }
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [id]);

  const doCompare = useCallback(() => {
    if (!q1 || !q2 || q1 === q2) return;
    setComparing(true);
    compareHoldings(id, q1, q2)
      .then(result => {
        setData(result.data);
        setComparing(false);
      })
      .catch(err => {
        setError(err.message);
        setComparing(false);
      });
  }, [id, q1, q2]);

  useEffect(() => {
    if (q1 && q2 && q1 !== q2) {
      doCompare();
    }
  }, [q1, q2, doCompare]);

  if (loading) return <div className="loading">Loading</div>;
  if (error) return <div className="error-message">Error: {error}</div>;

  const tabs = [
    { key: 'increased', label: 'Increased', badge: data?.summary.increasedCount || 0, cls: 'badge-green' },
    { key: 'decreased', label: 'Decreased', badge: data?.summary.decreasedCount || 0, cls: 'badge-red' },
    { key: 'newPositions', label: 'New Positions', badge: data?.summary.newCount || 0, cls: 'badge-blue' },
    { key: 'closedPositions', label: 'Closed Positions', badge: data?.summary.closedCount || 0, cls: 'badge-orange' },
  ];

  const currentData = data ? data[activeTab] : [];

  return (
    <div>
      <div className="page-header">
        <div>
          <Link to={`/institution/${id}`} className="back-link">
            ← Back to {institution?.name}
          </Link>
          <h1>Quarterly Comparison</h1>
          <p className="subtitle">Compare holdings changes between quarters</p>
        </div>
      </div>

      {/* Quarter Selectors */}
      <div className="card">
        <div className="compare-selectors">
          <div className="selector-group">
            <label>Previous Quarter</label>
            <select value={q1} onChange={e => setQ1(e.target.value)}>
              {filings.map(f => (
                <option key={f.quarter} value={f.quarter}>{f.quarter} (filed {f.filing_date})</option>
              ))}
            </select>
          </div>
          <div className="selector-arrow">→</div>
          <div className="selector-group">
            <label>Current Quarter</label>
            <select value={q2} onChange={e => setQ2(e.target.value)}>
              {filings.map(f => (
                <option key={f.quarter} value={f.quarter}>{f.quarter} (filed {f.filing_date})</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {comparing && <div className="loading">Comparing holdings...</div>}

      {/* Summary */}
      {data && (
        <>
          <div className="summary-grid">
            <div className="summary-card">
              <div className="label">Portfolio Change</div>
              <div className={`value ${data.summary.totalValueChange >= 0 ? 'value-positive' : 'value-negative'}`}>
                {data.summary.totalValueChange >= 0 ? '+' : ''}{formatDollar(data.summary.totalValueChange)}
              </div>
            </div>
            <div className="summary-card">
              <div className="label">New Positions</div>
              <div className="value">{data.summary.newCount} <span style={{ fontSize: '0.8rem', fontWeight: 400 }}>({formatDollar(data.summary.newTotalValue)})</span></div>
            </div>
            <div className="summary-card">
              <div className="label">Closed Positions</div>
              <div className="value">{data.summary.closedCount} <span style={{ fontSize: '0.8rem', fontWeight: 400 }}>({formatDollar(data.summary.closedTotalValue)})</span></div>
            </div>
            <div className="summary-card">
              <div className="label">Net Activity</div>
              <div className="value">
                ↑{data.summary.increasedCount} / ↓{data.summary.decreasedCount}
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="tabs">
            {tabs.map(tab => (
              <button
                key={tab.key}
                className={`tab ${activeTab === tab.key ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
                {tab.badge > 0 && (
                  <span className={`badge ${tab.cls}`} style={{ marginLeft: 8 }}>{tab.badge}</span>
                )}
              </button>
            ))}
          </div>

          {/* Data Table */}
          <div className="card">
            <div className="table-container">
              {activeTab === 'newPositions' || activeTab === 'closedPositions' ? (
                <table>
                  <thead>
                    <tr>
                      <th>Ticker</th>
                      <th>Company</th>
                      <th className="text-right">Shares</th>
                      <th className="text-right">Market Value</th>
                      <th className="text-right">Weight %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentData.map((h, i) => (
                      <tr key={i}>
                        <td><span className="ticker-badge">{h.ticker || '—'}</span></td>
                        <td className="company-name-cell">{h.companyName}</td>
                        <td className="text-right">{formatShares(h.shares)}</td>
                        <td className="text-right value-cell">{formatDollar(h.marketValue)}</td>
                        <td className="text-right">{(h.weightPercent || 0).toFixed(2)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Ticker</th>
                      <th>Company</th>
                      <th className="text-right">Prev Shares</th>
                      <th className="text-right">Curr Shares</th>
                      <th className="text-right">Change</th>
                      <th className="text-right">Prev Value</th>
                      <th className="text-right">Curr Value</th>
                      <th className="text-right">Value Change</th>
                      <th className="text-right">Weight Δ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentData.map((h, i) => (
                      <tr key={i}>
                        <td><span className="ticker-badge">{h.ticker || '—'}</span></td>
                        <td className="company-name-cell">{h.companyName}</td>
                        <td className="text-right">{formatShares(h.prevShares)}</td>
                        <td className="text-right">{formatShares(h.currShares)}</td>
                        <td className="text-right">
                          <ChangeBadge value={h.sharesChange} />
                          <span style={{ fontSize: '0.75rem', marginLeft: 4 }}>
                            ({h.sharesChangePct >= 0 ? '+' : ''}{h.sharesChangePct}%)
                          </span>
                        </td>
                        <td className="text-right">{formatDollar(h.prevValue)}</td>
                        <td className="text-right">{formatDollar(h.currValue)}</td>
                        <td className="text-right">
                          <ChangeBadge value={h.valueChange} />
                          <span style={{ fontSize: '0.75rem', marginLeft: 4 }}>
                            ({h.valueChangePct >= 0 ? '+' : ''}{h.valueChangePct}%)
                          </span>
                        </td>
                        <td className="text-right">
                          <ChangeBadge value={h.weightChange} isPercent />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            {currentData.length === 0 && (
              <div className="empty-state">
                No {activeTab === 'newPositions' ? 'new' : activeTab === 'closedPositions' ? 'closed' : activeTab} positions
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
