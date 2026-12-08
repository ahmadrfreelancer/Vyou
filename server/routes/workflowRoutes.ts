import express from 'express';
import { z } from 'zod';
import { db } from '../db/store.js';
import { AuthenticatedRequest, authenticate, requireRole } from '../middleware/auth.js';
import { notifyUser, recalculateFreelancerMetrics } from '../services/reputationService.js';

const router = express.Router();

// ---------- CLIENT PROFILE & DASHBOARD ----------
router.get('/client/dashboard', authenticate, requireRole('client'), async (req: AuthenticatedRequest, res) => {
  const clientId = req.authUser!._id;
  const [profile, projects, contracts, saved, notifications, reviews] = await Promise.all([
    db.findOne('clientProfiles', { userId: clientId }),
    db.find('projects', { clientId }),
    db.find('projectContracts', { clientId }),
    db.find('savedFreelancers', { clientId }),
    db.find('notifications', { userId: clientId }),
    db.find('reviews', { reviewerId: clientId }),
  ]);

  const projectIds = new Set(projects.map((p) => p._id));
  const allProposals = await db.find('proposals', {});
  const receivedProposals = allProposals.filter((p) => projectIds.has(p.projectId));

  return res.json({
    success: true,
    message: 'Client dashboard loaded',
    data: {
      profile,
      stats: {
        publishedProjects: projects.filter((p) => p.status === 'Published').length,
        activeProjects: contracts.filter((c) => ['Active', 'Submitted', 'Revision Requested'].includes(c.status)).length,
        completedProjects: contracts.filter((c) => c.status === 'Completed').length,
        receivedProposals: receivedProposals.length,
        hiredFreelancers: new Set(contracts.map((c) => c.freelancerId)).size,
        savedCount: saved.length,
        reviewsWritten: reviews.length,
      },
      recentNotifications: notifications
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 6),
      activeContracts: contracts.filter((c) => ['Active', 'Submitted', 'Revision Requested'].includes(c.status)),
    },
  });
});

router.get('/client/profile', authenticate, requireRole('client'), async (req: AuthenticatedRequest, res) => {
  const profile = await db.findOne('clientProfiles', { userId: req.authUser!._id });
  return res.json({ success: true, message: 'Client profile loaded', data: profile });
});

router.put('/client/profile', authenticate, requireRole('client'), async (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    displayName: z.string().trim().min(2).max(100),
    companyName: z.string().trim().max(120).optional(),
    description: z.string().trim().max(1500).optional(),
    country: z.string().trim().max(80).optional(),
    city: z.string().trim().max(80).optional(),
    industry: z.string().trim().max(80).optional(),
    website: z.string().trim().max(250).optional(),
    contactPreference: z.string().trim().max(80).optional(),
    avatarConfig: z.any().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: parsed.error.issues[0]?.message || 'Validation failed' });
  }

  const existing = await db.findOne('clientProfiles', { userId: req.authUser!._id });
  if (!existing) {
    const created = await db.insert('clientProfiles', { userId: req.authUser!._id, ...parsed.data });
    return res.json({ success: true, message: 'Client profile saved', data: created });
  }
  const updated = await db.updateById('clientProfiles', existing._id, parsed.data);
  return res.json({ success: true, message: 'Client profile updated', data: updated });
});

// ---------- SAVED FREELANCERS ----------
router.get('/saved', authenticate, requireRole('client'), async (req: AuthenticatedRequest, res) => {
  const saved = await db.find('savedFreelancers', { clientId: req.authUser!._id });
  const ids = new Set(saved.map((s) => s.freelancerId));
  const [users, profiles, avatars, badges] = await Promise.all([
    db.find('users', { role: 'freelancer' }),
    db.find('freelancerProfiles', {}),
    db.find('avatars', {}),
    db.find('skillBadges', {}),
  ]);
  const data = users
    .filter((u) => ids.has(u._id))
    .map((u) => {
      const p = profiles.find((pr) => pr.userId === u._id);
      const av = avatars.find((a) => a.userId === u._id);
      const b = badges.filter((bg) => bg.userId === u._id);
      return {
        userId: u._id,
        fullName: u.fullName,
        username: u.username,
        title: p?.title || '',
        level: p?.level || 0,
        levelName: p?.levelName || 'Unranked',
        rating: p?.rating || 0,
        completedProjects: p?.completedProjects || 0,
        startingPrice: p?.startingPrice || 150,
        country: p?.country || '',
        avatarConfig: av?.avatarConfig || null,
        skillBadges: b,
      };
    });
  return res.json({ success: true, message: 'Saved freelancers loaded', data });
});

router.post('/saved/:freelancerId', authenticate, requireRole('client'), async (req: AuthenticatedRequest, res) => {
  const freelancerId = String(req.params.freelancerId);
  const existing = await db.findOne('savedFreelancers', { clientId: req.authUser!._id, freelancerId });
  if (existing) {
    await db.deleteById('savedFreelancers', existing._id);
    return res.json({ success: true, message: 'Removed from saved freelancers', data: { saved: false } });
  }
  await db.insert('savedFreelancers', { clientId: req.authUser!._id, freelancerId });
  return res.json({ success: true, message: 'Saved freelancer', data: { saved: true } });
});

// ---------- PROJECTS ----------
router.get('/projects', authenticate, async (req: AuthenticatedRequest, res) => {
  const { category = '', search = '', status = 'Published' } = req.query as Record<string, string>;
  const [projects, users, clientProfiles, proposals] = await Promise.all([
    db.find('projects', {}),
    db.find('users', {}),
    db.find('clientProfiles', {}),
    db.find('proposals', {}),
  ]);

  const userMap = new Map(users.map((u) => [u._id, u]));
  const clientMap = new Map(clientProfiles.map((cp) => [cp.userId, cp]));

  let list = projects.filter((p) => (status ? p.status === status : true));
  if (category) {
    list = list.filter((p) => p.category.toLowerCase() === category.toLowerCase());
  }
  if (search.trim()) {
    const q = search.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.requiredSkills || []).some((s: string) => s.toLowerCase().includes(q))
    );
  }

  const enriched = list
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .map((p) => {
      const clientUser = userMap.get(p.clientId);
      const clientProfile = clientMap.get(p.clientId);
      const propCount = proposals.filter((pr) => pr.projectId === p._id).length;
      const alreadyProposed = proposals.some(
        (pr) => pr.projectId === p._id && pr.freelancerId === req.authUser!._id && pr.status !== 'Withdrawn'
      );
      return {
        ...p,
        clientName: clientProfile?.companyName || clientUser?.fullName || 'Client',
        clientCountry: clientProfile?.country || '',
        proposalCount: propCount,
        alreadyProposed,
      };
    });

  return res.json({ success: true, message: 'Projects fetched', data: enriched });
});

router.get('/projects/mine', authenticate, requireRole('client'), async (req: AuthenticatedRequest, res) => {
  const [projects, proposals, contracts] = await Promise.all([
    db.find('projects', { clientId: req.authUser!._id }),
    db.find('proposals', {}),
    db.find('projectContracts', { clientId: req.authUser!._id }),
  ]);

  const enriched = projects
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .map((p) => ({
      ...p,
      proposalCount: proposals.filter((pr) => pr.projectId === p._id).length,
      contract: contracts.find((c) => c.projectId === p._id) || null,
    }));

  return res.json({ success: true, message: 'Client projects loaded', data: enriched });
});

router.post('/projects', authenticate, requireRole('client'), async (req: AuthenticatedRequest, res) => {
  const schema = z
    .object({
      title: z.string().trim().min(6).max(140),
      category: z.string().trim().min(2).max(80),
      description: z.string().trim().min(20).max(4000),
      requiredSkills: z.array(z.string().trim().max(40)).min(1).max(12),
      budgetType: z.enum(['Fixed', 'Hourly']),
      minBudget: z.number().min(10).max(500000),
      maxBudget: z.number().min(10).max(500000),
      currency: z.string().default('USD'),
      deadline: z.string().trim().min(4).max(40),
      experienceLevel: z.string().default('Intermediate'),
      visibility: z.enum(['Public', 'Invite Only']).default('Public'),
      status: z.enum(['Draft', 'Published']).default('Published'),
    })
    .refine((d) => d.maxBudget >= d.minBudget, { message: 'Maximum budget must be at least minimum budget' });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: parsed.error.issues[0]?.message || 'Validation failed' });
  }

  const project = await db.insert('projects', {
    clientId: req.authUser!._id,
    ...parsed.data,
  });

  return res.status(201).json({ success: true, message: 'Project published', data: project });
});

router.put('/projects/:id', authenticate, requireRole('client'), async (req: AuthenticatedRequest, res) => {
  const project = await db.findById('projects', String(req.params.id));
  if (!project || project.clientId !== req.authUser!._id) {
    return res.status(404).json({ success: false, message: 'Project not found or unauthorized' });
  }
  const allowedUpdates: Record<string, any> = {};
  if (['Draft', 'Published', 'Cancelled', 'Closed'].includes(req.body.status)) {
    allowedUpdates.status = req.body.status;
  }
  if (typeof req.body.title === 'string' && req.body.title.trim().length >= 6) {
    allowedUpdates.title = req.body.title.trim();
  }
  if (typeof req.body.description === 'string' && req.body.description.trim().length >= 20) {
    allowedUpdates.description = req.body.description.trim();
  }
  const updated = await db.updateById('projects', project._id, allowedUpdates);
  return res.json({ success: true, message: 'Project updated', data: updated });
});

// ---------- PROPOSALS & HIRING ----------
router.post('/proposals', authenticate, requireRole('freelancer'), async (req: AuthenticatedRequest, res) => {
  const verif = await db.findOne('identityVerifications', { userId: req.authUser!._id });
  if (verif?.status !== 'Approved') {
    return res.status(403).json({
      success: false,
      message: 'Identity verification (CNIC front/back & selfie) must be approved by an admin before submitting proposals.',
    });
  }

  const schema = z.object({
    projectId: z.string().min(1),
    coverLetter: z.string().trim().min(20, 'Cover letter must be at least 20 characters').max(3000),
    proposedPrice: z.number().min(10).max(500000),
    deliveryDays: z.number().int().min(1).max(365),
    relevantPortfolioIds: z.array(z.string()).max(5).default([]),
    notes: z.string().trim().max(500).optional(),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: parsed.error.issues[0]?.message || 'Validation failed' });
  }

  const project = await db.findById('projects', parsed.data.projectId);
  if (!project || project.status !== 'Published') {
    return res.status(400).json({ success: false, message: 'Project is not open for proposals' });
  }

  const existing = await db.find('proposals', {
    projectId: project._id,
    freelancerId: req.authUser!._id,
  });
  if (existing.some((p) => !['Rejected', 'Withdrawn'].includes(p.status))) {
    return res.status(409).json({ success: false, message: 'You already have an active proposal on this project.' });
  }

  const proposal = await db.insert('proposals', {
    ...parsed.data,
    freelancerId: req.authUser!._id,
    notes: parsed.data.notes || '',
    status: 'Submitted',
  });

  await notifyUser(
    project.clientId,
    'new_proposal',
    'New Proposal Received',
    `${req.authUser!.fullName} submitted a proposal ($${parsed.data.proposedPrice}) for "${project.title}".`,
    '/client/proposals'
  );

  return res.status(201).json({ success: true, message: 'Proposal submitted', data: proposal });
});

router.get('/proposals/mine', authenticate, requireRole('freelancer'), async (req: AuthenticatedRequest, res) => {
  const [proposals, projects] = await Promise.all([
    db.find('proposals', { freelancerId: req.authUser!._id }),
    db.find('projects', {}),
  ]);
  const projectMap = new Map(projects.map((p) => [p._id, p]));
  const data = proposals
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .map((pr) => ({
      ...pr,
      project: projectMap.get(pr.projectId) || null,
    }));
  return res.json({ success: true, message: 'Proposals loaded', data });
});

router.get('/client/proposals', authenticate, requireRole('client'), async (req: AuthenticatedRequest, res) => {
  const projects = await db.find('projects', { clientId: req.authUser!._id });
  const projectMap = new Map(projects.map((p) => [p._id, p]));
  const [allProposals, users, profiles, avatars, badges, portfolios] = await Promise.all([
    db.find('proposals', {}),
    db.find('users', {}),
    db.find('freelancerProfiles', {}),
    db.find('avatars', {}),
    db.find('skillBadges', {}),
    db.find('portfolioProjects', {}),
  ]);

  const data = allProposals
    .filter((pr) => projectMap.has(pr.projectId))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .map((pr) => {
      const u = users.find((usr) => usr._id === pr.freelancerId);
      const prof = profiles.find((fp) => fp.userId === pr.freelancerId);
      const av = avatars.find((a) => a.userId === pr.freelancerId);
      const fBadges = badges.filter((b) => b.userId === pr.freelancerId);
      const fPortfolio = portfolios.filter((pf) => pf.userId === pr.freelancerId);
      return {
        ...pr,
        project: projectMap.get(pr.projectId),
        freelancer: u
          ? {
              userId: u._id,
              fullName: u.fullName,
              username: u.username,
              title: prof?.title || '',
              level: prof?.level || 0,
              levelName: prof?.levelName || 'Unranked',
              rating: prof?.rating || 0,
              completedProjects: prof?.completedProjects || 0,
              avatarConfig: av?.avatarConfig || null,
              skillBadges: fBadges,
              portfolioCount: fPortfolio.length,
            }
          : null,
      };
    });

  return res.json({ success: true, message: 'Client proposals loaded', data });
});

router.patch('/proposals/:id/status', authenticate, async (req: AuthenticatedRequest, res) => {
  const proposal = await db.findById('proposals', String(req.params.id));
  if (!proposal) return res.status(404).json({ success: false, message: 'Proposal not found' });

  const project = await db.findById('projects', proposal.projectId);
  if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

  const nextStatus = String(req.body.status || '');
  if (req.authUser!.role === 'freelancer' && proposal.freelancerId === req.authUser!._id) {
    if (nextStatus !== 'Withdrawn') {
      return res.status(403).json({ success: false, message: 'Freelancers can only withdraw proposals' });
    }
    const updated = await db.updateById('proposals', proposal._id, { status: 'Withdrawn' });
    return res.json({ success: true, message: 'Proposal withdrawn', data: updated });
  }

  if (req.authUser!.role === 'client' && project.clientId === req.authUser!._id) {
    if (!['Under Review', 'Shortlisted', 'Rejected'].includes(nextStatus)) {
      return res.status(400).json({ success: false, message: 'Invalid status update' });
    }
    const updated = await db.updateById('proposals', proposal._id, { status: nextStatus });
    if (nextStatus === 'Rejected') {
      await notifyUser(
        proposal.freelancerId,
        'proposal_rejected',
        'Proposal Status Updated',
        `Your proposal for "${project.title}" was not selected.`,
        '/freelancer/proposals'
      );
    }
    return res.json({ success: true, message: `Proposal marked ${nextStatus}`, data: updated });
  }

  return res.status(403).json({ success: false, message: 'Unauthorized' });
});

router.post('/proposals/:id/accept', authenticate, requireRole('client'), async (req: AuthenticatedRequest, res) => {
  const proposal = await db.findById('proposals', String(req.params.id));
  if (!proposal) return res.status(404).json({ success: false, message: 'Proposal not found' });

  const project = await db.findById('projects', proposal.projectId);
  if (!project || project.clientId !== req.authUser!._id) {
    return res.status(403).json({ success: false, message: 'Unauthorized to hire on this project' });
  }
  if (project.status !== 'Published') {
    return res.status(400).json({ success: false, message: 'This project already has an active hire or is closed' });
  }

  await db.updateById('proposals', proposal._id, { status: 'Accepted' });
  await db.updateById('projects', project._id, { status: 'In Progress' });

  // Reject other submitted proposals
  const competing = await db.find('proposals', { projectId: project._id });
  for (const other of competing) {
    if (other._id !== proposal._id && !['Withdrawn', 'Rejected'].includes(other.status)) {
      await db.updateById('proposals', other._id, { status: 'Rejected' });
    }
  }

  const contract = await db.insert('projectContracts', {
    projectId: project._id,
    proposalId: proposal._id,
    clientId: project.clientId,
    freelancerId: proposal.freelancerId,
    agreedPrice: Number(proposal.proposedPrice),
    deliveryDays: Number(proposal.deliveryDays),
    status: 'Active',
    clientApproved: false,
    completedAt: null,
  });

  await notifyUser(
    proposal.freelancerId,
    'proposal_accepted',
    'You Were Hired!',
    `Your proposal for "${project.title}" was accepted. Open the workspace to collaborate.`,
    '/freelancer/projects'
  );

  return res.json({ success: true, message: 'Freelancer hired and workspace activated', data: contract });
});

// ---------- CONTRACTS & DELIVERABLES WORKSPACE ----------
router.get('/contracts', authenticate, async (req: AuthenticatedRequest, res) => {
  const userId = req.authUser!._id;
  const allContracts = await db.find('projectContracts', {});
  const mine =
    req.authUser!.role === 'admin'
      ? allContracts
      : allContracts.filter((c) => c.clientId === userId || c.freelancerId === userId);

  const [projects, users, avatars, deliverables, reviews] = await Promise.all([
    db.find('projects', {}),
    db.find('users', {}),
    db.find('avatars', {}),
    db.find('deliverables', {}),
    db.find('reviews', {}),
  ]);

  const enriched = mine
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .map((c) => {
      const proj = projects.find((p) => p._id === c.projectId);
      const clientUser = users.find((u) => u._id === c.clientId);
      const freelancerUser = users.find((u) => u._id === c.freelancerId);
      const freelancerAvatar = avatars.find((a) => a.userId === c.freelancerId);
      const cDeliverables = deliverables.filter((d) => d.contractId === c._id);
      const myReview = reviews.find((r) => r.contractId === c._id && r.reviewerId === userId);

      return {
        ...c,
        project: proj || null,
        client: clientUser ? { _id: clientUser._id, fullName: clientUser.fullName, username: clientUser.username } : null,
        freelancer: freelancerUser
          ? {
              _id: freelancerUser._id,
              fullName: freelancerUser.fullName,
              username: freelancerUser.username,
              avatarConfig: freelancerAvatar?.avatarConfig || null,
            }
          : null,
        deliverables: cDeliverables,
        hasReviewed: Boolean(myReview),
      };
    });

  return res.json({ success: true, message: 'Contracts fetched', data: enriched });
});

router.post('/contracts/:id/deliverables', authenticate, requireRole('freelancer'), async (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    summary: z.string().trim().min(10).max(2000),
    externalLink: z.string().trim().max(500).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: parsed.error.issues[0]?.message || 'Validation failed' });
  }

  const contract = await db.findById('projectContracts', String(req.params.id));
  if (!contract || contract.freelancerId !== req.authUser!._id) {
    return res.status(404).json({ success: false, message: 'Contract not found or unauthorized' });
  }
  if (!['Active', 'Revision Requested'].includes(contract.status)) {
    return res.status(400).json({ success: false, message: 'Deliverables cannot be submitted in current state' });
  }

  const deliverable = await db.insert('deliverables', {
    contractId: contract._id,
    projectId: contract.projectId,
    freelancerId: req.authUser!._id,
    summary: parsed.data.summary,
    externalLink: parsed.data.externalLink || '',
    fileUrl: '',
    status: 'Submitted',
    clientFeedback: '',
  });

  await db.updateById('projectContracts', contract._id, { status: 'Submitted' });

  await notifyUser(
    contract.clientId,
    'deliverable_submitted',
    'Deliverable Ready for Review',
    `${req.authUser!.fullName} submitted deliverables on your project.`,
    '/client/hired'
  );

  return res.status(201).json({ success: true, message: 'Deliverable submitted for client review', data: deliverable });
});

router.post('/contracts/:id/approve', authenticate, requireRole('client'), async (req: AuthenticatedRequest, res) => {
  const contract = await db.findById('projectContracts', String(req.params.id));
  if (!contract || contract.clientId !== req.authUser!._id) {
    return res.status(404).json({ success: false, message: 'Contract not found or unauthorized' });
  }
  if (contract.status !== 'Submitted') {
    return res.status(400).json({ success: false, message: 'Only submitted deliverables can be approved' });
  }

  const deliverables = await db.find('deliverables', { contractId: contract._id });
  const latest = deliverables[deliverables.length - 1];
  if (latest) {
    await db.updateById('deliverables', latest._id, {
      status: 'Approved',
      clientFeedback: String(req.body.feedback || 'Approved by client.'),
    });
  }

  const updated = await db.updateById('projectContracts', contract._id, {
    status: 'Completed',
    clientApproved: true,
    completedAt: new Date().toISOString(),
  });
  await db.updateById('projects', contract.projectId, { status: 'Completed' });

  await recalculateFreelancerMetrics(contract.freelancerId);

  await notifyUser(
    contract.freelancerId,
    'project_completed',
    'Project Approved & Completed',
    'The client approved your deliverable. You can now leave a review for the client.',
    '/freelancer/projects'
  );

  return res.json({ success: true, message: 'Project completed and approved', data: updated });
});

router.post('/contracts/:id/revision', authenticate, requireRole('client'), async (req: AuthenticatedRequest, res) => {
  const feedback = String(req.body.feedback || '').trim();
  if (feedback.length < 5) {
    return res.status(400).json({ success: false, message: 'Please provide clear revision feedback (at least 5 characters).' });
  }

  const contract = await db.findById('projectContracts', String(req.params.id));
  if (!contract || contract.clientId !== req.authUser!._id) {
    return res.status(404).json({ success: false, message: 'Contract not found or unauthorized' });
  }
  if (contract.status !== 'Submitted') {
    return res.status(400).json({ success: false, message: 'Revision can only be requested on submitted deliverables' });
  }

  const deliverables = await db.find('deliverables', { contractId: contract._id });
  const latest = deliverables[deliverables.length - 1];
  if (latest) {
    await db.updateById('deliverables', latest._id, {
      status: 'Revision Requested',
      clientFeedback: feedback,
    });
  }

  const updated = await db.updateById('projectContracts', contract._id, { status: 'Revision Requested' });
  await notifyUser(
    contract.freelancerId,
    'revision_requested',
    'Revision Requested',
    `Client feedback: "${feedback.slice(0, 120)}"`,
    '/freelancer/projects'
  );

  return res.json({ success: true, message: 'Revision requested', data: updated });
});

// ---------- MESSAGING ----------
router.get('/conversations', authenticate, async (req: AuthenticatedRequest, res) => {
  const userId = req.authUser!._id;
  const [conversations, messages, users, avatars, clientProfiles] = await Promise.all([
    db.find('conversations', {}),
    db.find('messages', {}),
    db.find('users', {}),
    db.find('avatars', {}),
    db.find('clientProfiles', {}),
  ]);

  const mine = conversations
    .filter((c) => Array.isArray(c.participants) && c.participants.includes(userId))
    .sort((a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime())
    .map((c) => {
      const otherId = (c.participants as string[]).find((id) => id !== userId) || userId;
      const otherUser = users.find((u) => u._id === otherId);
      const otherAvatar = avatars.find((a) => a.userId === otherId);
      const otherClientProfile = clientProfiles.find((cp) => cp.userId === otherId);
      const convoMsgs = messages.filter((m) => m.conversationId === c._id);
      const unreadCount = convoMsgs.filter(
        (m) => m.senderId !== userId && !(Array.isArray(m.readBy) && m.readBy.includes(userId))
      ).length;

      return {
        ...c,
        otherUser: otherUser
          ? {
              _id: otherUser._id,
              fullName: otherUser.fullName,
              username: otherUser.username,
              role: otherUser.role,
              avatarConfig: otherAvatar?.avatarConfig || otherClientProfile?.avatarConfig || null,
            }
          : null,
        unreadCount,
      };
    });

  return res.json({ success: true, message: 'Conversations loaded', data: mine });
});

router.post('/conversations', authenticate, async (req: AuthenticatedRequest, res) => {
  const recipientId = String(req.body.recipientId || '');
  const projectId = req.body.projectId ? String(req.body.projectId) : null;
  if (!recipientId || recipientId === req.authUser!._id) {
    return res.status(400).json({ success: false, message: 'Valid recipient required' });
  }
  const recipient = await db.findById('users', recipientId);
  if (!recipient) {
    return res.status(404).json({ success: false, message: 'Recipient not found' });
  }

  const all = await db.find('conversations', {});
  const existing = all.find(
    (c) =>
      Array.isArray(c.participants) &&
      c.participants.includes(req.authUser!._id) &&
      c.participants.includes(recipientId)
  );
  if (existing) {
    return res.json({ success: true, message: 'Conversation opened', data: existing });
  }

  const created = await db.insert('conversations', {
    participants: [req.authUser!._id, recipientId],
    projectId,
    lastMessageText: '',
    lastMessageAt: new Date().toISOString(),
  });
  return res.status(201).json({ success: true, message: 'Conversation created', data: created });
});

router.get('/conversations/:id/messages', authenticate, async (req: AuthenticatedRequest, res) => {
  const convo = await db.findById('conversations', String(req.params.id));
  if (!convo || !Array.isArray(convo.participants) || !convo.participants.includes(req.authUser!._id)) {
    return res.status(403).json({ success: false, message: 'Access denied to conversation' });
  }

  const msgs = await db.find('messages', { conversationId: convo._id });
  for (const m of msgs) {
    if (m.senderId !== req.authUser!._id && !(Array.isArray(m.readBy) && m.readBy.includes(req.authUser!._id))) {
      await db.updateById('messages', m._id, { readBy: [...(m.readBy || []), req.authUser!._id] });
    }
  }

  const sorted = msgs.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  return res.json({ success: true, message: 'Messages loaded', data: sorted });
});

router.post('/conversations/:id/messages', authenticate, async (req: AuthenticatedRequest, res) => {
  const body = String(req.body.body || '').trim();
  if (!body || body.length > 3000) {
    return res.status(400).json({ success: false, message: 'Message cannot be empty or exceed 3000 characters' });
  }

  const convo = await db.findById('conversations', String(req.params.id));
  if (!convo || !Array.isArray(convo.participants) || !convo.participants.includes(req.authUser!._id)) {
    return res.status(403).json({ success: false, message: 'Access denied to conversation' });
  }

  const msg = await db.insert('messages', {
    conversationId: convo._id,
    senderId: req.authUser!._id,
    body,
    readBy: [req.authUser!._id],
  });

  await db.updateById('conversations', convo._id, {
    lastMessageText: body.slice(0, 120),
    lastMessageAt: new Date().toISOString(),
  });

  const recipientId = (convo.participants as string[]).find((id) => id !== req.authUser!._id);
  if (recipientId) {
    const recipient = await db.findById('users', recipientId);
    const link = recipient?.role === 'client' ? '/client/messages' : '/freelancer/messages';
    await notifyUser(recipientId, 'new_message', `New message from ${req.authUser!.fullName}`, body.slice(0, 100), link);
  }

  return res.status(201).json({ success: true, message: 'Message sent', data: msg });
});

// ---------- REVIEWS ----------
router.get('/reviews/mine', authenticate, async (req: AuthenticatedRequest, res) => {
  const [received, written, users, projects] = await Promise.all([
    db.find('reviews', { revieweeId: req.authUser!._id }),
    db.find('reviews', { reviewerId: req.authUser!._id }),
    db.find('users', {}),
    db.find('projects', {}),
  ]);
  const userMap = new Map(users.map((u) => [u._id, u]));
  const projectMap = new Map(projects.map((p) => [p._id, p]));

  const mapItem = (r: any) => ({
    ...r,
    reviewerName: userMap.get(r.reviewerId)?.fullName || 'User',
    revieweeName: userMap.get(r.revieweeId)?.fullName || 'User',
    projectTitle: projectMap.get(r.projectId)?.title || 'Project',
  });

  return res.json({
    success: true,
    message: 'Reviews loaded',
    data: {
      received: received.filter((r) => !r.hiddenByAdmin).map(mapItem),
      written: written.map(mapItem),
    },
  });
});

router.post('/reviews', authenticate, async (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    contractId: z.string().min(1),
    workQuality: z.number().int().min(1).max(5),
    communication: z.number().int().min(1).max(5),
    timelyDelivery: z.number().int().min(1).max(5),
    professionalism: z.number().int().min(1).max(5),
    comment: z.string().trim().min(5).max(1500),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: parsed.error.issues[0]?.message || 'Validation failed' });
  }

  const contract = await db.findById('projectContracts', parsed.data.contractId);
  if (!contract || contract.status !== 'Completed') {
    return res.status(400).json({ success: false, message: 'Only completed projects can be reviewed' });
  }

  const reviewerId = req.authUser!._id;
  if (contract.clientId !== reviewerId && contract.freelancerId !== reviewerId) {
    return res.status(403).json({ success: false, message: 'You did not participate in this project' });
  }

  const revieweeId = contract.clientId === reviewerId ? contract.freelancerId : contract.clientId;
  if (revieweeId === reviewerId) {
    return res.status(400).json({ success: false, message: 'Self-reviews are not allowed' });
  }

  const existing = await db.findOne('reviews', { contractId: contract._id, reviewerId });
  if (existing) {
    return res.status(409).json({ success: false, message: 'You have already reviewed this project' });
  }

  const overall =
    Math.round(
      ((parsed.data.workQuality +
        parsed.data.communication +
        parsed.data.timelyDelivery +
        parsed.data.professionalism) /
        4) *
        10
    ) / 10;

  const review = await db.insert('reviews', {
    projectId: contract.projectId,
    contractId: contract._id,
    reviewerId,
    revieweeId,
    reviewerRole: contract.clientId === reviewerId ? 'client' : 'freelancer',
    workQuality: parsed.data.workQuality,
    communication: parsed.data.communication,
    timelyDelivery: parsed.data.timelyDelivery,
    professionalism: parsed.data.professionalism,
    overall,
    comment: parsed.data.comment,
    hiddenByAdmin: false,
  });

  if (revieweeId === contract.freelancerId) {
    await recalculateFreelancerMetrics(revieweeId);
  }

  await notifyUser(
    revieweeId,
    'new_review',
    'New Project Review Received',
    `${req.authUser!.fullName} rated your work ${overall}/5.`,
    revieweeId === contract.freelancerId ? '/freelancer/reviews' : '/client/reviews'
  );

  return res.status(201).json({ success: true, message: 'Review published', data: review });
});

router.post('/reviews/:id/report', authenticate, async (req: AuthenticatedRequest, res) => {
  const reason = String(req.body.reason || '').trim();
  if (reason.length < 5) {
    return res.status(400).json({ success: false, message: 'Provide a clear reason for reporting' });
  }
  const report = await db.insert('reports', {
    reporterId: req.authUser!._id,
    targetType: 'review',
    targetId: String(req.params.id),
    reason,
    status: 'Open',
    resolutionNote: '',
  });
  return res.status(201).json({ success: true, message: 'Report submitted for admin review', data: report });
});

// ---------- NOTIFICATIONS ----------
router.get('/notifications', authenticate, async (req: AuthenticatedRequest, res) => {
  const items = await db.find('notifications', { userId: req.authUser!._id });
  return res.json({
    success: true,
    message: 'Notifications loaded',
    data: items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
  });
});

router.patch('/notifications/:id/read', authenticate, async (req: AuthenticatedRequest, res) => {
  const notif = await db.findById('notifications', String(req.params.id));
  if (!notif || notif.userId !== req.authUser!._id) {
    return res.status(404).json({ success: false, message: 'Notification not found' });
  }
  const updated = await db.updateById('notifications', notif._id, { read: true });
  return res.json({ success: true, message: 'Marked as read', data: updated });
});

router.post('/notifications/read-all', authenticate, async (req: AuthenticatedRequest, res) => {
  const items = await db.find('notifications', { userId: req.authUser!._id, read: false });
  for (const n of items) {
    await db.updateById('notifications', n._id, { read: true });
  }
  return res.json({ success: true, message: 'All notifications marked as read', data: null });
});

export default router;
