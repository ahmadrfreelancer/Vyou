import express from 'express';
import { z } from 'zod';
import { db } from '../db/store.js';
import { AuthenticatedRequest, authenticate, requireRole } from '../middleware/auth.js';
import { notifyUser, recalculateFreelancerMetrics, recordAdminAudit } from '../services/reputationService.js';

const router = express.Router();

router.use(authenticate, requireRole('admin'));

router.get('/overview', async (_req, res) => {
  const [users, avatars, verifications, projects, proposals, contracts, reviews, attempts, badges, reports] =
    await Promise.all([
      db.find('users', {}),
      db.find('avatars', {}),
      db.find('identityVerifications', {}),
      db.find('projects', {}),
      db.find('proposals', {}),
      db.find('projectContracts', {}),
      db.find('reviews', {}),
      db.find('assessmentAttempts', {}),
      db.find('skillBadges', {}),
      db.find('reports', {}),
    ]);

  return res.json({
    success: true,
    message: 'Admin overview loaded',
    data: {
      usersTotal: users.length,
      freelancersCount: users.filter((u) => u.role === 'freelancer').length,
      clientsCount: users.filter((u) => u.role === 'client').length,
      pendingAvatars: avatars.filter((a) => a.status === 'Pending').length,
      pendingVerifications: verifications.filter((v) => v.status === 'Pending').length,
      publishedProjects: projects.filter((p) => p.status === 'Published').length,
      activeContracts: contracts.filter((c) => ['Active', 'Submitted', 'Revision Requested'].includes(c.status)).length,
      completedContracts: contracts.filter((c) => c.status === 'Completed').length,
      totalProposals: proposals.length,
      totalReviews: reviews.length,
      totalAttempts: attempts.length,
      totalBadges: badges.length,
      openReports: reports.filter((r) => r.status === 'Open').length,
    },
  });
});

// ---------- USER MANAGEMENT ----------
router.get('/users', async (req, res) => {
  const { search = '', role = '' } = req.query as Record<string, string>;
  let users = await db.find('users', {});
  if (role) users = users.filter((u) => u.role === role);
  if (search.trim()) {
    const q = search.trim().toLowerCase();
    users = users.filter(
      (u) =>
        u.fullName.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
    );
  }
  const safe = users.map(({ passwordHash: _ph, resetTokenHash: _rt, ...rest }) => rest);
  return res.json({ success: true, message: 'Users fetched', data: safe });
});

router.patch('/users/:id/status', async (req: AuthenticatedRequest, res) => {
  const status = req.body.status === 'suspended' ? 'suspended' : 'active';
  const target = await db.findById('users', String(req.params.id));
  if (!target) return res.status(404).json({ success: false, message: 'User not found' });
  if (target._id === req.authUser!._id) {
    return res.status(400).json({ success: false, message: 'You cannot suspend your own admin account' });
  }
  const updated = await db.updateById('users', target._id, { status });
  await recordAdminAudit(req.authUser!._id, `USER_${status.toUpperCase()}`, 'user', target._id, target.email);
  return res.json({ success: true, message: `User ${status}`, data: updated });
});

// ---------- IDENTITY VERIFICATION REVIEW ----------
router.get('/verifications', async (_req, res) => {
  const [verifs, users] = await Promise.all([db.find('identityVerifications', {}), db.find('users', {})]);
  const userMap = new Map(users.map((u) => [u._id, u]));
  const data = verifs
    .sort((a, b) => {
      const pDiff = (a.status === 'Pending' ? 0 : 1) - (b.status === 'Pending' ? 0 : 1);
      if (pDiff !== 0) return pDiff;
      const tA = new Date(a.submittedAt || a.createdAt || 0).getTime();
      const tB = new Date(b.submittedAt || b.createdAt || 0).getTime();
      return tB - tA;
    })
    .map((v) => {
      const u = userMap.get(v.userId);
      return {
        ...v,
        userFullName: u?.fullName || 'Unknown',
        username: u?.username || '',
        email: u?.email || '',
        cnicFrontUrl: v.cnicFrontFileId ? `/api/v1/uploads/files/${v.cnicFrontFileId}` : null,
        cnicBackUrl: v.cnicBackFileId ? `/api/v1/uploads/files/${v.cnicBackFileId}` : null,
        selfieUrl: v.selfieFileId ? `/api/v1/uploads/files/${v.selfieFileId}` : null,
      };
    });
  return res.json({ success: true, message: 'Verifications fetched', data });
});

router.patch('/verifications/:id', async (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    status: z.enum(['Approved', 'Rejected', 'Resubmission Required']),
    privateAdminNotes: z.string().max(1000).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: 'Invalid verification decision' });
  }
  const verif = await db.findById('identityVerifications', String(req.params.id));
  if (!verif) return res.status(404).json({ success: false, message: 'Submission not found' });

  const updated = await db.updateById('identityVerifications', verif._id, {
    status: parsed.data.status,
    privateAdminNotes: parsed.data.privateAdminNotes || '',
    reviewedAt: new Date().toISOString(),
  });

  await notifyUser(
    verif.userId,
    'identity_reviewed',
    `Identity Verification: ${parsed.data.status}`,
    parsed.data.status === 'Approved'
      ? 'Your identity submission has been approved.'
      : `Verification status updated to ${parsed.data.status}. Please check your onboarding checklist.`,
    '/freelancer/onboarding'
  );

  await recordAdminAudit(
    req.authUser!._id,
    `IDENTITY_${parsed.data.status.toUpperCase()}`,
    'identityVerification',
    verif._id,
    parsed.data.privateAdminNotes || ''
  );

  return res.json({ success: true, message: `Verification marked ${parsed.data.status}`, data: updated });
});

// ---------- AVATAR APPROVALS ----------
router.get('/avatars', async (_req, res) => {
  const [avatars, users] = await Promise.all([db.find('avatars', {}), db.find('users', {})]);
  const userMap = new Map(users.map((u) => [u._id, u]));
  const data = avatars
    .sort((a, b) => (a.status === 'Pending' ? -1 : 1) - (b.status === 'Pending' ? -1 : 1))
    .map((a) => {
      const u = userMap.get(a.userId);
      return {
        ...a,
        userFullName: u?.fullName || 'Unknown',
        username: u?.username || '',
      };
    });
  return res.json({ success: true, message: 'Avatar submissions loaded', data });
});

router.patch('/avatars/:id', async (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    status: z.enum(['Approved', 'Rejected']),
    rejectionReason: z.string().max(500).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, message: 'Invalid status' });

  const avatar = await db.findById('avatars', String(req.params.id));
  if (!avatar) return res.status(404).json({ success: false, message: 'Avatar not found' });

  if (parsed.data.status === 'Rejected' && !parsed.data.rejectionReason?.trim()) {
    return res.status(400).json({ success: false, message: 'Rejection reason is required' });
  }

  const updated = await db.updateById('avatars', avatar._id, {
    status: parsed.data.status,
    rejectionReason: parsed.data.status === 'Rejected' ? parsed.data.rejectionReason?.trim() : null,
    reviewedAt: new Date().toISOString(),
  });

  await recalculateFreelancerMetrics(avatar.userId);

  await notifyUser(
    avatar.userId,
    parsed.data.status === 'Approved' ? 'avatar_approved' : 'avatar_rejected',
    parsed.data.status === 'Approved' ? 'Avatar Approved!' : 'Avatar Needs Revision',
    parsed.data.status === 'Approved'
      ? 'Your vYou avatar is now approved and live across the marketplace.'
      : `Reason: ${parsed.data.rejectionReason}`,
    '/freelancer/avatar'
  );

  await recordAdminAudit(
    req.authUser!._id,
    `AVATAR_${parsed.data.status.toUpperCase()}`,
    'avatar',
    avatar._id,
    parsed.data.rejectionReason || 'Approved'
  );

  return res.json({ success: true, message: `Avatar ${parsed.data.status}`, data: updated });
});

// ---------- CATEGORIES, SKILLS, QUESTIONS, ATTEMPTS, BADGES, LEVELS ----------
router.post('/categories', async (req: AuthenticatedRequest, res) => {
  const name = String(req.body.name || '').trim();
  const description = String(req.body.description || '').trim();
  if (name.length < 2) return res.status(400).json({ success: false, message: 'Category name required' });
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const created = await db.insert('categories', { name, slug, description, active: true });
  await recordAdminAudit(req.authUser!._id, 'CREATE_CATEGORY', 'category', created._id, name);
  return res.status(201).json({ success: true, message: 'Category created', data: created });
});

router.delete('/categories/:id', async (req: AuthenticatedRequest, res) => {
  await db.deleteById('categories', String(req.params.id));
  await recordAdminAudit(req.authUser!._id, 'DELETE_CATEGORY', 'category', String(req.params.id), '');
  return res.json({ success: true, message: 'Category deleted', data: null });
});

router.post('/skills', async (req: AuthenticatedRequest, res) => {
  const name = String(req.body.name || '').trim();
  const categoryId = String(req.body.categoryId || '').trim();
  if (!name || !categoryId) return res.status(400).json({ success: false, message: 'Skill name & category required' });
  const created = await db.insert('skills', { name, categoryId, active: true });
  await recordAdminAudit(req.authUser!._id, 'CREATE_SKILL', 'skill', created._id, name);
  return res.status(201).json({ success: true, message: 'Skill created', data: created });
});

router.delete('/skills/:id', async (req: AuthenticatedRequest, res) => {
  await db.deleteById('skills', String(req.params.id));
  return res.json({ success: true, message: 'Skill deleted', data: null });
});

router.get('/questions', async (req, res) => {
  const categoryId = typeof req.query.categoryId === 'string' ? req.query.categoryId : undefined;
  const [questions, categories] = await Promise.all([
    db.find('assessmentQuestions', categoryId ? { categoryId } : {}),
    db.find('categories', {}),
  ]);
  const catMap = new Map(categories.map((c) => [c._id, c.name]));
  return res.json({
    success: true,
    message: 'Questions fetched',
    data: questions.map((q) => ({ ...q, categoryName: catMap.get(q.categoryId) || 'General' })),
  });
});

router.post('/questions', async (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    assessmentId: z.string().min(1),
    categoryId: z.string().min(1),
    questionText: z.string().trim().min(10),
    choices: z.array(z.string().trim().min(1)).length(4),
    correctIndex: z.number().int().min(0).max(3),
    explanation: z.string().trim().min(5),
    difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced']),
    topic: z.string().trim().min(2),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, message: parsed.error.issues[0]?.message });
  const created = await db.insert('assessmentQuestions', { ...parsed.data, version: 1 });
  await recordAdminAudit(req.authUser!._id, 'CREATE_QUESTION', 'question', created._id, parsed.data.topic);
  return res.status(201).json({ success: true, message: 'Question added', data: created });
});

router.delete('/questions/:id', async (req: AuthenticatedRequest, res) => {
  await db.deleteById('assessmentQuestions', String(req.params.id));
  await recordAdminAudit(req.authUser!._id, 'DELETE_QUESTION', 'question', String(req.params.id), '');
  return res.json({ success: true, message: 'Question deleted', data: null });
});

router.get('/assessments', async (_req, res) => {
  const [assessments, categories, questions] = await Promise.all([
    db.find('assessments', {}),
    db.find('categories', {}),
    db.find('assessmentQuestions', {}),
  ]);
  const catMap = new Map(categories.map((c) => [c._id, c.name]));
  const data = assessments.map((a) => ({
    ...a,
    categoryName: catMap.get(a.categoryId) || 'General',
    bankCount: questions.filter((q) => q.assessmentId === a._id).length,
  }));
  return res.json({ success: true, message: 'Assessments fetched', data });
});

router.get('/attempts', async (_req, res) => {
  const [attempts, users, assessments] = await Promise.all([
    db.find('assessmentAttempts', {}),
    db.find('users', {}),
    db.find('assessments', {}),
  ]);
  const uMap = new Map(users.map((u) => [u._id, u]));
  const aMap = new Map(assessments.map((a) => [a._id, a]));
  const data = attempts
    .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
    .map((att) => ({
      ...att,
      userFullName: uMap.get(att.userId)?.fullName || 'User',
      assessmentTitle: aMap.get(att.assessmentId)?.title || 'Assessment',
    }));
  return res.json({ success: true, message: 'Attempts fetched', data });
});

router.get('/badges', async (_req, res) => {
  const [badges, users] = await Promise.all([db.find('skillBadges', {}), db.find('users', {})]);
  const uMap = new Map(users.map((u) => [u._id, u]));
  return res.json({
    success: true,
    message: 'Badges fetched',
    data: badges.map((b) => ({ ...b, userFullName: uMap.get(b.userId)?.fullName || 'User' })),
  });
});

router.put('/levels/:id', async (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    name: z.string().trim().min(2),
    minProjects: z.number().int().min(0),
    minRating: z.number().min(0).max(5),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, message: 'Invalid level threshold' });
  const updated = await db.updateById('freelancerLevels', String(req.params.id), parsed.data);
  await recordAdminAudit(req.authUser!._id, 'UPDATE_LEVEL_CONFIG', 'level', String(req.params.id), parsed.data.name);
  return res.json({ success: true, message: 'Level configuration updated', data: updated });
});

// ---------- MODERATION, SETTINGS & AUDIT LOGS ----------
router.get('/projects', async (_req, res) => {
  const [projects, users] = await Promise.all([db.find('projects', {}), db.find('users', {})]);
  const uMap = new Map(users.map((u) => [u._id, u]));
  return res.json({
    success: true,
    message: 'Projects loaded',
    data: projects.map((p) => ({ ...p, clientName: uMap.get(p.clientId)?.fullName || 'Client' })),
  });
});

router.patch('/projects/:id', async (req: AuthenticatedRequest, res) => {
  const status = String(req.body.status || '');
  if (!['Published', 'Closed', 'Cancelled'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid moderation status' });
  }
  const updated = await db.updateById('projects', String(req.params.id), { status });
  await recordAdminAudit(req.authUser!._id, 'MODERATE_PROJECT', 'project', String(req.params.id), status);
  return res.json({ success: true, message: 'Project moderated', data: updated });
});

router.get('/reviews', async (_req, res) => {
  const [reviews, users] = await Promise.all([db.find('reviews', {}), db.find('users', {})]);
  const uMap = new Map(users.map((u) => [u._id, u]));
  return res.json({
    success: true,
    message: 'Reviews loaded',
    data: reviews.map((r) => ({
      ...r,
      reviewerName: uMap.get(r.reviewerId)?.fullName || 'User',
      revieweeName: uMap.get(r.revieweeId)?.fullName || 'User',
    })),
  });
});

router.patch('/reviews/:id', async (req: AuthenticatedRequest, res) => {
  const hiddenByAdmin = Boolean(req.body.hiddenByAdmin);
  const updated = await db.updateById('reviews', String(req.params.id), { hiddenByAdmin });
  if (updated) {
    await recalculateFreelancerMetrics(updated.revieweeId);
  }
  await recordAdminAudit(
    req.authUser!._id,
    hiddenByAdmin ? 'HIDE_REVIEW' : 'UNHIDE_REVIEW',
    'review',
    String(req.params.id),
    ''
  );
  return res.json({ success: true, message: 'Review updated', data: updated });
});

router.get('/reports', async (_req, res) => {
  const [reports, users] = await Promise.all([db.find('reports', {}), db.find('users', {})]);
  const uMap = new Map(users.map((u) => [u._id, u]));
  return res.json({
    success: true,
    message: 'Reports loaded',
    data: reports.map((r) => ({ ...r, reporterName: uMap.get(r.reporterId)?.fullName || 'User' })),
  });
});

router.patch('/reports/:id', async (req: AuthenticatedRequest, res) => {
  const status = req.body.status === 'Dismissed' ? 'Dismissed' : 'Resolved';
  const updated = await db.updateById('reports', String(req.params.id), {
    status,
    resolutionNote: String(req.body.resolutionNote || ''),
  });
  await recordAdminAudit(req.authUser!._id, `REPORT_${status.toUpperCase()}`, 'report', String(req.params.id), '');
  return res.json({ success: true, message: 'Report updated', data: updated });
});

router.get('/settings', async (_req, res) => {
  const rows = await db.find('platformSettings', {});
  return res.json({ success: true, message: 'Settings loaded', data: rows[0] || null });
});

router.put('/settings', async (req: AuthenticatedRequest, res) => {
  const rows = await db.find('platformSettings', {});
  const current = rows[0];
  if (!current) return res.status(404).json({ success: false, message: 'Settings not initialized' });
  const updated = await db.updateById('platformSettings', current._id, {
    scoringThresholds: req.body.scoringThresholds || current.scoringThresholds,
  });
  await recordAdminAudit(req.authUser!._id, 'UPDATE_SETTINGS', 'settings', current._id, 'Updated thresholds');
  return res.json({ success: true, message: 'Settings saved', data: updated });
});

router.get('/audit-logs', async (_req, res) => {
  const [logs, users] = await Promise.all([db.find('adminAuditLogs', {}), db.find('users', {})]);
  const uMap = new Map(users.map((u) => [u._id, u]));
  return res.json({
    success: true,
    message: 'Audit logs loaded',
    data: logs
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map((l) => ({ ...l, adminName: uMap.get(l.adminId)?.fullName || 'Admin' })),
  });
});

export default router;
