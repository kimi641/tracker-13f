import db from './db.js';

export default function seed() {
  const insertInstitution = db.prepare(
    'INSERT OR IGNORE INTO institutions (cik, name, description) VALUES (?, ?, ?)'
  );
  const insertFiling = db.prepare(
    `INSERT OR IGNORE INTO filings (institution_id, accession_number, filing_date, quarter, report_date, total_value, filing_url)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  const insertHolding = db.prepare(
    `INSERT INTO holdings (filing_id, cusip, ticker, company_name, security_type, shares, market_value, weight_percent, put_call)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const institutions = [
    { cik: '0001067983', name: 'Berkshire Hathaway Inc.', description: 'Led by Warren Buffett. One of the worlds largest investment firms with a diversified portfolio focused on long-term value.' },
    { cik: '0001350694', name: 'Bridgewater Associates, LP', description: 'The worlds largest hedge fund, founded by Ray Dalio. Known for its global macro strategy and risk parity approach.' },
    { cik: '0001800059', name: 'ARK Investment Management LLC', description: 'Led by Cathie Wood. Focused on disruptive innovation across genomics, fintech, AI, and autonomous technology.' },
    { cik: '0001037389', name: 'Renaissance Technologies LLC', description: 'Legendary quantitative hedge fund founded by Jim Simons. Known for its Medallion Fund and systematic strategies.' },
    { cik: '0001061768', name: 'Baupost Group, LLC', description: 'Value-oriented hedge fund led by Seth Klarman. Known for deep value investing and holding significant cash reserves.' },
    { cik: '0001336528', name: 'Pershing Square Capital Management, L.P.', description: 'Activist hedge fund led by Bill Ackman. Takes concentrated positions and engages with management to unlock value.' },
    { cik: '0001029155', name: 'Soros Fund Management LLC', description: 'Family office of George Soros. Invests across public and private markets with a global macro perspective.' },
    { cik: '0001040273', name: 'Third Point LLC', description: 'Event-driven, value-oriented hedge fund led by Dan Loeb. Combines activism with fundamental analysis.' },
  ];

  // Holdings data keyed by institution name -> quarter -> array of holdings
  const holdingsData = {
    'Berkshire Hathaway Inc.': {
      '2024Q2': {
        filingDate: '2024-08-14',
        reportDate: '2024-06-30',
        totalValue: 266000000000,
        accessionNumber: '0000950123-24-007500',
        holdings: [
          { ticker: 'AAPL', companyName: 'Apple Inc.', shares: 400000000, marketValue: 74400000000, weightPercent: 28.0 },
          { ticker: 'BAC', companyName: 'Bank of America Corp.', shares: 1030000000, marketValue: 42000000000, weightPercent: 15.8 },
          { ticker: 'AXP', companyName: 'American Express Co.', shares: 151610000, marketValue: 40000000000, weightPercent: 15.0 },
          { ticker: 'KO', companyName: 'Coca-Cola Co.', shares: 400000000, marketValue: 24000000000, weightPercent: 9.0 },
          { ticker: 'CVX', companyName: 'Chevron Corp.', shares: 118610000, marketValue: 18000000000, weightPercent: 6.8 },
          { ticker: 'OXY', companyName: 'Occidental Petroleum Corp.', shares: 255000000, marketValue: 15000000000, weightPercent: 5.6 },
          { ticker: 'KHC', companyName: 'Kraft Heinz Co.', shares: 325634000, marketValue: 11000000000, weightPercent: 4.1 },
          { ticker: 'C', companyName: 'Citigroup Inc.', shares: 55000000, marketValue: 3500000000, weightPercent: 1.3 },
          { ticker: 'KR', companyName: 'Kroger Co.', shares: 50000000, marketValue: 2800000000, weightPercent: 1.1 },
          { ticker: 'SIRI', companyName: 'Sirius XM Holdings Inc.', shares: 95000000, marketValue: 2500000000, weightPercent: 0.9 },
        ],
      },
      '2024Q3': {
        filingDate: '2024-11-14',
        reportDate: '2024-09-30',
        totalValue: 259000000000,
        accessionNumber: '0000950123-24-010200',
        holdings: [
          { ticker: 'AAPL', companyName: 'Apple Inc.', shares: 300000000, marketValue: 57000000000, weightPercent: 22.0 },
          { ticker: 'BAC', companyName: 'Bank of America Corp.', shares: 1040000000, marketValue: 45000000000, weightPercent: 17.4 },
          { ticker: 'AXP', companyName: 'American Express Co.', shares: 151610000, marketValue: 42000000000, weightPercent: 16.2 },
          { ticker: 'KO', companyName: 'Coca-Cola Co.', shares: 400000000, marketValue: 25000000000, weightPercent: 9.7 },
          { ticker: 'CVX', companyName: 'Chevron Corp.', shares: 119000000, marketValue: 17500000000, weightPercent: 6.8 },
          { ticker: 'OXY', companyName: 'Occidental Petroleum Corp.', shares: 260000000, marketValue: 15800000000, weightPercent: 6.1 },
          { ticker: 'KHC', companyName: 'Kraft Heinz Co.', shares: 325634000, marketValue: 11500000000, weightPercent: 4.4 },
          { ticker: 'CB', companyName: 'Chubb Ltd.', shares: 27000000, marketValue: 7200000000, weightPercent: 2.8 },
          { ticker: 'DVA', companyName: 'DaVita Inc.', shares: 36000000, marketValue: 5500000000, weightPercent: 2.1 },
          { ticker: 'C', companyName: 'Citigroup Inc.', shares: 55000000, marketValue: 3600000000, weightPercent: 1.4 },
        ],
      },
      '2024Q4': {
        filingDate: '2025-02-14',
        reportDate: '2024-12-31',
        totalValue: 267000000000,
        accessionNumber: '0000950123-25-002800',
        holdings: [
          { ticker: 'AAPL', companyName: 'Apple Inc.', shares: 200000000, marketValue: 44000000000, weightPercent: 16.5 },
          { ticker: 'BAC', companyName: 'Bank of America Corp.', shares: 1050000000, marketValue: 49000000000, weightPercent: 18.4 },
          { ticker: 'AXP', companyName: 'American Express Co.', shares: 151610000, marketValue: 44000000000, weightPercent: 16.5 },
          { ticker: 'KO', companyName: 'Coca-Cola Co.', shares: 400000000, marketValue: 26000000000, weightPercent: 9.8 },
          { ticker: 'CVX', companyName: 'Chevron Corp.', shares: 120000000, marketValue: 19000000000, weightPercent: 7.1 },
          { ticker: 'OXY', companyName: 'Occidental Petroleum Corp.', shares: 265000000, marketValue: 16500000000, weightPercent: 6.2 },
          { ticker: 'KHC', companyName: 'Kraft Heinz Co.', shares: 325634000, marketValue: 12000000000, weightPercent: 4.5 },
          { ticker: 'CB', companyName: 'Chubb Ltd.', shares: 27000000, marketValue: 7600000000, weightPercent: 2.9 },
          { ticker: 'DVA', companyName: 'DaVita Inc.', shares: 36000000, marketValue: 5800000000, weightPercent: 2.2 },
          { ticker: 'C', companyName: 'Citigroup Inc.', shares: 55000000, marketValue: 3700000000, weightPercent: 1.4 },
          { ticker: 'KR', companyName: 'Kroger Co.', shares: 50000000, marketValue: 3100000000, weightPercent: 1.2 },
          { ticker: 'SIRI', companyName: 'Sirius XM Holdings Inc.', shares: 100000000, marketValue: 2900000000, weightPercent: 1.1 },
        ],
      },
      '2025Q1': {
        filingDate: '2025-05-15',
        reportDate: '2025-03-31',
        totalValue: 275000000000,
        accessionNumber: '0000950123-25-005100',
        holdings: [
          { ticker: 'BAC', companyName: 'Bank of America Corp.', shares: 1060000000, marketValue: 52000000000, weightPercent: 18.9 },
          { ticker: 'AXP', companyName: 'American Express Co.', shares: 151610000, marketValue: 46000000000, weightPercent: 16.7 },
          { ticker: 'AAPL', companyName: 'Apple Inc.', shares: 150000000, marketValue: 33000000000, weightPercent: 12.0 },
          { ticker: 'KO', companyName: 'Coca-Cola Co.', shares: 400000000, marketValue: 28000000000, weightPercent: 10.2 },
          { ticker: 'CVX', companyName: 'Chevron Corp.', shares: 122000000, marketValue: 20000000000, weightPercent: 7.3 },
          { ticker: 'OXY', companyName: 'Occidental Petroleum Corp.', shares: 270000000, marketValue: 17500000000, weightPercent: 6.4 },
          { ticker: 'KHC', companyName: 'Kraft Heinz Co.', shares: 325634000, marketValue: 13000000000, weightPercent: 4.7 },
          { ticker: 'CB', companyName: 'Chubb Ltd.', shares: 29000000, marketValue: 8500000000, weightPercent: 3.1 },
          { ticker: 'DVA', companyName: 'DaVita Inc.', shares: 36000000, marketValue: 6200000000, weightPercent: 2.3 },
          { ticker: 'KR', companyName: 'Kroger Co.', shares: 50000000, marketValue: 3500000000, weightPercent: 1.3 },
          { ticker: 'SIRI', companyName: 'Sirius XM Holdings Inc.', shares: 105000000, marketValue: 3200000000, weightPercent: 1.2 },
          { ticker: 'AMZN', companyName: 'Amazon.com Inc.', shares: 12000000, marketValue: 2400000000, weightPercent: 0.9 },
        ],
      },
    },

    'Bridgewater Associates, LP': {
      '2024Q4': {
        filingDate: '2025-02-13',
        reportDate: '2024-12-31',
        totalValue: 19800000000,
        accessionNumber: '0001350694-25-000020',
        holdings: [
          { ticker: 'SPY', companyName: 'SPDR S&P 500 ETF Trust', shares: 6000000, marketValue: 3510000000, weightPercent: 17.7 },
          { ticker: 'IVV', companyName: 'iShares Core S&P 500 ETF', shares: 5000000, marketValue: 2920000000, weightPercent: 14.7 },
          { ticker: 'IEMG', companyName: 'iShares Core MSCI Emerging Markets ETF', shares: 25000000, marketValue: 1400000000, weightPercent: 7.1 },
          { ticker: 'EEM', companyName: 'iShares MSCI Emerging Markets ETF', shares: 25000000, marketValue: 1200000000, weightPercent: 6.1 },
          { ticker: 'IWM', companyName: 'iShares Russell 2000 ETF', shares: 5000000, marketValue: 1100000000, weightPercent: 5.6 },
          { ticker: 'QQQ', companyName: 'Invesco QQQ Trust', shares: 1500000, marketValue: 770000000, weightPercent: 3.9 },
          { ticker: 'MSFT', companyName: 'Microsoft Corp.', shares: 1200000, marketValue: 504000000, weightPercent: 2.5 },
          { ticker: 'GOOGL', companyName: 'Alphabet Inc. Class A', shares: 2200000, marketValue: 418000000, weightPercent: 2.1 },
          { ticker: 'NVDA', companyName: 'NVIDIA Corp.', shares: 3000000, marketValue: 405000000, weightPercent: 2.0 },
          { ticker: 'BABA', companyName: 'Alibaba Group Holding Ltd.', shares: 3500000, marketValue: 315000000, weightPercent: 1.6 },
          { ticker: 'AMZN', companyName: 'Amazon.com Inc.', shares: 1500000, marketValue: 330000000, weightPercent: 1.7 },
          { ticker: 'META', companyName: 'Meta Platforms Inc.', shares: 450000, marketValue: 270000000, weightPercent: 1.4 },
        ],
      },
      '2025Q1': {
        filingDate: '2025-05-14',
        reportDate: '2025-03-31',
        totalValue: 21500000000,
        accessionNumber: '0001350694-25-000045',
        holdings: [
          { ticker: 'SPY', companyName: 'SPDR S&P 500 ETF Trust', shares: 7000000, marketValue: 4200000000, weightPercent: 19.5 },
          { ticker: 'IVV', companyName: 'iShares Core S&P 500 ETF', shares: 5500000, marketValue: 3300000000, weightPercent: 15.3 },
          { ticker: 'IEMG', companyName: 'iShares Core MSCI Emerging Markets ETF', shares: 20000000, marketValue: 1180000000, weightPercent: 5.5 },
          { ticker: 'EEM', companyName: 'iShares MSCI Emerging Markets ETF', shares: 28000000, marketValue: 1400000000, weightPercent: 6.5 },
          { ticker: 'IWM', companyName: 'iShares Russell 2000 ETF', shares: 4500000, marketValue: 1035000000, weightPercent: 4.8 },
          { ticker: 'QQQ', companyName: 'Invesco QQQ Trust', shares: 1800000, marketValue: 950000000, weightPercent: 4.4 },
          { ticker: 'MSFT', companyName: 'Microsoft Corp.', shares: 1500000, marketValue: 660000000, weightPercent: 3.1 },
          { ticker: 'NVDA', companyName: 'NVIDIA Corp.', shares: 4000000, marketValue: 560000000, weightPercent: 2.6 },
          { ticker: 'GOOGL', companyName: 'Alphabet Inc. Class A', shares: 2000000, marketValue: 400000000, weightPercent: 1.9 },
          { ticker: 'TLT', companyName: 'iShares 20+ Year Treasury Bond ETF', shares: 4000000, marketValue: 360000000, weightPercent: 1.7 },
          { ticker: 'AMZN', companyName: 'Amazon.com Inc.', shares: 1800000, marketValue: 414000000, weightPercent: 1.9 },
          { ticker: 'META', companyName: 'Meta Platforms Inc.', shares: 500000, marketValue: 310000000, weightPercent: 1.4 },
        ],
      },
    },

    'ARK Investment Management LLC': {
      '2024Q4': {
        filingDate: '2025-02-13',
        reportDate: '2024-12-31',
        totalValue: 11800000000,
        accessionNumber: '0001800059-25-000015',
        holdings: [
          { ticker: 'TSLA', companyName: 'Tesla Inc.', shares: 4500000, marketValue: 1485000000, weightPercent: 12.6 },
          { ticker: 'COIN', companyName: 'Coinbase Global Inc.', shares: 3500000, marketValue: 910000000, weightPercent: 7.7 },
          { ticker: 'ROKU', companyName: 'Roku Inc.', shares: 8500000, marketValue: 680000000, weightPercent: 5.8 },
          { ticker: 'SQ', companyName: 'Block Inc.', shares: 6000000, marketValue: 540000000, weightPercent: 4.6 },
          { ticker: 'ZM', companyName: 'Zoom Video Communications Inc.', shares: 6500000, marketValue: 520000000, weightPercent: 4.4 },
          { ticker: 'CRSP', companyName: 'CRISPR Therapeutics AG', shares: 8000000, marketValue: 480000000, weightPercent: 4.1 },
          { ticker: 'SHOP', companyName: 'Shopify Inc.', shares: 4000000, marketValue: 420000000, weightPercent: 3.6 },
          { ticker: 'PATH', companyName: 'UiPath Inc.', shares: 13000000, marketValue: 390000000, weightPercent: 3.3 },
          { ticker: 'U', companyName: 'Unity Software Inc.', shares: 6000000, marketValue: 300000000, weightPercent: 2.5 },
          { ticker: 'PLTR', companyName: 'Palantir Technologies Inc.', shares: 5000000, marketValue: 380000000, weightPercent: 3.2 },
          { ticker: 'HOOD', companyName: 'Robinhood Markets Inc.', shares: 7000000, marketValue: 280000000, weightPercent: 2.4 },
          { ticker: 'RBLX', companyName: 'Roblox Corp.', shares: 3500000, marketValue: 245000000, weightPercent: 2.1 },
        ],
      },
      '2025Q1': {
        filingDate: '2025-05-14',
        reportDate: '2025-03-31',
        totalValue: 10600000000,
        accessionNumber: '0001800059-25-000032',
        holdings: [
          { ticker: 'TSLA', companyName: 'Tesla Inc.', shares: 3800000, marketValue: 1102000000, weightPercent: 10.4 },
          { ticker: 'COIN', companyName: 'Coinbase Global Inc.', shares: 4200000, marketValue: 1260000000, weightPercent: 11.9 },
          { ticker: 'ROKU', companyName: 'Roku Inc.', shares: 7800000, marketValue: 585000000, weightPercent: 5.5 },
          { ticker: 'SQ', companyName: 'Block Inc.', shares: 5500000, marketValue: 467500000, weightPercent: 4.4 },
          { ticker: 'ZM', companyName: 'Zoom Video Communications Inc.', shares: 6000000, marketValue: 450000000, weightPercent: 4.2 },
          { ticker: 'PLTR', companyName: 'Palantir Technologies Inc.', shares: 8000000, marketValue: 640000000, weightPercent: 6.0 },
          { ticker: 'HOOD', companyName: 'Robinhood Markets Inc.', shares: 9000000, marketValue: 405000000, weightPercent: 3.8 },
          { ticker: 'SHOP', companyName: 'Shopify Inc.', shares: 3500000, marketValue: 350000000, weightPercent: 3.3 },
          { ticker: 'PATH', companyName: 'UiPath Inc.', shares: 11000000, marketValue: 302500000, weightPercent: 2.9 },
          { ticker: 'CRSP', companyName: 'CRISPR Therapeutics AG', shares: 7000000, marketValue: 385000000, weightPercent: 3.6 },
          { ticker: 'RBLX', companyName: 'Roblox Corp.', shares: 4000000, marketValue: 300000000, weightPercent: 2.8 },
          { ticker: 'TEM', companyName: 'Tempus AI Inc.', shares: 5000000, marketValue: 225000000, weightPercent: 2.1 },
        ],
      },
    },

    'Renaissance Technologies LLC': {
      '2024Q4': {
        filingDate: '2025-02-13',
        reportDate: '2024-12-31',
        totalValue: 65000000000,
        accessionNumber: '0001037389-25-000012',
        holdings: [
          { ticker: 'NVDA', companyName: 'NVIDIA Corp.', shares: 25000000, marketValue: 3375000000, weightPercent: 5.2 },
          { ticker: 'AAPL', companyName: 'Apple Inc.', shares: 15000000, marketValue: 3300000000, weightPercent: 5.1 },
          { ticker: 'MSFT', companyName: 'Microsoft Corp.', shares: 7000000, marketValue: 2940000000, weightPercent: 4.5 },
          { ticker: 'META', companyName: 'Meta Platforms Inc.', shares: 4000000, marketValue: 2400000000, weightPercent: 3.7 },
          { ticker: 'AMZN', companyName: 'Amazon.com Inc.', shares: 10000000, marketValue: 2200000000, weightPercent: 3.4 },
          { ticker: 'GOOGL', companyName: 'Alphabet Inc. Class A', shares: 10000000, marketValue: 1900000000, weightPercent: 2.9 },
          { ticker: 'AVGO', companyName: 'Broadcom Inc.', shares: 8000000, marketValue: 1856000000, weightPercent: 2.9 },
          { ticker: 'LLY', companyName: 'Eli Lilly and Co.', shares: 2000000, marketValue: 1660000000, weightPercent: 2.6 },
          { ticker: 'JPM', companyName: 'JPMorgan Chase & Co.', shares: 6000000, marketValue: 1440000000, weightPercent: 2.2 },
          { ticker: 'V', companyName: 'Visa Inc.', shares: 4000000, marketValue: 1280000000, weightPercent: 2.0 },
        ],
      },
      '2025Q1': {
        filingDate: '2025-05-14',
        reportDate: '2025-03-31',
        totalValue: 68000000000,
        accessionNumber: '0001037389-25-000028',
        holdings: [
          { ticker: 'NVDA', companyName: 'NVIDIA Corp.', shares: 28000000, marketValue: 3920000000, weightPercent: 5.8 },
          { ticker: 'AAPL', companyName: 'Apple Inc.', shares: 14000000, marketValue: 3080000000, weightPercent: 4.5 },
          { ticker: 'MSFT', companyName: 'Microsoft Corp.', shares: 8000000, marketValue: 3520000000, weightPercent: 5.2 },
          { ticker: 'META', companyName: 'Meta Platforms Inc.', shares: 4500000, marketValue: 2790000000, weightPercent: 4.1 },
          { ticker: 'AMZN', companyName: 'Amazon.com Inc.', shares: 11000000, marketValue: 2530000000, weightPercent: 3.7 },
          { ticker: 'GOOGL', companyName: 'Alphabet Inc. Class A', shares: 9500000, marketValue: 1900000000, weightPercent: 2.8 },
          { ticker: 'AVGO', companyName: 'Broadcom Inc.', shares: 9000000, marketValue: 2160000000, weightPercent: 3.2 },
          { ticker: 'LLY', companyName: 'Eli Lilly and Co.', shares: 2200000, marketValue: 1870000000, weightPercent: 2.8 },
          { ticker: 'JPM', companyName: 'JPMorgan Chase & Co.', shares: 6500000, marketValue: 1625000000, weightPercent: 2.4 },
          { ticker: 'TSLA', companyName: 'Tesla Inc.', shares: 5000000, marketValue: 1450000000, weightPercent: 2.1 },
        ],
      },
    },

    'Baupost Group, LLC': {
      '2024Q4': {
        filingDate: '2025-02-13',
        reportDate: '2024-12-31',
        totalValue: 8200000000,
        accessionNumber: '0001061768-25-000010',
        holdings: [
          { ticker: 'GOOGL', companyName: 'Alphabet Inc. Class A', shares: 18000000, marketValue: 3420000000, weightPercent: 41.7 },
          { ticker: 'LBTYK', companyName: 'Liberty Global plc Class C', shares: 45000000, marketValue: 900000000, weightPercent: 11.0 },
          { ticker: 'FIS', companyName: 'Fidelity National Information Services Inc.', shares: 8000000, marketValue: 640000000, weightPercent: 7.8 },
          { ticker: 'VZ', companyName: 'Verizon Communications Inc.', shares: 10000000, marketValue: 420000000, weightPercent: 5.1 },
          { ticker: 'WFC', companyName: 'Wells Fargo & Co.', shares: 5000000, marketValue: 350000000, weightPercent: 4.3 },
          { ticker: 'FOX', companyName: 'Fox Corp Class B', shares: 6000000, marketValue: 240000000, weightPercent: 2.9 },
          { ticker: 'AGO', companyName: 'Assured Guaranty Ltd.', shares: 2500000, marketValue: 200000000, weightPercent: 2.4 },
          { ticker: 'EURN', companyName: 'Euronav NV', shares: 5000000, marketValue: 175000000, weightPercent: 2.1 },
        ],
      },
      '2025Q1': {
        filingDate: '2025-05-14',
        reportDate: '2025-03-31',
        totalValue: 8800000000,
        accessionNumber: '0001061768-25-000025',
        holdings: [
          { ticker: 'GOOGL', companyName: 'Alphabet Inc. Class A', shares: 20000000, marketValue: 4000000000, weightPercent: 45.5 },
          { ticker: 'LBTYK', companyName: 'Liberty Global plc Class C', shares: 42000000, marketValue: 798000000, weightPercent: 9.1 },
          { ticker: 'FIS', companyName: 'Fidelity National Information Services Inc.', shares: 7500000, marketValue: 562500000, weightPercent: 6.4 },
          { ticker: 'VZ', companyName: 'Verizon Communications Inc.', shares: 10500000, marketValue: 462000000, weightPercent: 5.3 },
          { ticker: 'WFC', companyName: 'Wells Fargo & Co.', shares: 4500000, marketValue: 333000000, weightPercent: 3.8 },
          { ticker: 'CLF', companyName: 'Cleveland-Cliffs Inc.', shares: 12000000, marketValue: 240000000, weightPercent: 2.7 },
          { ticker: 'AGO', companyName: 'Assured Guaranty Ltd.', shares: 2800000, marketValue: 238000000, weightPercent: 2.7 },
          { ticker: 'FOX', companyName: 'Fox Corp Class B', shares: 5500000, marketValue: 231000000, weightPercent: 2.6 },
        ],
      },
    },

    'Pershing Square Capital Management, L.P.': {
      '2024Q4': {
        filingDate: '2025-02-13',
        reportDate: '2024-12-31',
        totalValue: 14000000000,
        accessionNumber: '0001336528-25-000010',
        holdings: [
          { ticker: 'GOOGL', companyName: 'Alphabet Inc. Class A', shares: 9300000, marketValue: 1767000000, weightPercent: 12.6 },
          { ticker: 'CMG', companyName: 'Chipotle Mexican Grill Inc.', shares: 3800000, marketValue: 2280000000, weightPercent: 16.3 },
          { ticker: 'HLT', companyName: 'Hilton Worldwide Holdings Inc.', shares: 7000000, marketValue: 1750000000, weightPercent: 12.5 },
          { ticker: 'QSR', companyName: 'Restaurant Brands International Inc.', shares: 18000000, marketValue: 1440000000, weightPercent: 10.3 },
          { ticker: 'HHC', companyName: 'Howard Hughes Holdings Inc.', shares: 8000000, marketValue: 640000000, weightPercent: 4.6 },
          { ticker: 'BK', companyName: 'Bank of New York Mellon Corp.', shares: 25000000, marketValue: 2000000000, weightPercent: 14.3 },
        ],
      },
      '2025Q1': {
        filingDate: '2025-05-14',
        reportDate: '2025-03-31',
        totalValue: 15200000000,
        accessionNumber: '0001336528-25-000022',
        holdings: [
          { ticker: 'CMG', companyName: 'Chipotle Mexican Grill Inc.', shares: 4000000, marketValue: 2520000000, weightPercent: 16.6 },
          { ticker: 'BK', companyName: 'Bank of New York Mellon Corp.', shares: 24000000, marketValue: 2016000000, weightPercent: 13.3 },
          { ticker: 'HLT', companyName: 'Hilton Worldwide Holdings Inc.', shares: 7500000, marketValue: 1950000000, weightPercent: 12.8 },
          { ticker: 'GOOGL', companyName: 'Alphabet Inc. Class A', shares: 8200000, marketValue: 1640000000, weightPercent: 10.8 },
          { ticker: 'QSR', companyName: 'Restaurant Brands International Inc.', shares: 19000000, marketValue: 1615000000, weightPercent: 10.6 },
          { ticker: 'NKE', companyName: 'Nike Inc.', shares: 18000000, marketValue: 1260000000, weightPercent: 8.3 },
          { ticker: 'HHC', companyName: 'Howard Hughes Holdings Inc.', shares: 7500000, marketValue: 637500000, weightPercent: 4.2 },
        ],
      },
    },

    'Soros Fund Management LLC': {
      '2024Q4': {
        filingDate: '2025-02-13',
        reportDate: '2024-12-31',
        totalValue: 6500000000,
        accessionNumber: '0001029155-25-000012',
        holdings: [
          { ticker: 'AAPL', companyName: 'Apple Inc.', shares: 3500000, marketValue: 770000000, weightPercent: 11.8 },
          { ticker: 'MSFT', companyName: 'Microsoft Corp.', shares: 1500000, marketValue: 630000000, weightPercent: 9.7 },
          { ticker: 'NVDA', companyName: 'NVIDIA Corp.', shares: 4000000, marketValue: 540000000, weightPercent: 8.3 },
          { ticker: 'AMZN', companyName: 'Amazon.com Inc.', shares: 2000000, marketValue: 440000000, weightPercent: 6.8 },
          { ticker: 'GOOGL', companyName: 'Alphabet Inc. Class A', shares: 2000000, marketValue: 380000000, weightPercent: 5.8 },
          { ticker: 'META', companyName: 'Meta Platforms Inc.', shares: 500000, marketValue: 300000000, weightPercent: 4.6 },
          { ticker: 'QCOM', companyName: 'QUALCOMM Inc.', shares: 1500000, marketValue: 270000000, weightPercent: 4.2 },
          { ticker: 'BAC', companyName: 'Bank of America Corp.', shares: 5000000, marketValue: 235000000, weightPercent: 3.6 },
        ],
      },
      '2025Q1': {
        filingDate: '2025-05-14',
        reportDate: '2025-03-31',
        totalValue: 7100000000,
        accessionNumber: '0001029155-25-000028',
        holdings: [
          { ticker: 'MSFT', companyName: 'Microsoft Corp.', shares: 1800000, marketValue: 792000000, weightPercent: 11.2 },
          { ticker: 'NVDA', companyName: 'NVIDIA Corp.', shares: 5000000, marketValue: 700000000, weightPercent: 9.9 },
          { ticker: 'AAPL', companyName: 'Apple Inc.', shares: 3000000, marketValue: 660000000, weightPercent: 9.3 },
          { ticker: 'AMZN', companyName: 'Amazon.com Inc.', shares: 2500000, marketValue: 575000000, weightPercent: 8.1 },
          { ticker: 'GOOGL', companyName: 'Alphabet Inc. Class A', shares: 1800000, marketValue: 360000000, weightPercent: 5.1 },
          { ticker: 'META', companyName: 'Meta Platforms Inc.', shares: 600000, marketValue: 372000000, weightPercent: 5.2 },
          { ticker: 'TSLA', companyName: 'Tesla Inc.', shares: 1200000, marketValue: 348000000, weightPercent: 4.9 },
          { ticker: 'PFE', companyName: 'Pfizer Inc.', shares: 8000000, marketValue: 232000000, weightPercent: 3.3 },
        ],
      },
    },

    'Third Point LLC': {
      '2024Q4': {
        filingDate: '2025-02-13',
        reportDate: '2024-12-31',
        totalValue: 9800000000,
        accessionNumber: '0001040273-25-000010',
        holdings: [
          { ticker: 'AMZN', companyName: 'Amazon.com Inc.', shares: 5500000, marketValue: 1210000000, weightPercent: 12.3 },
          { ticker: 'MSFT', companyName: 'Microsoft Corp.', shares: 2500000, marketValue: 1050000000, weightPercent: 10.7 },
          { ticker: 'META', companyName: 'Meta Platforms Inc.', shares: 1500000, marketValue: 900000000, weightPercent: 9.2 },
          { ticker: 'GOOGL', companyName: 'Alphabet Inc. Class A', shares: 4000000, marketValue: 760000000, weightPercent: 7.8 },
          { ticker: 'UBER', companyName: 'Uber Technologies Inc.', shares: 8000000, marketValue: 560000000, weightPercent: 5.7 },
          { ticker: 'DIS', companyName: 'Walt Disney Co.', shares: 4500000, marketValue: 517500000, weightPercent: 5.3 },
          { ticker: 'DHR', companyName: 'Danaher Corp.', shares: 2000000, marketValue: 480000000, weightPercent: 4.9 },
          { ticker: 'PCG', companyName: 'PG&E Corp.', shares: 25000000, marketValue: 475000000, weightPercent: 4.8 },
          { ticker: 'VST', companyName: 'Vistra Corp.', shares: 3000000, marketValue: 420000000, weightPercent: 4.3 },
          { ticker: 'BABA', companyName: 'Alibaba Group Holding Ltd.', shares: 4000000, marketValue: 360000000, weightPercent: 3.7 },
        ],
      },
      '2025Q1': {
        filingDate: '2025-05-14',
        reportDate: '2025-03-31',
        totalValue: 10500000000,
        accessionNumber: '0001040273-25-000022',
        holdings: [
          { ticker: 'AMZN', companyName: 'Amazon.com Inc.', shares: 6000000, marketValue: 1380000000, weightPercent: 13.1 },
          { ticker: 'MSFT', companyName: 'Microsoft Corp.', shares: 2800000, marketValue: 1232000000, weightPercent: 11.7 },
          { ticker: 'META', companyName: 'Meta Platforms Inc.', shares: 1700000, marketValue: 1054000000, weightPercent: 10.0 },
          { ticker: 'GOOGL', companyName: 'Alphabet Inc. Class A', shares: 4200000, marketValue: 840000000, weightPercent: 8.0 },
          { ticker: 'UBER', companyName: 'Uber Technologies Inc.', shares: 7500000, marketValue: 562500000, weightPercent: 5.4 },
          { ticker: 'DIS', companyName: 'Walt Disney Co.', shares: 4200000, marketValue: 504000000, weightPercent: 4.8 },
          { ticker: 'DHR', companyName: 'Danaher Corp.', shares: 2200000, marketValue: 550000000, weightPercent: 5.2 },
          { ticker: 'PCG', companyName: 'PG&E Corp.', shares: 22000000, marketValue: 440000000, weightPercent: 4.2 },
          { ticker: 'VST', companyName: 'Vistra Corp.', shares: 3500000, marketValue: 525000000, weightPercent: 5.0 },
          { ticker: 'PFE', companyName: 'Pfizer Inc.', shares: 13000000, marketValue: 377000000, weightPercent: 3.6 },
        ],
      },
    },
  };

  const transaction = db.transaction(() => {
    for (const inst of institutions) {
      const result = insertInstitution.run(inst.cik, inst.name, inst.description);
      const institutionId = result.lastInsertRowid;

      const quarters = holdingsData[inst.name];
      if (!quarters) continue;

      for (const [quarter, data] of Object.entries(quarters)) {
        const filingResult = insertFiling.run(
          institutionId,
          data.accessionNumber,
          data.filingDate,
          quarter,
          data.reportDate,
          data.totalValue,
          `https://www.sec.gov/Archives/edgar/data/${inst.cik.replace(/^0+/, '')}/${data.accessionNumber.replace(/-/g, '')}/${data.accessionNumber}.txt`
        );
        const filingId = filingResult.lastInsertRowid;

        for (const h of data.holdings) {
          insertHolding.run(
            filingId,
            null, // cusip
            h.ticker,
            h.companyName,
            'COM',
            h.shares,
            h.marketValue,
            h.weightPercent,
            h.putCall || null
          );
        }
      }
    }
  });

  transaction();
  console.log(`Seeded ${institutions.length} institutions with holdings data.`);
}
