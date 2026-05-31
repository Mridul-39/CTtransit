import type { SeverityLevel, Cause, Effect, RouteType } from './enums';

export interface AlertType {
  id: string;
  name: string;
  description: string;
  bgColor: string;
  textColor: string;
  deletedAt?: string;
}

export interface Alert {
  id: string;
  title: string;
  description: string;
  severityLevel: SeverityLevel;
  alertTypeId: string;
  cause: Cause;
  effect: Effect;
  affectedRouteIds: string[];
  systemWide: boolean;
  startDate: string;
  startTime: string;
  endDate?: string;
  endTime?: string;
  status: 'active' | 'inactive' | 'expired' | 'scheduled';
  createdAt: string;
  deletedAt?: string;
  channels?: AlertChannelSelection[];
  shortMessage?: string;
}

export type ChannelType = 'website' | 'gtfs_rt' | 'email_sms' | 'twitter' | 'push';
export type ChannelStatus = 'connected' | 'not_configured' | 'coming_soon';

export interface Channel {
  id: string;
  type: ChannelType;
  name: string;
  status: ChannelStatus;
  enabled: boolean;
  locked?: boolean;
  reach: number;
  reachLabel: string;
  lastDeliveryAt?: string;
  config: Record<string, string | boolean>;
}

export interface AlertChannelSelection {
  channelId: string;
  enabled: boolean;
  overrideMessage?: string;
}

export type DeliveryStatus = 'pending' | 'sent' | 'failed';

export interface AlertDelivery {
  id: string;
  alertId: string;
  channelId: string;
  status: DeliveryStatus;
  sentAt?: string;
  reach?: number;
  error?: string;
}

export interface Template {
  id: string;
  name: string;
  alertTitle: string;
  description: string;
  severityLevel: SeverityLevel;
  alertTypeId?: string;
  cause: Cause;
  effect: Effect;
  active: boolean;
  deletedAt?: string;
}

export interface GtfsRoute {
  id: string;
  routeId: string;
  shortName: string;
  longName: string;
  type: RouteType;
  agency: string;
  bgColor: string;
  textColor: string;
  deletedAt?: string;
}

export interface GtfsImport {
  id: string;
  status: 'Completed' | 'Processing' | 'Failed';
  name: string;
  source: string;
  importedAt: string;
  routeCount: number;
  stopCount: number;
  tripCount: number;
}

export interface ApiKey {
  id: string;
  name: string;
  keyFull: string;
  createdAt: string;
  lastUsed?: string;
  status: 'Active' | 'Inactive';
  protected: boolean;
}

export interface AgencySettings {
  agencyId: string;
  agencyName: string;
  agencyUrl: string;
  timezone: string;
  languageCode: string;
  phone: string;
  email: string;
  fareUrl: string;
}
