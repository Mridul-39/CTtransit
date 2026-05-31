import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { PageHeader } from '../../components/PageHeader';
import { EnumSelect } from '../../components/EnumSelect';
import { SEVERITY_LEVELS, CAUSES, EFFECTS } from '../../data/enums';
import type { Template } from '../../data/types';

interface Props { mode: 'create' | 'edit' }

export function TemplateForm({ mode }: Props) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { templates, alertTypes, createTemplate, updateTemplate } = useApp();

  const existing = mode === 'edit' ? templates.find(t => t.id === id) : undefined;

  const [name, setName] = useState(existing?.name ?? '');
  const [alertTitle, setAlertTitle] = useState(existing?.alertTitle ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [severity, setSeverity] = useState<string>(existing?.severityLevel ?? '');
  const [alertTypeId, setAlertTypeId] = useState(existing?.alertTypeId ?? '');
  const [cause, setCause] = useState<string>(existing?.cause ?? '');
  const [effect, setEffect] = useState<string>(existing?.effect ?? '');
  const [active, setActive] = useState(existing?.active ?? true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      name, alertTitle, description,
      severityLevel: severity as Template['severityLevel'],
      alertTypeId: alertTypeId || undefined,
      cause: cause as Template['cause'],
      effect: effect as Template['effect'],
      active,
    };
    if (mode === 'create') createTemplate(data);
    else if (id) updateTemplate(id, data);
    navigate('/templates');
  };

  const activeTypes = alertTypes.filter(t => !t.deletedAt);

  const inputCls = 'w-full px-3 py-2 rounded-lg text-sm focus:outline-none';
  const inputStyle = { border: '1px solid #E5E7EB', color: '#1A1A1A', backgroundColor: '#FFFFFF' };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <Link to="/templates" className="inline-flex items-center gap-1.5 text-sm mb-4 hover:underline" style={{ color: '#1B4332' }}>
        <ArrowLeft size={14} /> Back
      </Link>
      <PageHeader
        title={mode === 'create' ? 'Create Template' : 'Edit Template'}
        subtitle={mode === 'create' ? 'Create a reusable template for common alert scenarios' : 'Update template details'}
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-3xl p-6 shadow-sm" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
          <h2 className="font-semibold mb-4" style={{ color: '#1A1A1A' }}>Template Details</h2>
          <div className="grid grid-cols-12 gap-5">

            <div className="col-span-12 lg:col-span-6">
              <label className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>
                Template Name <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <input type="text" required value={name} onChange={e => setName(e.target.value)}
                placeholder="e.g., Weather Delay, Track Maintenance"
                className={inputCls} style={inputStyle} />
              <p className="text-xs mt-2" style={{ color: '#6B7280' }}>Descriptive name for easy identification.</p>
            </div>

            <div className="col-span-12 lg:col-span-6">
              <label className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>
                Alert Title <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <input type="text" required value={alertTitle} onChange={e => setAlertTitle(e.target.value)}
                placeholder="Brief, descriptive title for the alert"
                className={inputCls} style={inputStyle} />
            </div>

            <div className="col-span-12">
              <label className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>
                Description <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <textarea required value={description} onChange={e => setDescription(e.target.value)}
                placeholder="Detailed information about the alert."
                rows={5}
                className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none resize-y"
                style={inputStyle} />
            </div>
          </div>
        </section>

        <section className="rounded-3xl p-6 shadow-sm" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
          <h2 className="font-semibold mb-4" style={{ color: '#1A1A1A' }}>Classification</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>
                Severity Level <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <EnumSelect value={severity} onChange={setSeverity} options={SEVERITY_LEVELS}
                placeholder="-- Select Severity Level --" required />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>Alert Type (Optional)</label>
              <select value={alertTypeId} onChange={e => setAlertTypeId(e.target.value)} className={inputCls} style={inputStyle}>
                <option value="">None</option>
                {activeTypes.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>
                Cause <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <EnumSelect value={cause} onChange={setCause} options={CAUSES} placeholder="-- Select Cause --" required />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>
                Effect <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <EnumSelect value={effect} onChange={setEffect} options={EFFECTS} placeholder="-- Select Effect --" required />
            </div>
          </div>

          {mode === 'edit' && (
            <label className="flex items-center gap-2 mt-5 cursor-pointer">
              <input type="checkbox" checked={active} onChange={e => setActive(e.target.checked)} className="rounded" />
              <span className="text-sm font-medium" style={{ color: '#1A1A1A' }}>Active</span>
            </label>
          )}
        </section>

        <div className="rounded-3xl p-4" style={{ backgroundColor: '#EAF3EC', border: '1px solid #BBF7D0' }}>
          <p className="text-sm" style={{ color: '#166534' }}>
            <strong>Note:</strong> Affected Services and Active Period are not included in templates as they vary for each alert. You'll set these when creating an alert from this template.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-end pb-4">
          <Link to="/templates" className="px-5 py-2 rounded-lg text-sm font-medium text-center" style={{ border: '1px solid #E5E7EB', color: '#1A1A1A', backgroundColor: '#FFFFFF' }}>
            Cancel
          </Link>
          <button type="submit" className="flex items-center justify-center gap-2 px-5 py-2 rounded-lg text-sm font-medium text-white hover:opacity-90" style={{ backgroundColor: '#1B4332' }}>
            <Plus size={15} /> {mode === 'create' ? 'Create Template' : 'Update Template'}
          </button>
        </div>
      </form>
    </div>
  );
}
