import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import Layout from '@/components/Layout';
import { LangProvider } from '@/i18n';
import { About, CasePage, Contact, GuidePage, Guides, Home, NotFound, OfferPage, Portfolio, Services } from '@/routes';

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
          <Route path="services/:id" element={<OfferPage />} />
          <Route path="portfolio" element={<Portfolio />} />
          <Route path="portfolio/:id" element={<CasePage />} />
          <Route path="contact" element={<Contact />} />
          <Route path="about" element={<About />} />
          <Route path="guides" element={<Guides />} />
          <Route path="guides/:id" element={<GuidePage />} />
        </Route>
        <Route path="/cases" element={<Navigate to="/portfolio" replace />} />
        <Route path="/cases/:id" element={<OldCase />} />
        <Route path="/contacts" element={<Navigate to="/contact" replace />} />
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
