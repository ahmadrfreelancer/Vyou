import React, { useState } from 'react';
import {
  ACCESSORY_STYLES,
  AvatarConfig,
  BACKGROUND_STYLES,
  CLOTHING_COLORS,
  CLOTHING_STYLES,
  DEFAULT_AVATAR_CONFIG,
  EYEBROW_STYLES,
  EYE_STYLES,
  FACE_SHAPES,
  FACIAL_HAIR_STYLES,
  HAIR_COLORS,
  HAIR_STYLES,
  MOUTH_STYLES,
  NOSE_STYLES,
  SKIN_TONES,
} from './avatarOptions';
import { AVATAR_PRESETS } from './avatarPresets';
import { randomizeAvatarConfig } from './avatarValidation';
import { AvatarRenderer } from './AvatarRenderer';
import { Check, Eye, RotateCcw, Save, Send, Shuffle } from 'lucide-react';

type CategoryKey =
  | 'presets'
  | 'face'
  | 'hair'
  | 'eyes'
  | 'features'
  | 'facialHair'
  | 'outfit'
  | 'accessories'
  | 'background';

const CATEGORIES: { id: CategoryKey; label: string }[] = [
  { id: 'presets', label: 'Starter Presets' },
  { id: 'face', label: 'Face & Skin' },
  { id: 'hair', label: 'Hair & Color' },
  { id: 'eyes', label: 'Eyes & Brows' },
  { id: 'features', label: 'Nose & Mouth' },
  { id: 'facialHair', label: 'Facial Hair' },
  { id: 'outfit', label: 'Outfit & Color' },
  { id: 'accessories', label: 'Accessories' },
  { id: 'background', label: 'Background' },
];

export interface AvatarCreatorProps {
  value: AvatarConfig;
  status?: string;
  rejectionReason?: string | null;
  saving?: boolean;
  submitting?: boolean;
  onChange: (next: AvatarConfig) => void;
  onSaveDraft?: (config: AvatarConfig) => void;
  onSubmitForApproval?: (config: AvatarConfig) => void;
  onPreviewProfile?: () => void;
  compactMode?: boolean;
}

export const AvatarCreator: React.FC<AvatarCreatorProps> = ({
  value,
  status = 'Draft',
  rejectionReason,
  saving = false,
  submitting = false,
  onChange,
  onSaveDraft,
  onSubmitForApproval,
  onPreviewProfile,
  compactMode = false,
}) => {
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('face');

  const updateField = <K extends keyof AvatarConfig>(key: K, fieldValue: AvatarConfig[K]) => {
    onChange({ ...value, [key]: fieldValue });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Panel: Category Navigation & Options */}
      <div className="lg:col-span-5 bg-white border border-[#E7E9F0] rounded-2xl overflow-hidden">
        {/* Category Tabs */}
        <div className="border-b border-[#E7E9F0] bg-[#F8F9FC] p-2.5 flex flex-wrap gap-1.5" role="tablist" aria-label="Avatar customization categories">
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#5146E5] text-white'
                    : 'text-[#73778A] hover:text-[#17152F] hover:bg-white'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Option Controls */}
        <div className="p-5 max-h-[520px] overflow-y-auto space-y-6">
          {activeCategory === 'presets' && (
            <div>
              <p className="text-xs font-semibold text-[#73778A] mb-3">
                Select a starter identity and customize any detail
              </p>
              <div className="grid grid-cols-2 gap-3">
                {AVATAR_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onChange({ ...preset.config })}
                    className="flex items-center gap-3 p-2.5 rounded-xl border border-[#E7E9F0] hover:border-[#5146E5] hover:bg-[#F8F9FC] text-left transition-colors cursor-pointer"
                  >
                    <AvatarRenderer config={preset.config} size={48} roundedClassName="rounded-lg" alt={preset.name} />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#17152F] truncate">{preset.name}</div>
                      <div className="text-xs text-[#73778A] truncate">{preset.roleLabel}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeCategory === 'face' && (
            <div className="space-y-5">
              <div>
                <div className="text-xs font-semibold text-[#17152F] mb-2.5">Skin Tone</div>
                <div className="grid grid-cols-3 gap-2.5">
                  {SKIN_TONES.map((tone) => {
                    const selected = value.skinTone === tone.id;
                    return (
                      <button
                        key={tone.id}
                        type="button"
                        onClick={() => updateField('skinTone', tone.id)}
                        className={`flex items-center gap-2 p-2 rounded-xl border text-left transition-colors cursor-pointer ${
                          selected ? 'border-[#5146E5] bg-[#EEEDFF]/60' : 'border-[#E7E9F0] hover:border-[#5146E5]/50'
                        }`}
                      >
                        <span
                          className="w-6 h-6 rounded-full border border-[#17152F]/15 shrink-0"
                          style={{ backgroundColor: tone.fill }}
                        />
                        <div className="min-w-0">
                          <div className="text-[11px] leading-tight font-semibold text-[#17152F]">{tone.label}</div>
                          <div className="text-[10px] text-[#73778A]">{tone.family}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-[#17152F] mb-2.5">Face Shape (7)</div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {FACE_SHAPES.map((shape) => {
                    const selected = value.faceShape === shape.id;
                    return (
                      <button
                        key={shape.id}
                        type="button"
                        onClick={() => updateField('faceShape', shape.id)}
                        className={`flex items-center gap-2 p-2 rounded-xl border text-left transition-colors cursor-pointer ${
                          selected ? 'border-[#5146E5] bg-[#EEEDFF]/60' : 'border-[#E7E9F0] hover:border-[#5146E5]/50'
                        }`}
                      >
                        <AvatarRenderer
                          config={{ ...value, faceShape: shape.id }}
                          size={36}
                          roundedClassName="rounded-lg"
                          alt={shape.label}
                        />
                        <span className="text-xs font-semibold text-[#17152F] truncate">{shape.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeCategory === 'hair' && (
            <div className="space-y-5">
              <div>
                <div className="text-xs font-semibold text-[#17152F] mb-2.5">Hair Color (5)</div>
                <div className="flex flex-wrap gap-2.5">
                  {HAIR_COLORS.map((hc) => {
                    const selected = value.hairColor === hc.id;
                    return (
                      <button
                        key={hc.id}
                        type="button"
                        onClick={() => updateField('hairColor', hc.id)}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                          selected ? 'border-[#5146E5] bg-[#EEEDFF] text-[#5146E5]' : 'border-[#E7E9F0] text-[#17152F]'
                        }`}
                      >
                        <span className="w-4 h-4 rounded-full border border-black/15" style={{ backgroundColor: hc.fill }} />
                        {hc.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-[#17152F] mb-2.5">Hairstyle (10)</div>
                <div className="grid grid-cols-2 gap-2.5">
                  {HAIR_STYLES.map((hs) => {
                    const selected = value.hairStyle === hs.id;
                    return (
                      <button
                        key={hs.id}
                        type="button"
                        onClick={() => updateField('hairStyle', hs.id)}
                        className={`flex items-center gap-2.5 p-2 rounded-xl border text-left transition-colors cursor-pointer ${
                          selected ? 'border-[#5146E5] bg-[#EEEDFF]/60' : 'border-[#E7E9F0] hover:border-[#5146E5]/50'
                        }`}
                      >
                        <AvatarRenderer
                          config={{ ...value, hairStyle: hs.id, accessory: value.accessory === 'cap' ? 'none' : value.accessory }}
                          size={40}
                          roundedClassName="rounded-lg"
                          alt={hs.label}
                        />
                        <span className="text-xs font-semibold text-[#17152F] truncate">{hs.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeCategory === 'eyes' && (
            <div className="space-y-5">
              <div>
                <div className="text-xs font-semibold text-[#17152F] mb-2.5">Eye Style (5)</div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {EYE_STYLES.map((item) => {
                    const selected = value.eyes === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => updateField('eyes', item.id)}
                        className={`flex items-center gap-2 p-2 rounded-xl border text-left cursor-pointer ${
                          selected ? 'border-[#5146E5] bg-[#EEEDFF]/60' : 'border-[#E7E9F0]'
                        }`}
                      >
                        <AvatarRenderer config={{ ...value, eyes: item.id }} size={36} roundedClassName="rounded-lg" alt={item.label} />
                        <span className="text-xs font-semibold text-[#17152F]">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold text-[#17152F] mb-2.5">Eyebrow Style (4)</div>
                <div className="grid grid-cols-2 gap-2.5">
                  {EYEBROW_STYLES.map((item) => {
                    const selected = value.eyebrows === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => updateField('eyebrows', item.id)}
                        className={`flex items-center gap-2 p-2 rounded-xl border text-left cursor-pointer ${
                          selected ? 'border-[#5146E5] bg-[#EEEDFF]/60' : 'border-[#E7E9F0]'
                        }`}
                      >
                        <AvatarRenderer config={{ ...value, eyebrows: item.id }} size={36} roundedClassName="rounded-lg" alt={item.label} />
                        <span className="text-xs font-semibold text-[#17152F]">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeCategory === 'features' && (
            <div className="space-y-5">
              <div>
                <div className="text-xs font-semibold text-[#17152F] mb-2.5">Nose Style (4)</div>
                <div className="grid grid-cols-2 gap-2.5">
                  {NOSE_STYLES.map((item) => {
                    const selected = value.nose === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => updateField('nose', item.id)}
                        className={`flex items-center gap-2 p-2 rounded-xl border text-left cursor-pointer ${
                          selected ? 'border-[#5146E5] bg-[#EEEDFF]/60' : 'border-[#E7E9F0]'
                        }`}
                      >
                        <AvatarRenderer config={{ ...value, nose: item.id }} size={36} roundedClassName="rounded-lg" alt={item.label} />
                        <span className="text-xs font-semibold text-[#17152F]">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold text-[#17152F] mb-2.5">Mouth & Expression (5)</div>
                <div className="grid grid-cols-2 gap-2.5">
                  {MOUTH_STYLES.map((item) => {
                    const selected = value.mouth === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => updateField('mouth', item.id)}
                        className={`flex items-center gap-2 p-2 rounded-xl border text-left cursor-pointer ${
                          selected ? 'border-[#5146E5] bg-[#EEEDFF]/60' : 'border-[#E7E9F0]'
                        }`}
                      >
                        <AvatarRenderer config={{ ...value, mouth: item.id }} size={36} roundedClassName="rounded-lg" alt={item.label} />
                        <span className="text-xs font-semibold text-[#17152F]">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeCategory === 'facialHair' && (
            <div>
              <div className="text-xs font-semibold text-[#17152F] mb-2.5">Facial Hair (5)</div>
              <div className="grid grid-cols-2 gap-2.5">
                {FACIAL_HAIR_STYLES.map((item) => {
                  const selected = value.facialHair === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => updateField('facialHair', item.id)}
                      className={`flex items-center gap-2.5 p-2 rounded-xl border text-left cursor-pointer ${
                        selected ? 'border-[#5146E5] bg-[#EEEDFF]/60' : 'border-[#E7E9F0]'
                      }`}
                    >
                      <AvatarRenderer config={{ ...value, facialHair: item.id }} size={40} roundedClassName="rounded-lg" alt={item.label} />
                      <span className="text-xs font-semibold text-[#17152F]">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeCategory === 'outfit' && (
            <div className="space-y-5">
              <div>
                <div className="text-xs font-semibold text-[#17152F] mb-2.5">Outfit Color</div>
                <div className="flex flex-wrap gap-2">
                  {CLOTHING_COLORS.map((cc) => {
                    const selected = value.clothingColor === cc.id;
                    return (
                      <button
                        key={cc.id}
                        type="button"
                        onClick={() => updateField('clothingColor', cc.id)}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                          selected ? 'border-[#5146E5] bg-[#EEEDFF] text-[#5146E5]' : 'border-[#E7E9F0] text-[#17152F]'
                        }`}
                      >
                        <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: cc.primary }} />
                        {cc.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold text-[#17152F] mb-2.5">Outfit Design (10)</div>
                <div className="grid grid-cols-2 gap-2.5">
                  {CLOTHING_STYLES.map((item) => {
                    const selected = value.clothing === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => updateField('clothing', item.id)}
                        className={`flex items-center gap-2.5 p-2 rounded-xl border text-left cursor-pointer ${
                          selected ? 'border-[#5146E5] bg-[#EEEDFF]/60' : 'border-[#E7E9F0]'
                        }`}
                      >
                        <AvatarRenderer config={{ ...value, clothing: item.id }} size={42} roundedClassName="rounded-lg" alt={item.label} />
                        <span className="text-xs font-semibold text-[#17152F] leading-tight">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeCategory === 'accessories' && (
            <div>
              <div className="text-xs font-semibold text-[#17152F] mb-2.5">Accessories</div>
              <div className="grid grid-cols-2 gap-2.5">
                {ACCESSORY_STYLES.map((item) => {
                  const selected = value.accessory === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => updateField('accessory', item.id)}
                      className={`flex items-center gap-2.5 p-2 rounded-xl border text-left cursor-pointer ${
                        selected ? 'border-[#5146E5] bg-[#EEEDFF]/60' : 'border-[#E7E9F0]'
                      }`}
                    >
                      <AvatarRenderer config={{ ...value, accessory: item.id }} size={40} roundedClassName="rounded-lg" alt={item.label} />
                      <span className="text-xs font-semibold text-[#17152F]">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeCategory === 'background' && (
            <div>
              <div className="text-xs font-semibold text-[#17152F] mb-2.5">Backdrop Palette</div>
              <div className="grid grid-cols-2 gap-2.5">
                {BACKGROUND_STYLES.map((bg) => {
                  const selected = value.background === bg.id;
                  return (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => updateField('background', bg.id)}
                      className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left cursor-pointer ${
                        selected ? 'border-[#5146E5] bg-[#EEEDFF]/60' : 'border-[#E7E9F0]'
                      }`}
                    >
                      <span
                        className="w-8 h-8 rounded-lg border border-black/10 shrink-0"
                        style={{ background: `linear-gradient(135deg, ${bg.from}, ${bg.to})` }}
                      />
                      <span className="text-xs font-semibold text-[#17152F]">{bg.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Center Panel: Live Large Avatar Preview */}
      <div className="lg:col-span-4 bg-white border border-[#E7E9F0] rounded-2xl p-6 flex flex-col items-center justify-center">
        <div className="w-full flex items-center justify-between mb-4">
          <span className="text-sm font-semibold text-[#17152F]">Live Avatar Preview</span>
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-md ${
              status === 'Approved'
                ? 'bg-[#159B72]/10 text-[#159B72]'
                : status === 'Pending'
                ? 'bg-[#3478D4]/10 text-[#3478D4]'
                : status === 'Rejected'
                ? 'bg-[#DC5353]/10 text-[#DC5353]'
                : 'bg-[#F8F9FC] text-[#73778A]'
            }`}
          >
            {status}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-[#F8F9FC] border border-[#E7E9F0]">
          <AvatarRenderer
            config={value}
            size={compactMode ? 210 : 260}
            roundedClassName="rounded-2xl"
            alt="Your customizable vYou avatar"
          />
        </div>

        {rejectionReason && status === 'Rejected' && (
          <div className="mt-4 w-full p-3 rounded-xl bg-[#DC5353]/10 border border-[#DC5353]/20 text-xs text-[#DC5353]">
            <span className="font-semibold">Admin feedback:</span> {rejectionReason}
          </div>
        )}

        <div className="mt-5 w-full flex items-center justify-between gap-2 text-xs text-[#73778A] border-t border-[#E7E9F0] pt-4">
          <span>Card size preview</span>
          <div className="flex items-center gap-2">
            <AvatarRenderer config={value} size={40} roundedClassName="rounded-lg" alt="Card avatar preview" />
            <AvatarRenderer config={value} size={28} roundedClassName="rounded-md" alt="Message avatar preview" />
          </div>
        </div>
      </div>

      {/* Right Panel: Actions & Summary */}
      <div className="lg:col-span-3 bg-white border border-[#E7E9F0] rounded-2xl p-5 space-y-4">
        <h3 className="text-sm font-bold text-[#17152F]">Avatar Studio Actions</h3>
        <p className="text-xs text-[#73778A] leading-relaxed">
          Your avatar represents you across search results, proposals, active workspaces, and reviews.
        </p>

        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={() => onChange(randomizeAvatarConfig())}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#E7E9F0] bg-[#F8F9FC] hover:bg-[#EEEDFF] hover:border-[#5146E5]/40 text-sm font-semibold text-[#17152F] transition-colors cursor-pointer"
          >
            <Shuffle className="w-4 h-4 text-[#5146E5]" />
            Randomize
          </button>

          <button
            type="button"
            onClick={() => onChange({ ...DEFAULT_AVATAR_CONFIG })}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#E7E9F0] hover:bg-[#F8F9FC] text-sm font-semibold text-[#73778A] hover:text-[#17152F] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset to Default
          </button>

          {onSaveDraft && (
            <button
              type="button"
              disabled={saving}
              onClick={() => onSaveDraft(value)}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#5146E5] text-[#5146E5] hover:bg-[#EEEDFF] text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving Draft...' : 'Save Draft'}
            </button>
          )}

          {onSubmitForApproval && (
            <button
              type="button"
              disabled={submitting}
              onClick={() => onSubmitForApproval(value)}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#5146E5] hover:bg-[#4035C9] text-white text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
            >
              {status === 'Approved' ? <Check className="w-4 h-4" /> : <Send className="w-4 h-4" />}
              {submitting
                ? 'Submitting...'
                : status === 'Approved'
                ? 'Submit Update for Approval'
                : 'Submit for Approval'}
            </button>
          )}

          {onPreviewProfile && (
            <button
              type="button"
              onClick={onPreviewProfile}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-[#73778A] hover:text-[#17152F] hover:bg-[#F8F9FC] transition-colors cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              Preview Profile
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
