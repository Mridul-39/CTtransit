import { useState } from 'react';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle } from 'lucide-react';
import { useAuth } from '../store/AuthContext';

export function Login() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/alerts';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) return <Navigate to={from} replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const result = await login(email, password);
    setSubmitting(false);
    if (result.ok) {
      navigate(from, { replace: true });
    } else {
      setError(result.error ?? 'Login failed.');
    }
  };

  const fillDemo = () => {
    setEmail('admin@cttransit.com');
    setPassword('cttransit2026');
    setError(null);
  };

  const inputStyle = { border: '1px solid #E5E7EB', color: '#1A1A1A', backgroundColor: '#FFFFFF' };

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: '#F5F6F5' }}>
      {/* Left brand panel (hidden on small screens) */}
      <div
        className="hidden lg:flex flex-col justify-between p-12 w-1/2"
        style={{ backgroundColor: '#1B4332', color: '#FFFFFF' }}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#FFFFFF' }}>
            <span className="font-bold text-sm" style={{ color: '#1B4332' }}>CT</span>
          </div>
          <span className="font-semibold text-lg">CTtransit</span>
        </div>

        <div className="space-y-5 max-w-md">
          <h1 className="text-4xl font-bold leading-tight">
            Service alerts that keep riders moving.
          </h1>
          <p className="text-sm opacity-80 leading-relaxed">
            Publish GTFS-realtime alerts, manage templates, and broadcast service updates across every CTtransit route from one dashboard.
          </p>
        </div>

        <div className="text-xs opacity-60">Powered by Exemplifi Transit</div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#1B4332' }}>
              <span className="text-white font-bold text-sm">CT</span>
            </div>
            <span className="font-semibold text-lg" style={{ color: '#1A1A1A' }}>CTtransit</span>
          </div>

          <div className="rounded-3xl p-8 shadow-sm" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
            <div className="mb-6">
              <h2 className="text-2xl font-bold" style={{ color: '#1A1A1A' }}>Welcome back</h2>
              <p className="text-sm mt-1" style={{ color: '#6B7280' }}>Sign in to manage your transit alerts.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>
                  Email
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: '#9CA3AF' }} />
                  <input
                    id="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@cttransit.com"
                    className="w-full pl-11 pr-4 py-3 rounded-2xl text-sm focus:outline-none focus:ring-2"
                    style={{ ...inputStyle, outlineColor: '#1B4332' }}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>
                  Password
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: '#9CA3AF' }} />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-11 pr-11 py-3 rounded-2xl text-sm focus:outline-none"
                    style={inputStyle}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(s => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg hover:bg-[#F5F6F5]"
                    style={{ color: '#6B7280' }}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={e => setRemember(e.target.checked)}
                    className="rounded"
                  />
                  <span className="text-sm" style={{ color: '#1A1A1A' }}>Remember me</span>
                </label>
                <a href="#" className="text-sm font-medium hover:underline" style={{ color: '#1B4332' }}>
                  Forgot password?
                </a>
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-2xl p-3" style={{ backgroundColor: '#FEF2F2', border: '1px solid #FCA5A5' }}>
                  <AlertCircle size={16} className="flex-shrink-0 mt-0.5" style={{ color: '#EF4444' }} />
                  <p className="text-sm" style={{ color: '#B91C1C' }}>{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
                style={{ backgroundColor: '#1B4332' }}
              >
                {submitting ? 'Signing in…' : (<>Sign in <ArrowRight size={16} /></>)}
              </button>
            </form>

            <div className="mt-6 rounded-2xl p-4" style={{ backgroundColor: '#EAF3EC', border: '1px solid #BBF7D0' }}>
              <p className="text-xs font-medium mb-1" style={{ color: '#166534' }}>Demo credentials</p>
              <p className="text-xs font-mono" style={{ color: '#166534' }}>admin@cttransit.com / cttransit2026</p>
              <button
                type="button"
                onClick={fillDemo}
                className="mt-2 text-xs font-semibold underline"
                style={{ color: '#1B4332' }}
              >
                Use demo credentials
              </button>
            </div>
          </div>

          <p className="text-center text-xs mt-6" style={{ color: '#9CA3AF' }}>
            Powered by Exemplifi Transit · © 2026 CTtransit
          </p>
        </div>
      </div>
    </div>
  );
}
