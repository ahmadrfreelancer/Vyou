import React from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { AvatarRenderer } from '../../components/avatar/AvatarRenderer';
import { AVATAR_PRESETS } from '../../components/avatar/avatarPresets';

export const HowItWorksPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar />
      <section className="vyou-aura-hero border-b border-[#E6E8F4]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
          <div className="max-w-2xl space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#5B4DF0]">How vYou Works</p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#13112B]">
              From Digital Identity to Verified Delivery
            </h1>
            <p className="text-base text-[#676B84] leading-relaxed">
              vYou structures freelance collaboration around verifiable skills, interactive Bit-Emoji avatars, private CNIC
              verification, and clear project milestones.
            </p>
          </div>
        </div>
      </section>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-14 space-y-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: 'Step 1 · Create & Verify Identity',
              preset: AVATAR_PRESETS[0],
              mood: 'wave' as const,
              text: 'Complete onboarding, customize your interactive SVG avatar, and upload CNIC front, back, and selfie privately for admin approval before going public.',
            },
            {
              step: 'Step 2 · Verify Your Skills',
              preset: AVATAR_PRESETS[1],
              mood: 'idle' as const,
              text: 'Complete 15-minute randomized skill assessments. Score 60%+ for Intermediate, 75%+ for Advanced, and 90%+ for Expert badges.',
            },
            {
              step: 'Step 3 · Connect & Deliver',
              preset: AVATAR_PRESETS[2],
              mood: 'celebrate' as const,
              text: 'Publish service packages or submit project proposals, collaborate inside dedicated workspaces, and earn level upgrades after client approvals.',
            },
          ].map((item) => (
            <div key={item.step} className="vyou-card-saas rounded-2xl p-6 space-y-4">
              <AvatarRenderer
                config={item.preset.config}
                size={88}
                roundedClassName="rounded-2xl"
                interactive
                mood={item.mood}
                alt={item.step}
              />
              <h2 className="font-display text-lg font-bold text-[#13112B]">{item.step}</h2>
              <p className="text-sm text-[#676B84] leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>

        <div className="vyou-indigo-banner rounded-3xl p-8 sm:p-10 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold">Ready to get started?</h2>
            <p className="text-sm text-white/80 mt-1">Create a freelancer or client account in under a minute.</p>
          </div>
          <div className="flex gap-3">
            <Link to="/register" className="px-5 py-2.5 rounded-xl bg-white text-[#13112B] hover:bg-[#EEEDFF] text-sm font-semibold">
              Sign Up
            </Link>
            <Link to="/explore" className="px-5 py-2.5 rounded-xl bg-white/15 border border-white/25 text-white hover:bg-white/25 text-sm font-semibold">
              Explore Talent
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar />
      <section className="vyou-aura-hero border-b border-[#E6E8F4]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5B4DF0]">About vYou</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#13112B]">
            Your Skills. Your Identity. Your Digital Presence.
          </h1>
          <p className="text-base text-[#676B84] leading-relaxed">
            vYou is an independent freelance marketplace designed so independent professionals lead with recognizable
            digital avatars, objective skill assessments, and verified project outcomes rather than anonymous bidding.
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="vyou-card-saas p-6 rounded-2xl space-y-2">
            <h2 className="font-display text-lg font-bold text-[#13112B]">Original SVG Avatar Engine</h2>
            <p className="text-sm text-[#676B84] leading-relaxed">
              Every character is rendered natively in clean vector SVG from validated JSON configuration—zero third-party
              image APIs or stock headshots.
            </p>
          </div>
          <div className="vyou-card-saas p-6 rounded-2xl space-y-2">
            <h2 className="font-display text-lg font-bold text-[#13112B]">Private Verification & Trust</h2>
            <p className="text-sm text-[#676B84] leading-relaxed">
              CNIC documents and selfies are stored privately and accessible only to the owner and authorized platform
              administrators before any freelancer profile becomes visible on Explore.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};
