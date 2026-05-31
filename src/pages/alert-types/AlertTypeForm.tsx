import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { PageHeader } from '../../components/PageHeader';
import { ColorConfig } from '../../components/ColorConfig';
import { COLOR_PRESETS_ALERT } from '../../data/enums';

interface Props { mode: 'create' | 'edit' }

export function AlertTypeForm({ mode }: Props) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { alertTypes, createAlertType, updateAlertType } = useApp();

  const existing = mode === 'edit' ? alertTypes.find(t => t.id === id) : undefined;

  const [name, setName] = useState(existing?.name ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [bgColor, setBgColor] = useState(existing?.bgColor ?? '#F3F4F6');
  const [textColor, setTextColor] = useState(existing?.textColor ?? '#6B7280');
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);

  const handlePreset = (p: { label: string; bg: string; text: string }) => {
    setSelectedPreset(p.label);
    setBgColor(p.bg);
    setTextColor(p.text);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = { name, description, bgColor, textColor };
    if (mode === 'create') createAlertType(data);
    else if (id) updateAlertType(id, data);
    navigate('/alert-types');
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <Link to="/alert-types" className="inline-flex items-center gap-1.5 text-sm mb-4 hover:underline" style={{ color: '#1B4332' }}>
        <ArrowLeft size={14} /> Back
      </Link>
      <PageHeader
        title={mode === 'create' ? 'Create Alert Type' : 'Edit Alert Type'}
        subtitle={mode === 'create' ? 'Define a custom alert type with color coding.' : 'Update this alert type.'}
      />

      <form onSubmit={handleSubmit}>
        <div className="rounded-3xl p-7 shadow-sm" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
          <h2 className="text-xl font-semibold mb-6" style={{ color: '#1A1A1A' }}>Alert Type Details</h2>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g., Service Disruption, Delay, Maintenance"
                className="w-full px-4 py-3 rounded-2xl text-sm focus:outline-none"
                style={{ border: '1px solid #E5E7EB', color: '#1A1A1A', backgroundColor: '#FFFFFF' }}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>Description</label>
              <input
                type="text"
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Optional description"
                className="w-full px-4 py-3 rounded-2xl text-sm focus:outline-none"
                style={{ border: '1px solid #E5E7EB', color: '#1A1A1A', backgroundColor: '#FFFFFF' }}
              />
            </div>

            <ColorConfig
              presets={COLOR_PRESETS_ALERT}
              selectedPreset={selectedPreset}
              bgColor={bgColor}
              textColor={textColor}
              onPresetSelect={handlePreset}
              onBgColorChange={setBgColor}
              onTextColorChange={setTextColor}
              previewLabel={name || 'Alert Type Name'}
            />

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                className="flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-semibold text-white hover:opacity-90"
                style={{ backgroundColor: '#1B4332' }}
              >
                {mode === 'create' ? 'Create Alert Type' : 'Update Alert Type'} →
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
