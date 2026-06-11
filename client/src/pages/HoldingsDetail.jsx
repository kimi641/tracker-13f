import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getInstitution, getInstitutionFilings, getHoldings } from '../api';
import './HoldingsDetail.css';

function formatDollar(value) {
  if (!value && value !== 0) return 'N/A';
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1e12) return `${sign}$${(abs / 1e12).toFixed(2)}T`;
  if (abs >= 1e9) return `${sign}$${(abs / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `${sign}$${(abs / 1e3).toFixed(1)}K`;
  return `${sign}$${abs.toFixed(0)}`;
}

function formatShares(shares) {
  if (!shares && shares !== 0) return 'N/A';
  if (shares >= 1e9) return `${(shares / 1e9).toFixed(2)}B`;
  if (shares >= 1e6) return `${(shares / 1e6).toFixed(2)}M`;
  if (shares >= 1e3) return `${(shares / 1e3).toFixed(0)}K`;
  return shares.toLocaleString();
}

export default function HoldingsDetail() {
  const { id } = useParams();
  const [institution, setInstitution] = useState(null);
  const [filings, setFilings] = useState([]);
  const [selectedQuarter, setSelectedQuarter] = useState('');
  const [holdings, setHoldings] = useState([]);
  const [filing, setFiling] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortBy, setSortBy] = useState('market_value');
  const [sortDir, setSortDir] = useState('desc');

  useEffect(() => {
    Promise.all([
      getInstitution(id),
      getInstitutionFilings(id),
    ])
      .then(([instData, filingsData]) => {
        setInstitution(instData.data);
        setFilings(filingsData.data);
        // Auto-select the latest quarter
        if (filingsData.data.length > 0) {
          const latest = filingsData.data[0].quarter;
          setSelectedQuarter(latest);
        }
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [id]);

  useEffect(() => {
    if (!selectedQuarter || !id) return;
    setLoading(true);
    getHoldings({ institution_id: id, quarter: selectedQuarter })
      .then(data => {
        setHoldings(data.data.holdings || []);
        setFiling(data.data.filing);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [id, selectedQuarter]);

  const sorted = [...holdings].sort((a, b) => {
    let cmp = 0;
    switch (sortBy) {
      case 'ticker':
        cmp = (a.ticker || '').localeCompare(b.ticker || '');
        break;
      case 'company_name':
        cmp = (a.company_name || '').localeCompare(b.company_name || '');
        break;
      case 'shares':
        cmp = (a.shares || 0) - (b.shares || 0);
        break;
      case 'market_value':
        cmp = (a.market_value || 0) - (b.market_value || 0);
        break;
      case 'weight_percent':
        cmp = (a.weight_percent || 0) - (b.weight_percent || 0);
        break;
      default:
        cmp = 0;
    }
    return sortDir === 'desc' ? -cmp : cmp;
  });

  const handleSort = (col) => {
    if (sortBy === col) {
      setSortDir(d => d === 'desc' ? 'asc' : 'desc');
    } else {
      setSortBy(col);
      setSortDir('desc');
    }
  };

  const SortArrow = ({ col }) => {
    if (sortBy !== col) return <span className="sort-arrow">↕</span>;
    return <span className="sort-arrow active">{sortDir === 'desc' ? '↓' : '↑'}</span>;
  };

  if (loading && !institution) return <div className="loading">Loading institution</div>;
  if (error) return <div className="error-message">Error: {error}</div>;
  if (!institution) return <div className="error-message">Institution not found</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <Link to="/" className="back-link">← All Institutions</Link>
          <h1>{institution.name}</h1>
          <p className="subtitle">CIK: {institution.cik.replace(/^0+/, '')}</p>
        </div>
        <div className="header-actions">
          <Link to={`/institution/${id}/compare`} className="btn">
            📊 Quarterly Comparison
          </Link>
          <Link to={`/institution/${id}/trend`} className="btn btn-primary">
            📈 Trend Chart
          </Link>
        </div>
      </div>

      {/* Sub-nav tabs */}
      <div className="tabs-container">
        <div className="sub-nav">
          {filings.map(f => (
            <button
              key={f.quarter}
              className={`sub-nav-item ${selectedQuarter === f.quarter ? 'active' : ''}`}
              onClick={() => setSelectedQuarter(f.quarter)}
            >
              <span className="quarter-label">{f.quarter}</span>
              <span className="quarter-date">as of {f.report_date}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      {filing && (
        <div className="summary-grid">
          <div className="summary-card">
            <div className="label">Total Portfolio Value</div>
            <div className="value">{formatDollar(filing.total_value)}</div>
          </div>
          <div className="summary-card">
            <div className="label">Number of Positions</div>
            <div className="value">{holdings.length}</div>
          </div>
          <div className="summary-card">
            <div className="label">Report Date</div>
            <div className="value" style={{ fontSize: '1.1rem' }}>{filing.report_date}</div>
          </div>
          <div className="summary-card">
            <div className="label">Filing Date</div>
            <div className="value" style={{ fontSize: '1.1rem' }}>{filing.filing_date}</div>
          </div>
        </div>
      )}

      {/* Holdings Table */}
      <div className="card">
        <div className="card-header">
          Holdings Detail — {selectedQuarter}
          {loading && <span className="loading-inline">Loading...</span>}
        </div>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th onClick={() => handleSort('ticker')} style={{ cursor: 'pointer' }}>
                  Ticker <SortArrow col="ticker" />
                </th>
                <th onClick={() => handleSort('company_name')} style={{ cursor: 'pointer' }}>
                  Company <SortArrow col="company_name" />
                </th>
                <th onClick={() => handleSort('shares')} style={{ cursor: 'pointer' }} className="text-right">
                  Shares <SortArrow col="shares" />
                </th>
                <th onClick={() => handleSort('market_value')} style={{ cursor: 'pointer' }} className="text-right">
                  Market Value <SortArrow col="market_value" />
                </th>
                <th onClick={() => handleSort('weight_percent')} style={{ cursor: 'pointer' }} className="text-right">
                  Weight % <SortArrow col="weight_percent" />
                </th>
                <th className="text-center">Type</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((h, i) => (
                <tr key={h.id || i}>
                  <td>
                    <span className="ticker-badge">{h.ticker || '—'}</span>
                  </td>
                  <td className="company-name-cell">{h.company_name}</td>
                  <td className="text-right">{formatShares(h.shares)}</td>
                  <td className="text-right value-cell">{formatDollar(h.market_value)}</td>
                  <td className="text-right">
                    <div className="weight-bar-container">
                      <div
                        className="weight-bar"
                        style={{ width: `${Math.min(h.weight_percent || 0, 100)}%` }}
                      />
                      <span className="weight-text">{(h.weight_percent || 0).toFixed(2)}%</span>
                    </div>
                  </td>
                  <td className="text-center">
                    {h.put_call ? (
                      <span className={`badge ${h.put_call === 'PUT' ? 'badge-red' : 'badge-green'}`}>
                        {h.put_call}
                      </span>
                    ) : (
                      <span className="badge badge-blue">COM</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {sorted.length === 0 && !loading && (
          <div className="empty-state">No holdings data for {selectedQuarter}</div>
        )}
      </div>
    </div>
  );
}
