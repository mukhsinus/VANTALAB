import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import Layout from '@/components/Layout';
import { LangProvider } from '@/i18n';
import { CasePage, Contact, Home, NotFound, Portfolio, Services } from '@/routes';

/** Старые адреса продолжают работать. */
function OldCase() {
  const { id } = useParams();
  return <Navigate to={`/portfolio/${id ?? ''}`} replace />;
}

function Pages() {
  const { pathname } = useLocation();
  const prefix = pathname.match(/^\/(uz|en)(?=\/|$)/)?.[0] ?? '';
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path={prefix || '/'}>
          <Route index element={<Home />} />
          <Route path="services" element={<Services />} />
          <Route path="portfolio" element={<Portfolio />} />
          <Route path="portfolio/:id" element={<CasePage />} />
          <Route path="contact" element={<Contact />} />
        </Route>
        <Route path="/cases" element={<Navigate to="/portfolio" replace />} />
        <Route path="/cases/:id" element={<OldCase />} />
        <Route path="/contacts" element={<Navigate to="/contact" replace />} />
        <Route path="/about" element={<Navigate to="/services" replace />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <LangProvider>
      <Pages />
    </LangProvider>
  );
}
