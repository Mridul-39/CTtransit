import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Bell, Tag, FileText, Settings, Database, Map, Building2, Key, Radio, LogOut, ChevronRight, PanelLeft, X, Users } from 'lucide-react';
import { useAuth } from '../store/AuthContext';

const primaryNav = [
  { to: '/alerts', icon: Bell, label: 'Alerts' },
  { to: '/alert-types', icon: Tag, label: 'Alert Types' },
  { to: '/templates', icon: FileText, label: 'Templates' },
  { to: '/subscribers', icon: Users, label: 'Subscribers' },
];

const settingsNav = [
  { to: '/settings/gtfs-data', icon: Database, label: 'GTFS Data' },
  { to: '/settings/routes', icon: Map, label: 'Routes' },
  { to: '/settings/agency', icon: Building2, label: 'Agency' },
  { to: '/settings/api-keys', icon: Key, label: 'API Keys' },
  { to: '/settings/channels', icon: Radio, label: 'Channels' },
];

export function AppShell() {
  const [collapsed, setCollapsed] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const inSettings = location.pathname.startsWith('/settings');

  const handleLogout = () => {
    if (window.confirm('Sign out of CTtransit?')) {
      logout();
      navigate('/login', { replace: true });
    }
  };

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: '#F5F6F5' }}>
      <aside
        style={{ backgroundColor: '#FFFFFF', borderRight: '1px solid #E5E7EB', transition: 'width 200ms' }}
        className={`flex-shrink-0 flex flex-col ${collapsed ? 'w-16' : 'w-64'}`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-3 py-3 h-14" style={{ borderBottom: '1px solid #E5E7EB' }}>
          {!collapsed && (
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#1B4332' }}>
                <span className="text-white text-xs font-bold">CT</span>
              </div>
              <span className="font-semibold text-sm truncate" style={{ color: '#1A1A1A' }}>CTtransit</span>
            </div>
          )}
          <button
            onClick={() => setCollapsed(c => !c)}
            className="p-1.5 rounded-md flex-shrink-0"
            style={{ color: '#6B7280' }}
          >
            {collapsed ? <PanelLeft size={18} /> : <X size={18} />}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
          {primaryNav.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-white'
                    : 'hover:bg-[#F5F6F5]'
                }`
              }
              style={({ isActive }) => isActive ? { backgroundColor: '#1B4332', color: '#FFFFFF' } : { color: '#1A1A1A' }}
            >
              <Icon size={18} className="flex-shrink-0" />
              {!collapsed && label}
            </NavLink>
          ))}

          {/* Settings group */}
          <div>
            <button
              onClick={() => setSettingsOpen(o => !o)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-[#F5F6F5] transition-colors"
              style={{ color: inSettings ? '#1B4332' : '#1A1A1A' }}
            >
              <Settings size={18} className="flex-shrink-0" />
              {!collapsed && (
                <>
                  <span className="flex-1 text-left">Settings</span>
                  <ChevronRight
                    size={15}
                    style={{ transition: 'transform 200ms', transform: settingsOpen || inSettings ? 'rotate(90deg)' : 'none' }}
                  />
                </>
              )}
            </button>
            {(settingsOpen || inSettings) && !collapsed && (
              <div className="ml-3 mt-0.5 space-y-0.5">
                {settingsNav.map(({ to, icon: Icon, label }) => (
                  <NavLink
                    key={to}
                    to={to}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isActive ? 'text-white' : 'hover:bg-[#F5F6F5]'
                      }`
                    }
                    style={({ isActive }) => isActive ? { backgroundColor: '#1B4332', color: '#FFFFFF' } : { color: '#6B7280' }}
                  >
                    <Icon size={16} className="flex-shrink-0" />
                    {label}
                  </NavLink>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* User + Logout — pinned to bottom */}
        <div className="p-2 flex-shrink-0 space-y-1" style={{ borderTop: '1px solid #E5E7EB' }}>
          {!collapsed && user && (
            <div className="flex items-center gap-2 px-3 py-2">
              <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#EAF3EC' }}>
                <span className="text-xs font-semibold" style={{ color: '#1B4332' }}>
                  {user.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold truncate" style={{ color: '#1A1A1A' }}>{user.name}</p>
                <p className="text-xs truncate" style={{ color: '#6B7280' }}>{user.email}</p>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-[#FEF2F2] transition-colors"
            style={{ color: '#6B7280' }}
            title="Logout"
          >
            <LogOut size={18} className="flex-shrink-0" />
            {!collapsed && 'Logout'}
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
