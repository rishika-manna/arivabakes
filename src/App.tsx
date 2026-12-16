import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { ROUTE_META } from './data/brand';
import { LenisGsapProvider } from './motion/LenisGsapProvider';
import { RouteTransitionProvider } from './webgl/RouteTransitionContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LiquidCursor } from './components/LiquidCursor';
import { HomePage } from './pages/HomePage';
import { OurStoryPage } from './pages/OurStoryPage';
import { TheMenuPage } from './pages/TheMenuPage';
import { GiftingPage } from './pages/GiftingPage';
import { BulkOrdersPage } from './pages/BulkOrdersPage';
import { DeliveryPage } from './pages/DeliveryPage';
import { ContactPage } from './pages/ContactPage';
import { NotFoundPage } from './pages/NotFoundPage';

function RouteMetadataUpdater() {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = ROUTE_META[pathname] ?? {
      title: 'Page Not Found — Ariva Bakes',
      description: 'The requested page could not be found on Ariva Bakes.',
    };

    document.title = meta.title;

    const descTag = document.querySelector('meta[name="description"]');
    if (descTag) descTag.setAttribute('content', meta.description);

    const ogTitleTag = document.querySelector('meta[property="og:title"]');
    if (ogTitleTag) ogTitleTag.setAttribute('content', meta.title);

    const ogDescTag = document.querySelector('meta[property="og:description"]');
    if (ogDescTag) ogDescTag.setAttribute('content', meta.description);
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <LenisGsapProvider>
          <RouteTransitionProvider>
            <RouteMetadataUpdater />
            <LiquidCursor />
            <div className="flex min-h-screen flex-col bg-[#FFF8F0] text-[#321D1A]">
              <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[#6E2938] focus:px-5 focus:py-2.5 focus:text-sm focus:font-medium focus:text-[#FFF8F0]"
              >
                Skip to main content
              </a>
              <Navbar />
              <main id="main-content" className="flex-1">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/our-story" element={<OurStoryPage />} />
                  <Route path="/menu" element={<TheMenuPage />} />
                  <Route path="/the-menu" element={<Navigate to="/menu" replace />} />
                  <Route path="/gifting" element={<GiftingPage />} />
                  <Route path="/the-experience" element={<Navigate to="/" replace />} />
                  <Route path="/bulk-orders" element={<BulkOrdersPage />} />
                  <Route path="/delivery" element={<DeliveryPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </RouteTransitionProvider>
        </LenisGsapProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
