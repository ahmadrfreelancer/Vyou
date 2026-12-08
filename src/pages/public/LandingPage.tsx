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
    <div className="min-h-screen bg-white text-[#13112B] flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* 1. ETHEREAL MIST-LAVENDER SAAS HERO */}
        <section className="relative overflow-hidden vyou-aura-hero border-b border-[#E6E8F4]">
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/85 border border-[#E6E8F4] text-xs font-semibold text-[#5B4DF0] shadow-2xs">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Avatar-First Verified Freelance Workspace</span>
              </div>

              <h1
                className="font-display font-extrabold tracking-tight text-[#13112B] leading-[1.06]"
                style={{ fontSize: 'clamp(2.35rem, 4.3vw, 3.65rem)', textWrap: 'balance' }}
              >
                Your Skills. Your Identity.{' '}
                <span className="text-[#5B4DF0]">Your Digital Presence.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#676B84] leading-relaxed max-w-xl">
                Connect with verified independent professionals represented by interactive digital characters, objective
                skill assessments, and private identity-checked onboarding.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#5B4DF0] hover:bg-[#483AD9] text-white text-sm font-semibold transition-all shadow-[0_12px_28px_-8px_rgba(91,77,240,0.48)] whitespace-nowrap shrink-0"
                >
                  <span>Explore Freelancers</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#13112B] hover:bg-[#232046] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Create Your Avatar</span>
                </Link>
              </div>

              <div className="pt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#676B84]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#159B72]" /> Private CNIC + Selfie Review
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ClipboardCheck className="w-4 h-4 text-[#5B4DF0]" /> 7 Skill Assessments
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-[#E9A23B]" /> 5 Reputation Levels
                </span>
              </div>
            </motion.div>

            {/* Right: Layered SaaS Canvas & Interactive Waving Avatar */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: 'easeOut' }}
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
                      <div className="text-sm font-bold text-[#13112B]">Elena Vance</div>
                      <div className="text-xs text-[#676B84]">Senior UI/UX Architect · Berlin</div>
                    </div>
                    <div className="text-right">
                      <div className="inline-flex items-center gap-1 text-xs font-semibold text-[#159B72]">
                        <ShieldCheck className="w-3.5 h-3.5" /> Admin Approved
                      </div>
                      <div className="text-xs text-[#5B4DF0] font-semibold">Level 3 · Professional</div>
                    </div>
                  </div>
                </div>

                {/* Floating Micro Card Top-Left */}
                <div className="hidden sm:flex items-center gap-2.5 bg-white/95 backdrop-blur-md border border-[#E6E8F4] rounded-2xl px-3.5 py-2.5 shadow-[0_14px_32px_-12px_rgba(23,21,47,0.16)] absolute -top-6 -left-8">
                  <AvatarRenderer
                    config={AVATAR_PRESETS[1].config}
                    size={38}
                    roundedClassName="rounded-xl"
                    interactive
                    alt="Marcus Chen"
                  />
                  <div>
                    <div className="text-xs font-bold text-[#13112B]">Frontend Web · Expert</div>
                    <div className="text-[11px] text-[#676B84] flex items-center gap-1 tabular-nums">
                      <Star className="w-3 h-3 text-[#E9A23B] fill-[#E9A23B]" /> 4.8 · 14 delivered
                    </div>
                  </div>
                </div>

                {/* Floating Micro Card Bottom-Right */}
                <div className="hidden sm:flex items-center gap-2.5 bg-white/95 backdrop-blur-md border border-[#E6E8F4] rounded-2xl px-3.5 py-2.5 shadow-[0_14px_32px_-12px_rgba(23,21,47,0.16)] absolute -bottom-4 -right-6">
                  <AvatarRenderer
                    config={AVATAR_PRESETS[2].config}
                    size={38}
                    roundedClassName="rounded-xl"
                    interactive
                    alt="Clara WP"
                  />
                  <div>
                    <div className="text-xs font-bold text-[#13112B]">WordPress · Level 4</div>
                    <div className="text-[11px] text-[#159B72] font-semibold">54 projects completed</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 2. KEY TRUST & PERFORMANCE METRICS STRIP */}
        <section className="py-14 bg-white border-b border-[#E6E8F4]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#13112B]">
                Built Around Verified Identity & Measurable Craft
              </h2>
              <p className="text-sm text-[#676B84] mt-2">
                Every public freelancer completes CNIC document review before appearing on Explore or selling services.
              </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {[
                { stat: '100%', label: 'Admin-approved identity checks before any freelancer goes live on Explore.' },
                { stat: '7', label: 'Timed 10-question skill evaluations awarding Intermediate to Expert badges.' },
                { stat: '5 Levels', label: 'Transparent milestone progression backed by client-approved deliveries.' },
                { stat: 'Private', label: 'CNIC front, back, and selfie files remain strictly private to owner & admins.' },
              ].map((item) => (
                <div
                  key={item.stat}
                  className="vyou-card-saas rounded-2xl p-6 bg-gradient-to-br from-white via-white to-[#EEEDFF]/55 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-display text-3xl font-extrabold text-[#13112B] tabular-nums">{item.stat}</div>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#5B4DF0]/25 border border-[#5B4DF0]/50 mt-1" />
                  </div>
                  <p className="text-xs text-[#676B84] leading-relaxed">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. INTERACTIVE BIT-EMOJI AVATAR STUDIO */}
        <section className="py-16 lg:py-20 bg-[#F7F8FD] border-b border-[#E6E8F4]">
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
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        showcaseMood === m.id
                          ? 'bg-[#5B4DF0] text-white'
                          : 'bg-[#F7F8FD] text-[#676B84] hover:text-[#13112B] border border-[#E6E8F4]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <div className="mt-4 pt-4 border-t border-[#E6E8F4] w-full flex flex-wrap justify-center gap-2">
                  {AVATAR_PRESETS.slice(0, 4).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setShowcaseAvatar({ ...p.config })}
                      className="px-3 py-1.5 rounded-lg border border-[#E6E8F4] hover:border-[#5B4DF0] bg-white text-xs font-semibold text-[#13112B] transition-colors cursor-pointer"
                    >
                      {p.roleLabel}
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-7 space-y-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#5B4DF0] mb-1.5">
                    Live Bit-Emoji SVG Engine
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#13112B]">
                    Move Your Cursor — Your Avatar Reacts
                  </h2>
                  <p className="text-sm sm:text-base text-[#676B84] mt-2 leading-relaxed">
                    Every vYou freelancer crafts a native layered SVG character with responsive gaze tracking, subtle
                    blinking, and friendly gestures across search cards, login screens, proposals, and client workspaces.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 vyou-card-saas rounded-2xl p-5">
                  <div>
                    <label className="block text-xs font-semibold text-[#676B84] mb-1.5">Face Shape</label>
                    <div className="flex flex-wrap gap-1.5">
                      {FACE_SHAPES.slice(0, 5).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setShowcaseAvatar((prev) => ({ ...prev, faceShape: f.id }))}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                            showcaseAvatar.faceShape === f.id
                              ? 'bg-[#5B4DF0] text-white border-[#5B4DF0]'
                              : 'border-[#E6E8F4] text-[#13112B] hover:bg-[#F7F8FD]'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#676B84] mb-1.5">Hairstyle</label>
                    <div className="flex flex-wrap gap-1.5">
                      {HAIR_STYLES.slice(0, 5).map((h) => (
                        <button
                          key={h.id}
                          type="button"
                          onClick={() => setShowcaseAvatar((prev) => ({ ...prev, hairStyle: h.id }))}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                            showcaseAvatar.hairStyle === h.id
                              ? 'bg-[#5B4DF0] text-white border-[#5B4DF0]'
                              : 'border-[#E6E8F4] text-[#13112B] hover:bg-[#F7F8FD]'
                          }`}
                        >
                          {h.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#676B84] mb-1.5">Outfit</label>
                    <div className="flex flex-wrap gap-1.5">
                      {CLOTHING_STYLES.slice(0, 5).map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setShowcaseAvatar((prev) => ({ ...prev, clothing: c.id }))}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                            showcaseAvatar.clothing === c.id
                              ? 'bg-[#5B4DF0] text-white border-[#5B4DF0]'
                              : 'border-[#E6E8F4] text-[#13112B] hover:bg-[#F7F8FD]'
                          }`}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#676B84] mb-1.5">Accessory & Backdrop</label>
                    <div className="flex flex-wrap gap-1.5">
                      {ACCESSORY_STYLES.slice(0, 4).map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => setShowcaseAvatar((prev) => ({ ...prev, accessory: a.id }))}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                            showcaseAvatar.accessory === a.id
                              ? 'bg-[#5B4DF0] text-white border-[#5B4DF0]'
                              : 'border-[#E6E8F4] text-[#13112B] hover:bg-[#F7F8FD]'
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
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                            showcaseAvatar.background === b.id
                              ? 'bg-[#13112B] text-white border-[#13112B]'
                              : 'border-[#E6E8F4] text-[#13112B] hover:bg-[#F7F8FD]'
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
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#5B4DF0] hover:bg-[#483AD9] text-white text-sm font-semibold transition-colors"
                  >
                    Save Your Identity on vYou
                  </Link>
                  <Link
                    to="/avatar-gallery"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E6E8F4] bg-white hover:bg-[#F7F8FD] text-sm font-semibold text-[#13112B]"
                  >
                    Inspect Full SVG Library
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. SAAS FEATURE BENTO */}
        <section className="py-16 lg:py-20 bg-white border-b border-[#E6E8F4]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#13112B]">
                Unlock Verified Collaboration End-to-End
              </h2>
              <p className="text-sm sm:text-base text-[#676B84] mt-2">
                Structured workflows uniting expressive avatars, private CNIC checks, real-time workspaces, and skill proof.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="vyou-card-saas rounded-2xl p-6 space-y-3 bg-gradient-to-b from-white to-[#F7F8FD]">
                <div className="w-10 h-10 rounded-xl bg-[#EEEDFF] text-[#5B4DF0] flex items-center justify-center">
                  <Palette className="w-5 h-5" />
                </div>
                <h3 className="font-display text-base font-bold text-[#13112B]">Consistent Digital Identity</h3>
                <p className="text-xs text-[#676B84] leading-relaxed">
                  Your structured SVG character travels seamlessly across discovery cards, proposals, messages, and reviews.
                </p>
              </div>

              <div className="vyou-card-saas rounded-2xl p-6 space-y-3 bg-gradient-to-b from-white to-[#F7F8FD]">
                <div className="w-10 h-10 rounded-xl bg-[#159B72]/12 text-[#159B72] flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="font-display text-base font-bold text-[#13112B]">Private CNIC + Selfie Review</h3>
                <p className="text-xs text-[#676B84] leading-relaxed">
                  Freelancers submit CNIC front, back, and a live selfie to private storage reviewed solely by admins.
                </p>
              </div>

              <div className="vyou-card-saas rounded-2xl p-6 space-y-3 bg-gradient-to-b from-white to-[#F7F8FD]">
                <div className="w-10 h-10 rounded-xl bg-[#3478D4]/12 text-[#3478D4] flex items-center justify-center">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <h3 className="font-display text-base font-bold text-[#13112B]">Direct Project Workspaces</h3>
                <p className="text-xs text-[#676B84] leading-relaxed">
                  Compare proposals side-by-side, message directly, approve deliverables, and build verifiable track records.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 5. HOW VYOU WORKS */}
        <section className="py-16 lg:py-20 bg-[#F7F8FD] border-b border-[#E6E8F4]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-10">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#13112B]">
                Get Started in 3 Clear Steps
              </h2>
              <p className="text-sm sm:text-base text-[#676B84] mt-2">
                A guided path from crafting your avatar and completing CNIC verification to delivering client work.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  num: '01',
                  step: 'Build Avatar & Verify Identity',
                  desc: 'Customize your Bit-Emoji avatar, upload CNIC front, CNIC back, and selfie securely, and submit for admin approval.',
                },
                {
                  num: '02',
                  step: 'Pass Timed Skill Assessments',
                  desc: 'Complete 10-question evaluations across 7 core disciplines to earn server-graded skill badges and Level 1 readiness.',
                },
                {
                  num: '03',
                  step: 'Publish & Deliver Confidently',
                  desc: 'Once admin-approved, appear on Explore, publish tiered service packages, send proposals, and deliver inside workspaces.',
                },
              ].map((item) => (
                <div key={item.num} className="vyou-card-saas rounded-2xl p-6 space-y-3">
                  <div className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#EEEDFF] text-[#5B4DF0] font-mono-tabular text-xs font-bold">
                    {item.num}
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#13112B]">{item.step}</h3>
                  <p className="text-sm text-[#676B84] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. FREELANCER DISCOVERY SHOWCASE (APPROVED ONLY) */}
        <section className="py-16 lg:py-20 border-b border-[#E6E8F4] bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#13112B]">
                  Featured Approved Marketplace Talent
                </h2>
                <p className="text-sm text-[#676B84] mt-1.5">
                  Verified professionals showcasing interactive avatars, reputation levels, skill badges, and starting rates.
                </p>
              </div>
              <Link
                to="/explore"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B4DF0] hover:text-[#483AD9] whitespace-nowrap shrink-0"
              >
                Explore all talent <ArrowRight className="w-4 h-4" />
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
        <section className="py-16 lg:py-20 bg-[#F7F8FD] border-b border-[#E6E8F4]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 vyou-card-saas rounded-2xl p-6 sm:p-8 space-y-5">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#13112B]">
                  7 Preloaded Skill Assessments & Badges
                </h2>
                <p className="text-sm text-[#676B84] mt-1.5">
                  Ten randomized questions per attempt with a 15-minute timer, server-side grading, and automatic badge tiers:
                  Intermediate (60–74%), Advanced (75–89%), and Expert (90–100%).
                </p>
              </div>
              <ul className="divide-y divide-[#E6E8F4]">
                {CATEGORIES_PREVIEW.map((cat) => (
                  <li key={cat} className="py-2.5 flex items-center justify-between text-sm">
                    <span className="font-medium text-[#13112B]">{cat}</span>
                    <span className="text-xs font-semibold text-[#5B4DF0]">10 MCQs · 15 min</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6 vyou-card-saas rounded-2xl p-6 sm:p-8 space-y-5">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#13112B]">
                  Reputation Levels Earned Through Delivery
                </h2>
                <p className="text-sm text-[#676B84] mt-1.5">
                  Skill badges prove competence; Levels track verified client-approved project completions and ratings.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E6E8F4] text-xs text-[#676B84]">
                      <th className="py-2 font-semibold">Level</th>
                      <th className="py-2 font-semibold">Title</th>
                      <th className="py-2 font-semibold text-right">Projects</th>
                      <th className="py-2 font-semibold text-right">Min Rating</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6E8F4] tabular-nums">
                    {(levelsData || []).map((lvl) => (
                      <tr key={lvl.level}>
                        <td className="py-2.5 font-mono-tabular font-semibold text-[#5B4DF0]">L{lvl.level}</td>
                        <td className="py-2.5 font-semibold text-[#13112B]">{lvl.name}</td>
                        <td className="py-2.5 text-right text-[#676B84]">
                          {lvl.level === 1 ? 'Eligibility' : `${lvl.minProjects}+`}
                        </td>
                        <td className="py-2.5 text-right text-[#676B84]">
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

        {/* 8. BENEFITS */}
        <section className="py-16 lg:py-20 bg-white border-b border-[#E6E8F4]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="vyou-card-saas rounded-2xl p-7 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#5B4DF0]">
                <UserCheck className="w-4 h-4" /> For Freelancers
              </div>
              <h3 className="font-display text-xl font-bold text-[#13112B]">Stand Out Beyond Generic Profiles</h3>
              <ul className="space-y-2.5 text-sm text-[#676B84]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#159B72] shrink-0 mt-0.5" />
                  <span>Design a memorable Bit-Emoji SVG avatar approved for marketplace-wide consistency.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#159B72] shrink-0 mt-0.5" />
                  <span>Publish tiered Basic/Standard/Premium services and upload verified certificates or case studies.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#159B72] shrink-0 mt-0.5" />
                  <span>Earn verifiable badges and progress through 5 transparent experience levels.</span>
                </li>
              </ul>
            </div>

            <div className="vyou-card-saas rounded-2xl p-7 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#5B4DF0]">
                <Users className="w-4 h-4" /> For Clients
              </div>
              <h3 className="font-display text-xl font-bold text-[#13112B]">Compare Talent With Real Clarity</h3>
              <ul className="space-y-2.5 text-sm text-[#676B84]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#159B72] shrink-0 mt-0.5" />
                  <span>Every visible freelancer on Explore has cleared admin CNIC front, back, and selfie review.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#159B72] shrink-0 mt-0.5" />
                  <span>Compare incoming proposals side-by-side with avatars, timelines, and portfolios.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#159B72] shrink-0 mt-0.5" />
                  <span>Manage deliverables, request revisions, message directly, and leave verified reviews.</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* 9. LUMINOUS INDIGO SAAS CTA BANNER */}
        <section className="py-16 lg:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="vyou-indigo-banner rounded-3xl p-8 sm:p-12 text-white grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#EEEDFF]">
                  <FileCheck2 className="w-4 h-4 text-white" /> Trust & Moderation Architecture
                </div>
                <h2 className="font-display text-2xl sm:text-4xl font-bold leading-tight" style={{ textWrap: 'balance' }}>
                  Ready to Build Your Digital Presence on vYou?
                </h2>
                <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-xl">
                  Every avatar submission, private CNIC + selfie review, skill assessment score, and level upgrade is
                  validated strictly on the server before reaching the marketplace.
                </p>
                <div className="pt-2 flex flex-wrap gap-3">
                  <Link
                    to="/register"
                    className="px-6 py-3 rounded-xl bg-white text-[#13112B] hover:bg-[#EEEDFF] text-sm font-semibold transition-colors"
                  >
                    Create Your Avatar
                  </Link>
                  <Link
                    to="/explore"
                    className="px-6 py-3 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/20 text-sm font-semibold transition-colors"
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
