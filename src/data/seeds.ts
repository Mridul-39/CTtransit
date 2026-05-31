import type { Alert, AlertType, Template, GtfsRoute, GtfsImport, ApiKey, AgencySettings, Channel, AlertDelivery } from './types';

export const seedAlertTypes: AlertType[] = [
  { id: 'at1', name: 'Information', description: 'General information and service updates', bgColor: '#F0FDF4', textColor: '#16A34A' },
  { id: 'at2', name: 'Delays', description: 'Service delays and slower than normal operations', bgColor: '#FFF7ED', textColor: '#F97316' },
  { id: 'at3', name: 'Maintenance', description: 'Planned maintenance and construction work', bgColor: '#EFF6FF', textColor: '#2563EB' },
  { id: 'at4', name: 'Service Disruption', description: 'Complete service disruptions or suspensions', bgColor: '#FEF2F2', textColor: '#EF4444' },
];

export const seedAlerts: Alert[] = [
  {
    id: 'a1', title: 'Delay for Route',
    description: '<p>This service has been delayed</p>',
    severityLevel: 'Info', alertTypeId: 'at1', cause: 'POLICE_ACTIVITY', effect: 'REDUCED_SERVICE',
    affectedRouteIds: ['r15', 'r16'], systemWide: false,
    startDate: '2026-03-25', startTime: '00:00', status: 'active', createdAt: '2026-03-25T00:00:00Z',
  },
  {
    id: 'a2', title: 'No Service on Christmas Day',
    description: '<h2>ACTIVE FROM</h2><p>Monday, Jan. 20 at 8 a.m. to Tuesday, Jan. 21 at 11:59 p.m.</p>',
    severityLevel: 'Warning', alertTypeId: 'at4', cause: 'HOLIDAY', effect: 'NO_SERVICE',
    affectedRouteIds: [], systemWide: true,
    startDate: '2026-03-12', startTime: '00:00', status: 'active', createdAt: '2026-03-12T00:00:00Z',
  },
  {
    id: 'a3', title: 'Delay for Route',
    description: '<p>This service has been delayed</p>',
    severityLevel: 'Warning', alertTypeId: 'at2', cause: 'OTHER_CAUSE', effect: 'SIGNIFICANT_DELAYS',
    affectedRouteIds: [], systemWide: true,
    startDate: '2026-03-12', startTime: '00:00', status: 'active', createdAt: '2026-03-12T00:00:00Z',
  },
  {
    id: 'a4', title: 'Service delays due to severe weather on Route 101',
    description: '<p>Due to severe weather conditions, expect delays across all routes. We are monitoring the situation and will provide updates as conditions improve.</p>',
    severityLevel: 'Warning', alertTypeId: 'at2', cause: 'WEATHER', effect: 'SIGNIFICANT_DELAYS',
    affectedRouteIds: ['r17', 'r15'], systemWide: false,
    startDate: '2026-03-11', startTime: '00:00', status: 'active', createdAt: '2026-03-11T00:00:00Z',
  },
  {
    id: 'a5', title: 'Scheduled track maintenance',
    description: '<p>Planned track maintenance will be performed. Shuttle buses will be available to transport passengers during this time.</p>',
    severityLevel: 'Info', alertTypeId: 'at2', cause: 'MAINTENANCE', effect: 'MODIFIED_SERVICE',
    affectedRouteIds: [], systemWide: false,
    startDate: '2026-03-10', startTime: '00:00', status: 'active', createdAt: '2026-03-10T00:00:00Z',
  },
  {
    id: 'a6', title: 'Route 45 Detour',
    description: '<p>Route 45 is operating on detour due to road construction on Main Street.</p>',
    severityLevel: 'Info', alertTypeId: 'at3', cause: 'CONSTRUCTION', effect: 'DETOUR',
    affectedRouteIds: [], systemWide: false,
    startDate: '2026-03-09', startTime: '06:00', status: 'active', createdAt: '2026-03-09T06:00:00Z',
  },
  {
    id: 'a7', title: 'Bus Stop Closure at Central Station',
    description: '<p>The bus stop at Central Station is temporarily closed. Please use alternate stops.</p>',
    severityLevel: 'Warning', alertTypeId: 'at4', cause: 'CONSTRUCTION', effect: 'STOP_MOVED',
    affectedRouteIds: [], systemWide: false,
    startDate: '2026-03-08', startTime: '00:00', status: 'active', createdAt: '2026-03-08T00:00:00Z',
  },
  {
    id: 'a8', title: 'Holiday Schedule — Memorial Day',
    description: '<p>All routes will operate on a holiday schedule on Memorial Day, May 27.</p>',
    severityLevel: 'Info', alertTypeId: 'at1', cause: 'HOLIDAY', effect: 'MODIFIED_SERVICE',
    affectedRouteIds: [], systemWide: true,
    startDate: '2026-03-07', startTime: '00:00', status: 'scheduled', createdAt: '2026-03-07T00:00:00Z',
  },
  {
    id: 'a9', title: 'Route 60 Express — Additional Service',
    description: '<p>Additional trips have been added to Route 60 Express during peak hours.</p>',
    severityLevel: 'Info', alertTypeId: 'at1', cause: 'OTHER_CAUSE', effect: 'ADDITIONAL_SERVICE',
    affectedRouteIds: [], systemWide: false,
    startDate: '2026-03-06', startTime: '00:00', status: 'active', createdAt: '2026-03-06T00:00:00Z',
  },
  {
    id: 'a10', title: 'Police Activity Causing Delays',
    description: '<p>Police activity on Farmington Ave is causing delays for multiple routes.</p>',
    severityLevel: 'Warning', alertTypeId: 'at2', cause: 'POLICE_ACTIVITY', effect: 'SIGNIFICANT_DELAYS',
    affectedRouteIds: [], systemWide: false,
    startDate: '2026-03-05', startTime: '14:00', endDate: '2026-03-05', endTime: '18:00',
    status: 'expired', createdAt: '2026-03-05T14:00:00Z',
  },
  {
    id: 'a11', title: 'Medical Emergency — Route 22 Delayed',
    description: '<p>A medical emergency is causing delays on Route 22. Expect 15–20 minute delays.</p>',
    severityLevel: 'Warning', alertTypeId: 'at2', cause: 'MEDICAL_EMERGENCY', effect: 'SIGNIFICANT_DELAYS',
    affectedRouteIds: [], systemWide: false,
    startDate: '2026-03-04', startTime: '09:00', endDate: '2026-03-04', endTime: '11:00',
    status: 'expired', createdAt: '2026-03-04T09:00:00Z',
  },
  {
    id: 'a12', title: 'Bridge Maintenance — Limited Service',
    description: '<p>Maintenance work on Charter Oak Bridge will limit service. No service between Broad St and Airport Rd.</p>',
    severityLevel: 'Severe', alertTypeId: 'at4', cause: 'MAINTENANCE', effect: 'NO_SERVICE',
    affectedRouteIds: [], systemWide: false,
    startDate: '2026-03-03', startTime: '22:00', status: 'active', createdAt: '2026-03-03T22:00:00Z',
  },
  {
    id: 'a13', title: 'Strike — Service Suspended on Select Routes',
    description: '<p>Due to an ongoing labor dispute, service is suspended on select routes until further notice.</p>',
    severityLevel: 'Severe', alertTypeId: 'at4', cause: 'STRIKE', effect: 'NO_SERVICE',
    affectedRouteIds: [], systemWide: false,
    startDate: '2026-03-02', startTime: '00:00', endDate: '2026-03-02', endTime: '23:59',
    status: 'expired', createdAt: '2026-03-02T00:00:00Z',
  },
  {
    id: 'a14', title: 'Accident on I-91 — All Routes Affected',
    description: '<p>A multi-vehicle accident on I-91 is causing significant delays on all routes that use the highway corridor.</p>',
    severityLevel: 'Severe', alertTypeId: 'at2', cause: 'ACCIDENT', effect: 'SIGNIFICANT_DELAYS',
    affectedRouteIds: [], systemWide: false,
    startDate: '2026-03-01', startTime: '07:30', endDate: '2026-03-01', endTime: '10:00',
    status: 'expired', createdAt: '2026-03-01T07:30:00Z',
  },
  {
    id: 'a15', title: 'Winter Storm — Reduced Service',
    description: '<p>Due to the winter storm forecast, service will be reduced on all routes. Please allow extra travel time.</p>',
    severityLevel: 'Severe', alertTypeId: 'at2', cause: 'WEATHER', effect: 'REDUCED_SERVICE',
    affectedRouteIds: [], systemWide: true,
    startDate: '2026-02-28', startTime: '00:00', endDate: '2026-02-28', endTime: '23:59',
    status: 'expired', createdAt: '2026-02-28T00:00:00Z',
  },
  {
    id: 'a16', title: 'Technical Issues — Real-Time Tracking Offline',
    description: '<p>Due to a technical problem, real-time bus tracking is temporarily unavailable. We apologize for the inconvenience.</p>',
    severityLevel: 'Info', alertTypeId: 'at1', cause: 'TECHNICAL_PROBLEM', effect: 'OTHER_EFFECT',
    affectedRouteIds: [], systemWide: true,
    startDate: '2026-02-27', startTime: '08:00', endDate: '2026-02-27', endTime: '14:00',
    status: 'expired', createdAt: '2026-02-27T08:00:00Z',
  },
];

export const seedTemplates: Template[] = [
  { id: 't1', name: 'Delay template', alertTitle: 'Delay for Route', description: 'This service has been delayed', severityLevel: 'Info', cause: 'POLICE_ACTIVITY', effect: 'REDUCED_SERVICE', active: true },
  { id: 't2', name: 'Track Maintenance', alertTitle: 'Scheduled track maintenance', description: 'Planned track maintenance will be performed.', severityLevel: 'Info', cause: 'MAINTENANCE', effect: 'MODIFIED_SERVICE', active: true },
  { id: 't3', name: 'Weather Delay', alertTitle: 'Service delays due to severe weather', description: 'Due to severe weather conditions, expect delays.', severityLevel: 'Warning', cause: 'WEATHER', effect: 'SIGNIFICANT_DELAYS', active: true },
];

export const seedRoutes: GtfsRoute[] = [
  { id: 'r1', routeId: '15776', shortName: '58', longName: 'ALBANY AVE', type: 'Bus', agency: 'CT_TRANSIT', bgColor: '#1e3a5f', textColor: '#FFFFFF' },
  { id: 'r2', routeId: '15481', shortName: '501', longName: 'ARCH STREET', type: 'Bus', agency: 'CT_TRANSIT', bgColor: '#7C3AED', textColor: '#FFFFFF' },
  { id: 'r3', routeId: '15787', shortName: '76', longName: 'ASHLEY ST', type: 'Bus', agency: 'CT_TRANSIT', bgColor: '#F97316', textColor: '#FFFFFF' },
  { id: 'r4', routeId: '15785', shortName: '72', longName: 'ASYLUM AVE', type: 'Bus', agency: 'CT_TRANSIT', bgColor: '#1e3a5f', textColor: '#FFFFFF' },
  { id: 'r5', routeId: '15808', shortName: 'AH', longName: 'ASYLUM HILL CONNECTOR', type: 'Bus', agency: 'CT_TRANSIT', bgColor: '#000000', textColor: '#FFFFFF' },
  { id: 'r6', routeId: '15712', shortName: '901', longName: 'AVON/CANTON EXP', type: 'Bus', agency: 'CT_TRANSIT', bgColor: '#7C3AED', textColor: '#FFFFFF' },
  { id: 'r7', routeId: '15681', shortName: '433', longName: 'BALDWIN ST', type: 'Bus', agency: 'CT_TRANSIT', bgColor: '#7C3AED', textColor: '#FFFFFF' },
  { id: 'r8', routeId: '15765', shortName: '42', longName: 'BARBOUR ST', type: 'Bus', agency: 'CT_TRANSIT', bgColor: '#DB2777', textColor: '#FFFFFF' },
  { id: 'r9', routeId: '15482', shortName: '502', longName: 'BLACK ROCK AVENUE', type: 'Bus', agency: 'CT_TRANSIT', bgColor: '#EC4899', textColor: '#FFFFFF' },
  { id: 'r10', routeId: '15775', shortName: '56', longName: 'BLOOMFIELD AVE', type: 'Bus', agency: 'CT_TRANSIT', bgColor: '#000000', textColor: '#FFFFFF' },
  { id: 'r11', routeId: '15770', shortName: '50', longName: 'BLUE HILLS AVE', type: 'Bus', agency: 'CT_TRANSIT', bgColor: '#000000', textColor: '#FFFFFF' },
  { id: 'r12', routeId: '15771', shortName: '52', longName: 'BLUE HILLS AVE', type: 'Bus', agency: 'CT_TRANSIT', bgColor: '#000000', textColor: '#FFFFFF' },
  { id: 'r13', routeId: '10121', shortName: '121', longName: 'FARMINGTON AVE', type: 'Bus', agency: 'CT_TRANSIT', bgColor: '#2563EB', textColor: '#FFFFFF' },
  { id: 'r14', routeId: '10128', shortName: '128', longName: 'NEW BRITAIN AVE', type: 'Bus', agency: 'CT_TRANSIT', bgColor: '#16A34A', textColor: '#FFFFFF' },
  { id: 'r15', routeId: '10125', shortName: '125', longName: 'PARK ST', type: 'Bus', agency: 'CT_TRANSIT', bgColor: '#CA8A04', textColor: '#FFFFFF' },
  { id: 'r16', routeId: '10101', shortName: '101', longName: 'MAIN ST', type: 'Bus', agency: 'CT_TRANSIT', bgColor: '#EF4444', textColor: '#FFFFFF' },
  { id: 'r17', routeId: '10128b', shortName: '128', longName: 'WETHERSFIELD AVE', type: 'Bus', agency: 'CT_TRANSIT', bgColor: '#7C3AED', textColor: '#FFFFFF' },
];

export const seedGtfsImports: GtfsImport[] = [
  { id: 'gi1', status: 'Completed', name: 'googlect_transit.zip', source: 'File Import', importedAt: '2026-03-21T10:16:00Z', routeCount: 0, stopCount: 0, tripCount: 0 },
  { id: 'gi2', status: 'Processing', name: 'googlect_transit.zip', source: 'File Import', importedAt: '2026-03-21T10:10:00Z', routeCount: 0, stopCount: 0, tripCount: 0 },
  { id: 'gi3', status: 'Completed', name: 'googlect_transit.zip', source: 'File Import', importedAt: '2026-03-17T11:47:00Z', routeCount: 0, stopCount: 0, tripCount: 0 },
  { id: 'gi4', status: 'Completed', name: 'googlect_transit.zip', source: 'File Import', importedAt: '2026-03-17T11:45:00Z', routeCount: 184, stopCount: 9602, tripCount: 20492 },
  { id: 'gi5', status: 'Completed', name: 'GTFS.zip', source: 'File Import', importedAt: '2026-03-05T09:39:00Z', routeCount: 0, stopCount: 0, tripCount: 0 },
  { id: 'gi6', status: 'Completed', name: 'GTFS.zip', source: 'File Import', importedAt: '2026-03-05T09:07:00Z', routeCount: 60, stopCount: 643, tripCount: 1896 },
];

export const seedApiKeys: ApiKey[] = [
  { id: 'ak1', name: 'Prod', keyFull: 'demo_api_key_prod_1234567890', createdAt: '2025-12-31', lastUsed: '2026-05-29', status: 'Active', protected: false },
  { id: 'ak2', name: 'Web Module Internal Key', keyFull: 'demo_api_key_web_0987654321', createdAt: '2025-12-31', lastUsed: '2026-01-06', status: 'Active', protected: true },
  { id: 'ak3', name: 'Dev Two', keyFull: 'demo_api_key_dev_1122334455', createdAt: '2025-12-31', lastUsed: '2026-01-05', status: 'Active', protected: false },
];

export const seedAgencySettings: AgencySettings = {
  agencyId: 'CT_TRANSIT',
  agencyName: 'CT Transit',
  agencyUrl: 'https://www.cttransit.com',
  timezone: 'America/New_York',
  languageCode: 'en',
  phone: '+1-860-525-9181',
  email: 'customerservice@cttransit.com',
  fareUrl: 'https://www.cttransit.com/fares',
};

export const seedChannels: Channel[] = [
  {
    id: 'ch_web',
    type: 'website',
    name: 'Agency Website',
    status: 'connected',
    enabled: true,
    locked: true,
    reach: 0,
    reachLabel: 'Embedded web module',
    lastDeliveryAt: '2026-03-25T10:16:00Z',
    config: {},
  },
  {
    id: 'ch_feed',
    type: 'gtfs_rt',
    name: 'Transit App Feed (GTFS-RT)',
    status: 'connected',
    enabled: true,
    reach: 1_200_000,
    reachLabel: '1.2M app users',
    lastDeliveryAt: '2026-03-25T10:16:00Z',
    config: {
      feedUrl: 'https://cttransit.alerts.exemplifi.io/api/gtfs-rt/alerts',
    },
  },
  {
    id: 'ch_subs',
    type: 'email_sms',
    name: 'Email & SMS Subscribers',
    status: 'connected',
    enabled: true,
    reach: 8430,
    reachLabel: '8,430 subscribers',
    lastDeliveryAt: '2026-03-25T10:17:00Z',
    config: {
      senderName: 'CTtransit Alerts',
      replyTo: 'alerts@cttransit.com',
      smsSenderId: 'CTTRANSIT',
      allowRouteSubscriptions: true,
    },
  },
  {
    id: 'ch_x',
    type: 'twitter',
    name: 'X / Twitter',
    status: 'coming_soon',
    enabled: false,
    reach: 0,
    reachLabel: 'Coming soon',
    config: {},
  },
  {
    id: 'ch_push',
    type: 'push',
    name: 'Push Notifications',
    status: 'coming_soon',
    enabled: false,
    reach: 0,
    reachLabel: 'Coming soon',
    config: {},
  },
];

// One sample alert pre-seeded with delivery rows so Delivery Status has content on first open.
export const seedDeliveries: AlertDelivery[] = [
  { id: 'd1', alertId: 'a1', channelId: 'ch_web', status: 'sent', sentAt: '2026-03-11T07:02:00Z' },
  { id: 'd2', alertId: 'a1', channelId: 'ch_feed', status: 'sent', sentAt: '2026-03-11T07:02:00Z', reach: 1_200_000 },
  { id: 'd3', alertId: 'a1', channelId: 'ch_subs', status: 'sent', sentAt: '2026-03-11T07:03:00Z', reach: 8430 },
];
