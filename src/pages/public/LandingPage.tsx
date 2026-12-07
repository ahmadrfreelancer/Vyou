import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  Layers,
  Palette,
  ShieldCheck,
  Star,
  UserCheck,
  Users,
} from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { AvatarRenderer } from '../../components/avatar/AvatarRenderer';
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

export const LandingPage: React.FC = () => {
  const [showcaseAvatar, setShowcaseAvatar] = useState<AvatarConfig>({ ...AVATAR_PRESETS[0].config });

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
    <div className="min-h-screen bg-white text-[#17152F] flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* 1. HERO SECTION */}
        <section className="relative overflow-hidden border-b border-[#E7E9F0] bg-gradient-to-b from-[#F8F9FC] via-white to-white">
          {/* Soft ambient gradient orbs */}
          <div
            className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#EEEDFF] blur-3xl opacity-80"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute top-40 -left-24 w-80 h-80 rounded-full bg-[#5146E5]/10 blur-3xl opacity-70"
            aria-hidden="true"
          />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs font-semibold tracking-wider uppercase text-[#5146E5]">
                Avatar-First Freelance Marketplace
              </p>
              <h1
                className="font-display font-extrabold tracking-tight text-[#17152F] leading-[1.08]"
                style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.6rem)', textWrap: 'balance' }}
              >
                Your Skills. Your Identity. Your Digital Presence.
              </h1>
              <p className="text-base sm:text-lg text-[#73778A] leading-relaxed max-w-xl">
                Meet a freelance marketplace where your skills have a face. Build your personalized digital avatar,
                showcase verified expertise, and connect with clients through a marketplace designed around your
                professional identity.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#5146E5] hover:bg-[#4035C9] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Explore Freelancers</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-[#E7E9F0] bg-white hover:bg-[#F8F9FC] text-[#17152F] text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Create Your Avatar</span>
                </Link>
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#73778A]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#159B72]" /> Manual Identity Review
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ClipboardCheck className="w-4 h-4 text-[#5146E5]" /> 7 Skill Assessments
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-[#E9A23B]" /> 5 Reputation Levels
                </span>
              </div>
            </div>

            {/* Hero Visual: Central SVG Avatar + Floating Identity Cards */}
            <div className="lg:col-span-6 relative flex items-center justify-center py-4 sm:py-6">
              <div className="relative w-full max-w-md mx-auto">
                {/* Main Central Avatar Frame */}
                <div className="bg-white/90 backdrop-blur-md border border-[#E7E9F0] rounded-3xl p-6 pb-8 shadow-sm flex flex-col items-center animate-vyou-float">
                  <AvatarRenderer
                    config={AVATAR_PRESETS[0].config}
                    size={260}
                    roundedClassName="rounded-2xl"
                    alt="Elena Vance personalized vYou avatar"
                  />
                  <div className="mt-4 w-full flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold text-[#17152F]">Elena Vance</div>
                      <div className="text-xs text-[#73778A]">Senior UI/UX Architect · Berlin</div>
                    </div>
                    <div className="text-right">
                      <div className="inline-flex items-center gap-1 text-xs font-semibold text-[#159B72]">
                        <ShieldCheck className="w-3.5 h-3.5" /> Verified
                      </div>
                      <div className="text-xs text-[#5146E5] font-semibold">Level 3 · Professional</div>
                    </div>
                  </div>
                </div>

                {/* Floating Card Top-Left */}
                <div className="hidden sm:flex items-center gap-2.5 bg-white/95 backdrop-blur-md border border-[#E7E9F0] rounded-2xl px-3.5 py-2.5 shadow-sm absolute -top-6 -left-6">
                  <AvatarRenderer config={AVATAR_PRESETS[1].config} size={38} roundedClassName="rounded-xl" alt="Marcus Chen" />
                  <div>
                    <div className="text-xs font-bold text-[#17152F]">Frontend Web · Expert</div>
                    <div className="text-[11px] text-[#73778A] flex items-center gap-1 tabular-nums">
                      <Star className="w-3 h-3 text-[#E9A23B] fill-[#E9A23B]" /> 4.8 · 14 completed
                    </div>
                  </div>
                </div>

                {/* Floating Card Bottom-Right */}
                <div className="hidden sm:flex items-center gap-2.5 bg-white/95 backdrop-blur-md border border-[#E7E9F0] rounded-2xl px-3.5 py-2.5 shadow-sm absolute -bottom-8 -right-6">
                  <AvatarRenderer config={AVATAR_PRESETS[2].config} size={38} roundedClassName="rounded-xl" alt="Clara WP" />
                  <div>
                    <div className="text-xs font-bold text-[#17152F]">WordPress · Level 4</div>
                    <div className="text-[11px] text-[#159B72] font-semibold">54 projects delivered</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. INTERACTIVE AVATAR SHOWCASE */}
        <section className="py-16 lg:py-20 border-b border-[#E7E9F0] bg-[#F8F9FC]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 flex flex-col items-center bg-white border border-[#E7E9F0] rounded-3xl p-7">
                <AvatarRenderer
                  config={showcaseAvatar}
                  size={250}
                  roundedClassName="rounded-2xl"
                  alt="Interactive vYou Avatar Preview"
                />
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {AVATAR_PRESETS.slice(0, 4).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setShowcaseAvatar({ ...p.config })}
                      className="px-3 py-1.5 rounded-lg border border-[#E7E9F0] hover:border-[#5146E5] text-xs font-semibold text-[#17152F] transition-colors cursor-pointer"
                    >
                      {p.roleLabel}
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-7 space-y-6">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#17152F]">
                    Try the Custom SVG Avatar Studio
                  </h2>
                  <p className="text-sm sm:text-base text-[#73778A] mt-2 leading-relaxed">
                    Every vYou freelancer builds an original layered SVG character—with 7 face shapes, 6 skin tones, 10
                    hairstyles, 10 distinct outfits, facial hair, expressions, and studio accessories.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white border border-[#E7E9F0] rounded-2xl p-5">
                  <div>
                    <label className="block text-xs font-semibold text-[#73778A] mb-1.5">Face Shape</label>
                    <div className="flex flex-wrap gap-1.5">
                      {FACE_SHAPES.slice(0, 5).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setShowcaseAvatar((prev) => ({ ...prev, faceShape: f.id }))}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                            showcaseAvatar.faceShape === f.id
                              ? 'bg-[#5146E5] text-white border-[#5146E5]'
                              : 'border-[#E7E9F0] text-[#17152F] hover:bg-[#F8F9FC]'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#73778A] mb-1.5">Hairstyle</label>
                    <div className="flex flex-wrap gap-1.5">
                      {HAIR_STYLES.slice(0, 5).map((h) => (
                        <button
                          key={h.id}
                          type="button"
                          onClick={() => setShowcaseAvatar((prev) => ({ ...prev, hairStyle: h.id }))}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                            showcaseAvatar.hairStyle === h.id
                              ? 'bg-[#5146E5] text-white border-[#5146E5]'
                              : 'border-[#E7E9F0] text-[#17152F] hover:bg-[#F8F9FC]'
                          }`}
                        >
                          {h.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#73778A] mb-1.5">Outfit</label>
                    <div className="flex flex-wrap gap-1.5">
                      {CLOTHING_STYLES.slice(0, 5).map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setShowcaseAvatar((prev) => ({ ...prev, clothing: c.id }))}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                            showcaseAvatar.clothing === c.id
                              ? 'bg-[#5146E5] text-white border-[#5146E5]'
                              : 'border-[#E7E9F0] text-[#17152F] hover:bg-[#F8F9FC]'
                          }`}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#73778A] mb-1.5">Accessory & Backdrop</label>
                    <div className="flex flex-wrap gap-1.5">
                      {ACCESSORY_STYLES.slice(0, 4).map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => setShowcaseAvatar((prev) => ({ ...prev, accessory: a.id }))}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                            showcaseAvatar.accessory === a.id
                              ? 'bg-[#5146E5] text-white border-[#5146E5]'
                              : 'border-[#E7E9F0] text-[#17152F] hover:bg-[#F8F9FC]'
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
                              ? 'bg-[#17152F] text-white border-[#17152F]'
                              : 'border-[#E7E9F0] text-[#17152F] hover:bg-[#F8F9FC]'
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
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#5146E5] hover:bg-[#4035C9] text-white text-sm font-semibold transition-colors"
                  >
                    Save Your Identity on vYou
                  </Link>
                  <Link
                    to="/avatar-gallery"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E7E9F0] bg-white hover:bg-[#F8F9FC] text-sm font-semibold text-[#17152F]"
                  >
                    Inspect Full SVG Library
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. MORE THAN A PROFILE PICTURE */}
        <section className="py-16 lg:py-20 border-b border-[#E7E9F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-4">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#17152F]">
                More Than a Profile Picture
              </h2>
              <p className="text-base text-[#73778A] leading-relaxed">
                Traditional marketplaces reduce talent to stock headshots or crowded bidding tables. On vYou, your
                crafted digital avatar travels consistently across search cards, proposals, active workspaces, messages,
                and reviews—paired with real proof of capability.
              </p>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-[#F8F9FC] border border-[#E7E9F0] space-y-2">
                <Palette className="w-5 h-5 text-[#5146E5]" />
                <h3 className="text-sm font-bold text-[#17152F]">Consistent Presence</h3>
                <p className="text-xs text-[#73778A] leading-relaxed">
                  One structured SVG identity rendered cleanly from tiny chat threads to full public profiles.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-[#F8F9FC] border border-[#E7E9F0] space-y-2">
                <ClipboardCheck className="w-5 h-5 text-[#159B72]" />
                <h3 className="text-sm font-bold text-[#17152F]">Evaluated Craft</h3>
                <p className="text-xs text-[#73778A] leading-relaxed">
                  Timed 10-question assessments award Intermediate, Advanced, or Expert skill badges.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-[#F8F9FC] border border-[#E7E9F0] space-y-2">
                <ShieldCheck className="w-5 h-5 text-[#3478D4]" />
                <h3 className="text-sm font-bold text-[#17152F]">Private Verification</h3>
                <p className="text-xs text-[#73778A] leading-relaxed">
                  Identity submissions are reviewed privately by platform admins without exposing personal IDs.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 4. HOW VYOU WORKS */}
        <section className="py-16 lg:py-20 bg-[#F8F9FC] border-b border-[#E7E9F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-10">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#17152F]">How vYou Works</h2>
              <p className="text-sm sm:text-base text-[#73778A] mt-2">
                A clear three-step path from crafting your digital character to delivering client projects.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  step: '01. Create Your Identity',
                  desc: 'Complete guided onboarding, customize your layered SVG avatar, submit it for review, and verify your identity privately.',
                },
                {
                  step: '02. Verify Your Skills',
                  desc: 'Take timed skill assessments across 7 core categories to earn server-verified badges and unlock Level 1 eligibility.',
                },
                {
                  step: '03. Connect With Clients',
                  desc: 'Publish structured service packages, showcase portfolio case studies, submit proposals, and deliver inside project workspaces.',
                },
              ].map((item) => (
                <div key={item.step} className="bg-white border border-[#E7E9F0] rounded-2xl p-6 space-y-2.5">
                  <h3 className="font-display text-lg font-bold text-[#17152F]">{item.step}</h3>
                  <p className="text-sm text-[#73778A] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. FREELANCER DISCOVERY SHOWCASE */}
        <section className="py-16 lg:py-20 border-b border-[#E7E9F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#17152F]">
                  Featured Marketplace Talent (Demo Seed)
                </h2>
                <p className="text-sm text-[#73778A] mt-1.5">
                  Live database profiles displaying each freelancer’s avatar, level, verified skill badges, and starting rate.
                </p>
              </div>
              <Link
                to="/explore"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5146E5] hover:text-[#4035C9] whitespace-nowrap shrink-0"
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

        {/* 6. SKILLS & BADGES + 7. FREELANCER LEVELS */}
        <section className="py-16 lg:py-20 bg-[#F8F9FC] border-b border-[#E7E9F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-6 bg-white border border-[#E7E9F0] rounded-2xl p-6 sm:p-8 space-y-5">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#17152F]">
                  7 Preloaded Skill Assessments & Badges
                </h2>
                <p className="text-sm text-[#73778A] mt-1.5">
                  Ten randomized questions per attempt with a 15-minute timer, server-side grading, and automatic badge tiers:
                  Intermediate (60–74%), Advanced (75–89%), and Expert (90–100%).
                </p>
              </div>
              <ul className="divide-y divide-[#E7E9F0]">
                {CATEGORIES_PREVIEW.map((cat) => (
                  <li key={cat} className="py-2.5 flex items-center justify-between text-sm">
                    <span className="font-medium text-[#17152F]">{cat}</span>
                    <span className="text-xs font-semibold text-[#5146E5]">10 MCQs · 15 min</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6 bg-white border border-[#E7E9F0] rounded-2xl p-6 sm:p-8 space-y-5">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#17152F]">
                  Reputation Levels Earned Through Delivery
                </h2>
                <p className="text-sm text-[#73778A] mt-1.5">
                  Skill badges prove competence; Levels track verified client-approved project completions and ratings.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E7E9F0] text-xs text-[#73778A]">
                      <th className="py-2 font-semibold">Level</th>
                      <th className="py-2 font-semibold">Title</th>
                      <th className="py-2 font-semibold text-right">Projects</th>
                      <th className="py-2 font-semibold text-right">Min Rating</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E7E9F0] tabular-nums">
                    {(levelsData || []).map((lvl) => (
                      <tr key={lvl.level}>
                        <td className="py-2.5 font-mono-tabular font-semibold text-[#5146E5]">L{lvl.level}</td>
                        <td className="py-2.5 font-semibold text-[#17152F]">{lvl.name}</td>
                        <td className="py-2.5 text-right text-[#73778A]">
                          {lvl.level === 1 ? 'Eligibility' : `${lvl.minProjects}+`}
                        </td>
                        <td className="py-2.5 text-right text-[#73778A]">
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

        {/* 8. BENEFITS FOR FREELANCERS & CLIENTS */}
        <section className="py-16 lg:py-20 border-b border-[#E7E9F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white border border-[#E7E9F0] rounded-2xl p-7 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#5146E5]">
                <UserCheck className="w-4 h-4" /> For Freelancers
              </div>
              <h3 className="font-display text-xl font-bold text-[#17152F]">Stand Out Beyond Generic Profiles</h3>
              <ul className="space-y-2.5 text-sm text-[#73778A]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#159B72] shrink-0 mt-0.5" />
                  <span>Design a memorable digital avatar approved for marketplace-wide consistency.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#159B72] shrink-0 mt-0.5" />
                  <span>Publish tiered Basic/Standard/Premium services and upload portfolio case studies.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#159B72] shrink-0 mt-0.5" />
                  <span>Earn verifiable badges and progress through 5 transparent experience levels.</span>
                </li>
              </ul>
            </div>

            <div className="bg-white border border-[#E7E9F0] rounded-2xl p-7 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#5146E5]">
                <Users className="w-4 h-4" /> For Clients
              </div>
              <h3 className="font-display text-xl font-bold text-[#17152F]">Compare Talent With Real Clarity</h3>
              <ul className="space-y-2.5 text-sm text-[#73778A]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#159B72] shrink-0 mt-0.5" />
                  <span>Filter freelancers by skill badges, reputation level, rating, price, and availability.</span>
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

        {/* 9. TRUST & VERIFICATION + FINAL CTA */}
        <section className="py-16 lg:py-20 bg-[#17152F] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#EEEDFF]">
                <FileCheck2 className="w-4 h-4 text-[#159B72]" /> Trust & Moderation Architecture
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-bold leading-tight" style={{ textWrap: 'balance' }}>
                Ready to Build Your Digital Presence on vYou?
              </h2>
              <p className="text-sm sm:text-base text-white/75 leading-relaxed max-w-xl">
                Every avatar submission, identity document, assessment score, and level upgrade is validated on the server
                and overseen by platform administrators—never self-assigned.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  to="/register"
                  className="px-6 py-3 rounded-xl bg-[#5146E5] hover:bg-[#4035C9] text-white text-sm font-semibold transition-colors"
                >
                  Create Your Avatar
                </Link>
                <Link
                  to="/explore"
                  className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-semibold transition-colors"
                >
                  Explore Freelancers
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              {AVATAR_PRESETS.slice(4, 8).map((preset) => (
                <div
                  key={preset.id}
                  className="bg-white/5 border border-white/10 rounded-2xl p-3 flex items-center gap-3"
                >
                  <AvatarRenderer config={preset.config} size={46} roundedClassName="rounded-xl" alt={preset.name} />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">{preset.name}</div>
                    <div className="text-[11px] text-white/65 truncate">{preset.roleLabel}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};
