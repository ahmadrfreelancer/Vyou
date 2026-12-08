import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Eye, ImageOff, ShieldCheck, X } from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { apiRequest } from '../../services/api';
import { AvatarRenderer } from '../../components/avatar/AvatarRenderer';
import { Button, LoadingSkeleton, StatusTag } from '../../components/common/UI';
import { useToast } from '../../context/AuthContext';

export const AdminOverviewPage: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'overview'],
    queryFn: async () => (await apiRequest<any>('/admin/overview')).data,
  });

  return (
    <DashboardLayout title="Admin Console" subtitle="Platform metrics, moderation queues, and configuration">
      {isLoading || !data ? (
        <LoadingSkeleton rows={4} />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Users', value: data.usersTotal, sub: `${data.freelancersCount} freelancers · ${data.clientsCount} clients`, link: '/admin/users' },
              { label: 'Pending Avatars', value: data.pendingAvatars, sub: 'Awaiting approval', link: '/admin/avatars' },
              { label: 'Pending Verifications', value: data.pendingVerifications, sub: 'CNIC + selfie submissions', link: '/admin/verification' },
              { label: 'Open Reports', value: data.openReports, sub: 'Moderation queue', link: '/admin/reviews' },
              { label: 'Published Projects', value: data.publishedProjects, sub: `${data.totalProposals} proposals`, link: '/admin/projects' },
              { label: 'Active Contracts', value: data.activeContracts, sub: `${data.completedContracts} completed`, link: '/admin/projects' },
              { label: 'Assessment Attempts', value: data.totalAttempts, sub: `${data.totalBadges} badges awarded`, link: '/admin/assessments' },
              { label: 'Total Reviews', value: data.totalReviews, sub: 'Verified project feedback', link: '/admin/reviews' },
            ].map((card) => (
              <Link
                key={card.label}
                to={card.link}
                className="vyou-card-saas hover:border-[#5B4DF0]/50 rounded-2xl p-5 space-y-1.5 transition-colors"
              >
                <div className="text-xs font-medium text-[#676B84]">{card.label}</div>
                <div className="text-2xl font-bold text-[#13112B] font-mono-tabular">{card.value}</div>
                <div className="text-xs text-[#5B4DF0] font-medium">{card.sub}</div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export const AdminUsersPage: React.FC = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');

  const { data: users, isLoading } = useQuery({
    queryKey: ['admin', 'users', search, role],
    queryFn: async () =>
      (await apiRequest<any[]>(`/admin/users?search=${encodeURIComponent(search)}&role=${role}`)).data,
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiRequest(`/admin/users/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    onSuccess: (res) => {
      toast(res.message);
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
    onError: (err: any) => toast(err.message || 'Action failed', 'error'),
  });

  return (
    <DashboardLayout title="User Management" subtitle="Search accounts and manage active or suspended statuses">
      <div className="space-y-4">
        <div className="vyou-card-saas rounded-2xl p-4 flex flex-wrap gap-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, username, or email..."
            className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl border border-[#E6E8F4] text-sm"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#E6E8F4] text-sm bg-white"
          >
            <option value="">All Roles</option>
            <option value="freelancer">Freelancer</option>
            <option value="client">Client</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        {isLoading ? (
          <LoadingSkeleton rows={4} />
        ) : (
          <div className="vyou-card-saas rounded-2xl overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E6E8F4] text-xs text-[#676B84]">
                  <th className="p-4 font-semibold">User</th>
                  <th className="p-4 font-semibold">Email</th>
                  <th className="p-4 font-semibold">Role</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E8F4]">
                {(users || []).map((u) => (
                  <tr key={u._id}>
                    <td className="p-4">
                      <div className="font-semibold text-[#13112B]">{u.fullName}</div>
                      <div className="text-xs text-[#676B84]">@{u.username}</div>
                    </td>
                    <td className="p-4 text-xs text-[#676B84]">{u.email}</td>
                    <td className="p-4 text-xs font-semibold capitalize text-[#13112B]">{u.role}</td>
                    <td className="p-4">
                      <StatusTag status={u.status} />
                    </td>
                    <td className="p-4 text-right">
                      {u.role !== 'admin' && (
                        <Button
                          size="sm"
                          variant={u.status === 'active' ? 'outline' : 'secondary'}
                          onClick={() =>
                            statusMutation.mutate({
                              id: u._id,
                              status: u.status === 'active' ? 'suspended' : 'active',
                            })
                          }
                        >
                          {u.status === 'active' ? 'Suspend' : 'Reactivate'}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export const AdminVerificationPage: React.FC = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [zoomedImage, setZoomedImage] = useState<{ title: string; url: string } | null>(null);

  const { data: items, isLoading } = useQuery({
    queryKey: ['admin', 'verifications'],
    queryFn: async () => (await apiRequest<any[]>('/admin/verifications')).data,
  });

  const decideMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiRequest(`/admin/verifications/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, privateAdminNotes: notes[id] || '' }),
      }),
    onSuccess: (res) => {
      toast(res.message);
      queryClient.invalidateQueries({ queryKey: ['admin', 'verifications'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
    },
    onError: (err: any) => toast(err.message || 'Verification action failed', 'error'),
  });

  return (
    <DashboardLayout
      title="Identity Verification Queue"
      subtitle="Review private CNIC front, CNIC back, and selfie photos before unlocking Explore & selling"
    >
      {isLoading ? (
        <LoadingSkeleton rows={3} />
      ) : (
        <div className="space-y-5">
          {(items || []).map((v) => {
            const docs = [
              { label: 'CNIC Front', url: v.cnicFrontUrl },
              { label: 'CNIC Back', url: v.cnicBackUrl },
              { label: 'Freelancer Selfie', url: v.selfieUrl },
            ];
            return (
              <div key={v._id} className="vyou-card-saas rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#5B4DF0]" />
                      <span className="font-bold text-[#13112B]">{v.legalName}</span>
                      <StatusTag status={v.status} />
                    </div>
                    <div className="text-xs text-[#676B84] mt-0.5">
                      @{v.username} · {v.country} · {v.documentType} (<span className="font-mono-tabular">{v.documentReference}</span>)
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      disabled={decideMutation.isPending}
                      onClick={() => decideMutation.mutate({ id: v._id, status: 'Approved' })}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={decideMutation.isPending}
                      onClick={() => decideMutation.mutate({ id: v._id, status: 'Resubmission Required' })}
                    >
                      Request Resubmission
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={decideMutation.isPending}
                      onClick={() => decideMutation.mutate({ id: v._id, status: 'Rejected' })}
                    >
                      Reject
                    </Button>
                  </div>
                </div>

                {/* Private CNIC Front, CNIC Back, & Selfie Previews */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {docs.map((doc) => (
                    <div
                      key={doc.label}
                      className="rounded-xl border border-[#E6E8F4] bg-[#F7F8FD] p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs font-semibold text-[#13112B]">
                        <span>{doc.label}</span>
                        {doc.url && (
                          <button
                            type="button"
                            onClick={() => setZoomedImage({ title: `${v.legalName} — ${doc.label}`, url: doc.url })}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5B4DF0] hover:underline cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" /> Inspect
                          </button>
                        )}
                      </div>
                      {doc.url ? (
                        <button
                          type="button"
                          onClick={() => setZoomedImage({ title: `${v.legalName} — ${doc.label}`, url: doc.url })}
                          className="block w-full h-36 rounded-lg overflow-hidden border border-[#E6E8F4] bg-white cursor-zoom-in"
                        >
                          <img
                            src={doc.url}
                            alt={`${v.legalName} ${doc.label}`}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ) : (
                        <div className="h-36 rounded-lg border border-dashed border-[#D8DCEB] bg-white flex flex-col items-center justify-center text-[11px] text-[#676B84] gap-1">
                          <ImageOff className="w-4 h-4" />
                          <span>No image uploaded</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <input
                  value={notes[v._id] ?? v.privateAdminNotes ?? ''}
                  onChange={(e) => setNotes({ ...notes, [v._id]: e.target.value })}
                  placeholder="Private admin review notes..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8F4] text-xs"
                />
              </div>
            );
          })}
        </div>
      )}

      {/* Lightbox Document Modal */}
      {zoomedImage && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setZoomedImage(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-3xl w-full p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-[#13112B]">{zoomedImage.title}</h3>
              <button
                type="button"
                onClick={() => setZoomedImage(null)}
                aria-label="Close document inspection"
                className="p-1.5 rounded-lg text-[#676B84] hover:bg-[#F7F8FD] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded-xl overflow-hidden bg-[#13112B] max-h-[72vh] flex items-center justify-center">
              <img
                src={zoomedImage.url}
                alt={zoomedImage.title}
                className="max-h-[72vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export const AdminAvatarsPage: React.FC = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>({});

  const { data: avatars, isLoading } = useQuery({
    queryKey: ['admin', 'avatars'],
    queryFn: async () => (await apiRequest<any[]>('/admin/avatars')).data,
  });

  const decideMutation = useMutation({
    mutationFn: ({ id, status, rejectionReason }: { id: string; status: 'Approved' | 'Rejected'; rejectionReason?: string }) =>
      apiRequest(`/admin/avatars/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, rejectionReason }),
      }),
    onSuccess: (res) => {
      toast(res.message);
      queryClient.invalidateQueries({ queryKey: ['admin', 'avatars'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
    },
    onError: (err: any) => toast(err.message || 'Review failed', 'error'),
  });

  return (
    <DashboardLayout title="Avatar Approvals" subtitle="Inspect submitted SVG avatars and approve or request revisions">
      {isLoading ? (
        <LoadingSkeleton rows={4} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {(avatars || []).map((av) => (
            <div key={av._id} className="vyou-card-saas rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold text-sm text-[#13112B]">{av.userFullName}</div>
                  <div className="text-xs text-[#676B84]">@{av.username} · v{av.avatarVersion}</div>
                </div>
                <StatusTag status={av.status} />
              </div>

              <div className="flex justify-center bg-[#F7F8FD] rounded-xl p-3 border border-[#E6E8F4]">
                <AvatarRenderer config={av.avatarConfig} size={140} roundedClassName="rounded-xl" interactive alt={av.username} />
              </div>

              <input
                value={rejectReasons[av._id] || ''}
                onChange={(e) => setRejectReasons({ ...rejectReasons, [av._id]: e.target.value })}
                placeholder="Rejection feedback (required if rejecting)"
                className="w-full px-3 py-2 rounded-xl border border-[#E6E8F4] text-xs"
              />

              <div className="flex gap-2">
                <Button
                  size="sm"
                  className="flex-1"
                  onClick={() => decideMutation.mutate({ id: av._id, status: 'Approved' })}
                >
                  <Check className="w-3.5 h-3.5" /> Approve
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  className="flex-1"
                  onClick={() =>
                    decideMutation.mutate({
                      id: av._id,
                      status: 'Rejected',
                      rejectionReason: rejectReasons[av._id] || '',
                    })
                  }
                >
                  <X className="w-3.5 h-3.5" /> Reject
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export const AdminCategoriesSkillsPage: React.FC = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [skillName, setSkillName] = useState('');
  const [skillCatId, setSkillCatId] = useState('');

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await apiRequest<any[]>('/categories')).data,
  });
  const { data: skills } = useQuery({
    queryKey: ['skills'],
    queryFn: async () => (await apiRequest<any[]>('/skills')).data,
  });

  const addCatMutation = useMutation({
    mutationFn: () =>
      apiRequest('/admin/categories', { method: 'POST', body: JSON.stringify({ name: catName, description: catDesc }) }),
    onSuccess: () => {
      toast('Category created');
      setCatName('');
      setCatDesc('');
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });

  const addSkillMutation = useMutation({
    mutationFn: () =>
      apiRequest('/admin/skills', {
        method: 'POST',
        body: JSON.stringify({ name: skillName, categoryId: skillCatId || categories?.[0]?._id }),
      }),
    onSuccess: () => {
      toast('Skill created');
      setSkillName('');
      queryClient.invalidateQueries({ queryKey: ['skills'] });
    },
  });

  return (
    <DashboardLayout title="Categories & Skills" subtitle="Manage marketplace categories and skill tags">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="vyou-card-saas rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[#13112B]">Categories ({categories?.length || 0})</h2>
          <div className="flex gap-2">
            <input
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="New category name"
              className="flex-1 px-3 py-2 rounded-xl border border-[#E6E8F4] text-sm"
            />
            <Button size="sm" onClick={() => addCatMutation.mutate()}>
              Add
            </Button>
          </div>
          <div className="divide-y divide-[#E6E8F4]">
            {(categories || []).map((c) => (
              <div key={c._id} className="py-2.5 flex items-center justify-between text-sm">
                <span className="font-medium text-[#13112B]">{c.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="vyou-card-saas rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[#13112B]">Skills ({skills?.length || 0})</h2>
          <div className="flex gap-2">
            <input
              value={skillName}
              onChange={(e) => setSkillName(e.target.value)}
              placeholder="New skill name"
              className="flex-1 px-3 py-2 rounded-xl border border-[#E6E8F4] text-sm"
            />
            <select
              value={skillCatId}
              onChange={(e) => setSkillCatId(e.target.value)}
              className="px-2.5 py-2 rounded-xl border border-[#E6E8F4] text-xs bg-white"
            >
              {(categories || []).map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
            <Button size="sm" onClick={() => addSkillMutation.mutate()}>
              Add
            </Button>
          </div>
          <div className="flex flex-wrap gap-2 max-h-80 overflow-y-auto">
            {(skills || []).map((s) => (
              <span key={s._id} className="px-2.5 py-1 rounded-lg bg-[#F7F8FD] border border-[#E6E8F4] text-xs font-medium">
                {s.name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
