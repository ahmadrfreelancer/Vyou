import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Briefcase, Lock, Send } from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { apiRequest } from '../../services/api';
import { Button, EmptyState, LoadingSkeleton, StatusTag, VerificationGateBanner } from '../../components/common/UI';
import { useAuth, useToast } from '../../context/AuthContext';

export const FreelancerProjectsPage: React.FC = () => {
  const { verificationStatus } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<'browse' | 'contracts'>('browse');
  const [proposingProject, setProposingProject] = useState<any>(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [proposedPrice, setProposedPrice] = useState(500);
  const [deliveryDays, setDeliveryDays] = useState(7);

  const [deliverContractId, setDeliverContractId] = useState<string | null>(null);
  const [deliverSummary, setDeliverSummary] = useState('');
  const [deliverLink, setDeliverLink] = useState('');

  const [reviewContract, setReviewContract] = useState<any>(null);
  const [reviewScores, setReviewScores] = useState({
    workQuality: 5,
    communication: 5,
    timelyDelivery: 5,
    professionalism: 5,
    comment: '',
  });

  const isIdentityApproved = verificationStatus === 'Approved';

  const { data: openProjects, isLoading: loadingProjects } = useQuery({
    queryKey: ['open-projects'],
    queryFn: async () => (await apiRequest<any[]>('/projects?status=Published')).data,
  });

  const { data: contracts, isLoading: loadingContracts } = useQuery({
    queryKey: ['contracts'],
    queryFn: async () => (await apiRequest<any[]>('/contracts')).data,
  });

  const submitProposalMutation = useMutation({
    mutationFn: () =>
      apiRequest('/proposals', {
        method: 'POST',
        body: JSON.stringify({
          projectId: proposingProject._id,
          coverLetter,
          proposedPrice: Number(proposedPrice),
          deliveryDays: Number(deliveryDays),
        }),
      }),
    onSuccess: () => {
      toast('Proposal submitted!');
      setProposingProject(null);
      setCoverLetter('');
      queryClient.invalidateQueries({ queryKey: ['open-projects'] });
      queryClient.invalidateQueries({ queryKey: ['proposals', 'mine'] });
    },
    onError: (err: any) => toast(err.message || 'Proposal failed', 'error'),
  });

  const submitDeliverableMutation = useMutation({
    mutationFn: () =>
      apiRequest(`/contracts/${deliverContractId}/deliverables`, {
        method: 'POST',
        body: JSON.stringify({ summary: deliverSummary, externalLink: deliverLink }),
      }),
    onSuccess: (res) => {
      toast(res.message);
      setDeliverContractId(null);
      setDeliverSummary('');
      setDeliverLink('');
      queryClient.invalidateQueries({ queryKey: ['contracts'] });
    },
    onError: (err: any) => toast(err.message || 'Submission failed', 'error'),
  });

  const reviewMutation = useMutation({
    mutationFn: () =>
      apiRequest('/reviews', {
        method: 'POST',
        body: JSON.stringify({ contractId: reviewContract._id, ...reviewScores }),
      }),
    onSuccess: () => {
      toast('Review submitted');
      setReviewContract(null);
      queryClient.invalidateQueries({ queryKey: ['contracts'] });
    },
    onError: (err: any) => toast(err.message || 'Review failed', 'error'),
  });

  return (
    <DashboardLayout title="Projects & Workspaces" subtitle="Discover client projects, submit proposals, and deliver active contracts">
      <div className="space-y-6">
        <VerificationGateBanner status={verificationStatus} actionLabel="submit proposals" />

        <div className="inline-flex p-1 rounded-xl bg-white border border-[#E6E8F4]">
          <button
            type="button"
            onClick={() => setTab('browse')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              tab === 'browse' ? 'bg-[#5B4DF0] text-white' : 'text-[#676B84]'
            }`}
          >
            Browse Open Projects ({openProjects?.length || 0})
          </button>
          <button
            type="button"
            onClick={() => setTab('contracts')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              tab === 'contracts' ? 'bg-[#5B4DF0] text-white' : 'text-[#676B84]'
            }`}
          >
            My Project Workspaces ({contracts?.length || 0})
          </button>
        </div>

        {tab === 'browse' ? (
          loadingProjects ? (
            <LoadingSkeleton rows={3} />
          ) : !openProjects?.length ? (
            <EmptyState icon={<Briefcase className="w-6 h-6" />} title="No open projects right now" description="Check back soon for new client briefs." />
          ) : (
            <div className="space-y-4">
              {openProjects.map((p) => (
                <div key={p._id} className="vyou-card-saas rounded-2xl p-6 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="text-xs font-semibold text-[#5B4DF0]">
                        {p.category} · {p.clientName}
                      </div>
                      <h3 className="font-display text-lg font-bold text-[#13112B] mt-0.5">{p.title}</h3>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-[#13112B] font-mono-tabular">
                        ${p.minBudget} – ${p.maxBudget} ({p.budgetType})
                      </div>
                      <div className="text-xs text-[#676B84]">Deadline: {p.deadline}</div>
                    </div>
                  </div>
                  <p className="text-sm text-[#676B84] leading-relaxed">{p.description}</p>
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E6E8F4]">
                    <div className="text-xs text-[#676B84]">
                      {(p.requiredSkills || []).join(' · ')} · {p.proposalCount} proposals
                    </div>
                    {p.alreadyProposed ? (
                      <StatusTag status="Proposal Submitted" tone="info" />
                    ) : !isIdentityApproved ? (
                      <Button size="sm" disabled title="Identity approval required before submitting proposals">
                        <Lock className="w-3.5 h-3.5" /> Approval Required
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => {
                          setProposingProject(p);
                          setProposedPrice(Math.round((p.minBudget + p.maxBudget) / 2));
                        }}
                      >
                        <Send className="w-3.5 h-3.5" /> Submit Proposal
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : loadingContracts ? (
          <LoadingSkeleton rows={3} />
        ) : !contracts?.length ? (
          <EmptyState title="No active project contracts" description="Once a client accepts your proposal, your active project workspace appears here." />
        ) : (
          <div className="space-y-4">
            {contracts.map((c) => (
              <div key={c._id} className="vyou-card-saas rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <StatusTag status={c.status} />
                      <span className="text-xs text-[#676B84]">Client: {c.client?.fullName}</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#13112B] mt-1">
                      {c.project?.title || 'Project Workspace'}
                    </h3>
                  </div>
                  <div className="text-right font-mono-tabular">
                    <div className="text-base font-bold text-[#13112B]">${c.agreedPrice}</div>
                    <div className="text-xs text-[#676B84]">{c.deliveryDays} days</div>
                  </div>
                </div>

                {c.deliverables?.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-[#E6E8F4]">
                    <div className="text-xs font-bold text-[#13112B]">Deliverable History</div>
                    {c.deliverables.map((d: any) => (
                      <div key={d._id} className="p-3 rounded-xl bg-[#F7F8FD] border border-[#E6E8F4] text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-[#13112B]">{d.summary}</span>
                          <StatusTag status={d.status} />
                        </div>
                        {d.clientFeedback && <div className="text-[#676B84]">Client feedback: {d.clientFeedback}</div>}
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-3">
                  {['Active', 'Revision Requested'].includes(c.status) && (
                    <Button size="sm" onClick={() => setDeliverContractId(c._id)}>
                      Submit Deliverable
                    </Button>
                  )}
                  {c.status === 'Completed' && !c.hasReviewed && (
                    <Button size="sm" variant="secondary" onClick={() => setReviewContract(c)}>
                      Leave Client Review
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Proposal Modal */}
        {proposingProject && (
          <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-[#E6E8F4] max-w-lg w-full p-6 space-y-4">
              <h3 className="font-display text-lg font-bold text-[#13112B]">
                Submit Proposal — {proposingProject.title}
              </h3>
              <textarea
                rows={4}
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Explain your approach, relevant experience, and milestones (min 20 chars)..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8F4] text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Proposed Price ($)</label>
                  <input
                    type="number"
                    value={proposedPrice}
                    onChange={(e) => setProposedPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-[#E6E8F4] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Delivery (Days)</label>
                  <input
                    type="number"
                    value={deliveryDays}
                    onChange={(e) => setDeliveryDays(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-[#E6E8F4] text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setProposingProject(null)}>
                  Cancel
                </Button>
                <Button onClick={() => submitProposalMutation.mutate()} disabled={submitProposalMutation.isPending}>
                  Submit Proposal
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Deliverable Modal */}
        {deliverContractId && (
          <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-[#E6E8F4] max-w-lg w-full p-6 space-y-4">
              <h3 className="font-display text-lg font-bold text-[#13112B]">Submit Project Deliverable</h3>
              <textarea
                rows={4}
                value={deliverSummary}
                onChange={(e) => setDeliverSummary(e.target.value)}
                placeholder="Summarize completed deliverables and handoff notes..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8F4] text-sm"
              />
              <input
                value={deliverLink}
                onChange={(e) => setDeliverLink(e.target.value)}
                placeholder="Handoff URL (Figma, GitHub, Staging link...)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8F4] text-sm"
              />
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setDeliverContractId(null)}>
                  Cancel
                </Button>
                <Button onClick={() => submitDeliverableMutation.mutate()} disabled={submitDeliverableMutation.isPending}>
                  Send Deliverable
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Review Modal */}
        {reviewContract && (
          <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-[#E6E8F4] max-w-md w-full p-6 space-y-4">
              <h3 className="font-display text-lg font-bold text-[#13112B]">Review Client</h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                {(['workQuality', 'communication', 'timelyDelivery', 'professionalism'] as const).map((field) => (
                  <div key={field}>
                    <label className="block font-semibold capitalize mb-1">{field}</label>
                    <select
                      value={reviewScores[field]}
                      onChange={(e) => setReviewScores({ ...reviewScores, [field]: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[#E6E8F4] bg-white"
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
                placeholder="Share your experience collaborating..."
                className="w-full px-3 py-2 rounded-xl border border-[#E6E8F4] text-sm"
              />
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setReviewContract(null)}>
                  Cancel
                </Button>
                <Button onClick={() => reviewMutation.mutate()} disabled={reviewMutation.isPending}>
                  Submit Review
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export const FreelancerProposalsPage: React.FC = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: proposals, isLoading } = useQuery({
    queryKey: ['proposals', 'mine'],
    queryFn: async () => (await apiRequest<any[]>('/proposals/mine')).data,
  });

  const withdrawMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest(`/proposals/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status: 'Withdrawn' }) }),
    onSuccess: (res) => {
      toast(res.message);
      queryClient.invalidateQueries({ queryKey: ['proposals', 'mine'] });
    },
  });

  return (
    <DashboardLayout title="My Proposals" subtitle="Track submitted, shortlisted, accepted, and withdrawn project proposals">
      {isLoading ? (
        <LoadingSkeleton rows={3} />
      ) : !proposals?.length ? (
        <EmptyState title="No proposals submitted yet" description="Explore open client projects to send your first proposal." />
      ) : (
        <div className="space-y-4">
          {proposals.map((pr) => (
            <div key={pr._id} className="vyou-card-saas rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1 max-w-2xl">
                <div className="flex items-center gap-2">
                  <StatusTag status={pr.status} />
                  <span className="text-xs text-[#676B84]">
                    Submitted {new Date(pr.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="font-display text-base font-bold text-[#13112B]">
                  {pr.project?.title || 'Project'}
                </h3>
                <p className="text-xs text-[#676B84] line-clamp-2">{pr.coverLetter}</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right font-mono-tabular">
                  <div className="text-sm font-bold text-[#13112B]">${pr.proposedPrice}</div>
                  <div className="text-xs text-[#676B84]">{pr.deliveryDays} days</div>
                </div>
                {['Submitted', 'Under Review', 'Shortlisted'].includes(pr.status) && (
                  <Button size="sm" variant="outline" onClick={() => withdrawMutation.mutate(pr._id)}>
                    Withdraw
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};
