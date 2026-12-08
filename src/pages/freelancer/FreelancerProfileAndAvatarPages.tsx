import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Award, CheckCircle2, TrendingUp } from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { AvatarCreator } from '../../components/avatar/AvatarCreator';
import { AvatarConfig, DEFAULT_AVATAR_CONFIG } from '../../components/avatar/avatarOptions';
import { apiRequest } from '../../services/api';
import { useAuth, useToast } from '../../context/AuthContext';
import { Button, LoadingSkeleton, SkillBadgeMark, VerificationGateBanner } from '../../components/common/UI';
import { IdentityVerificationPanel } from '../../components/verification/IdentityVerificationPanel';

export const FreelancerAvatarPage: React.FC = () => {
  const { user, refreshSession } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: avatarData, isLoading } = useQuery({
    queryKey: ['avatar', 'me'],
    queryFn: async () => (await apiRequest<any>('/avatars/me')).data,
  });

  const [config, setConfig] = useState<AvatarConfig>({ ...DEFAULT_AVATAR_CONFIG });

  useEffect(() => {
    if (avatarData?.avatarConfig) {
      setConfig(avatarData.avatarConfig);
    }
  }, [avatarData]);

  const draftMutation = useMutation({
    mutationFn: (avatarConfig: AvatarConfig) =>
      apiRequest('/avatars/draft', { method: 'PUT', body: JSON.stringify({ avatarConfig }) }),
    onSuccess: (res) => {
      toast(res.message);
      queryClient.invalidateQueries({ queryKey: ['avatar', 'me'] });
      refreshSession();
    },
    onError: (err: any) => toast(err.message || 'Failed to save draft', 'error'),
  });

  const submitMutation = useMutation({
    mutationFn: (avatarConfig: AvatarConfig) =>
      apiRequest('/avatars/submit', { method: 'POST', body: JSON.stringify({ avatarConfig }) }),
    onSuccess: (res) => {
      toast(res.message);
      queryClient.invalidateQueries({ queryKey: ['avatar', 'me'] });
      refreshSession();
    },
    onError: (err: any) => toast(err.message || 'Failed to submit avatar', 'error'),
  });

  return (
    <DashboardLayout title="My Avatar Studio" subtitle="Customize your original SVG identity and submit for approval">
      {isLoading ? (
        <LoadingSkeleton rows={3} />
      ) : (
        <AvatarCreator
          value={config}
          status={avatarData?.status || 'Draft'}
          rejectionReason={avatarData?.rejectionReason}
          saving={draftMutation.isPending}
          submitting={submitMutation.isPending}
          onChange={setConfig}
          onSaveDraft={(c) => draftMutation.mutate(c)}
          onSubmitForApproval={(c) => submitMutation.mutate(c)}
          onPreviewProfile={() => navigate(`/freelancer/${user?.username}`)}
        />
      )}
    </DashboardLayout>
  );
};

export const FreelancerProfilePage: React.FC = () => {
  const { user, verificationStatus, refreshSession } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: dash, isLoading } = useQuery({
    queryKey: ['freelancer', 'dashboard'],
    queryFn: async () => (await apiRequest<any>('/freelancer/dashboard')).data,
  });
  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await apiRequest<any[]>('/categories')).data,
  });

  const [form, setForm] = useState({
    fullName: '',
    title: '',
    bio: '',
    country: '',
    city: '',
    industry: '',
    categoryId: '',
    startingPrice: 150,
    experienceYears: 1,
    availability: 'Available',
    languages: 'English',
    skills: '',
    website: '',
  });

  useEffect(() => {
    if (dash?.profile && user) {
      setForm({
        fullName: user.fullName || '',
        title: dash.profile.title || '',
        bio: dash.profile.bio || '',
        country: dash.profile.country || '',
        city: dash.profile.city || '',
        industry: dash.profile.industry || '',
        categoryId: dash.profile.categoryId || '',
        startingPrice: Number(dash.profile.startingPrice || 150),
        experienceYears: Number(dash.profile.experienceYears || 0),
        availability: dash.profile.availability || 'Available',
        languages: (dash.profile.languages || ['English']).join(', '),
        skills: (dash.profile.skills || []).join(', '),
        website: dash.profile.socialLinks?.website || '',
      });
    }
  }, [dash, user]);

  const saveMutation = useMutation({
    mutationFn: () =>
      apiRequest('/freelancer/profile', {
        method: 'PUT',
        body: JSON.stringify({
          fullName: form.fullName,
          title: form.title,
          bio: form.bio,
          country: form.country,
          city: form.city,
          industry: form.industry,
          categoryId: form.categoryId,
          startingPrice: Number(form.startingPrice),
          experienceYears: Number(form.experienceYears),
          availability: form.availability,
          languages: form.languages.split(',').map((s) => s.trim()).filter(Boolean),
          skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
          socialLinks: { website: form.website },
          profileActivated: true,
        }),
      }),
    onSuccess: () => {
      toast('Profile saved');
      queryClient.invalidateQueries({ queryKey: ['freelancer', 'dashboard'] });
      refreshSession();
    },
    onError: (err: any) => toast(err.message || 'Save failed', 'error'),
  });

  return (
    <DashboardLayout title="My Profile" subtitle="Manage your public freelancer profile and private CNIC verification">
      {isLoading ? (
        <LoadingSkeleton rows={4} />
      ) : (
        <div className="space-y-6">
          <VerificationGateBanner status={dash?.verification?.status || verificationStatus} />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 vyou-card-saas rounded-2xl p-6 space-y-4 h-fit">
              <h2 className="font-display text-lg font-bold text-[#13112B]">Professional Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Full Name</label>
                  <input
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E6E8F4] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Professional Title</label>
                  <input
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E6E8F4] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Category</label>
                  <select
                    value={form.categoryId}
                    onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E6E8F4] text-sm bg-white"
                  >
                    <option value="">Select Category</option>
                    {(categories || []).map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Availability</label>
                  <select
                    value={form.availability}
                    onChange={(e) => setForm({ ...form, availability: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E6E8F4] text-sm bg-white"
                  >
                    <option value="Available">Available</option>
                    <option value="Limited">Limited</option>
                    <option value="Unavailable">Unavailable</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Country</label>
                  <input
                    value={form.country}
                    onChange={(e) => setForm({ ...form, country: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E6E8F4] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">City</label>
                  <input
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E6E8F4] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Starting Price ($)</label>
                  <input
                    type="number"
                    value={form.startingPrice}
                    onChange={(e) => setForm({ ...form, startingPrice: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E6E8F4] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Experience (Years)</label>
                  <input
                    type="number"
                    value={form.experienceYears}
                    onChange={(e) => setForm({ ...form, experienceYears: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E6E8F4] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Skills (comma-separated)</label>
                <input
                  value={form.skills}
                  onChange={(e) => setForm({ ...form, skills: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E6E8F4] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Biography</label>
                <textarea
                  rows={4}
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E6E8F4] text-sm"
                />
              </div>

              <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
                {saveMutation.isPending ? 'Saving...' : 'Save Profile Changes'}
              </Button>
            </div>

            <div className="lg:col-span-5 vyou-card-saas rounded-2xl p-6 h-fit">
              <IdentityVerificationPanel
                verification={dash?.verification}
                defaultCountry={form.country}
                compact
              />
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export const FreelancerSkillsPage: React.FC = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: dash } = useQuery({
    queryKey: ['freelancer', 'dashboard'],
    queryFn: async () => (await apiRequest<any>('/freelancer/dashboard')).data,
  });
  const { data: allSkills } = useQuery({
    queryKey: ['skills'],
    queryFn: async () => (await apiRequest<any[]>('/skills')).data,
  });
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    if (dash?.profile?.skills) setSelected(dash.profile.skills);
  }, [dash]);

  const toggleSkill = (name: string) => {
    setSelected((prev) => (prev.includes(name) ? prev.filter((s) => s !== name) : [...prev, name]));
  };

  const saveMutation = useMutation({
    mutationFn: () =>
      apiRequest('/freelancer/profile', {
        method: 'PUT',
        body: JSON.stringify({ skills: selected }),
      }),
    onSuccess: () => {
      toast('Skills updated');
      queryClient.invalidateQueries({ queryKey: ['freelancer', 'dashboard'] });
    },
  });

  return (
    <DashboardLayout title="My Skills" subtitle="Select skills featured on your profile and matched in discovery">
      <div className="vyou-card-saas rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap gap-2">
          {(allSkills || []).map((sk) => {
            const active = selected.includes(sk.name);
            return (
              <button
                key={sk._id}
                type="button"
                onClick={() => toggleSkill(sk.name)}
                className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                  active ? 'bg-[#5B4DF0] text-white border-[#5B4DF0]' : 'border-[#E6E8F4] text-[#13112B] hover:bg-[#F7F8FD]'
                }`}
              >
                {sk.name}
              </button>
            );
          })}
        </div>
        <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
          Save Selected Skills ({selected.length})
        </Button>
      </div>
    </DashboardLayout>
  );
};

export const FreelancerBadgesPage: React.FC = () => {
  const { data: badges, isLoading } = useQuery({
    queryKey: ['badges', 'me'],
    queryFn: async () => (await apiRequest<any[]>('/badges/me')).data,
  });

  return (
    <DashboardLayout title="My Skill Badges" subtitle="Platform-verified badges earned from skill assessments">
      {isLoading ? (
        <LoadingSkeleton rows={3} />
      ) : (
        <div className="vyou-card-saas rounded-2xl p-6 space-y-4">
          {!badges?.length ? (
            <div className="space-y-3">
              <p className="text-sm text-[#676B84]">No skill badges earned yet. Pass an assessment with 60%+ score.</p>
              <Link to="/freelancer/assessments" className="inline-block px-4 py-2 rounded-xl bg-[#5B4DF0] text-white text-xs font-semibold">
                Browse Assessments
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {badges.map((b) => (
                <div key={b._id} className="p-4 rounded-xl bg-[#F7F8FD] border border-[#E6E8F4] flex items-center justify-between">
                  <div className="space-y-1">
                    <SkillBadgeMark name={b.name.split(' — ')[0]} tier={b.tier} />
                    <div className="text-xs text-[#676B84] pt-1">
                      Awarded {new Date(b.awardedAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="text-lg font-bold font-mono-tabular text-[#13112B]">{b.scorePercentage}%</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
};

export const FreelancerLevelPage: React.FC = () => {
  const { data: dash, isLoading } = useQuery({
    queryKey: ['freelancer', 'dashboard'],
    queryFn: async () => (await apiRequest<any>('/freelancer/dashboard')).data,
  });

  return (
    <DashboardLayout title="My Reputation Level" subtitle="Marketplace experience tier calculated from approved projects & ratings">
      {isLoading || !dash ? (
        <LoadingSkeleton rows={3} />
      ) : (
        <div className="space-y-6">
          <div className="vyou-card-saas rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-[#EEEDFF] text-[#5B4DF0] flex items-center justify-center">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-[#13112B]">
                  {dash.levelEvaluation?.currentLevel > 0
                    ? `Level ${dash.levelEvaluation.currentLevel} — ${dash.levelEvaluation.levelName}`
                    : 'Unranked (Working toward Level 1)'}
                </h2>
                <p className="text-xs text-[#676B84] tabular-nums">
                  {dash.levelEvaluation?.completedProjects || 0} completed client-approved projects ·{' '}
                  {dash.levelEvaluation?.averageRating > 0 ? `${dash.levelEvaluation.averageRating.toFixed(1)} rating` : 'No ratings yet'}
                </p>
              </div>
            </div>

            {dash.levelEvaluation?.remainingRequirements?.length > 0 && (
              <div className="p-4 rounded-xl bg-[#F7F8FD] border border-[#E6E8F4] space-y-1.5">
                <div className="text-xs font-bold text-[#13112B]">Remaining requirements for next level:</div>
                {dash.levelEvaluation.remainingRequirements.map((r: string) => (
                  <div key={r} className="text-xs text-[#676B84] flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#5B4DF0]" /> {r}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="vyou-card-saas rounded-2xl p-6 space-y-4">
            <h3 className="font-display text-base font-bold text-[#13112B] flex items-center gap-2">
              <Award className="w-4 h-4 text-[#5B4DF0]" /> All Level Thresholds
            </h3>
            <div className="divide-y divide-[#E6E8F4]">
              {(dash.levels || []).map((lvl: any) => (
                <div key={lvl.level} className="py-3 flex items-center justify-between gap-4 text-sm">
                  <div>
                    <span className="font-bold text-[#5B4DF0] mr-2">Level {lvl.level}</span>
                    <span className="font-semibold text-[#13112B]">{lvl.name}</span>
                    <p className="text-xs text-[#676B84]">{lvl.description}</p>
                  </div>
                  <div className="text-right text-xs font-mono-tabular text-[#676B84] shrink-0">
                    {lvl.level === 1 ? 'Eligibility' : `${lvl.minProjects}+ projects · ${lvl.minRating.toFixed(1)}+`}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};
