export const SEVERITY_LEVELS = ['Info', 'Warning', 'Severe'] as const;
export type SeverityLevel = typeof SEVERITY_LEVELS[number];

export const CAUSES = [
  'UNKNOWN_CAUSE', 'OTHER_CAUSE', 'TECHNICAL_PROBLEM', 'STRIKE',
  'DEMONSTRATION', 'ACCIDENT', 'HOLIDAY', 'WEATHER', 'MAINTENANCE',
  'CONSTRUCTION', 'POLICE_ACTIVITY', 'MEDICAL_EMERGENCY',
] as const;
export type Cause = typeof CAUSES[number];

export const EFFECTS = [
  'NO_SERVICE', 'REDUCED_SERVICE', 'SIGNIFICANT_DELAYS', 'DETOUR',
  'ADDITIONAL_SERVICE', 'MODIFIED_SERVICE', 'OTHER_EFFECT',
  'STOP_MOVED', 'NO_EFFECT',
] as const;
export type Effect = typeof EFFECTS[number];

export const ROUTE_TYPES = [
  'Tram', 'Subway', 'Rail', 'Bus', 'Ferry', 'CableTram',
  'AerialLift', 'Funicular', 'Trolleybus', 'Monorail',
] as const;
export type RouteType = typeof ROUTE_TYPES[number];

export const COLOR_PRESETS_ALERT = [
  { label: 'Red', bg: '#FEF2F2', text: '#EF4444' },
  { label: 'Orange', bg: '#FFF7ED', text: '#F97316' },
  { label: 'Yellow', bg: '#FEFCE8', text: '#CA8A04' },
  { label: 'Green', bg: '#F0FDF4', text: '#16A34A' },
  { label: 'Blue', bg: '#EFF6FF', text: '#2563EB' },
  { label: 'Purple', bg: '#FAF5FF', text: '#7C3AED' },
  { label: 'Pink', bg: '#FDF2F8', text: '#DB2777' },
  { label: 'Gray', bg: '#F9FAFB', text: '#6B7280' },
] as const;

export const COLOR_PRESETS_ROUTE = [
  { label: 'Red', bg: '#EF4444', text: '#FFFFFF' },
  { label: 'Orange', bg: '#F97316', text: '#FFFFFF' },
  { label: 'Yellow', bg: '#CA8A04', text: '#FFFFFF' },
  { label: 'Green', bg: '#16A34A', text: '#FFFFFF' },
  { label: 'Blue', bg: '#2563EB', text: '#FFFFFF' },
  { label: 'Purple', bg: '#7C3AED', text: '#FFFFFF' },
] as const;

export const GTFS_CLEAR_SCOPES = [
  'All (routes, stops, trips)',
  'Routes',
  'Stops',
  'Trips',
] as const;

export const ALERT_STATUS_OPTIONS = ['active', 'inactive', 'expired', 'scheduled'] as const;
export type AlertStatus = typeof ALERT_STATUS_OPTIONS[number];
