import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  MessageSquare,
  Palette,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
  Users,
} from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { AvatarMood, AvatarRenderer } from '../../components/avatar/AvatarRenderer';
import { AVATAR_PRESETS } from '../../components/avatar/avatarPresets';
import {
  ACCESSORY_STYLES,
  AvatarConfig,
  BACKGROUND_STYLES,
  CLOTHING_STYLES,
  FACE_SHAPES,
  HAIR_STYLES,
} from '../../components/avatar/avatarOptions';
import { apiRequest } from '../../services/api';
import { FreelancerCard, FreelancerSummary } from '../../components/cards/FreelancerCard';

const CATEGORIES_PREVIEW = [
  'WordPress Development',
  'Graphic Design',
  'Video Editing',
  'Frontend Web Development',
  'Search Engine Optimization',
  'Social Media Marketing',
  'UI/UX Design',
];

const MOOD_CONTROLS: { id: AvatarMood; label: string }[] = [
  { id: 'wave', label: 'Wave' },
  { id: 'celebrate', label: 'Celebrate' },
  { id: 'shy', label: 'Privacy Peek' },
  { id: 'idle', label: 'Calm' },
];

export const LandingPage: React.FC = () => {
  const [showcaseAvatar, setShowcaseAvatar] = useState<AvatarConfig>({ ...AVATAR_PRESETS[0].config });
  const [showcaseMood, setShowcaseMood] = useState<AvatarMood>('wave');

  const { data: freelancersData } = useQuery({
    queryKey: ['landing', 'freelancers'],
    queryFn: async () => {
      const res = await apiRequest<{ items: FreelancerSummary[] }>('/freelancers?limit=6&sort=rating');
      return res.data.items;
    },
  });

  const { data: levelsData } = useQuery({
    queryKey: ['landing', 'levels'],
    queryFn: async () => {
      const res = await apiRequest<{ level: number; name: string; minProjects: number; minRating: number; description: string }[]>('/levels');
      return res.data;
    },
  });

  return (
    <div className="min-h-screen bg-white text-[#07153B] flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* 1. STARTUP HERO — LOGO PALETTE (MIDNIGHT NAVY + ROYAL VIOLET + AQUA CYAN) */}
        <section className="relative overflow-hidden vyou-aura-hero border-b border-[#E3EAF4]">
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, ease: 'easeOut' }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-[#E3EAF4] text-xs font-semibold text-[#07153B] shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-[#0BC5EA]" />
                <span>Your Skills. Your Identity. Your Digital Presence.</span>
              </div>

              <h1
                className="font-display font-extrabold tracking-tight text-[#07153B] leading-[1.05]"
                style={{ fontSize: 'clamp(2.4rem, 4.4vw, 3.75rem)', textWrap: 'balance' }}
              >
                Hire Verified Specialists.{' '}
                <span className="vyou-gradient-text">Work Behind Real Proof.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#5A647D] leading-relaxed max-w-xl">
                vYou replaces anonymous gig listings with expressive digital avatars, admin-reviewed CNIC &amp; selfie
                screening, and timed skill assessments—so clients hire with certainty and independent talent owns its
                craft.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  to="/explore"
                  className="vyou-btn-motion vyou-btn-sheen group inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#5E43F3] to-[#465CF5] hover:from-[#4C32DB] hover:to-[#354AE0] text-white text-sm font-semibold shadow-[0_14px_30px_-10px_rgba(94,67,243,0.52)] whitespace-nowrap shrink-0"
                >
                  <span>Explore Verified Talent</span>
                  <ArrowRight className="w-4 h-4 vyou-arrow-nudge" />
                </Link>
                <Link
                  to="/register"
                  className="vyou-btn-motion vyou-btn-sheen inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#07153B] hover:bg-[#0E235C] text-white text-sm font-semibold shadow-[0_12px_24px_-10px_rgba(7,21,59,0.4)] whitespace-nowrap shrink-0"
                >
                  <span>Build Your vYou Avatar</span>
                </Link>
              </div>

              <div className="pt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#5A647D]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#159B72]" /> Admin-Approved CNIC + Selfie
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ClipboardCheck className="w-4 h-4 text-[#5E43F3]" /> 7 Timed Skill Tracks
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-[#089EC0]" /> 5 Delivery-Backed Levels
                </span>
              </div>
            </motion.div>

            {/* Right: Layered SaaS Canvas & Interactive Waving Avatar */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: 'easeOut' }}
              className="lg:col-span-6 relative flex items-center justify-center py-6 sm:py-8"
            >
              <div className="relative w-full max-w-md mx-auto pb-8">
                <div className="vyou-card-saas rounded-3xl p-6 pb-7 flex flex-col items-center animate-vyou-float">
                  <AvatarRenderer
                    config={AVATAR_PRESETS[0].config}
                    size={264}
                    roundedClassName="rounded-2xl"
                    interactive
                    mood="wave"
                    alt="Elena Vance interactive waving avatar"
                  />
                  <div className="mt-4 w-full flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold text-[#07153B]">Elena Vance</div>
                      <div className="text-xs text-[#5A647D]">Senior UI/UX Architect · Berlin</div>
                    </div>
                    <div className="text-right">
                      <div className="inline-flex items-center gap-1 text-xs font-semibold text-[#159B72]">
                        <ShieldCheck className="w-3.5 h-3.5" /> Identity Approved
                      </div>
                      <div className="text-xs text-[#5E43F3] font-semibold">Level 3 · Professional</div>
                    </div>
                  </div>
                </div>

                {/* Floating Micro Card Top-Left */}
                <div className="hidden sm:flex items-center gap-2.5 bg-white/95 backdrop-blur-md border border-[#E3EAF4] rounded-2xl px-3.5 py-2.5 shadow-[0_14px_32px_-12px_rgba(7,21,59,0.16)] absolute -top-6 -left-8">
                  <AvatarRenderer
                    config={AVATAR_PRESETS[1].config}
                    size={38}
                    roundedClassName="rounded-xl"
                    interactive
                    alt="Marcus Chen"
                  />
                  <div>
                    <div className="text-xs font-bold text-[#07153B]">Frontend Web · Expert</div>
                    <div className="text-[11px] text-[#5A647D] flex items-center gap-1 tabular-nums">
                      <Star className="w-3 h-3 text-[#E9A23B] fill-[#E9A23B]" /> 4.8 · 14 shipped
                    </div>
                  </div>
                </div>

                {/* Floating Micro Card Bottom-Right */}
                <div className="hidden sm:flex items-center gap-2.5 bg-white/95 backdrop-blur-md border border-[#E3EAF4] rounded-2xl px-3.5 py-2.5 shadow-[0_14px_32px_-12px_rgba(7,21,59,0.16)] absolute -bottom-4 -right-6">
                  <AvatarRenderer
                    config={AVATAR_PRESETS[2].config}
                    size={38}
                    roundedClassName="rounded-xl"
                    interactive
                    alt="Clara WP"
                  />
                  <div>
                    <div className="text-xs font-bold text-[#07153B]">WordPress · Level 4</div>
                    <div className="text-[11px] text-[#089EC0] font-semibold">54 projects delivered</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 2. TRUST ARCHITECTURE & VERIFIED PROOF STRIP */}
        <section className="py-14 bg-white border-b border-[#E3EAF4]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#07153B]">
                Real Accountability Before a Single Proposal Is Sent
              </h2>
              <p className="text-sm text-[#5A647D] mt-2">
                No unvetted accounts cluttering search results. Every public specialist passes document review and server-scored skill checks.
              </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {[
                {
                  stat: '100%',
                  dot: '#0BC5EA',
                  label: 'Every listed freelancer passes admin CNIC front, back, and selfie review before appearing on Explore.',
                },
                {
                  stat: '7 Tracks',
                  dot: '#5E43F3',
                  label: 'Timed 10-question technical assessments awarding verifiable Intermediate, Advanced, and Expert badges.',
                },
                {
                  stat: '5 Levels',
                  dot: '#07153B',
                  label: 'Reputation progression earned solely through client-approved deliverables and verified review ratings.',
                },
                {
                  stat: 'Zero Leaks',
                  dot: '#159B72',
                  label: 'CNIC documents stay inside authenticated private storage—never exposed on public marketplace URLs.',
                },
              ].map((item) => (
                <div
                  key={item.stat}
                  className="vyou-card-saas rounded-2xl p-6 bg-gradient-to-br from-white via-white to-[#EEF0FF]/50 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-display text-3xl font-extrabold text-[#07153B] tabular-nums">{item.stat}</div>
                    <span
                      className="w-2.5 h-2.5 rounded-full mt-1.5"
                      style={{ backgroundColor: item.dot }}
                    />
                  </div>
                  <p className="text-xs text-[#5A647D] leading-relaxed">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. INTERACTIVE BIT-EMOJI AVATAR STUDIO */}
        <section className="py-16 lg:py-20 bg-[#F6F9FC] border-b border-[#E3EAF4]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 flex flex-col items-center vyou-card-saas rounded-3xl p-7">
                <AvatarRenderer
                  config={showcaseAvatar}
                  size={252}
                  roundedClassName="rounded-2xl"
                  interactive
                  mood={showcaseMood}
                  alt="Interactive vYou Avatar Preview"
                />

                <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                  {MOOD_CONTROLS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setShowcaseMood(m.id)}
                      className={`vyou-btn-motion px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                        showcaseMood === m.id
                          ? 'bg-[#5E43F3] text-white shadow-xs'
                          : 'bg-[#F6F9FC] text-[#5A647D] hover:text-[#07153B] border border-[#E3EAF4]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <div className="mt-4 pt-4 border-t border-[#E3EAF4] w-full flex flex-wrap justify-center gap-2">
                  {AVATAR_PRESETS.slice(0, 4).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setShowcaseAvatar({ ...p.config })}
                      className="vyou-btn-motion px-3 py-1.5 rounded-lg border border-[#E3EAF4] hover:border-[#5E43F3] bg-white text-xs font-semibold text-[#07153B] cursor-pointer"
                    >
                      {p.roleLabel}
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-7 space-y-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#089EC0] mb-1.5">
                    Live Bit-Emoji SVG Engine
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#07153B]">
                    A Digital Character That Reacts in Real Time
                  </h2>
                  <p className="text-sm sm:text-base text-[#5A647D] mt-2 leading-relaxed">
                    Every vYou professional builds a native SVG persona with smooth gaze tracking, natural blinking,
                    and expressive gestures—greeting clients on Explore cards and shielding its eyes on login password
                    inputs.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 vyou-card-saas rounded-2xl p-5">
                  <div>
                    <label className="block text-xs font-semibold text-[#5A647D] mb-1.5">Face Shape</label>
                    <div className="flex flex-wrap gap-1.5">
                      {FACE_SHAPES.slice(0, 5).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setShowcaseAvatar((prev) => ({ ...prev, faceShape: f.id }))}
                          className={`vyou-btn-motion px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                            showcaseAvatar.faceShape === f.id
                              ? 'bg-[#5E43F3] text-white border-[#5E43F3]'
                              : 'border-[#E3EAF4] text-[#07153B] hover:bg-[#F6F9FC]'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#5A647D] mb-1.5">Hairstyle</label>
                    <div className="flex flex-wrap gap-1.5">
                      {HAIR_STYLES.slice(0, 5).map((h) => (
                        <button
                          key={h.id}
                          type="button"
                          onClick={() => setShowcaseAvatar((prev) => ({ ...prev, hairStyle: h.id }))}
                          className={`vyou-btn-motion px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                            showcaseAvatar.hairStyle === h.id
                              ? 'bg-[#5E43F3] text-white border-[#5E43F3]'
                              : 'border-[#E3EAF4] text-[#07153B] hover:bg-[#F6F9FC]'
                          }`}
                        >
                          {h.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#5A647D] mb-1.5">Outfit</label>
                    <div className="flex flex-wrap gap-1.5">
                      {CLOTHING_STYLES.slice(0, 5).map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setShowcaseAvatar((prev) => ({ ...prev, clothing: c.id }))}
                          className={`vyou-btn-motion px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                            showcaseAvatar.clothing === c.id
                              ? 'bg-[#5E43F3] text-white border-[#5E43F3]'
                              : 'border-[#E3EAF4] text-[#07153B] hover:bg-[#F6F9FC]'
                          }`}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#5A647D] mb-1.5">Accessory &amp; Backdrop</label>
                    <div className="flex flex-wrap gap-1.5">
                      {ACCESSORY_STYLES.slice(0, 4).map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => setShowcaseAvatar((prev) => ({ ...prev, accessory: a.id }))}
                          className={`vyou-btn-motion px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                            showcaseAvatar.accessory === a.id
                              ? 'bg-[#5E43F3] text-white border-[#5E43F3]'
                              : 'border-[#E3EAF4] text-[#07153B] hover:bg-[#F6F9FC]'
                          }`}
                        >
                          {a.label}
                        </button>
                      ))}
                      {BACKGROUND_STYLES.slice(0, 2).map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setShowcaseAvatar((prev) => ({ ...prev, background: b.id }))}
                          className={`vyou-btn-motion px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                            showcaseAvatar.background === b.id
                              ? 'bg-[#07153B] text-white border-[#07153B]'
                              : 'border-[#E3EAF4] text-[#07153B] hover:bg-[#F6F9FC]'
                          }`}
                        >
                          {b.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Link
                    to="/register"
                    className="vyou-btn-motion vyou-btn-sheen group inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#5E43F3] to-[#465CF5] text-white text-sm font-semibold shadow-sm"
                  >
                    <span>Claim Your Digital Identity</span>
                    <ArrowRight className="w-4 h-4 vyou-arrow-nudge" />
                  </Link>
                  <Link
                    to="/avatar-gallery"
                    className="vyou-btn-motion inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E3EAF4] bg-white hover:bg-[#F6F9FC] text-sm font-semibold text-[#07153B]"
                  >
                    Inspect Full SVG Library
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. ASYMMETRIC CAPABILITIES BENTO */}
        <section className="py-16 lg:py-20 bg-white border-b border-[#E3EAF4]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#5E43F3] mb-1.5">Platform Architecture</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#07153B]">
                One Workspace From First Impression to Final Handoff
              </h2>
              <p className="text-sm sm:text-base text-[#5A647D] mt-2">
                Structured hiring workflows uniting recognizable avatars, private identity verification, and milestone delivery.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              <div className="md:col-span-6 vyou-card-saas rounded-2xl p-7 space-y-3 bg-gradient-to-br from-white via-[#F6F9FC] to-[#EEF0FF]/60">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#EEF0FF] text-[#5E43F3] flex items-center justify-center">
                    <Palette className="w-5 h-5" />
                  </div>
                  <span className="font-mono-tabular text-xs font-bold text-[#5E43F3]">01</span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#07153B]">Consistent Digital Identity</h3>
                <p className="text-sm text-[#5A647D] leading-relaxed">
                  Instead of throwaway profile thumbnails, your admin-approved Bit-Emoji avatar travels seamlessly across
                  discovery cards, proposals, client messages, and verified project reviews.
                </p>
              </div>

              <div className="md:col-span-3 vyou-card-saas rounded-2xl p-6 space-y-3 bg-gradient-to-b from-white to-[#F6F9FC]">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#159B72]/12 text-[#159B72] flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <span className="font-mono-tabular text-xs font-bold text-[#089EC0]">02</span>
                </div>
                <h3 className="font-display text-base font-bold text-[#07153B]">Private CNIC + Selfie Gate</h3>
                <p className="text-xs text-[#5A647D] leading-relaxed">
                  Freelancers submit CNIC front, back, and a live selfie for moderator approval before selling or appearing in search.
                </p>
              </div>

              <div className="md:col-span-3 vyou-card-saas rounded-2xl p-6 space-y-3 bg-gradient-to-b from-white to-[#F6F9FC]">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#0BC5EA]/15 text-[#089EC0] flex items-center justify-center">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <span className="font-mono-tabular text-xs font-bold text-[#07153B]">03</span>
                </div>
                <h3 className="font-display text-base font-bold text-[#07153B]">Direct Project Rooms</h3>
                <p className="text-xs text-[#5A647D] leading-relaxed">
                  Compare incoming proposals side-by-side, message directly, review deliverables, and build verified ratings.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 5. HOW VYOU WORKS */}
        <section className="py-16 lg:py-20 bg-[#F6F9FC] border-b border-[#E3EAF4]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-10">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#07153B]">
                Go Live in Three Focused Steps
              </h2>
              <p className="text-sm sm:text-base text-[#5A647D] mt-2">
                A clear progression from identity verification and skill testing to winning client contracts.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  num: '01',
                  step: 'Craft Avatar & Verify CNIC',
                  desc: 'Customize your Bit-Emoji persona, upload private CNIC front, CNIC back, and selfie photos, and submit for admin approval.',
                },
                {
                  num: '02',
                  step: 'Pass Timed Skill Assessments',
                  desc: 'Complete randomized 15-minute evaluations across 7 core disciplines to earn server-graded skill badges and Level 1 readiness.',
                },
                {
                  num: '03',
                  step: 'Launch Packages & Deliver',
                  desc: 'Once admin-approved, appear on Explore, publish tiered service packages, send proposals, and deliver inside workspaces.',
                },
              ].map((item) => (
                <div key={item.num} className="vyou-card-saas rounded-2xl p-6 space-y-3">
                  <div className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#EEF0FF] text-[#5E43F3] font-mono-tabular text-xs font-bold">
                    {item.num}
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#07153B]">{item.step}</h3>
                  <p className="text-sm text-[#5A647D] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. FREELANCER DISCOVERY SHOWCASE (APPROVED ONLY) */}
        <section className="py-16 lg:py-20 border-b border-[#E3EAF4] bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#07153B]">
                  Featured Admin-Approved Talent
                </h2>
                <p className="text-sm text-[#5A647D] mt-1.5">
                  Vetted professionals showcasing interactive avatars, reputation levels, verified badges, and transparent starting rates.
                </p>
              </div>
              <Link
                to="/explore"
                className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#5E43F3] hover:text-[#4C32DB] whitespace-nowrap shrink-0"
              >
                <span>Explore all talent</span>
                <ArrowRight className="w-4 h-4 vyou-arrow-nudge" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(freelancersData || []).map((f) => (
                <FreelancerCard key={f.userId} freelancer={f} />
              ))}
            </div>
          </div>
        </section>

        {/* 7. SKILLS & LEVELS TABLES */}
        <section className="py-16 lg:py-20 bg-[#F6F9FC] border-b border-[#E3EAF4]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 vyou-card-saas rounded-2xl p-6 sm:p-8 space-y-5">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#07153B]">
                  7 Preloaded Skill Assessments &amp; Badges
                </h2>
                <p className="text-sm text-[#5A647D] mt-1.5">
                  Ten randomized questions per attempt with a 15-minute timer, server-side grading, and automatic badge tiers:
                  Intermediate (60–74%), Advanced (75–89%), and Expert (90–100%).
                </p>
              </div>
              <ul className="divide-y divide-[#E3EAF4]">
                {CATEGORIES_PREVIEW.map((cat) => (
                  <li key={cat} className="py-2.5 flex items-center justify-between text-sm">
                    <span className="font-medium text-[#07153B]">{cat}</span>
                    <span className="text-xs font-semibold text-[#5E43F3]">10 MCQs · 15 min</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6 vyou-card-saas rounded-2xl p-6 sm:p-8 space-y-5">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#07153B]">
                  Reputation Levels Earned Through Delivery
                </h2>
                <p className="text-sm text-[#5A647D] mt-1.5">
                  Skill badges prove competence; Levels track verified client-approved project completions and ratings.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E3EAF4] text-xs text-[#5A647D]">
                      <th className="py-2 font-semibold">Level</th>
                      <th className="py-2 font-semibold">Title</th>
                      <th className="py-2 font-semibold text-right">Projects</th>
                      <th className="py-2 font-semibold text-right">Min Rating</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3EAF4] tabular-nums">
                    {(levelsData || []).map((lvl) => (
                      <tr key={lvl.level}>
                        <td className="py-2.5 font-mono-tabular font-semibold text-[#5E43F3]">L{lvl.level}</td>
                        <td className="py-2.5 font-semibold text-[#07153B]">{lvl.name}</td>
                        <td className="py-2.5 text-right text-[#5A647D]">
                          {lvl.level === 1 ? 'Eligibility' : `${lvl.minProjects}+`}
                        </td>
                        <td className="py-2.5 text-right text-[#5A647D]">
                          {lvl.minRating > 0 ? lvl.minRating.toFixed(1) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* 8. ROLE-SPECIFIC OUTCOMES */}
        <section className="py-16 lg:py-20 bg-white border-b border-[#E3EAF4]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="vyou-card-saas rounded-2xl p-7 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#5E43F3]">
                <UserCheck className="w-4 h-4" /> For Freelancers
              </div>
              <h3 className="font-display text-xl font-bold text-[#07153B]">Win Higher-Trust Clients Without Race-to-Bottom Bidding</h3>
              <ul className="space-y-2.5 text-sm text-[#5A647D]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#159B72] shrink-0 mt-0.5" />
                  <span>Craft a memorable Bit-Emoji SVG avatar approved for marketplace-wide consistency.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#159B72] shrink-0 mt-0.5" />
                  <span>Launch tiered Basic/Standard/Premium service packages alongside verified PDFs and certificates.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#159B72] shrink-0 mt-0.5" />
                  <span>Prove technical depth through timed evaluations and climb 5 transparent reputation levels.</span>
                </li>
              </ul>
            </div>

            <div className="vyou-card-saas rounded-2xl p-7 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#089EC0]">
                <Users className="w-4 h-4" /> For Clients
              </div>
              <h3 className="font-display text-xl font-bold text-[#07153B]">Hire Verified Specialists With Zero Guesswork</h3>
              <ul className="space-y-2.5 text-sm text-[#5A647D]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#159B72] shrink-0 mt-0.5" />
                  <span>Every public talent card belongs to a freelancer who cleared CNIC front, back, and selfie review.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#159B72] shrink-0 mt-0.5" />
                  <span>Compare incoming proposals side-by-side with skill badges, delivery timelines, and past work.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#159B72] shrink-0 mt-0.5" />
                  <span>Track deliverables, request revisions cleanly, message directly, and publish verified project reviews.</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* 9. NAVY-VIOLET-CYAN LOGO RIBBON CTA BANNER */}
        <section className="py-16 lg:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="vyou-indigo-banner rounded-3xl p-8 sm:p-12 text-white grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#7DE8FF]">
                  <FileCheck2 className="w-4 h-4 text-[#0BC5EA]" /> Verified Identity &amp; Skill Architecture
                </div>
                <h2 className="font-display text-2xl sm:text-4xl font-bold leading-tight" style={{ textWrap: 'balance' }}>
                  Ready to Turn Verified Skill Into a Standout Presence?
                </h2>
                <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-xl">
                  Every avatar submission, private CNIC + selfie review, timed skill evaluation, and level upgrade is
                  validated strictly on the server before reaching the marketplace.
                </p>
                <div className="pt-2 flex flex-wrap gap-3">
                  <Link
                    to="/register"
                    className="vyou-btn-motion vyou-btn-sheen group inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-[#07153B] hover:bg-[#EEF0FF] text-sm font-semibold shadow-md"
                  >
                    <span>Create Your Avatar</span>
                    <ArrowRight className="w-4 h-4 vyou-arrow-nudge" />
                  </Link>
                  <Link
                    to="/explore"
                    className="vyou-btn-motion px-6 py-3 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 text-sm font-semibold"
                  >
                    Explore Freelancers
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 grid grid-cols-2 gap-3">
                {AVATAR_PRESETS.slice(4, 8).map((preset, idx) => (
                  <div
                    key={preset.id}
                    className="bg-white/12 backdrop-blur-md border border-white/20 rounded-2xl p-3 flex items-center gap-3"
                  >
                    <AvatarRenderer
                      config={preset.config}
                      size={46}
                      roundedClassName="rounded-xl"
                      interactive
                      mood={idx === 0 ? 'celebrate' : 'idle'}
                      alt={preset.name}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{preset.name}</div>
                      <div className="text-[11px] text-white/75 truncate">{preset.roleLabel}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};
