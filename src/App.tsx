import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Seo from './components/Seo';
import ProtectedRoute from './components/ProtectedRoute';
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
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PrivacyPage from './pages/PrivacyPage';
import CorporatePage from './pages/CorporatePage';
import LoyaltyPage from './pages/LoyaltyPage';
import CertificatePage from './pages/CertificatePage';
import AboutPage from './pages/AboutPage';
import PartnersPage from './pages/PartnersPage';
import VacanciesPage from './pages/VacanciesPage';
import NotFoundPage from './pages/NotFoundPage';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ThemeProvider from './context/ThemeProvider';

// Кабинет грузится отдельным чанком: посетителю публичных страниц (и краулеру)
// не нужно скачивать админку, графики и формы оплаты
const CabinetLayout = lazy(() => import('./pages/cabinet/CabinetLayout'));
const CabinetHome = lazy(() => import('./pages/cabinet/CabinetHome'));
const AthleteRegistrations = lazy(() => import('./pages/cabinet/AthleteRegistrations'));
const AthleteCalendar = lazy(() => import('./pages/cabinet/AthleteCalendar'));
const AthleteResults = lazy(() => import('./pages/cabinet/AthleteResults'));
const AthleteNotifications = lazy(() => import('./pages/cabinet/AthleteNotifications'));
const AthleteLoyalty = lazy(() => import('./pages/cabinet/AthleteLoyalty'));
const AccountSettings = lazy(() => import('./pages/cabinet/AccountSettings'));
const TrainerSchedule = lazy(() => import('./pages/cabinet/TrainerSchedule'));
const TrainerStudents = lazy(() => import('./pages/cabinet/TrainerStudents'));
const TrainerStudentCard = lazy(() => import('./pages/cabinet/TrainerStudentCard'));
const TrainerAttendance = lazy(() => import('./pages/cabinet/TrainerAttendance'));
const AdminUsers = lazy(() => import('./pages/cabinet/AdminUsers'));
const AdminTrainers = lazy(() => import('./pages/cabinet/AdminTrainers'));
const AdminNews = lazy(() => import('./pages/cabinet/AdminNews'));
const AdminEvents = lazy(() => import('./pages/cabinet/AdminEvents'));
const AdminTestimonials = lazy(() => import('./pages/cabinet/AdminTestimonials'));
const AdminTrainings = lazy(() => import('./pages/cabinet/AdminTrainings'));
const AdminCamps = lazy(() => import('./pages/cabinet/AdminCamps'));
const TrainerPhotos = lazy(() => import('./pages/cabinet/TrainerPhotos'));
const AdminResults = lazy(() => import('./pages/cabinet/AdminResults'));
const AdminNotifications = lazy(() => import('./pages/cabinet/AdminNotifications'));
const AdminDirections = lazy(() => import('./pages/cabinet/AdminDirections'));
const AdminSiteSettings = lazy(() => import('./pages/cabinet/AdminSiteSettings'));
const AdminAppearance = lazy(() => import('./pages/cabinet/AdminAppearance'));
const AdminRoutes = lazy(() => import('./pages/cabinet/AdminRoutes'));
const AdminPages = lazy(() => import('./pages/cabinet/AdminPages'));
const AdminSections = lazy(() => import('./pages/cabinet/AdminSections'));
const AdminPricing = lazy(() => import('./pages/cabinet/AdminPricing'));
const AdminLeads = lazy(() => import('./pages/cabinet/AdminLeads'));
const PageDetailPage = lazy(() => import('./pages/PageDetailPage'));
const SectionPage = lazy(() => import('./pages/SectionPage'));
const SectionDetailPage = lazy(() => import('./pages/SectionDetailPage'));
const PaymentPage = lazy(() => import('./pages/cabinet/PaymentPage'));
const CalendarExport = lazy(() => import('./pages/cabinet/CalendarExport'));
const EventQR = lazy(() => import('./pages/cabinet/EventQR'));
// Leaflet с тайлами весит заметно больше остальных страниц — тянем его
// отдельным чанком, чтобы не замедлять посадочную
const ZonesPage = lazy(() => import('./pages/ZonesPage'));

/** Пока грузится чанк кабинета — держим высоту, чтобы страница не «прыгала» */
function CabinetFallback() {
  return <div className="min-h-[60vh]" aria-busy="true" />;
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <Seo />
        <ToastProvider>
          <AuthProvider>
          <Suspense fallback={<CabinetFallback />}>
            <Routes>
            <Route path="/" element={<Layout />}>
              {/* Публичные страницы */}
              <Route index element={<HomePage />} />
              <Route path="directions" element={<DirectionsPage />} />
              <Route path="directions/:id" element={<DirectionDetailPage />} />
              {/* Список расписания скрыт с витрины: старые ссылки ведут на направления */}
              <Route path="schedule" element={<Navigate to="/directions" replace />} />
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
              <Route path="zones" element={<ZonesPage />} />
              <Route path="privacy" element={<PrivacyPage />} />
              <Route path="login" element={<LoginPage />} />
              <Route path="register" element={<RegisterPage />} />
              <Route path="events/:id/qr" element={<EventQR />} />

              {/* Приватный кабинет */}
              <Route
                path="cabinet"
                element={
                  <ProtectedRoute>
                    <CabinetLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<CabinetHome />} />

                {/* Спортсмен */}
                <Route
                  path="registrations"
                  element={
                    <ProtectedRoute roles={['athlete', 'admin']}>
                      <AthleteRegistrations />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="calendar"
                  element={
                    <ProtectedRoute roles={['athlete', 'admin']}>
                      <AthleteCalendar />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="results"
                  element={
                    <ProtectedRoute roles={['athlete', 'admin']}>
                      <AthleteResults />
                    </ProtectedRoute>
                  }
                />
                <Route path="notifications" element={<AthleteNotifications />} />
                <Route
                  path="loyalty"
                  element={
                    <ProtectedRoute roles={['athlete', 'admin']}>
                      <AthleteLoyalty />
                    </ProtectedRoute>
                  }
                />
                <Route path="settings" element={<AccountSettings />} />
                <Route
                  path="payment"
                  element={
                    <ProtectedRoute roles={['athlete', 'admin']}>
                      <PaymentPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="calendar-export"
                  element={
                    <ProtectedRoute roles={['athlete', 'admin']}>
                      <CalendarExport />
                    </ProtectedRoute>
                  }
                />

                {/* Тренер */}
                <Route
                  path="schedule"
                  element={
                    <ProtectedRoute roles={['trainer', 'admin']}>
                      <TrainerSchedule />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="students"
                  element={
                    <ProtectedRoute roles={['trainer', 'admin']}>
                      <TrainerStudents />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="students/:id"
                  element={
                    <ProtectedRoute roles={['trainer', 'admin']}>
                      <TrainerStudentCard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="attendance"
                  element={
                    <ProtectedRoute roles={['trainer', 'admin']}>
                      <TrainerAttendance />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="photos"
                  element={
                    <ProtectedRoute roles={['trainer', 'admin']}>
                      <TrainerPhotos />
                    </ProtectedRoute>
                  }
                />

                {/* Администратор */}
                <Route
                  path="admin/users"
                  element={
                    <ProtectedRoute roles={['admin']}>
                      <AdminUsers />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="admin/news"
                  element={
                    <ProtectedRoute roles={['trainer', 'admin']}>
                      <AdminNews />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="admin/events"
                  element={
                    <ProtectedRoute roles={['admin']}>
                      <AdminEvents />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="admin/testimonials"
                  element={
                    <ProtectedRoute roles={['admin']}>
                      <AdminTestimonials />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="admin/site-settings"
                  element={
                    <ProtectedRoute roles={['admin']}>
                      <AdminSiteSettings />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="admin/appearance"
                  element={
                    <ProtectedRoute roles={['admin']}>
                      <AdminAppearance />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="admin/routes"
                  element={
                    <ProtectedRoute roles={['admin']}>
                      <AdminRoutes />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="admin/trainers"
                  element={
                    <ProtectedRoute roles={['admin']}>
                      <AdminTrainers />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="admin/directions"
                  element={
                    <ProtectedRoute roles={['admin']}>
                      <AdminDirections />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="admin/trainings"
                  element={
                    <ProtectedRoute roles={['trainer', 'admin']}>
                      <AdminTrainings />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="admin/camps"
                  element={
                    <ProtectedRoute roles={['admin']}>
                      <AdminCamps />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="admin/results"
                  element={
                    <ProtectedRoute roles={['admin']}>
                      <AdminResults />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="admin/notifications"
                  element={
                    <ProtectedRoute roles={['admin']}>
                      <AdminNotifications />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="admin/pages"
                  element={
                    <ProtectedRoute roles={['admin']}>
                      <AdminPages />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="admin/sections"
                  element={
                    <ProtectedRoute roles={['admin']}>
                      <AdminSections />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="admin/pricing"
                  element={
                    <ProtectedRoute roles={['admin']}>
                      <AdminPricing />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="admin/leads"
                  element={
                    <ProtectedRoute roles={['admin']}>
                      <AdminLeads />
                    </ProtectedRoute>
                  }
                />
              </Route>

              <Route path=":slug" element={<PageDetailPage />} />

              {/* Разделы: список + детальная карточка */}
              <Route path="section/:slug" element={<SectionPage />} />
              <Route path="section/:slug/:cardId" element={<SectionDetailPage />} />

              <Route path="*" element={<NotFoundPage />} />
            </Route>
            </Routes>
          </Suspense>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
