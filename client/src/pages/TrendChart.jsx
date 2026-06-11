import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer,
} from 'recharts';
import { getInstitution, getInstitutionTrend } from '../api';
import './TrendChart.css';

const COLORS = [
  '#3b82f6', '#22c55e', '#ef4444', '#f59e0b', '#06b6d4',
  '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#6366f1',
  '#84cc16', '#e11d48', '#0ea5e9', '#a855f7', '#10b981',
];

function formatDollar(value) {
  if (!value && value !== 0) return 'N/A';
  if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
  return `$${(value / 1e3).toFixed(1)}K`;
}

export default function TrendChart() {
  const { id } = useParams();
  const [institution, setInstitution] = useState(null);
  const [trendData, setTrendData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [topN, setTopN] = useState(8);
  const [selectedHoldings, setSelectedHoldings] = useState([]);

  const fetchTrend = (n) => {
    getInstitutionTrend(id, n)
      .then(data => {
        setTrendData(data.data);
        // Select all by default
        setSelectedHoldings((data.data?.holdings || []).map((_, i) => i));
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    Promise.all([
      getInstitution(id),
      getInstitutionTrend(id, topN),
    ])
      .then(([instData, trendResult]) => {
        setInstitution(instData.data);
        setTrendData(trendResult.data);
        setSelectedHoldings((trendResult.data?.holdings || []).map((_, i) => i));
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [id, topN]);

  // Transform data for Recharts
  // Each row: { quarter: '2024Q2', AAPL: 74.4, BAC: 42.0, ... } (in billions)
  const chartData = [];
  if (trendData) {
    const { quarters, holdings } = trendData;
    for (let i = 0; i < quarters.length; i++) {
      const row = { quarter: quarters[i] };
      for (let j = 0; j < holdings.length; j++) {
        if (selectedHoldings.includes(j)) {
          row[holdings[j].ticker] = holdings[j].data[i] / 1e9; // Convert to billions
        }
      }
      chartData.push(row);
    }
  }

  const toggleHolding = (idx) => {
    setSelectedHoldings(prev =>
      prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]
    );
  };

  if (loading) return <div className="loading">Loading trend data</div>;
  if (error) return <div className="error-message">Error: {error}</div>;

  const selectedTickers = selectedHoldings.map(i => trendData?.holdings[i]);

  return (
    <div>
      <div className="page-header">
        <div>
          <Link to={`/institution/${id}`} className="back-link">
            ← Back to {institution?.name}
          </Link>
          <h1>TOP Holdings Trend</h1>
          <p className="subtitle">Tracking core position changes across quarters</p>
        </div>
      </div>

      {/* Controls */}
      <div className="card trend-controls">
        <div className="controls-row">
          <div className="control-group">
            <label>Top N Holdings</label>
            <select value={topN} onChange={e => { setTopN(Number(e.target.value)); setLoading(true); }}>
              <option value={5}>Top 5</option>
              <option value={8}>Top 8</option>
              <option value={10}>Top 10</option>
              <option value={15}>Top 15</option>
            </select>
          </div>
        </div>

        {/* Legend / Toggle */}
        {trendData && (
          <div className="holding-toggles">
            <span className="toggle-label">Toggle holdings:</span>
            {trendData.holdings.map((h, i) => (
              <button
                key={h.ticker}
                className={`toggle-chip ${selectedHoldings.includes(i) ? 'active' : ''}`}
                style={{
                  borderColor: selectedHoldings.includes(i) ? COLORS[i % COLORS.length] : 'var(--border-color)',
                }}
                onClick={() => toggleHolding(i)}
              >
                <span
                  className="color-dot"
                  style={{ background: COLORS[i % COLORS.length] }}
                />
                {h.ticker}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Chart */}
      <div className="card">
        <div className="card-header">
          Portfolio Value Trend (Billions USD)
          {trendData && trendData.quarters.length === 1 && (
            <span className="value-neutral" style={{ marginLeft: 12, fontSize: '0.85rem' }}>
              (Only 1 quarter of data — need multiple quarters for a trend line)
            </span>
          )}
        </div>
        <div className="chart-container">
          {chartData.length > 1 ? (
            <ResponsiveContainer width="100%" height={500}>
              <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3a" />
                <XAxis
                  dataKey="quarter"
                  stroke="#5c6278"
                  tick={{ fill: '#8b92a8', fontSize: 13 }}
                  tickLine={{ stroke: '#2a2d3a' }}
                />
                <YAxis
                  stroke="#5c6278"
                  tick={{ fill: '#8b92a8', fontSize: 12 }}
                  tickLine={{ stroke: '#2a2d3a' }}
                  tickFormatter={v => `$${v.toFixed(0)}B`}
                  width={70}
                />
                <Tooltip
                  contentStyle={{
                    background: '#1a1d2e',
                    border: '1px solid #2a2d3a',
                    borderRadius: '10px',
                    fontSize: '0.85rem',
                  }}
                  labelStyle={{ color: '#e8edf5', fontWeight: 600 }}
                  formatter={(value) => [`$${value.toFixed(2)}B`]}
                />
                <Legend
                  wrapperStyle={{ paddingTop: 16 }}
                />
                {selectedTickers.map((h, i) => {
                  const idx = trendData.holdings.findIndex(x => x.ticker === h.ticker);
                  return (
                    <Line
                      key={h.ticker}
                      type="monotone"
                      dataKey={h.ticker}
                      name={`${h.ticker}`}
                      stroke={COLORS[idx % COLORS.length]}
                      strokeWidth={2.5}
                      dot={{ r: 5, strokeWidth: 2 }}
                      activeDot={{ r: 7 }}
                    />
                  );
                })}
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="chart-container">
              {/* Single quarter: show bar chart alternative */}
              <div style={{ height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
                <p className="value-neutral">
                  Need data from multiple quarters to show trends.
                </p>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  Available quarters: {trendData?.quarters.join(', ') || 'none'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Data Summary Table */}
      {trendData && (
        <div className="card">
          <div className="card-header">Holdings Summary Table (Billions USD)</div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Ticker</th>
                  <th>Company</th>
                  {trendData.quarters.map(q => (
                    <th key={q} className="text-right">{q}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {trendData.holdings.map((h, i) => (
                  <tr key={h.ticker}>
                    <td>
                      <span className="ticker-badge">{h.ticker}</span>
                    </td>
                    <td className="company-name-cell">{h.companyName}</td>
                    {h.data.map((v, j) => (
                      <td key={j} className="text-right value-cell">
                        {v > 0 ? `$${(v / 1e9).toFixed(2)}B` : '—'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
