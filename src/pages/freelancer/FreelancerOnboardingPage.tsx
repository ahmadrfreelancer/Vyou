import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { apiRequest } from '../../services/api';
import { AvatarCreator } from '../../components/avatar/AvatarCreator';
import { AvatarRenderer } from '../../components/avatar/AvatarRenderer';
import { AvatarConfig, DEFAULT_AVATAR_CONFIG } from '../../components/avatar/avatarOptions';
import { Button, LoadingSkeleton, StatusTag } from '../../components/common/UI';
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
  const { user, refreshSession } = useAuth();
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

  // Identity fields
  const [legalName, setLegalName] = useState('');
  const [docCountry, setDocCountry] = useState('');
  const [docType, setDocType] = useState<'Passport' | 'National ID' | 'Driver License'>('Passport');
  const [docRef, setDocRef] = useState('');

  useEffect(() => {
    if (dash?.profile) {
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
      setFullName(user.fullName || '');
      setLegalName(user.fullName || '');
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

  const submitVerificationMutation = useMutation({
    mutationFn: () =>
      apiRequest('/verification/submit', {
        method: 'POST',
        body: JSON.stringify({
          legalName,
          country: docCountry || country || 'United States',
          documentType: docType,
          documentReference: docRef,
        }),
      }),
    onSuccess: (res) => {
      toast(res.message);
      queryClient.invalidateQueries({ queryKey: ['freelancer', 'dashboard'] });
    },
    onError: (err: any) => toast(err.message || 'Verification failed', 'error'),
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
        {/* Progress Stepper */}
        <div className="bg-white border border-[#E7E9F0] rounded-2xl p-4 overflow-x-auto">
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
                      ? 'bg-[#5146E5] text-white'
                      : done
                      ? 'bg-[#159B72]/10 text-[#159B72]'
                      : 'bg-[#F8F9FC] text-[#73778A] hover:text-[#17152F]'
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
        <div className="bg-white border border-[#E7E9F0] rounded-2xl p-6 sm:p-8 space-y-6">
          {step === 1 && (
            <div className="max-w-2xl space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#17152F]">Welcome to vYou, {user?.fullName}</h2>
              <p className="text-sm text-[#73778A] leading-relaxed">
                This 11-step guide helps you establish your digital avatar, verify your identity privately, demonstrate
                skills through assessments, and publish your freelancer presence. You can save progress anytime and
                return later.
              </p>
            </div>
          )}

          {step === 2 && (
            <div className="max-w-xl space-y-4">
              <h2 className="font-display text-xl font-bold text-[#17152F]">Personal Information</h2>
              <div>
                <label className="block text-xs font-semibold mb-1">Display Full Name</label>
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Country</label>
                  <input
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="e.g. Germany"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">City</label>
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Berlin"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Languages (comma-separated)</label>
                <input
                  value={languagesText}
                  onChange={(e) => setLanguagesText(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="max-w-2xl space-y-4">
              <h2 className="font-display text-xl font-bold text-[#17152F]">Professional Category & Rate</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(categories || []).map((c) => (
                  <button
                    key={c._id}
                    type="button"
                    onClick={() => setCategoryId(c._id)}
                    className={`p-3.5 rounded-xl border text-left cursor-pointer ${
                      categoryId === c._id ? 'border-[#5146E5] bg-[#EEEDFF]/60' : 'border-[#E7E9F0]'
                    }`}
                  >
                    <div className="text-sm font-bold text-[#17152F]">{c.name}</div>
                    <div className="text-xs text-[#73778A] mt-0.5 line-clamp-2">{c.description}</div>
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
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Years of Experience</label>
                  <input
                    type="number"
                    min={0}
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="max-w-xl space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-[#17152F]">Identity Verification (Private)</h2>
                <StatusTag status={dash?.verification?.status || 'Not Submitted'} />
              </div>
              <p className="text-xs text-[#73778A]">
                Identity submissions are reviewed privately by platform administrators and are never exposed on public
                profiles.
              </p>
              <div>
                <label className="block text-xs font-semibold mb-1">Legal Full Name</label>
                <input
                  value={legalName}
                  onChange={(e) => setLegalName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Issuing Country</label>
                  <input
                    value={docCountry}
                    onChange={(e) => setDocCountry(e.target.value)}
                    placeholder={country || 'Country'}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Document Type</label>
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm bg-white"
                  >
                    <option value="Passport">Passport</option>
                    <option value="National ID">National ID</option>
                    <option value="Driver License">Driver License</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Document Reference / Submission ID</label>
                <input
                  value={docRef}
                  onChange={(e) => setDocRef(e.target.value)}
                  placeholder="Enter ID reference number"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
                />
              </div>
              <Button
                type="button"
                variant="secondary"
                onClick={() => submitVerificationMutation.mutate()}
                disabled={submitVerificationMutation.isPending}
              >
                {submitVerificationMutation.isPending ? 'Submitting...' : 'Submit Identity for Review'}
              </Button>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-[#17152F]">Create Your Digital Avatar</h2>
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
              <h2 className="font-display text-xl font-bold text-[#17152F]">Skills Selection</h2>
              <p className="text-xs text-[#73778A]">List your primary technical and creative skills (comma-separated).</p>
              <input
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                placeholder="e.g. Figma, Design Systems, Wireframing, Accessibility"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
              />
            </div>
          )}

          {step === 7 && (
            <div className="max-w-xl space-y-4">
              <h2 className="font-display text-xl font-bold text-[#17152F]">Skill Assessments</h2>
              <p className="text-sm text-[#73778A]">
                You currently have <strong className="text-[#17152F]">{dash?.badges?.length || 0}</strong> earned badge(s).
                Pass at least one assessment to qualify for Level 1.
              </p>
              <Link
                to="/freelancer/assessments"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#5146E5] text-white text-sm font-semibold"
              >
                Open Assessments Center
              </Link>
            </div>
          )}

          {step === 8 && (
            <div className="max-w-xl space-y-4">
              <h2 className="font-display text-xl font-bold text-[#17152F]">Portfolio</h2>
              <p className="text-sm text-[#73778A]">
                You currently have <strong className="text-[#17152F]">{dash?.portfolioCount || 0}</strong> portfolio
                entry(s). Upload images, PDFs, or case study links.
              </p>
              <Link
                to="/freelancer/portfolio"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#5146E5] text-white text-sm font-semibold"
              >
                Manage Portfolio
              </Link>
            </div>
          )}

          {step === 9 && (
            <div className="max-w-xl space-y-4">
              <h2 className="font-display text-xl font-bold text-[#17152F]">Professional Title & Bio</h2>
              <div>
                <label className="block text-xs font-semibold mb-1">Headline Title</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Senior UI/UX & Design Systems Architect"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Biography</label>
                <textarea
                  rows={5}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Describe your specialty, workflow, and outcomes you deliver for clients..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
                />
              </div>
            </div>
          )}

          {step === 10 && (
            <div className="max-w-2xl space-y-4">
              <h2 className="font-display text-xl font-bold text-[#17152F]">Profile Preview</h2>
              <div className="p-5 rounded-2xl bg-[#F8F9FC] border border-[#E7E9F0] flex items-center gap-4">
                <AvatarRenderer config={avatarConfig} size={80} roundedClassName="rounded-2xl" alt={fullName} />
                <div>
                  <div className="text-lg font-bold text-[#17152F]">{fullName}</div>
                  <div className="text-sm text-[#73778A]">{title || 'Freelancer'}</div>
                  <div className="text-xs text-[#5146E5] font-semibold mt-1">
                    Starting at ${startingPrice} · {country || 'Global'}
                  </div>
                </div>
              </div>
              <p className="text-xs text-[#73778A]">{bio || 'No biography entered yet.'}</p>
            </div>
          )}

          {step === 11 && (
            <div className="max-w-xl space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#17152F]">Ready to Activate Your Profile</h2>
              <p className="text-sm text-[#73778A] leading-relaxed">
                Activating your profile makes you discoverable in the Explore Freelancers directory so clients can view
                your avatar, portfolio, services, and verified badges.
              </p>
              <Button onClick={() => saveCurrentStep(11, true)} disabled={saveProfileMutation.isPending}>
                Activate Profile & Go to Dashboard
              </Button>
            </div>
          )}

          {/* Footer Stepper Controls */}
          <div className="pt-6 border-t border-[#E7E9F0] flex items-center justify-between">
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
