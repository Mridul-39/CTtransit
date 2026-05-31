import { useState } from 'react';
import { Building2, Phone, Save } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { PageHeader } from '../../components/PageHeader';

const TIMEZONES = [
  'America/New_York', 'America/Chicago', 'America/Denver',
  'America/Los_Angeles', 'America/Phoenix', 'America/Anchorage', 'Pacific/Honolulu',
];

export function Agency() {
  const { agencySettings, updateAgencySettings } = useApp();
  const [form, setForm] = useState({ ...agencySettings });
  const [saved, setSaved] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(p => ({ ...p, [k]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateAgencySettings(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const inputCls = 'w-full px-4 py-3 rounded-2xl text-sm focus:outline-none';
  const inputStyle = { border: '1px solid #E5E7EB', color: '#1A1A1A', backgroundColor: '#FFFFFF' };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <PageHeader title="Agency Settings" subtitle="Manage your transit agency details" />

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-3xl p-7 shadow-sm" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ backgroundColor: '#EAF3EC' }}>
              <Building2 size={18} style={{ color: '#1B4332' }} />
            </div>
            <div>
              <h2 className="font-semibold text-base" style={{ color: '#1A1A1A' }}>General Information</h2>
              <p className="text-xs mt-0.5" style={{ color: '#6B7280' }}>Basic details about your transit agency</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label htmlFor="agencyId" className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>
                Agency ID <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <input id="agencyId" type="text" required value={form.agencyId} onChange={set('agencyId')} className={inputCls} style={inputStyle} />
              <p className="text-xs mt-2" style={{ color: '#6B7280' }}>Unique identifier for the agency</p>
            </div>
            <div>
              <label htmlFor="agencyName" className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>
                Agency Name <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <input id="agencyName" type="text" required value={form.agencyName} onChange={set('agencyName')} className={inputCls} style={inputStyle} />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="agencyUrl" className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>Agency URL</label>
              <input id="agencyUrl" type="url" value={form.agencyUrl} onChange={set('agencyUrl')} className={inputCls} style={inputStyle} />
            </div>
            <div>
              <label htmlFor="timezone" className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>
                Timezone <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <select id="timezone" required value={form.timezone} onChange={set('timezone')} className={inputCls} style={inputStyle}>
                {TIMEZONES.map(tz => <option key={tz} value={tz}>{tz}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="languageCode" className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>Language Code</label>
              <input id="languageCode" type="text" value={form.languageCode} onChange={set('languageCode')} className={inputCls} style={inputStyle} />
            </div>
          </div>
        </section>

        <section className="rounded-3xl p-7 shadow-sm" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ backgroundColor: '#EAF3EC' }}>
              <Phone size={18} style={{ color: '#1B4332' }} />
            </div>
            <div>
              <h2 className="font-semibold text-base" style={{ color: '#1A1A1A' }}>Contact & Fares</h2>
              <p className="text-xs mt-0.5" style={{ color: '#6B7280' }}>Public contact information and fare details</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label htmlFor="phone" className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>Phone Number</label>
              <input id="phone" type="tel" value={form.phone} onChange={set('phone')} placeholder="+1-555-123-4567" className={inputCls} style={inputStyle} />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>Email Address</label>
              <input id="email" type="email" value={form.email} onChange={set('email')} placeholder="customerservice@agency.com" className={inputCls} style={inputStyle} />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="fareUrl" className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>Fare Information URL</label>
              <input id="fareUrl" type="url" value={form.fareUrl} onChange={set('fareUrl')} placeholder="https://www.agency.com/fares" className={inputCls} style={inputStyle} />
            </div>
          </div>
        </section>

        <div className="flex items-center gap-3 pb-4">
          <button type="submit" className="flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-semibold text-white hover:opacity-90" style={{ backgroundColor: '#1B4332' }}>
            <Save size={15} /> Save Changes
          </button>
          {saved && <span className="text-sm font-medium" style={{ color: '#16A34A' }}>✓ Settings saved!</span>}
        </div>
      </form>
    </div>
  );
}
