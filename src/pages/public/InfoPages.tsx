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
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-16">
        <div className="max-w-2xl space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5146E5]">How vYou Works</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#17152F]">
            From Digital Identity to Verified Delivery
          </h1>
          <p className="text-base text-[#73778A] leading-relaxed">
            vYou structures freelance collaboration around verifiable skills, personalized character avatars, and clear
            project milestones.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              step: 'Step 1 · Create Your Identity',
              preset: AVATAR_PRESETS[0],
              text: 'Choose your role, complete onboarding, customize your layered SVG avatar, and submit private verification details for admin approval.',
            },
            {
              step: 'Step 2 · Verify Your Skills',
              preset: AVATAR_PRESETS[1],
              text: 'Complete 15-minute randomized skill assessments. Score 60%+ for Intermediate, 75%+ for Advanced, and 90%+ for Expert badges.',
            },
            {
              step: 'Step 3 · Connect & Deliver',
              preset: AVATAR_PRESETS[2],
              text: 'Publish service packages or submit project proposals, collaborate inside dedicated workspaces, and earn level upgrades after client approvals.',
            },
          ].map((item) => (
            <div key={item.step} className="bg-[#F8F9FC] border border-[#E7E9F0] rounded-2xl p-6 space-y-4">
              <AvatarRenderer config={item.preset.config} size={84} roundedClassName="rounded-2xl" alt={item.step} />
              <h2 className="font-display text-lg font-bold text-[#17152F]">{item.step}</h2>
              <p className="text-sm text-[#73778A] leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>

        <div className="bg-[#EEEDFF]/60 border border-[#5146E5]/15 rounded-2xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#17152F]">Ready to get started?</h2>
            <p className="text-sm text-[#73778A] mt-1">Create a freelancer or client account in under a minute.</p>
          </div>
          <div className="flex gap-3">
            <Link to="/register" className="px-5 py-2.5 rounded-xl bg-[#5146E5] text-white text-sm font-semibold">
              Sign Up
            </Link>
            <Link to="/explore" className="px-5 py-2.5 rounded-xl bg-white border border-[#E7E9F0] text-sm font-semibold">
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
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-16 space-y-10">
        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5146E5]">About vYou</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#17152F]">
            Your Skills. Your Identity. Your Digital Presence.
          </h1>
          <p className="text-base text-[#73778A] leading-relaxed">
            vYou is an independent freelance marketplace designed so independent professionals lead with recognizable
            digital avatars, objective skill assessments, and verified project outcomes rather than anonymous bidding.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-[#F8F9FC] border border-[#E7E9F0] space-y-2">
            <h2 className="font-display text-lg font-bold text-[#17152F]">Original SVG Avatar Engine</h2>
            <p className="text-sm text-[#73778A] leading-relaxed">
              Every character is rendered natively in clean vector SVG from validated JSON configuration—zero third-party
              image APIs or stock headshots.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-[#F8F9FC] border border-[#E7E9F0] space-y-2">
            <h2 className="font-display text-lg font-bold text-[#17152F]">Server-Verified Trust</h2>
            <p className="text-sm text-[#73778A] leading-relaxed">
              Assessment scores, skill badges, project completion counts, average ratings, and identity reviews are
              computed and enforced strictly on the server.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};
