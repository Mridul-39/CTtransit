import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './store/AppContext';
import { AuthProvider } from './store/AuthContext';
import { AppShell } from './components/AppShell';
import { ProtectedRoute } from './components/ProtectedRoute';

import { Login } from './pages/Login';
import { Subscribe } from './pages/Subscribe';
import { AlertsList } from './pages/alerts/AlertsList';
import { AlertForm } from './pages/alerts/AlertForm';
import { AlertDelivery } from './pages/alerts/AlertDelivery';
import { AlertTypesList } from './pages/alert-types/AlertTypesList';
import { AlertTypeForm } from './pages/alert-types/AlertTypeForm';
import { TemplatesList } from './pages/templates/TemplatesList';
import { TemplateForm } from './pages/templates/TemplateForm';
import { GtfsData } from './pages/settings/GtfsData';
import { RoutesList } from './pages/settings/RoutesList';
import { RouteForm } from './pages/settings/RouteForm';
import { Agency } from './pages/settings/Agency';
import { ApiKeys } from './pages/settings/ApiKeys';
import { Channels } from './pages/settings/Channels';
import { ChannelConfig } from './pages/settings/ChannelConfig';
import { Subscribers } from './pages/subscribers/Subscribers';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/subscribe" element={<Subscribe />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<AppShell />}>
                <Route index element={<Navigate to="/alerts" replace />} />

                <Route path="alerts" element={<AlertsList />} />
                <Route path="alerts/new" element={<AlertForm mode="create" />} />
                <Route path="alerts/:id/edit" element={<AlertForm mode="edit" />} />
                <Route path="alerts/:id/delivery" element={<AlertDelivery />} />

                <Route path="alert-types" element={<AlertTypesList />} />
                <Route path="alert-types/new" element={<AlertTypeForm mode="create" />} />
                <Route path="alert-types/:id/edit" element={<AlertTypeForm mode="edit" />} />

                <Route path="subscribers" element={<Subscribers />} />

                <Route path="templates" element={<TemplatesList />} />
                <Route path="templates/new" element={<TemplateForm mode="create" />} />
                <Route path="templates/:id/edit" element={<TemplateForm mode="edit" />} />

                <Route path="settings/gtfs-data" element={<GtfsData />} />
                <Route path="settings/routes" element={<RoutesList />} />
                <Route path="settings/routes/new" element={<RouteForm mode="create" />} />
                <Route path="settings/routes/:id/edit" element={<RouteForm mode="edit" />} />
                <Route path="settings/agency" element={<Agency />} />
                <Route path="settings/api-keys" element={<ApiKeys />} />
                <Route path="settings/channels" element={<Channels />} />
                <Route path="settings/channels/:id" element={<ChannelConfig />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/alerts" replace />} />
          </Routes>
        </AppProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
