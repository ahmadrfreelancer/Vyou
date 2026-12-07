import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, ToastProvider, useAuth } from './context/AuthContext';
import { LandingPage } from './pages/public/LandingPage';
import { ExplorePage } from './pages/public/ExplorePage';
import { FreelancerPublicProfilePage } from './pages/public/FreelancerPublicProfilePage';
import { AboutPage, HowItWorksPage } from './pages/public/InfoPages';
import { AvatarQualityGalleryPage } from './pages/public/AvatarQualityGalleryPage';
import { ForgotPasswordPage, LoginPage, RegisterPage, ResetPasswordPage } from './pages/auth/AuthPages';
import { FreelancerDashboardPage } from './pages/freelancer/FreelancerDashboardPage';
import { FreelancerOnboardingPage } from './pages/freelancer/FreelancerOnboardingPage';
import {
  FreelancerAvatarPage,
  FreelancerBadgesPage,
  FreelancerLevelPage,
  FreelancerProfilePage,
  FreelancerSkillsPage,
} from './pages/freelancer/FreelancerProfileAndAvatarPages';
import { FreelancerAssessmentsPage } from './pages/freelancer/FreelancerAssessmentsPage';
import {
  FreelancerPortfolioPage,
  FreelancerServicesPage,
} from './pages/freelancer/FreelancerPortfolioAndServicesPages';
import { FreelancerProjectsPage, FreelancerProposalsPage } from './pages/freelancer/FreelancerWorkPages';
import {
  AccountSettingsPage,
  MessagesPage,
  NotificationsPage,
  ReviewsPage,
} from './pages/shared/SharedWorkspacePages';
import {
  ClientCreateProjectPage,
  ClientDashboardPage,
  ClientHiredPage,
  ClientProfilePage,
  ClientProjectsPage,
  ClientProposalsPage,
  ClientSavedPage,
} from './pages/client/ClientPages';
import {
  AdminAvatarsPage,
  AdminCategoriesSkillsPage,
  AdminOverviewPage,
  AdminUsersPage,
  AdminVerificationPage,
} from './pages/admin/AdminPages';
import {
  AdminAssessmentsPage,
  AdminBadgesLevelsPage,
  AdminModerationPages,
  AdminQuestionBankPage,
} from './pages/admin/AdminModerationPages';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const ProtectedRoute: React.FC<{
  allowedRoles: ('freelancer' | 'client' | 'admin')[];
  children: React.ReactNode;
}> = ({ allowedRoles, children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FC] text-sm font-medium text-[#73778A]">
        Loading workspace...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    const redirect =
      user.role === 'admin' ? '/admin' : user.role === 'client' ? '/client/dashboard' : '/freelancer/dashboard';
    return <Navigate to={redirect} replace />;
  }

  return <>{children}</>;
};

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/explore" element={<ExplorePage />} />
              <Route path="/freelancer/:username" element={<FreelancerPublicProfilePage />} />
              <Route path="/how-it-works" element={<HowItWorksPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/avatar-gallery" element={<AvatarQualityGalleryPage />} />

              {/* Auth Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              {/* Freelancer Routes */}
              <Route
                path="/freelancer/onboarding"
                element={
                  <ProtectedRoute allowedRoles={['freelancer']}>
                    <FreelancerOnboardingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/freelancer/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['freelancer']}>
                    <FreelancerDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/freelancer/profile"
                element={
                  <ProtectedRoute allowedRoles={['freelancer']}>
                    <FreelancerProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/freelancer/avatar"
                element={
                  <ProtectedRoute allowedRoles={['freelancer']}>
                    <FreelancerAvatarPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/freelancer/skills"
                element={
                  <ProtectedRoute allowedRoles={['freelancer']}>
                    <FreelancerSkillsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/freelancer/assessments"
                element={
                  <ProtectedRoute allowedRoles={['freelancer']}>
                    <FreelancerAssessmentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/freelancer/badges"
                element={
                  <ProtectedRoute allowedRoles={['freelancer']}>
                    <FreelancerBadgesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/freelancer/level"
                element={
                  <ProtectedRoute allowedRoles={['freelancer']}>
                    <FreelancerLevelPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/freelancer/portfolio"
                element={
                  <ProtectedRoute allowedRoles={['freelancer']}>
                    <FreelancerPortfolioPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/freelancer/services"
                element={
                  <ProtectedRoute allowedRoles={['freelancer']}>
                    <FreelancerServicesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/freelancer/projects"
                element={
                  <ProtectedRoute allowedRoles={['freelancer']}>
                    <FreelancerProjectsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/freelancer/proposals"
                element={
                  <ProtectedRoute allowedRoles={['freelancer']}>
                    <FreelancerProposalsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/freelancer/messages"
                element={
                  <ProtectedRoute allowedRoles={['freelancer']}>
                    <MessagesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/freelancer/reviews"
                element={
                  <ProtectedRoute allowedRoles={['freelancer']}>
                    <ReviewsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/freelancer/notifications"
                element={
                  <ProtectedRoute allowedRoles={['freelancer']}>
                    <NotificationsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/freelancer/settings"
                element={
                  <ProtectedRoute allowedRoles={['freelancer']}>
                    <AccountSettingsPage />
                  </ProtectedRoute>
                }
              />

              {/* Client Routes */}
              <Route
                path="/client/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['client']}>
                    <ClientDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/client/profile"
                element={
                  <ProtectedRoute allowedRoles={['client']}>
                    <ClientProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/client/explore"
                element={
                  <ProtectedRoute allowedRoles={['client']}>
                    <ExplorePage embeddedInClient />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/client/saved"
                element={
                  <ProtectedRoute allowedRoles={['client']}>
                    <ClientSavedPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/client/projects"
                element={
                  <ProtectedRoute allowedRoles={['client']}>
                    <ClientProjectsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/client/projects/create"
                element={
                  <ProtectedRoute allowedRoles={['client']}>
                    <ClientCreateProjectPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/client/proposals"
                element={
                  <ProtectedRoute allowedRoles={['client']}>
                    <ClientProposalsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/client/hired"
                element={
                  <ProtectedRoute allowedRoles={['client']}>
                    <ClientHiredPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/client/messages"
                element={
                  <ProtectedRoute allowedRoles={['client']}>
                    <MessagesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/client/reviews"
                element={
                  <ProtectedRoute allowedRoles={['client']}>
                    <ReviewsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/client/notifications"
                element={
                  <ProtectedRoute allowedRoles={['client']}>
                    <NotificationsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/client/settings"
                element={
                  <ProtectedRoute allowedRoles={['client']}>
                    <AccountSettingsPage />
                  </ProtectedRoute>
                }
              />

              {/* Admin Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminOverviewPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminUsersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/verification"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminVerificationPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/avatars"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminAvatarsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/categories"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminCategoriesSkillsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/skills"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminCategoriesSkillsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/assessments"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminAssessmentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/questions"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminQuestionBankPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/badges"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminBadgesLevelsPage mode="badges" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/levels"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminBadgesLevelsPage mode="levels" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/projects"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminModerationPages section="projects" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/reviews"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminModerationPages section="reviews" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/reports"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminModerationPages section="reviews" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/audit-logs"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminModerationPages section="audit" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/settings"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminModerationPages section="settings" />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}
