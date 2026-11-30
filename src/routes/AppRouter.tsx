import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { LoadingBlock } from '@/components/ui/Feedback';
import { NotFoundScreen } from '@/screens/NotFoundScreen';
import { OnboardingScreen } from '@/screens/OnboardingScreen';
import { ProfileScreen } from '@/screens/ProfileScreen';
import { AdminDashboardScreen } from '@/screens/admin/AdminDashboardScreen';
import { AdminSettingsScreen } from '@/screens/admin/AdminSettingsScreen';
import { AdminUsersScreen } from '@/screens/admin/AdminUsersScreen';
import { BhwDashboardScreen } from '@/screens/bhw/BhwDashboardScreen';
import { SanitationSurveyScreen } from '@/screens/bhw/SanitationSurveyScreen';
import { ScanSourceScreen } from '@/screens/bhw/ScanSourceScreen';
import { SourceTestScreen } from '@/screens/bhw/SourceTestScreen';
import { StationInspectScreen } from '@/screens/bhw/StationInspectScreen';
import { LoginScreen } from '@/screens/auth/LoginScreen';
import { OtpScreen } from '@/screens/auth/OtpScreen';
import { PendingApprovalScreen } from '@/screens/auth/PendingApprovalScreen';
import { RegisterScreen } from '@/screens/auth/RegisterScreen';
import { AdvisoriesScreen } from '@/screens/resident/AdvisoriesScreen';
import { PulseScreen } from '@/screens/resident/PulseScreen';
import { RateWaterScreen } from '@/screens/resident/RateWaterScreen';
import { ReportIncidentScreen } from '@/screens/resident/ReportIncidentScreen';
import { ResidentHealthScreen } from '@/screens/resident/ResidentHealthScreen';
import { ResidentHomeScreen } from '@/screens/resident/ResidentHomeScreen';
import { IncidentDetailScreen } from '@/screens/shared/IncidentDetailScreen';
import { IncidentsScreen } from '@/screens/shared/IncidentsScreen';
import { NotificationsScreen } from '@/screens/shared/NotificationsScreen';
import { OfflineSyncScreen } from '@/screens/shared/OfflineSyncScreen';
import { OutagesScreen } from '@/screens/shared/OutagesScreen';
import { PurokMapScreen } from '@/screens/shared/PurokMapScreen';
import { SanitationScreen } from '@/screens/shared/SanitationScreen';
import { SourceDetailScreen } from '@/screens/shared/SourceDetailScreen';
import { SourcesScreen } from '@/screens/shared/SourcesScreen';
import { StationDetailScreen } from '@/screens/shared/StationDetailScreen';
import { StationsScreen } from '@/screens/shared/StationsScreen';
import { useI18n } from '@/i18n';
import { HomeRedirect, PublicOnly, RequireAuth, RequireRole } from './guards';
import { paths } from './paths';

const AdminAnalyticsScreen = lazy(() =>
  import('@/screens/admin/AdminAnalyticsScreen').then((module) => ({
    default: module.AdminAnalyticsScreen,
  })),
);

const HealthScreen = lazy(() =>
  import('@/screens/shared/HealthScreen').then((module) => ({
    default: module.HealthScreen,
  })),
);

function ScreenFallback() {
  const { t } = useI18n();
  return <LoadingBlock label={t('common.loading')} rows={4} />;
}

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />

      <Route
        path={paths.welcome}
        element={
          <PublicOnly>
            <OnboardingScreen />
          </PublicOnly>
        }
      />
      <Route
        path={paths.login}
        element={
          <PublicOnly>
            <LoginScreen />
          </PublicOnly>
        }
      />
      <Route
        path={paths.register}
        element={
          <PublicOnly>
            <RegisterScreen />
          </PublicOnly>
        }
      />
      <Route
        path={paths.verify}
        element={
          <PublicOnly>
            <OtpScreen />
          </PublicOnly>
        }
      />
      <Route
        path={paths.pending}
        element={
          <RequireAuth allowPending>
            <PendingApprovalScreen />
          </RequireAuth>
        }
      />

      {/* ---------------- Resident ---------------- */}
      <Route
        path={paths.resident}
        element={
          <RequireRole roles={['resident']}>
            <ResidentHomeScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.residentProfile}
        element={
          <RequireRole roles={['resident']}>
            <ProfileScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.residentPulse}
        element={
          <RequireRole roles={['resident']}>
            <PulseScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.residentRate}
        element={
          <RequireRole roles={['resident']}>
            <RateWaterScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.residentMap}
        element={
          <RequireRole roles={['resident']}>
            <PurokMapScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.residentReport}
        element={
          <RequireRole roles={['resident']}>
            <ReportIncidentScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.residentReports}
        element={
          <RequireRole roles={['resident']}>
            <IncidentsScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.residentReportDetail}
        element={
          <RequireRole roles={['resident']}>
            <IncidentDetailScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.residentWater}
        element={
          <RequireRole roles={['resident']}>
            <SourcesScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.residentWaterSource}
        element={
          <RequireRole roles={['resident']}>
            <SourceDetailScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.residentStations}
        element={
          <RequireRole roles={['resident']}>
            <StationsScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.residentStation}
        element={
          <RequireRole roles={['resident']}>
            <StationDetailScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.residentOutages}
        element={
          <RequireRole roles={['resident']}>
            <OutagesScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.residentSanitation}
        element={
          <RequireRole roles={['resident']}>
            <SanitationScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.residentHealth}
        element={
          <RequireRole roles={['resident']}>
            <ResidentHealthScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.residentAdvisories}
        element={
          <RequireRole roles={['resident']}>
            <AdvisoriesScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.residentAlerts}
        element={
          <RequireRole roles={['resident']}>
            <Navigate to={paths.residentNotifications} replace />
          </RequireRole>
        }
      />
      <Route
        path={paths.residentNotifications}
        element={
          <RequireRole roles={['resident']}>
            <NotificationsScreen />
          </RequireRole>
        }
      />

      {/* ---------------- BHW ---------------- */}
      <Route
        path={paths.bhw}
        element={
          <RequireRole roles={['bhw']}>
            <BhwDashboardScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.bhwHealth}
        element={
          <RequireRole roles={['bhw']}>
            <Suspense fallback={<ScreenFallback />}>
              <HealthScreen />
            </Suspense>
          </RequireRole>
        }
      />
      <Route
        path={paths.bhwNotifications}
        element={
          <RequireRole roles={['bhw']}>
            <NotificationsScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.bhwProfile}
        element={
          <RequireRole roles={['bhw']}>
            <ProfileScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.bhwMap}
        element={
          <RequireRole roles={['bhw']}>
            <PurokMapScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.bhwTasks}
        element={
          <RequireRole roles={['bhw']}>
            <IncidentsScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.bhwScan}
        element={
          <RequireRole roles={['bhw']}>
            <ScanSourceScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.bhwSources}
        element={
          <RequireRole roles={['bhw']}>
            <SourcesScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.bhwSourceTest}
        element={
          <RequireRole roles={['bhw']}>
            <SourceTestScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.bhwSource}
        element={
          <RequireRole roles={['bhw']}>
            <SourceDetailScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.bhwIncidents}
        element={
          <RequireRole roles={['bhw']}>
            <IncidentsScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.bhwIncident}
        element={
          <RequireRole roles={['bhw']}>
            <IncidentDetailScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.bhwStations}
        element={
          <RequireRole roles={['bhw']}>
            <StationsScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.bhwStationInspect}
        element={
          <RequireRole roles={['bhw']}>
            <StationInspectScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.bhwStation}
        element={
          <RequireRole roles={['bhw']}>
            <StationDetailScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.bhwSurveys}
        element={
          <RequireRole roles={['bhw']}>
            <SanitationScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.bhwSanitationSurvey}
        element={
          <RequireRole roles={['bhw']}>
            <SanitationSurveyScreen />
          </RequireRole>
        }
      />

      {/* ---------------- Admin ---------------- */}
      <Route
        path={paths.admin}
        element={
          <RequireRole roles={['admin']}>
            <AdminDashboardScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.adminProfile}
        element={
          <RequireRole roles={['admin']}>
            <ProfileScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.adminMap}
        element={
          <RequireRole roles={['admin']}>
            <PurokMapScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.adminUsers}
        element={
          <RequireRole roles={['admin']}>
            <AdminUsersScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.adminIncidents}
        element={
          <RequireRole roles={['admin']}>
            <IncidentsScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.adminIncident}
        element={
          <RequireRole roles={['admin']}>
            <IncidentDetailScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.adminSources}
        element={
          <RequireRole roles={['admin']}>
            <SourcesScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.adminSourceTest}
        element={
          <RequireRole roles={['admin']}>
            <SourceTestScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.adminSource}
        element={
          <RequireRole roles={['admin']}>
            <SourceDetailScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.adminStations}
        element={
          <RequireRole roles={['admin']}>
            <StationsScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.adminStationInspect}
        element={
          <RequireRole roles={['admin']}>
            <StationInspectScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.adminStation}
        element={
          <RequireRole roles={['admin']}>
            <StationDetailScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.adminOutages}
        element={
          <RequireRole roles={['admin']}>
            <OutagesScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.adminSanitation}
        element={
          <RequireRole roles={['admin']}>
            <SanitationScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.adminSanitationSurvey}
        element={
          <RequireRole roles={['admin']}>
            <SanitationSurveyScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.adminHealth}
        element={
          <RequireRole roles={['admin']}>
            <Suspense fallback={<ScreenFallback />}>
              <HealthScreen />
            </Suspense>
          </RequireRole>
        }
      />
      <Route
        path={paths.adminReports}
        element={
          <RequireRole roles={['admin']}>
            <Suspense fallback={<ScreenFallback />}>
              <AdminAnalyticsScreen />
            </Suspense>
          </RequireRole>
        }
      />
      <Route
        path={paths.adminNotifications}
        element={
          <RequireRole roles={['admin']}>
            <NotificationsScreen />
          </RequireRole>
        }
      />
      <Route
        path={paths.adminSettings}
        element={
          <RequireRole roles={['admin']}>
            <AdminSettingsScreen />
          </RequireRole>
        }
      />

      <Route
        path={paths.notifications}
        element={
          <RequireAuth>
            <NotificationsScreen />
          </RequireAuth>
        }
      />
      <Route
        path={paths.alerts}
        element={
          <RequireAuth>
            <Navigate to={paths.notifications} replace />
          </RequireAuth>
        }
      />
      <Route
        path={paths.sync}
        element={
          <RequireAuth>
            <OfflineSyncScreen />
          </RequireAuth>
        }
      />

      <Route path="*" element={<NotFoundScreen />} />
    </Routes>
  );
}
