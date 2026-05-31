import { createContext, useContext, useState, type ReactNode } from 'react';
import type { Alert, AlertType, Template, GtfsRoute, GtfsImport, ApiKey, AgencySettings, Channel, AlertDelivery } from '../data/types';
import { seedAlerts, seedAlertTypes, seedTemplates, seedRoutes, seedGtfsImports, seedApiKeys, seedAgencySettings, seedChannels, seedDeliveries } from '../data/seeds';

interface AppContextType {
  alerts: Alert[];
  alertTypes: AlertType[];
  templates: Template[];
  routes: GtfsRoute[];
  gtfsImports: GtfsImport[];
  apiKeys: ApiKey[];
  agencySettings: AgencySettings;
  channels: Channel[];
  deliveries: AlertDelivery[];

  createAlert: (data: Omit<Alert, 'id' | 'createdAt'>) => Alert;
  updateAlert: (id: string, data: Partial<Alert>) => void;
  deleteAlert: (id: string) => void;

  createAlertType: (data: Omit<AlertType, 'id'>) => void;
  updateAlertType: (id: string, data: Partial<AlertType>) => void;
  deleteAlertType: (id: string) => void;

  createTemplate: (data: Omit<Template, 'id'>) => void;
  updateTemplate: (id: string, data: Partial<Template>) => void;
  deleteTemplate: (id: string) => void;

  createRoute: (data: Omit<GtfsRoute, 'id'>) => void;
  updateRoute: (id: string, data: Partial<GtfsRoute>) => void;
  deleteRoute: (id: string) => void;

  updateAgencySettings: (data: Partial<AgencySettings>) => void;

  createApiKey: (name: string) => void;
  deleteApiKey: (id: string) => void;

  addGtfsImport: (data: Omit<GtfsImport, 'id'>) => void;

  updateChannel: (id: string, data: Partial<Channel>) => void;
  recordDeliveries: (rows: Omit<AlertDelivery, 'id'>[]) => void;
}

const AppContext = createContext<AppContextType | null>(null);

function genId() {
  return Math.random().toString(36).slice(2, 10);
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [alerts, setAlerts] = useState<Alert[]>(seedAlerts);
  const [alertTypes, setAlertTypes] = useState<AlertType[]>(seedAlertTypes);
  const [templates, setTemplates] = useState<Template[]>(seedTemplates);
  const [routes, setRoutes] = useState<GtfsRoute[]>(seedRoutes);
  const [gtfsImports, setGtfsImports] = useState<GtfsImport[]>(seedGtfsImports);
  const [apiKeys, setApiKeys] = useState<ApiKey[]>(seedApiKeys);
  const [agencySettings, setAgencySettings] = useState<AgencySettings>(seedAgencySettings);
  const [channels, setChannels] = useState<Channel[]>(seedChannels);
  const [deliveries, setDeliveries] = useState<AlertDelivery[]>(seedDeliveries);

  const createAlert = (data: Omit<Alert, 'id' | 'createdAt'>): Alert => {
    const created: Alert = { ...data, id: genId(), createdAt: new Date().toISOString() };
    setAlerts(p => [created, ...p]);
    return created;
  };
  const updateAlert = (id: string, data: Partial<Alert>) =>
    setAlerts(p => p.map(a => (a.id === id ? { ...a, ...data } : a)));
  const deleteAlert = (id: string) =>
    setAlerts(p => p.map(a => (a.id === id ? { ...a, deletedAt: new Date().toISOString() } : a)));

  const createAlertType = (data: Omit<AlertType, 'id'>) =>
    setAlertTypes(p => [...p, { ...data, id: genId() }]);
  const updateAlertType = (id: string, data: Partial<AlertType>) =>
    setAlertTypes(p => p.map(t => (t.id === id ? { ...t, ...data } : t)));
  const deleteAlertType = (id: string) =>
    setAlertTypes(p => p.map(t => (t.id === id ? { ...t, deletedAt: new Date().toISOString() } : t)));

  const createTemplate = (data: Omit<Template, 'id'>) =>
    setTemplates(p => [...p, { ...data, id: genId() }]);
  const updateTemplate = (id: string, data: Partial<Template>) =>
    setTemplates(p => p.map(t => (t.id === id ? { ...t, ...data } : t)));
  const deleteTemplate = (id: string) =>
    setTemplates(p => p.map(t => (t.id === id ? { ...t, deletedAt: new Date().toISOString() } : t)));

  const createRoute = (data: Omit<GtfsRoute, 'id'>) =>
    setRoutes(p => [...p, { ...data, id: genId() }]);
  const updateRoute = (id: string, data: Partial<GtfsRoute>) =>
    setRoutes(p => p.map(r => (r.id === id ? { ...r, ...data } : r)));
  const deleteRoute = (id: string) =>
    setRoutes(p => p.map(r => (r.id === id ? { ...r, deletedAt: new Date().toISOString() } : r)));

  const updateAgencySettings = (data: Partial<AgencySettings>) =>
    setAgencySettings(p => ({ ...p, ...data }));

  const createApiKey = (name: string) => {
    const raw = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
    setApiKeys(p => [
      ...p,
      { id: genId(), name, keyFull: `sk_live_${raw.slice(0, 24)}`, createdAt: new Date().toISOString().split('T')[0], status: 'Active', protected: false },
    ]);
  };
  const deleteApiKey = (id: string) => setApiKeys(p => p.filter(k => k.id !== id));

  const addGtfsImport = (data: Omit<GtfsImport, 'id'>) =>
    setGtfsImports(p => [{ ...data, id: genId() }, ...p]);

  const updateChannel = (id: string, data: Partial<Channel>) =>
    setChannels(p => p.map(c => (c.id === id ? { ...c, ...data } : c)));

  const recordDeliveries = (rows: Omit<AlertDelivery, 'id'>[]) =>
    setDeliveries(p => [...p, ...rows.map(r => ({ ...r, id: genId() }))]);

  return (
    <AppContext.Provider value={{
      alerts, alertTypes, templates, routes, gtfsImports, apiKeys, agencySettings,
      channels, deliveries,
      createAlert, updateAlert, deleteAlert,
      createAlertType, updateAlertType, deleteAlertType,
      createTemplate, updateTemplate, deleteTemplate,
      createRoute, updateRoute, deleteRoute,
      updateAgencySettings, createApiKey, deleteApiKey, addGtfsImport,
      updateChannel, recordDeliveries,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
