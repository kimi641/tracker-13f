import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getInstitutions } from '../api';
import './InstitutionList.css';

function formatDollar(value) {
  if (!value) return 'N/A';
  if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
  if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
  return `$${(value / 1e3).toFixed(0)}K`;
}

export default function InstitutionList() {
  const [institutions, setInstitutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    getInstitutions()
      .then(data => {
        setInstitutions(data.data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const filtered = institutions.filter(inst =>
    inst.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="loading">Loading institutions</div>;
  if (error) return <div className="error-message">Error: {error}</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Institutional Holdings</h1>
          <p className="subtitle">Track 13F filings from top investment firms</p>
        </div>
        <div className="header-actions">
          <input
            type="text"
            placeholder="Search institutions..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      <div className="institution-grid">
        {filtered.map(inst => (
          <Link
            to={`/institution/${inst.id}`}
            key={inst.id}
            className="institution-card"
          >
            <div className="inst-card-header">
              <h3 className="inst-name">{inst.name}</h3>
              <span className="inst-cik">CIK: {inst.cik.replace(/^0+/, '')}</span>
            </div>
            {inst.description && (
              <p className="inst-description">{inst.description}</p>
            )}
            <div className="inst-meta">
              {inst.latest_quarter ? (
                <>
                  <div className="inst-stat">
                    <span className="inst-stat-label">Latest Quarter</span>
                    <span className="inst-stat-value">{inst.latest_quarter}</span>
                  </div>
                  <div className="inst-stat">
                    <span className="inst-stat-label">Portfolio Value</span>
                    <span className="inst-stat-value highlight">
                      {formatDollar(inst.latest_total_value)}
                    </span>
                  </div>
                  <div className="inst-stat">
                    <span className="inst-stat-label">Filings</span>
                    <span className="inst-stat-value">{inst.filing_count}</span>
                  </div>
                </>
              ) : (
                <div className="inst-stat">
                  <span className="inst-stat-label">Status</span>
                  <span className="inst-stat-value value-neutral">No filings yet</span>
                </div>
              )}
            </div>
            <div className="inst-card-footer">
              <span className="view-details">View Holdings →</span>
            </div>
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="empty-state">No institutions found matching "{search}"</div>
      )}
    </div>
  );
}
