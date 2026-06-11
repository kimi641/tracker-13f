import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
});

// Institutions
export function getInstitutions() {
  return api.get('/institutions').then(r => r.data);
}

export function getInstitution(id) {
  return api.get(`/institutions/${id}`).then(r => r.data);
}

export function getInstitutionFilings(id) {
  return api.get(`/institutions/${id}/filings`).then(r => r.data);
}

export function getInstitutionTrend(id, top = 10) {
  return api.get(`/institutions/${id}/trend?top=${top}`).then(r => r.data);
}

// Holdings
export function getHoldings({ institution_id, quarter, filing_id }) {
  const params = {};
  if (filing_id) params.filing_id = filing_id;
  else {
    params.institution_id = institution_id;
    params.quarter = quarter;
  }
  return api.get('/holdings', { params }).then(r => r.data);
}

export function compareHoldings(institution_id, q1, q2) {
  return api.get('/holdings/compare', {
    params: { institution_id, q1, q2 },
  }).then(r => r.data);
}

// Sync
export function getSyncStatus() {
  return api.get('/sync/status').then(r => r.data);
}

export function triggerSync() {
  return api.post('/sync').then(r => r.data);
}
