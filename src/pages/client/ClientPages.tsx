import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Briefcase, CheckCircle2, FileText, FolderKanban, Heart, PlusCircle, Users } from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { apiRequest } from '../../services/api';
import { AvatarRenderer } from '../../components/avatar/AvatarRenderer';
import { FreelancerCard } from '../../components/cards/FreelancerCard';
import { Button, EmptyState, LevelIndicator, LoadingSkeleton, RatingSummary, SkillBadgeMark, StatusTag } from '../../components/common/UI';
import { useToast } from '../../context/AuthContext';

export const ClientDashboardPage: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['client', 'dashboard'],
    queryFn: async () => (await apiRequest<any>('/client/dashboard')).data,
  });

  return (
    <DashboardLayout
      title="Client Overview"
      subtitle="Manage published projects, proposals, hired talent, and active deliverables"
      actions={
        <Link
          to="/client/projects/create"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5146E5] hover:bg-[#4035C9] text-white text-xs font-semibold"
        >
          <PlusCircle className="w-4 h-4" /> Post Project
        </Link>
      }
    >
      {isLoading || !data ? (
        <LoadingSkeleton rows={4} />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { label: 'Active Projects', value: data.stats.activeProjects, icon: <Briefcase className="w-4 h-4 text-[#5146E5]" /> },
              { label: 'Published Briefs', value: data.stats.publishedProjects, icon: <FolderKanban className="w-4 h-4 text-[#3478D4]" /> },
              { label: 'Received Proposals', value: data.stats.receivedProposals, icon: <FileText className="w-4 h-4 text-[#E9A23B]" /> },
              { label: 'Hired Freelancers', value: data.stats.hiredFreelancers, icon: <Users className="w-4 h-4 text-[#159B72]" /> },
              { label: 'Completed Projects', value: data.stats.completedProjects, icon: <CheckCircle2 className="w-4 h-4 text-[#159B72]" /> },
            ].map((kpi) => (
              <div key={kpi.label} className="bg-white border border-[#E6E8F4] shadow-[0_10px_30px_-14px_rgba(23,21,47,0.07)] rounded-2xl p-5 space-y-2">
                <div className="flex items-center justify-between text-xs font-medium text-[#73778A]">
                  <span>{kpi.label}</span>
                  {kpi.icon}
                </div>
                <div className="text-2xl font-bold text-[#17152F] font-mono-tabular">{kpi.value}</div>
              </div>
            ))}
          </div>

          <div className="bg-white border border-[#E6E8F4] shadow-[0_10px_30px_-14px_rgba(23,21,47,0.07)] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#17152F]">Recent Activity</h2>
              <Link to="/client/notifications" className="text-xs font-semibold text-[#5146E5]">
                View All
              </Link>
            </div>
            {!data.recentNotifications?.length ? (
              <p className="text-xs text-[#73778A]">No recent activity.</p>
            ) : (
              <div className="divide-y divide-[#E7E9F0]">
                {data.recentNotifications.map((n: any) => (
                  <div key={n._id} className="py-3 flex items-start justify-between gap-4">
                    <div>
                      <div className="text-sm font-semibold text-[#17152F]">{n.title}</div>
                      <div className="text-xs text-[#73778A]">{n.body}</div>
                    </div>
                    <span className="text-[11px] text-[#73778A]">{new Date(n.createdAt).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export const ClientProfilePage: React.FC = () => {
  const { toast } = useToast();
  const { data: profile, isLoading } = useQuery({
    queryKey: ['client', 'profile'],
    queryFn: async () => (await apiRequest<any>('/client/profile')).data,
  });

  const [form, setForm] = useState({
    displayName: '',
    companyName: '',
    description: '',
    country: '',
    city: '',
    industry: '',
    website: '',
    contactPreference: 'Platform Messages',
  });

  useEffect(() => {
    if (profile) {
      setForm({
        displayName: profile.displayName || '',
        companyName: profile.companyName || '',
        description: profile.description || '',
        country: profile.country || '',
        city: profile.city || '',
        industry: profile.industry || '',
        website: profile.website || '',
        contactPreference: profile.contactPreference || 'Platform Messages',
      });
    }
  }, [profile]);

  const saveMutation = useMutation({
    mutationFn: () => apiRequest('/client/profile', { method: 'PUT', body: JSON.stringify(form) }),
    onSuccess: (res) => toast(res.message),
    onError: (err: any) => toast(err.message || 'Save failed', 'error'),
  });

  return (
    <DashboardLayout title="Client Profile" subtitle="Company and hiring identity shown to freelancers">
      {isLoading ? (
        <LoadingSkeleton rows={3} />
      ) : (
        <div className="bg-white border border-[#E6E8F4] shadow-[0_10px_30px_-14px_rgba(23,21,47,0.07)] rounded-2xl p-6 max-w-2xl space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              value={form.displayName}
              onChange={(e) => setForm({ ...form, displayName: e.target.value })}
              placeholder="Your name"
              className="px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
            />
            <input
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              placeholder="Company or studio name"
              className="px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
            />
            <input
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
              placeholder="Country"
              className="px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
            />
            <input
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="City"
              className="px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
            />
            <input
              value={form.industry}
              onChange={(e) => setForm({ ...form, industry: e.target.value })}
              placeholder="Industry"
              className="px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
            />
            <input
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              placeholder="Website URL"
              className="px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
            />
          </div>
          <textarea
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe your organization and typical projects..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
          />
          <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
            Save Client Profile
          </Button>
        </div>
      )}
    </DashboardLayout>
  );
};

export const ClientSavedPage: React.FC = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: saved, isLoading } = useQuery({
    queryKey: ['saved'],
    queryFn: async () => (await apiRequest<any[]>('/saved')).data,
  });

  const toggleMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/saved/${id}`, { method: 'POST' }),
    onSuccess: (res) => {
      toast(res.message);
      queryClient.invalidateQueries({ queryKey: ['saved'] });
    },
  });

  return (
    <DashboardLayout title="Saved Freelancers" subtitle="Bookmarked professionals for upcoming projects">
      {isLoading ? (
        <LoadingSkeleton rows={3} />
      ) : !saved?.length ? (
        <EmptyState
          icon={<Heart className="w-6 h-6" />}
          title="No saved freelancers yet"
          description="Bookmark promising freelancers from Explore Freelancers."
          action={
            <Link to="/client/explore" className="px-4 py-2 rounded-xl bg-[#5146E5] text-white text-xs font-semibold">
              Explore Talent
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {saved.map((f) => (
            <FreelancerCard
              key={f.userId}
              freelancer={{ ...f, saved: true, reviewCount: 0, skills: [], availability: 'Available', categoryName: '' }}
              showSaveButton
              onToggleSave={(id) => toggleMutation.mutate(id)}
            />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export const ClientCreateProjectPage: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await apiRequest<any[]>('/categories')).data,
  });

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('UI/UX Design');
  const [description, setDescription] = useState('');
  const [skillsText, setSkillsText] = useState('Figma, Design Systems');
  const [budgetType, setBudgetType] = useState<'Fixed' | 'Hourly'>('Fixed');
  const [minBudget, setMinBudget] = useState(500);
  const [maxBudget, setMaxBudget] = useState(1200);
  const [deadline, setDeadline] = useState('2026-12-30');
  const [experienceLevel, setExperienceLevel] = useState('Intermediate');

  const createMutation = useMutation({
    mutationFn: () =>
      apiRequest('/projects', {
        method: 'POST',
        body: JSON.stringify({
          title,
          category,
          description,
          requiredSkills: skillsText.split(',').map((s) => s.trim()).filter(Boolean),
          budgetType,
          minBudget: Number(minBudget),
          maxBudget: Number(maxBudget),
          deadline,
          experienceLevel,
          status: 'Published',
        }),
      }),
    onSuccess: () => {
      toast('Project published!');
      navigate('/client/projects');
    },
    onError: (err: any) => toast(err.message || 'Validation failed', 'error'),
  });

  return (
    <DashboardLayout title="Post a Project" subtitle="Publish a clear project brief to receive structured freelancer proposals">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          createMutation.mutate();
        }}
        className="bg-white border border-[#E6E8F4] shadow-[0_10px_30px_-14px_rgba(23,21,47,0.07)] rounded-2xl p-6 max-w-2xl space-y-4"
      >
        <div>
          <label className="block text-xs font-semibold mb-1">Project Title</label>
          <input
            required
            minLength={6}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Build Responsive React Marketing Site"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm bg-white"
            >
              {(categories || []).map((c) => (
                <option key={c._id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Budget Type</label>
            <select
              value={budgetType}
              onChange={(e) => setBudgetType(e.target.value as any)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm bg-white"
            >
              <option value="Fixed">Fixed Price</option>
              <option value="Hourly">Hourly Rate</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Min Budget ($ USD)</label>
            <input
              type="number"
              min={10}
              value={minBudget}
              onChange={(e) => setMinBudget(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Max Budget ($ USD)</label>
            <input
              type="number"
              min={10}
              value={maxBudget}
              onChange={(e) => setMaxBudget(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Target Deadline</label>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Experience Level</label>
            <select
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm bg-white"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Expert">Expert</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Required Skills (comma-separated)</label>
          <input
            required
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Project Scope & Deliverables</label>
          <textarea
            required
            minLength={20}
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe goals, deliverables, and acceptance criteria..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
          />
        </div>
        <Button type="submit" disabled={createMutation.isPending}>
          {createMutation.isPending ? 'Publishing...' : 'Publish Project'}
        </Button>
      </form>
    </DashboardLayout>
  );
};

export const ClientProjectsPage: React.FC = () => {
  const { data: projects, isLoading } = useQuery({
    queryKey: ['client', 'projects'],
    queryFn: async () => (await apiRequest<any[]>('/projects/mine')).data,
  });

  return (
    <DashboardLayout
      title="My Projects"
      subtitle="Published briefs and active project timelines"
      actions={
        <Link to="/client/projects/create" className="px-4 py-2 rounded-xl bg-[#5146E5] text-white text-xs font-semibold">
          Post New Project
        </Link>
      }
    >
      {isLoading ? (
        <LoadingSkeleton rows={3} />
      ) : !projects?.length ? (
        <EmptyState title="No projects yet" description="Publish your first project brief to receive proposals." />
      ) : (
        <div className="space-y-4">
          {projects.map((p) => (
            <div key={p._id} className="bg-white border border-[#E6E8F4] shadow-[0_10px_30px_-14px_rgba(23,21,47,0.07)] rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1 max-w-2xl">
                <div className="flex items-center gap-2">
                  <StatusTag status={p.status} />
                  <span className="text-xs text-[#73778A]">{p.category}</span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#17152F]">{p.title}</h3>
                <p className="text-xs text-[#73778A] line-clamp-2">{p.description}</p>
              </div>
              <div className="text-right space-y-1">
                <div className="text-sm font-bold text-[#17152F] font-mono-tabular">
                  ${p.minBudget} – ${p.maxBudget}
                </div>
                <div className="text-xs text-[#5146E5] font-semibold">{p.proposalCount} proposals</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export const ClientProposalsPage: React.FC = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: proposals, isLoading } = useQuery({
    queryKey: ['client', 'proposals'],
    queryFn: async () => (await apiRequest<any[]>('/client/proposals')).data,
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiRequest(`/proposals/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    onSuccess: (res) => {
      toast(res.message);
      queryClient.invalidateQueries({ queryKey: ['client', 'proposals'] });
    },
  });

  const acceptMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/proposals/${id}/accept`, { method: 'POST' }),
    onSuccess: (res) => {
      toast(res.message);
      queryClient.invalidateQueries({ queryKey: ['client', 'proposals'] });
      queryClient.invalidateQueries({ queryKey: ['contracts'] });
    },
    onError: (err: any) => toast(err.message || 'Could not accept proposal', 'error'),
  });

  return (
    <DashboardLayout title="Compare Proposals" subtitle="Review freelancer avatars, badges, portfolios, rates, and hire directly">
      {isLoading ? (
        <LoadingSkeleton rows={3} />
      ) : !proposals?.length ? (
        <EmptyState title="No proposals received yet" description="Once freelancers apply to your published briefs, compare them here." />
      ) : (
        <div className="space-y-4">
          {proposals.map((pr) => (
            <div key={pr._id} className="bg-white border border-[#E6E8F4] shadow-[0_10px_30px_-14px_rgba(23,21,47,0.07)] rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <AvatarRenderer
                    config={pr.freelancer?.avatarConfig}
                    size={64}
                    roundedClassName="rounded-2xl"
                    alt={pr.freelancer?.fullName || 'Freelancer'}
                  />
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link
                        to={`/freelancer/${pr.freelancer?.username}`}
                        className="font-display text-base font-bold text-[#17152F] hover:text-[#5146E5]"
                      >
                        {pr.freelancer?.fullName}
                      </Link>
                      <StatusTag status={pr.status} />
                    </div>
                    <p className="text-xs text-[#73778A]">{pr.freelancer?.title}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <LevelIndicator level={pr.freelancer?.level || 0} levelName={pr.freelancer?.levelName || 'Unranked'} />
                      <RatingSummary rating={pr.freelancer?.rating || 0} />
                      <span className="text-xs text-[#73778A]">{pr.freelancer?.portfolioCount || 0} portfolio items</span>
                    </div>
                  </div>
                </div>

                <div className="text-right font-mono-tabular">
                  <div className="text-lg font-bold text-[#17152F]">${pr.proposedPrice}</div>
                  <div className="text-xs text-[#73778A]">{pr.deliveryDays} days delivery</div>
                </div>
              </div>

              {pr.freelancer?.skillBadges?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {pr.freelancer.skillBadges.map((b: any) => (
                    <SkillBadgeMark key={b._id} name={b.name.split(' — ')[0]} tier={b.tier} />
                  ))}
                </div>
              )}

              <div className="p-4 rounded-xl bg-[#F8F9FC] border border-[#E7E9F0] space-y-1">
                <div className="text-xs font-semibold text-[#5146E5]">Project: {pr.project?.title}</div>
                <p className="text-sm text-[#17152F] leading-relaxed">{pr.coverLetter}</p>
              </div>

              {['Submitted', 'Under Review', 'Shortlisted'].includes(pr.status) && (
                <div className="flex flex-wrap gap-2.5 justify-end">
                  <Button size="sm" variant="outline" onClick={() => statusMutation.mutate({ id: pr._id, status: 'Shortlisted' })}>
                    Shortlist
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => statusMutation.mutate({ id: pr._id, status: 'Rejected' })}>
                    Decline
                  </Button>
                  <Button size="sm" onClick={() => acceptMutation.mutate(pr._id)} disabled={acceptMutation.isPending}>
                    Accept & Hire
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export const ClientHiredPage: React.FC = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [revisionContractId, setRevisionContractId] = useState<string | null>(null);
  const [revisionFeedback, setRevisionFeedback] = useState('');
  const [reviewContract, setReviewContract] = useState<any>(null);
  const [reviewScores, setReviewScores] = useState({
    workQuality: 5,
    communication: 5,
    timelyDelivery: 5,
    professionalism: 5,
    comment: '',
  });

  const { data: contracts, isLoading } = useQuery({
    queryKey: ['contracts'],
    queryFn: async () => (await apiRequest<any[]>('/contracts')).data,
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest(`/contracts/${id}/approve`, { method: 'POST', body: JSON.stringify({ feedback: 'Approved and completed.' }) }),
    onSuccess: (res) => {
      toast(res.message);
      queryClient.invalidateQueries({ queryKey: ['contracts'] });
      queryClient.invalidateQueries({ queryKey: ['client', 'dashboard'] });
    },
    onError: (err: any) => toast(err.message || 'Approval failed', 'error'),
  });

  const revisionMutation = useMutation({
    mutationFn: () =>
      apiRequest(`/contracts/${revisionContractId}/revision`, {
        method: 'POST',
        body: JSON.stringify({ feedback: revisionFeedback }),
      }),
    onSuccess: (res) => {
      toast(res.message);
      setRevisionContractId(null);
      setRevisionFeedback('');
      queryClient.invalidateQueries({ queryKey: ['contracts'] });
    },
    onError: (err: any) => toast(err.message || 'Could not request revision', 'error'),
  });

  const reviewMutation = useMutation({
    mutationFn: () =>
      apiRequest('/reviews', {
        method: 'POST',
        body: JSON.stringify({ contractId: reviewContract._id, ...reviewScores }),
      }),
    onSuccess: () => {
      toast('Review published!');
      setReviewContract(null);
      queryClient.invalidateQueries({ queryKey: ['contracts'] });
    },
    onError: (err: any) => toast(err.message || 'Review failed', 'error'),
  });

  return (
    <DashboardLayout title="Hired Freelancers & Workspaces" subtitle="Inspect deliverables, approve completion, request revisions, and write reviews">
      {isLoading ? (
        <LoadingSkeleton rows={3} />
      ) : !contracts?.length ? (
        <EmptyState title="No active hires yet" description="Accept a freelancer proposal to open a project workspace." />
      ) : (
        <div className="space-y-4">
          {contracts.map((c) => (
            <div key={c._id} className="bg-white border border-[#E6E8F4] shadow-[0_10px_30px_-14px_rgba(23,21,47,0.07)] rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <AvatarRenderer
                    config={c.freelancer?.avatarConfig}
                    size={56}
                    roundedClassName="rounded-xl"
                    alt={c.freelancer?.fullName || 'Freelancer'}
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-base font-bold text-[#17152F]">{c.project?.title}</h3>
                      <StatusTag status={c.status} />
                    </div>
                    <p className="text-xs text-[#73778A]">Freelancer: {c.freelancer?.fullName}</p>
                  </div>
                </div>
                <div className="text-right font-mono-tabular">
                  <div className="text-base font-bold text-[#17152F]">${c.agreedPrice}</div>
                  <div className="text-xs text-[#73778A]">{c.deliveryDays} days</div>
                </div>
              </div>

              {c.deliverables?.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[#E7E9F0]">
                  <div className="text-xs font-bold text-[#17152F]">Submitted Deliverables</div>
                  {c.deliverables.map((d: any) => (
                    <div key={d._id} className="p-3.5 rounded-xl bg-[#F8F9FC] border border-[#E7E9F0] text-xs space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#17152F]">{d.summary}</span>
                        <StatusTag status={d.status} />
                      </div>
                      {d.externalLink && (
                        <a href={d.externalLink} target="_blank" rel="noreferrer" className="text-[#5146E5] underline block">
                          {d.externalLink}
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap gap-2.5">
                {c.status === 'Submitted' && (
                  <>
                    <Button size="sm" onClick={() => approveMutation.mutate(c._id)} disabled={approveMutation.isPending}>
                      Approve & Complete Project
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setRevisionContractId(c._id)}>
                      Request Revision
                    </Button>
                  </>
                )}
                {c.status === 'Completed' && !c.hasReviewed && (
                  <Button size="sm" variant="secondary" onClick={() => setReviewContract(c)}>
                    Leave Freelancer Review
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {revisionContractId && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#E7E9F0] max-w-md w-full p-6 space-y-4">
            <h3 className="font-display text-base font-bold text-[#17152F]">Request Deliverable Revision</h3>
            <textarea
              rows={3}
              value={revisionFeedback}
              onChange={(e) => setRevisionFeedback(e.target.value)}
              placeholder="Explain what needs updating..."
              className="w-full px-3 py-2 rounded-xl border border-[#E7E9F0] text-sm"
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setRevisionContractId(null)}>
                Cancel
              </Button>
              <Button onClick={() => revisionMutation.mutate()} disabled={revisionMutation.isPending}>
                Send Revision Request
              </Button>
            </div>
          </div>
        </div>
      )}

      {reviewContract && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#E7E9F0] max-w-md w-full p-6 space-y-4">
            <h3 className="font-display text-base font-bold text-[#17152F]">Review Freelancer</h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              {(['workQuality', 'communication', 'timelyDelivery', 'professionalism'] as const).map((field) => (
                <div key={field}>
                  <label className="block font-semibold capitalize mb-1">{field}</label>
                  <select
                    value={reviewScores[field]}
                    onChange={(e) => setReviewScores({ ...reviewScores, [field]: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#E7E9F0] bg-white"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} Stars
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
            <textarea
              rows={3}
              value={reviewScores.comment}
              onChange={(e) => setReviewScores({ ...reviewScores, comment: e.target.value })}
              placeholder="Share feedback on quality and timeliness..."
              className="w-full px-3 py-2 rounded-xl border border-[#E7E9F0] text-sm"
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setReviewContract(null)}>
                Cancel
              </Button>
              <Button onClick={() => reviewMutation.mutate()} disabled={reviewMutation.isPending}>
                Publish Review
              </Button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};
