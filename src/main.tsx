import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { router } from './app/router';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import './index.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element #root not found');
}

createRoot(rootElement).render(
  <StrictMode>
    <ErrorBoundary
      title="Aplikasi mengalami error"
      description="Terjadi kesalahan tak terduga. Klik Coba Lagi atau refresh halaman."
    >
      <RouterProvider router={router} />
    </ErrorBoundary>
  </StrictMode>,
);
