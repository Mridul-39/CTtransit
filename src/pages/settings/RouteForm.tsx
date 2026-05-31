import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { PageHeader } from '../../components/PageHeader';
import { EnumSelect } from '../../components/EnumSelect';
import { ColorConfig } from '../../components/ColorConfig';
import { ROUTE_TYPES, COLOR_PRESETS_ROUTE } from '../../data/enums';
import type { GtfsRoute } from '../../data/types';

interface Props { mode: 'create' | 'edit' }

export function RouteForm({ mode }: Props) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { routes, createRoute, updateRoute } = useApp();

  const existing = mode === 'edit' ? routes.find(r => r.id === id) : undefined;

  const [routeId, setRouteId] = useState(existing?.routeId ?? '');
  const [shortName, setShortName] = useState(existing?.shortName ?? '');
  const [longName, setLongName] = useState(existing?.longName ?? '');
  const [type, setType] = useState<string>(existing?.type ?? '');
  const [bgColor, setBgColor] = useState(existing?.bgColor ?? '#2563EB');
  const [textColor, setTextColor] = useState(existing?.textColor ?? '#FFFFFF');
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);

  const handlePreset = (p: { label: string; bg: string; text: string }) => {
    setSelectedPreset(p.label);
    setBgColor(p.bg);
    setTextColor(p.text);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data: Omit<GtfsRoute, 'id'> = {
      routeId, shortName, longName,
      type: type as GtfsRoute['type'],
      agency: 'CT_TRANSIT',
      bgColor, textColor,
    };
    if (mode === 'create') createRoute(data);
    else if (id) updateRoute(id, data);
    navigate('/settings/routes');
  };

  const inputCls = 'w-full px-4 py-3 rounded-2xl text-sm focus:outline-none';
  const inputStyle = { border: '1px solid #E5E7EB', color: '#1A1A1A', backgroundColor: '#FFFFFF' };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <Link to="/settings/routes" className="inline-flex items-center gap-1.5 text-sm mb-4 hover:underline" style={{ color: '#1B4332' }}>
        <ArrowLeft size={14} /> Back
      </Link>
      <PageHeader
        title={mode === 'create' ? 'Add Route' : 'Edit Route'}
        subtitle="Manage transit routes from your GTFS feed"
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-3xl p-7 shadow-sm" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
          <h2 className="text-xl font-semibold mb-6" style={{ color: '#1A1A1A' }}>Route Details</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>Route ID</label>
              <input type="text" value={routeId} onChange={e => setRouteId(e.target.value)}
                placeholder="e.g., 60, 224, 11" className={inputCls} style={inputStyle} />
              <p className="text-xs mt-2" style={{ color: '#6B7280' }}>Unique identifier from your GTFS feed.</p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>Short Name</label>
              <input type="text" value={shortName} onChange={e => setShortName(e.target.value)}
                placeholder="e.g., 60, 224, 11" className={inputCls} style={inputStyle} />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>Long Name</label>
              <input type="text" value={longName} onChange={e => setLongName(e.target.value)}
                placeholder="e.g., Hartford - Blue Hills Avenue" className={inputCls} style={inputStyle} />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>
                Type <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <EnumSelect value={type} onChange={setType} options={ROUTE_TYPES} placeholder="-- Select Route Type --" required />
            </div>
          </div>
        </section>

        <section className="rounded-3xl p-7 shadow-sm" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
          <h2 className="text-xl font-semibold mb-6" style={{ color: '#1A1A1A' }}>Color Configuration</h2>
          <ColorConfig
            presets={COLOR_PRESETS_ROUTE}
            selectedPreset={selectedPreset}
            bgColor={bgColor}
            textColor={textColor}
            onPresetSelect={handlePreset}
            onBgColorChange={setBgColor}
            onTextColorChange={setTextColor}
            previewLabel={routeId || 'Route ID'}
          />
        </section>

        <div className="flex flex-col sm:flex-row gap-3 justify-end pb-4">
          <Link to="/settings/routes" className="px-5 py-3 rounded-2xl text-sm font-medium text-center" style={{ border: '1px solid #E5E7EB', color: '#1A1A1A', backgroundColor: '#FFFFFF' }}>
            Cancel
          </Link>
          <button type="submit" className="flex items-center justify-center gap-2 px-6 py-3 rounded-2xl text-sm font-semibold text-white hover:opacity-90" style={{ backgroundColor: '#1B4332' }}>
            {mode === 'create' ? 'Add Route' : 'Update Route'} →
          </button>
        </div>
      </form>
    </div>
  );
}
