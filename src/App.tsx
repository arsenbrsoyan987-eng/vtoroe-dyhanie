import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Seo from './components/Seo';
import HomePage from './pages/HomePage';
import DirectionsPage from './pages/DirectionsPage';
import DirectionDetailPage from './pages/DirectionDetailPage';
import TrainingDetailPage from './pages/TrainingDetailPage';
import TrainersPage from './pages/TrainersPage';
import TrainerDetailPage from './pages/TrainerDetailPage';
import EventsPage from './pages/EventsPage';
import EventDetailPage from './pages/EventDetailPage';
import CampsPage from './pages/CampsPage';
import CampDetailPage from './pages/CampDetailPage';
import RoutesPage from './pages/RoutesPage';
import NewsPage from './pages/NewsPage';
import NewsDetailPage from './pages/NewsDetailPage';
import ResultsPage from './pages/ResultsPage';
import PrivacyPage from './pages/PrivacyPage';
import CorporatePage from './pages/CorporatePage';
import LoyaltyPage from './pages/LoyaltyPage';
import CertificatePage from './pages/CertificatePage';
import AboutPage from './pages/AboutPage';
import PartnersPage from './pages/PartnersPage';
import VacanciesPage from './pages/VacanciesPage';
import NotFoundPage from './pages/NotFoundPage';
import { ToastProvider } from './context/ToastContext';
import ThemeProvider from './context/ThemeProvider';

// Leaflet с тайлами весит заметно больше остальных страниц — тянем его
// отдельным чанком, чтобы не замедлять посадочную
const ZonesPage = lazy(() => import('./pages/ZonesPage'));
// Страницы и разделы приходят из базы: чанк нужен не каждому посетителю
const PageDetailPage = lazy(() => import('./pages/PageDetailPage'));
const SectionPage = lazy(() => import('./pages/SectionPage'));
const SectionDetailPage = lazy(() => import('./pages/SectionDetailPage'));

/** Пока грузится чанк — держим высоту, чтобы страница не «прыгала» */
function RouteFallback() {
  return <div className="min-h-[60vh]" aria-busy="true" />;
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <Seo />
        <ToastProvider>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="directions" element={<DirectionsPage />} />
              <Route path="directions/:id" element={<DirectionDetailPage />} />
              {/* Список расписания скрыт с витрины: старые ссылки ведут на направления */}
              <Route path="schedule" element={<DirectionsPage />} />
              <Route path="schedule/:id" element={<TrainingDetailPage />} />
              <Route path="trainers" element={<TrainersPage />} />
              <Route path="trainers/:id" element={<TrainerDetailPage />} />
              <Route path="events" element={<EventsPage />} />
              <Route path="events/:id" element={<EventDetailPage />} />
              <Route path="camps" element={<CampsPage />} />
              <Route path="camps/:id" element={<CampDetailPage />} />
              <Route path="routes" element={<RoutesPage />} />
              <Route path="news" element={<NewsPage />} />
              <Route path="news/:id" element={<NewsDetailPage />} />
              <Route path="results" element={<ResultsPage />} />
              <Route path="corporate" element={<CorporatePage />} />
              <Route path="loyalty" element={<LoyaltyPage />} />
              <Route path="certificate" element={<CertificatePage />} />
              <Route path="about" element={<AboutPage />} />
              <Route path="partners" element={<PartnersPage />} />
              <Route path="vacancies" element={<VacanciesPage />} />
              <Route
                path="zones"
                element={
                  <Suspense fallback={<RouteFallback />}>
                    <ZonesPage />
                  </Suspense>
                }
              />
              <Route path="privacy" element={<PrivacyPage />} />

              <Route
                path=":slug"
                element={
                  <Suspense fallback={<RouteFallback />}>
                    <PageDetailPage />
                  </Suspense>
                }
              />

              {/* Разделы: список + детальная карточка */}
              <Route
                path="section/:slug"
                element={
                  <Suspense fallback={<RouteFallback />}>
                    <SectionPage />
                  </Suspense>
                }
              />
              <Route
                path="section/:slug/:cardId"
                element={
                  <Suspense fallback={<RouteFallback />}>
                    <SectionDetailPage />
                  </Suspense>
                }
              />

              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </ToastProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}