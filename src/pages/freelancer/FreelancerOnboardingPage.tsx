import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { apiRequest } from '../../services/api';
import { AvatarCreator } from '../../components/avatar/AvatarCreator';
import { AvatarRenderer } from '../../components/avatar/AvatarRenderer';
import { AvatarConfig, DEFAULT_AVATAR_CONFIG } from '../../components/avatar/avatarOptions';
import { Button, LoadingSkeleton, VerificationGateBanner } from '../../components/common/UI';
import { IdentityVerificationPanel } from '../../components/verification/IdentityVerificationPanel';
import { useAuth, useToast } from '../../context/AuthContext';

const STEPS = [
  'Welcome',
  'Personal Info',
  'Category',
  'Identity Verification',
  'Avatar Creation',
  'Skills Selection',
  'Assessments',
  'Portfolio',
  'Professional Bio',
  'Profile Preview',
  'Completion',
];

export const FreelancerOnboardingPage: React.FC = () => {
  const { user, verificationStatus, refreshSession } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: dash, isLoading } = useQuery({
    queryKey: ['freelancer', 'dashboard'],
    queryFn: async () => (await apiRequest<any>('/freelancer/dashboard')).data,
  });
  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await apiRequest<any[]>('/categories')).data,
  });

  const hydratedProfileRef = useRef(false);
  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState('');
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [languagesText, setLanguagesText] = useState('English');
  const [categoryId, setCategoryId] = useState('');
  const [title, setTitle] = useState('');
  const [bio, setBio] = useState('');
  const [startingPrice, setStartingPrice] = useState(150);
  const [experienceYears, setExperienceYears] = useState(1);
  const [skillsText, setSkillsText] = useState('');
  const [avatarConfig, setAvatarConfig] = useState<AvatarConfig>({ ...DEFAULT_AVATAR_CONFIG });

  useEffect(() => {
    if (dash?.profile && !hydratedProfileRef.current) {
      hydratedProfileRef.current = true;
      setStep(Number(dash.profile.onboardingStep || 1));
      setCountry(dash.profile.country || '');
      setCity(dash.profile.city || '');
      setLanguagesText((dash.profile.languages || ['English']).join(', '));
      setCategoryId(dash.profile.categoryId || '');
      setTitle(dash.profile.title || '');
      setBio(dash.profile.bio || '');
      setStartingPrice(Number(dash.profile.startingPrice || 150));
      setExperienceYears(Number(dash.profile.experienceYears || 1));
      setSkillsText((dash.profile.skills || []).join(', '));
    }
    if (user) {
      setFullName((prev) => prev || user.fullName || '');
    }
    if (dash?.avatar?.avatarConfig) {
      setAvatarConfig(dash.avatar.avatarConfig);
    }
  }, [dash, user]);

  const saveProfileMutation = useMutation({
    mutationFn: (payload: any) =>
      apiRequest('/freelancer/profile', {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['freelancer', 'dashboard'] });
      refreshSession();
    },
  });

  const saveAvatarMutation = useMutation({
    mutationFn: (submit: boolean) =>
      apiRequest(submit ? '/avatars/submit' : '/avatars/draft', {
        method: 'POST',
        body: JSON.stringify({ avatarConfig }),
      }),
    onSuccess: (res) => {
      toast(res.message);
      queryClient.invalidateQueries({ queryKey: ['freelancer', 'dashboard'] });
      refreshSession();
    },
  });

  const saveCurrentStep = async (nextStep: number, activate = false) => {
    try {
      await saveProfileMutation.mutateAsync({
        fullName: fullName.trim() || undefined,
        country,
        city,
        languages: languagesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        categoryId,
        title,
        bio,
        startingPrice: Number(startingPrice) || 150,
        experienceYears: Number(experienceYears) || 0,
        skills: skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        onboardingStep: nextStep,
        ...(activate ? { profileActivated: true } : {}),
      });
      setStep(nextStep);
      toast(activate ? 'Profile activated! Welcome to vYou.' : 'Progress saved');
      if (activate) navigate('/freelancer/dashboard');
    } catch (err: any) {
      toast(err.message || 'Could not save progress', 'error');
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout title="Freelancer Onboarding">
        <LoadingSkeleton rows={4} />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Freelancer Onboarding"
      subtitle={`Step ${step} of ${STEPS.length} — ${STEPS[step - 1]}`}
      actions={
        <Button variant="outline" size="sm" onClick={() => saveCurrentStep(step, false)}>
          Save & Continue Later
        </Button>
      }
    >
      <div className="space-y-6">
        <VerificationGateBanner status={dash?.verification?.status || verificationStatus} />

        {/* Progress Stepper */}
        <div className="vyou-card-saas rounded-2xl p-4 overflow-x-auto">
          <div className="flex items-center gap-2 min-w-max">
            {STEPS.map((label, idx) => {
              const sNum = idx + 1;
              const active = sNum === step;
              const done = sNum < step;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setStep(sNum)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#5B4DF0] text-white'
                      : done
                      ? 'bg-[#159B72]/10 text-[#159B72]'
                      : 'bg-[#F7F8FD] text-[#676B84] hover:text-[#13112B]'
                  }`}
                >
                  {done ? <Check className="w-3.5 h-3.5" /> : <span>{sNum}.</span>}
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step Content */}
        <div className="vyou-card-saas rounded-2xl p-6 sm:p-8 space-y-6">
          {step === 1 && (
            <div className="flex flex-col md:flex-row md:items-center gap-8">
              <div className="shrink-0 flex justify-center">
                <AvatarRenderer
                  config={avatarConfig}
                  size={156}
                  roundedClassName="rounded-3xl"
                  interactive
                  mood="wave"
                  alt="Onboarding welcome avatar"
                />
              </div>
              <div className="max-w-2xl space-y-3">
                <h2 className="font-display text-2xl font-bold text-[#13112B]">Welcome to vYou, {user?.fullName}</h2>
                <p className="text-sm text-[#676B84] leading-relaxed">
                  This 11-step onboarding flow walks you through establishing your interactive digital avatar, uploading
                  private CNIC front, CNIC back, and selfie verification photos for admin approval, demonstrating skills
                  through assessments, and publishing your freelancer presence.
                </p>
                <p className="text-xs text-[#5B4DF0] font-semibold">
                  Note: Your profile appears on Explore and selling unlocks once an administrator approves your identity
                  submission in Step 4.
                </p>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="max-w-xl space-y-4">
              <h2 className="font-display text-xl font-bold text-[#13112B]">Personal Information</h2>
              <div>
                <label className="block text-xs font-semibold mb-1">Display Full Name</label>
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8F4] text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Country</label>
                  <input
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="e.g. Pakistan"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8F4] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">City</label>
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Lahore"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8F4] text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Languages (comma-separated)</label>
                <input
                  value={languagesText}
                  onChange={(e) => setLanguagesText(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8F4] text-sm"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="max-w-2xl space-y-4">
              <h2 className="font-display text-xl font-bold text-[#13112B]">Professional Category & Rate</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(categories || []).map((c) => (
                  <button
                    key={c._id}
                    type="button"
                    onClick={() => setCategoryId(c._id)}
                    className={`p-3.5 rounded-xl border text-left cursor-pointer ${
                      categoryId === c._id ? 'border-[#5B4DF0] bg-[#EEEDFF]/60' : 'border-[#E6E8F4]'
                    }`}
                  >
                    <div className="text-sm font-bold text-[#13112B]">{c.name}</div>
                    <div className="text-xs text-[#676B84] mt-0.5 line-clamp-2">{c.description}</div>
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold mb-1">Starting Price ($ USD)</label>
                  <input
                    type="number"
                    min={10}
                    value={startingPrice}
                    onChange={(e) => setStartingPrice(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8F4] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Years of Experience</label>
                  <input
                    type="number"
                    min={0}
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8F4] text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <IdentityVerificationPanel verification={dash?.verification} defaultCountry={country} />
          )}

          {step === 5 && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-[#13112B]">Create Your Digital Avatar</h2>
              <AvatarCreator
                value={avatarConfig}
                status={dash?.avatar?.status || 'Draft'}
                rejectionReason={dash?.avatar?.rejectionReason}
                onChange={setAvatarConfig}
                onSaveDraft={() =>
                  apiRequest('/avatars/draft', { method: 'PUT', body: JSON.stringify({ avatarConfig }) }).then((r) => {
                    toast(r.message);
                    queryClient.invalidateQueries({ queryKey: ['freelancer', 'dashboard'] });
                    refreshSession();
                  })
                }
                onSubmitForApproval={() => saveAvatarMutation.mutate(true)}
                compactMode
              />
            </div>
          )}

          {step === 6 && (
            <div className="max-w-xl space-y-4">
              <h2 className="font-display text-xl font-bold text-[#13112B]">Skills Selection</h2>
              <p className="text-xs text-[#676B84]">List your primary technical and creative skills (comma-separated).</p>
              <input
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                placeholder="e.g. Figma, Design Systems, Wireframing, Accessibility"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8F4] text-sm"
              />
            </div>
          )}

          {step === 7 && (
            <div className="max-w-xl space-y-4">
              <h2 className="font-display text-xl font-bold text-[#13112B]">Skill Assessments</h2>
              <p className="text-sm text-[#676B84]">
                You currently have <strong className="text-[#13112B]">{dash?.badges?.length || 0}</strong> earned badge(s).
                Pass at least one assessment to qualify for Level 1.
              </p>
              <Link
                to="/freelancer/assessments"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#5B4DF0] text-white text-sm font-semibold"
              >
                Open Assessments Center
              </Link>
            </div>
          )}

          {step === 8 && (
            <div className="max-w-xl space-y-4">
              <h2 className="font-display text-xl font-bold text-[#13112B]">Portfolio & Certificates</h2>
              <p className="text-sm text-[#676B84]">
                You currently have <strong className="text-[#13112B]">{dash?.portfolioCount || 0}</strong> portfolio
                entry(s). Upload images (up to 5 MB), PDFs (up to 8 MB), certificates (up to 5 MB), or case study links.
              </p>
              <Link
                to="/freelancer/portfolio"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#5B4DF0] text-white text-sm font-semibold"
              >
                Manage Portfolio
              </Link>
            </div>
          )}

          {step === 9 && (
            <div className="max-w-xl space-y-4">
              <h2 className="font-display text-xl font-bold text-[#13112B]">Professional Title & Bio</h2>
              <div>
                <label className="block text-xs font-semibold mb-1">Headline Title</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Senior UI/UX & Design Systems Architect"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8F4] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Biography</label>
                <textarea
                  rows={5}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Describe your specialty, workflow, and outcomes you deliver for clients..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8F4] text-sm"
                />
              </div>
            </div>
          )}

          {step === 10 && (
            <div className="max-w-2xl space-y-4">
              <h2 className="font-display text-xl font-bold text-[#13112B]">Profile Preview</h2>
              <div className="p-5 rounded-2xl bg-[#F7F8FD] border border-[#E6E8F4] flex items-center gap-4">
                <AvatarRenderer config={avatarConfig} size={80} roundedClassName="rounded-2xl" interactive alt={fullName} />
                <div>
                  <div className="text-lg font-bold text-[#13112B]">{fullName}</div>
                  <div className="text-sm text-[#676B84]">{title || 'Freelancer'}</div>
                  <div className="text-xs text-[#5B4DF0] font-semibold mt-1">
                    Starting at ${startingPrice} · {country || 'Global'}
                  </div>
                </div>
              </div>
              <p className="text-xs text-[#676B84]">{bio || 'No biography entered yet.'}</p>
            </div>
          )}

          {step === 11 && (
            <div className="max-w-xl space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#13112B]">Ready to Activate Your Profile</h2>
              <p className="text-sm text-[#676B84] leading-relaxed">
                Activating your profile completes onboarding. Once an administrator approves your Step 4 CNIC & selfie
                verification, your profile becomes visible on Explore Freelancers and you can publish services and submit
                proposals.
              </p>
              <Button onClick={() => saveCurrentStep(11, true)} disabled={saveProfileMutation.isPending}>
                Activate Profile & Go to Dashboard
              </Button>
            </div>
          )}

          {/* Footer Stepper Controls */}
          <div className="pt-6 border-t border-[#E6E8F4] flex items-center justify-between">
            <Button
              type="button"
              variant="outline"
              disabled={step <= 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </Button>

            {step < STEPS.length ? (
              <Button type="button" onClick={() => saveCurrentStep(step + 1, false)}>
                Save & Next <ChevronRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button type="button" onClick={() => saveCurrentStep(11, true)}>
                Complete & Activate
              </Button>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
