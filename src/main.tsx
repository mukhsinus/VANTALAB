import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { loadDict, splitPath } from './i18n';
import { startAnalytics } from './lib/track';
import { preloadRoute } from './routes';
import './index.css';

history.scrollRestoration = 'manual';

const root = document.getElementById('root')!;
const app = (
  <BrowserRouter>
    <App />
  </BrowserRouter>
);

// The page chunk and its language arrive before React starts, so hydration matches the prerendered HTML.
void Promise.all([loadDict(splitPath(location.pathname).lang), preloadRoute(location.pathname)]).then(() => {
  if (root.childElementCount) hydrateRoot(root, app);
  else createRoot(root).render(app);
  startAnalytics();
});
