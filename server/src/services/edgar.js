/**
 * SEC EDGAR API Service
 * Fetches 13F filings data from the SEC EDGAR system.
 *
 * SEC requires a User-Agent header identifying the requester.
 * Rate limit: 10 requests per second.
 */

const SEC_BASE = 'https://data.sec.gov';
const SEC_ARCHIVES = 'https://www.sec.gov/Archives/edgar/data';

const USER_AGENT = 'Tracker13F/1.0 (contact@example.com)';

async function fetchWithRetry(url, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const resp = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT, 'Accept': 'application/json' },
      });
      if (resp.status === 429 && i < retries - 1) {
        await new Promise(r => setTimeout(r, 2000 * (i + 1)));
        continue;
      }
      if (!resp.ok) {
        throw new Error(`SEC API returned ${resp.status} for ${url}`);
      }
      return await resp.json();
    } catch (err) {
      if (i === retries - 1) throw err;
      await new Promise(r => setTimeout(r, 1000 * (i + 1)));
    }
  }
}

function padCIK(cik) {
  // Remove leading zeros and pad to 10 digits
  const clean = cik.replace(/^0+/, '');
  return clean.padStart(10, '0');
}

/**
 * Get all recent filings for a CIK from the submissions API.
 */
export async function getSubmissions(cik) {
  const padded = padCIK(cik);
  const url = `${SEC_BASE}/submissions/CIK${padded}.json`;
  return fetchWithRetry(url);
}

/**
 * Get only 13F-HR filings from the submissions data.
 */
export async function get13FFilings(cik) {
  const data = await getSubmissions(cik);
  const filings = data.filings?.recent || [];

  const formTypes = filings.form || [];
  const accessionNumbers = filings.accessionNumber || [];
  const filingDates = filings.filingDate || [];
  const reportDates = filings.reportDate || [];
  const primaryDocuments = filings.primaryDocument || [];

  const thirteenF = [];
  for (let i = 0; i < formTypes.length; i++) {
    if (formTypes[i] === '13F-HR' || formTypes[i] === '13F-HR/A') {
      const cleanCIK = cik.replace(/^0+/, '');
      const accNo = accessionNumbers[i];
      const accNoDashes = accNo.replace(/-/g, '');

      thirteenF.push({
        accessionNumber: accNo,
        filingDate: filingDates[i],
        reportDate: reportDates[i],
        formType: formTypes[i],
        primaryDocument: primaryDocuments[i],
        filingUrl: `${SEC_ARCHIVES}/${cleanCIK}/${accNoDashes}/${accNoDashes}.txt`,
        primaryDocUrl: `${SEC_ARCHIVES}/${cleanCIK}/${accNoDashes}/${primaryDocuments[i]}`,
      });
    }
  }

  return thirteenF;
}

/**
 * Parse 13F XML/Text filing to extract holdings.
 *
 * 13F filings contain an XML <informationTable> with entries like:
 * <infoTable>
 *   <nameOfIssuer>APPLE INC</nameOfIssuer>
 *   <titleOfClass>COM</titleOfClass>
 *   <cusip>037833100</cusip>
 *   <value>12345</value>        (in thousands of dollars)
 *   <shrsOrPrnAmt>
 *     <sshPrnamt>123456</sshPrnamt>
 *     <sshPrnamtType>SH</sshPrnamtType>
 *   </shrsOrPrnAmt>
 *   <putCall>PUT</putCall>       (optional)
 *   <investmentDiscretion>SOLE</investmentDiscretion>
 *   <votingAuthority>
 *     <Sole>123456</Sole>
 *     <Shared>0</Shared>
 *     <None>0</None>
 *   </votingAuthority>
 * </infoTable>
 */
export function parse13FFiling(text) {
  const holdings = [];

  // Extract information table content
  const tableMatch = text.match(/<informationTable>([\s\S]*?)<\/informationTable>/i);
  if (!tableMatch) return holdings;

  const tableContent = tableMatch[1];

  // Split by infoTable entries - handle both XML and XML-with-HTML-encoding
  const entries = tableContent.split(/<\/infoTable>\s*<infoTable>/i);
  // Fix the first and last entry
  if (entries.length > 0) {
    entries[0] = entries[0].replace(/^[\s\S]*?<infoTable>/i, '');
    const lastIdx = entries.length - 1;
    entries[lastIdx] = entries[lastIdx].replace(/<\/infoTable>[\s\S]*$/i, '');
  }

  for (const entry of entries) {
    try {
      const getTag = (name) => {
        const match = entry.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`, 'i'));
        if (!match) return null;
        // Decode HTML entities
        return match[1].trim()
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'");
      };

      const nameOfIssuer = getTag('nameOfIssuer');
      const titleOfClass = getTag('titleOfClass') || 'COM';
      const cusip = getTag('cusip');
      const valueStr = getTag('value'); // in thousands
      const putCall = getTag('putCall');

      // Parse shares
      let shares = 0;
      const shrsMatch = entry.match(/<shrsOrPrnAmt>([\s\S]*?)<\/shrsOrPrnAmt>/i);
      if (shrsMatch) {
        const shrsContent = shrsMatch[1];
        const sshPrnamt = shrsContent.match(/<sshPrnamt>([\s\S]*?)<\/sshPrnamt>/i);
        if (sshPrnamt) {
          shares = parseFloat(sshPrnamt[1].trim().replace(/,/g, '')) || 0;
        }
      }

      if (nameOfIssuer && valueStr) {
        const marketValue = parseFloat(valueStr.replace(/,/g, '')) * 1000; // convert from thousands
        holdings.push({
          companyName: nameOfIssuer,
          ticker: null,
          cusip: cusip,
          securityType: titleOfClass,
          shares: shares,
          marketValue: marketValue,
          putCall: putCall || null,
        });
      }
    } catch (e) {
      // Skip malformed entries
    }
  }

  // Calculate total value for weight percentages
  const totalValue = holdings.reduce((sum, h) => sum + h.marketValue, 0);
  for (const h of holdings) {
    h.weightPercent = totalValue > 0 ? (h.marketValue / totalValue) * 100 : 0;
  }

  // Sort by market value descending
  holdings.sort((a, b) => b.marketValue - a.marketValue);

  return { holdings, totalValue };
}

/**
 * Fetch and parse a specific 13F filing document.
 */
export async function fetchAndParse13F(filingUrl) {
  try {
    const resp = await fetch(filingUrl, {
      headers: { 'User-Agent': USER_AGENT },
    });
    if (!resp.ok) {
      throw new Error(`Failed to fetch filing: ${resp.status}`);
    }
    const text = await resp.text();
    return parse13FFiling(text);
  } catch (err) {
    console.error(`Error fetching 13F filing: ${err.message}`);
    return { holdings: [], totalValue: 0 };
  }
}
