import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Landing from './pages/Landing.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Hospitals from './pages/Hospitals.jsx';
import Training from './pages/Training.jsx';
import Ledger from './pages/Ledger.jsx';
import Consent from './pages/Consent.jsx';
import Access from './pages/Access.jsx';
import Audit from './pages/Audit.jsx';
import About from './pages/About.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/console" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="hospitals" element={<Hospitals />} />
        <Route path="training" element={<Training />} />
        <Route path="ledger" element={<Ledger />} />
        <Route path="consent" element={<Consent />} />
        <Route path="access" element={<Access />} />
        <Route path="audit" element={<Audit />} />
        <Route path="about" element={<About />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
