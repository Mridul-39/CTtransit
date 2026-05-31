import { Check } from 'lucide-react';

interface Preset {
  label: string;
  bg: string;
  text: string;
}

interface Props {
  presets: readonly Preset[];
  selectedPreset: string | null;
  bgColor: string;
  textColor: string;
  onPresetSelect: (preset: Preset) => void;
  onBgColorChange: (v: string) => void;
  onTextColorChange: (v: string) => void;
  previewLabel?: string;
}

export function ColorConfig({ presets, selectedPreset, bgColor, textColor, onPresetSelect, onBgColorChange, onTextColorChange, previewLabel }: Props) {
  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium mb-3" style={{ color: '#1A1A1A' }}>Color Presets</label>
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
          {presets.map(p => (
            <button
              key={p.label}
              type="button"
              onClick={() => onPresetSelect(p)}
              className="flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition"
              style={{
                border: selectedPreset === p.label ? '1px solid #1B4332' : '1px solid #E5E7EB',
                backgroundColor: selectedPreset === p.label ? '#FFFFFF' : '#FFFFFF',
                boxShadow: selectedPreset === p.label ? '0 1px 2px rgba(27,67,50,0.12)' : 'none',
                color: '#1A1A1A',
              }}
            >
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: p.bg, border: '1px solid rgba(0,0,0,0.08)' }} />
                {p.label}
              </span>
              <span>
                {selectedPreset === p.label ? <Check size={16} style={{ color: '#1B4332' }} /> : null}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>Background Color</label>
          <div className="flex gap-3">
            <input
              type="text"
              value={bgColor}
              onChange={e => onBgColorChange(e.target.value)}
              placeholder="e.g. #fef2f2"
              className="flex-1 px-4 py-3 rounded-2xl text-sm focus:outline-none"
              style={{ border: '1px solid #E5E7EB', color: '#1A1A1A', backgroundColor: '#FFFFFF' }}
            />
            <input
              type="color"
              value={bgColor || '#ffffff'}
              onChange={e => onBgColorChange(e.target.value)}
              className="w-14 h-14 rounded-2xl cursor-pointer p-0.5"
              style={{ border: '1px solid #E5E7EB', backgroundColor: '#FFFFFF' }}
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>Text Color</label>
          <div className="flex gap-3">
            <input
              type="text"
              value={textColor}
              onChange={e => onTextColorChange(e.target.value)}
              placeholder="e.g. #ef4444"
              className="flex-1 px-4 py-3 rounded-2xl text-sm focus:outline-none"
              style={{ border: '1px solid #E5E7EB', color: '#1A1A1A', backgroundColor: '#FFFFFF' }}
            />
            <input
              type="color"
              value={textColor || '#000000'}
              onChange={e => onTextColorChange(e.target.value)}
              className="w-14 h-14 rounded-2xl cursor-pointer p-0.5"
              style={{ border: '1px solid #E5E7EB', backgroundColor: '#FFFFFF' }}
            />
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-3" style={{ color: '#1A1A1A' }}>Preview</label>
        <div className="rounded-3xl border border-[#E5E7EB] bg-[#F8FAFC] px-4 py-4">
          <span
            className="inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold"
            style={{ backgroundColor: bgColor || '#F3F4F6', color: textColor || '#6B7280' }}
          >
            {previewLabel || 'Alert Type Name'}
          </span>
        </div>
      </div>
    </div>
  );
}
