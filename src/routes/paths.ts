import type { UserRole } from '@/data/types';

export const paths = {
  welcome: '/welcome',
  login: '/login',
  register: '/register',
  verify: '/verify',
  pending: '/pending',

  resident: '/resident',
  residentMap: '/resident/map',
  residentPulse: '/resident/pulse',
  residentRate: '/resident/rate',
  residentReport: '/resident/report',
  residentReports: '/resident/reports',
  residentReportDetail: '/resident/reports/:incidentId',
  residentWater: '/resident/water',
  residentWaterSource: '/resident/water/:sourceId',
  residentStations: '/resident/stations',
  residentStation: '/resident/stations/:stationId',
  residentOutages: '/resident/outages',
  residentSanitation: '/resident/sanitation',
  residentHealth: '/resident/health',
  residentAdvisories: '/resident/advisories',
  residentAlerts: '/resident/alerts',
  residentNotifications: '/resident/notifications',
  residentProfile: '/resident/profile',

  bhw: '/bhw',
  bhwMap: '/bhw/map',
  bhwTasks: '/bhw/tasks',
  bhwScan: '/bhw/scan',
  bhwSources: '/bhw/sources',
  bhwSource: '/bhw/sources/:sourceId',
  bhwSourceTest: '/bhw/sources/:sourceId/test',
  bhwIncidents: '/bhw/incidents',
  bhwIncident: '/bhw/incidents/:incidentId',
  bhwStations: '/bhw/stations',
  bhwStation: '/bhw/stations/:stationId',
  bhwStationInspect: '/bhw/stations/:stationId/inspect',
  bhwSurveys: '/bhw/surveys',
  bhwSanitationSurvey: '/bhw/surveys/:householdId',
  bhwHealth: '/bhw/health',
  bhwNotifications: '/bhw/notifications',
  bhwProfile: '/bhw/profile',

  admin: '/admin',
  adminMap: '/admin/map',
  adminIncidents: '/admin/incidents',
  adminIncident: '/admin/incidents/:incidentId',
  adminSources: '/admin/sources',
  adminSource: '/admin/sources/:sourceId',
  adminSourceTest: '/admin/sources/:sourceId/test',
  adminStations: '/admin/stations',
  adminStation: '/admin/stations/:stationId',
  adminStationInspect: '/admin/stations/:stationId/inspect',
  adminOutages: '/admin/outages',
  adminSanitation: '/admin/sanitation',
  adminSanitationSurvey: '/admin/sanitation/:householdId/survey',
  adminHealth: '/admin/health',
  adminReports: '/admin/reports',
  adminUsers: '/admin/users',
  adminSettings: '/admin/settings',
  adminNotifications: '/admin/notifications',
  adminProfile: '/admin/profile',

  notifications: '/notifications',
  alerts: '/alerts',
  sync: '/sync',
} as const;

export const ONBOARDED_KEY = 'wt.onboarded';

export function homePathFor(role: UserRole): string {
  if (role === 'admin') return paths.admin;
  if (role === 'bhw') return paths.bhw;
  return paths.resident;
}

export function profilePathFor(role: UserRole): string {
  if (role === 'admin') return paths.adminProfile;
  if (role === 'bhw') return paths.bhwProfile;
  return paths.residentProfile;
}

export function notificationsPathFor(role: UserRole): string {
  if (role === 'admin') return paths.adminNotifications;
  if (role === 'bhw') return paths.bhwNotifications;
  return paths.residentNotifications;
}

export function sourcesListPath(role: UserRole): string {
  if (role === 'admin') return paths.adminSources;
  if (role === 'bhw') return paths.bhwSources;
  return paths.residentWater;
}

export function sourceDetailPath(role: UserRole, sourceId: string): string {
  if (role === 'admin') return `/admin/sources/${sourceId}`;
  if (role === 'bhw') return `/bhw/sources/${sourceId}`;
  return `/resident/water/${sourceId}`;
}

export function sourceTestPath(role: UserRole, sourceId: string): string {
  if (role === 'admin') return `/admin/sources/${sourceId}/test`;
  return `/bhw/sources/${sourceId}/test`;
}

export function incidentsListPath(role: UserRole): string {
  if (role === 'admin') return paths.adminIncidents;
  if (role === 'bhw') return paths.bhwIncidents;
  return paths.residentReports;
}

export function incidentDetailPath(role: UserRole, incidentId: string): string {
  if (role === 'admin') return `/admin/incidents/${incidentId}`;
  if (role === 'bhw') return `/bhw/incidents/${incidentId}`;
  return `/resident/reports/${incidentId}`;
}

export function outagesPathFor(role: UserRole): string {
  return role === 'admin' ? paths.adminOutages : paths.residentOutages;
}

export function stationsListPath(role: UserRole): string {
  if (role === 'admin') return paths.adminStations;
  if (role === 'bhw') return paths.bhwStations;
  return paths.residentStations;
}

export function stationDetailPath(role: UserRole, stationId: string): string {
  if (role === 'admin') return `/admin/stations/${stationId}`;
  if (role === 'bhw') return `/bhw/stations/${stationId}`;
  return `/resident/stations/${stationId}`;
}

export function stationInspectPath(role: UserRole, stationId: string): string {
  if (role === 'admin') return `/admin/stations/${stationId}/inspect`;
  return `/bhw/stations/${stationId}/inspect`;
}

export function sanitationSurveyPath(role: UserRole, householdId: string): string {
  if (role === 'admin') return `/admin/sanitation/${householdId}/survey`;
  return `/bhw/surveys/${householdId}`;
}

export function sanitationPathFor(role: UserRole): string {
  if (role === 'admin') return paths.adminSanitation;
  if (role === 'bhw') return paths.bhwSurveys;
  return paths.residentSanitation;
}

export function healthPathFor(role: UserRole): string {
  if (role === 'admin') return paths.adminHealth;
  if (role === 'bhw') return paths.bhwHealth;
  return paths.residentHealth;
}

export function isOnboarded(): boolean {
  return localStorage.getItem(ONBOARDED_KEY) === '1';
}
