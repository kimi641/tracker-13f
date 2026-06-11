import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import InstitutionList from './pages/InstitutionList';
import HoldingsDetail from './pages/HoldingsDetail';
import QuarterlyComparison from './pages/QuarterlyComparison';
import TrendChart from './pages/TrendChart';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<InstitutionList />} />
        <Route path="/institution/:id" element={<HoldingsDetail />} />
        <Route path="/institution/:id/compare" element={<QuarterlyComparison />} />
        <Route path="/institution/:id/trend" element={<TrendChart />} />
      </Routes>
    </Layout>
  );
}
