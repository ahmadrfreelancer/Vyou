import React from 'react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { AvatarRenderer } from '../../components/avatar/AvatarRenderer';
import {
  ACCESSORY_STYLES,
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
} from '../../components/avatar/avatarOptions';
import { AVATAR_PRESETS } from '../../components/avatar/avatarPresets';

export const AvatarQualityGalleryPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F8F9FC] flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#17152F]">vYou Avatar SVG Quality Gallery</h1>
          <p className="text-sm text-[#73778A] mt-1">
            Visual verification suite covering all 7 face shapes, 6 skin tones, 10 hairstyles, 10 outfits, facial
            features, accessories, and 8 starter presets.
          </p>
        </div>

        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-[#17152F]">8 Starter Presets</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
            {AVATAR_PRESETS.map((p) => (
              <div key={p.id} className="bg-white border border-[#E7E9F0] rounded-2xl p-3 text-center space-y-2">
                <AvatarRenderer config={p.config} size={96} className="mx-auto" alt={p.name} />
                <div className="text-xs font-bold text-[#17152F] truncate">{p.name}</div>
                <div className="text-[11px] text-[#73778A] truncate">{p.roleLabel}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-[#17152F]">7 Face Shapes & 6 Skin Tones</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
            {FACE_SHAPES.map((f, idx) => (
              <div key={f.id} className="bg-white border border-[#E7E9F0] rounded-2xl p-3 text-center space-y-2">
                <AvatarRenderer
                  config={{
                    ...DEFAULT_AVATAR_CONFIG,
                    faceShape: f.id,
                    skinTone: SKIN_TONES[idx % SKIN_TONES.length].id,
                  }}
                  size={92}
                  className="mx-auto"
                  alt={f.label}
                />
                <div className="text-xs font-semibold text-[#17152F]">{f.label}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-[#17152F]">10 Hairstyles & 5 Hair Colors</h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {HAIR_STYLES.map((h, idx) => (
              <div key={h.id} className="bg-white border border-[#E7E9F0] rounded-2xl p-3 text-center space-y-2">
                <AvatarRenderer
                  config={{
                    ...DEFAULT_AVATAR_CONFIG,
                    hairStyle: h.id,
                    hairColor: HAIR_COLORS[idx % HAIR_COLORS.length].id,
                  }}
                  size={96}
                  className="mx-auto"
                  alt={h.label}
                />
                <div className="text-xs font-semibold text-[#17152F]">{h.label}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-[#17152F]">10 Distinct Outfits</h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {CLOTHING_STYLES.map((c) => (
              <div key={c.id} className="bg-white border border-[#E7E9F0] rounded-2xl p-3 text-center space-y-2">
                <AvatarRenderer
                  config={{ ...DEFAULT_AVATAR_CONFIG, clothing: c.id }}
                  size={96}
                  className="mx-auto"
                  alt={c.label}
                />
                <div className="text-xs font-semibold text-[#17152F]">{c.label}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-[#17152F]">
            Eyes, Eyebrows, Noses, Mouths, Facial Hair & Accessories
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
            {EYE_STYLES.map((e) => (
              <div key={e.id} className="bg-white border border-[#E7E9F0] rounded-2xl p-3 text-center space-y-1.5">
                <AvatarRenderer config={{ ...DEFAULT_AVATAR_CONFIG, eyes: e.id }} size={80} className="mx-auto" alt={e.label} />
                <div className="text-xs font-semibold text-[#17152F]">Eye: {e.label}</div>
              </div>
            ))}
            {EYEBROW_STYLES.map((b) => (
              <div key={b.id} className="bg-white border border-[#E7E9F0] rounded-2xl p-3 text-center space-y-1.5">
                <AvatarRenderer config={{ ...DEFAULT_AVATAR_CONFIG, eyebrows: b.id }} size={80} className="mx-auto" alt={b.label} />
                <div className="text-xs font-semibold text-[#17152F]">Brow: {b.label}</div>
              </div>
            ))}
            {NOSE_STYLES.map((n) => (
              <div key={n.id} className="bg-white border border-[#E7E9F0] rounded-2xl p-3 text-center space-y-1.5">
                <AvatarRenderer config={{ ...DEFAULT_AVATAR_CONFIG, nose: n.id }} size={80} className="mx-auto" alt={n.label} />
                <div className="text-xs font-semibold text-[#17152F]">Nose: {n.label}</div>
              </div>
            ))}
            {MOUTH_STYLES.map((m) => (
              <div key={m.id} className="bg-white border border-[#E7E9F0] rounded-2xl p-3 text-center space-y-1.5">
                <AvatarRenderer config={{ ...DEFAULT_AVATAR_CONFIG, mouth: m.id }} size={80} className="mx-auto" alt={m.label} />
                <div className="text-xs font-semibold text-[#17152F]">Mouth: {m.label}</div>
              </div>
            ))}
            {FACIAL_HAIR_STYLES.map((fh) => (
              <div key={fh.id} className="bg-white border border-[#E7E9F0] rounded-2xl p-3 text-center space-y-1.5">
                <AvatarRenderer config={{ ...DEFAULT_AVATAR_CONFIG, facialHair: fh.id }} size={80} className="mx-auto" alt={fh.label} />
                <div className="text-xs font-semibold text-[#17152F]">{fh.label}</div>
              </div>
            ))}
            {ACCESSORY_STYLES.map((acc) => (
              <div key={acc.id} className="bg-white border border-[#E7E9F0] rounded-2xl p-3 text-center space-y-1.5">
                <AvatarRenderer config={{ ...DEFAULT_AVATAR_CONFIG, accessory: acc.id }} size={80} className="mx-auto" alt={acc.label} />
                <div className="text-xs font-semibold text-[#17152F]">{acc.label}</div>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};
