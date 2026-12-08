import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import express from 'express';
import multer from 'multer';
import { put, del } from '@vercel/blob';
import { z } from 'zod';
import { db } from '../db/store.js';
import { AuthenticatedRequest, authenticate, optionalAuthenticate, requireRole } from '../middleware/auth.js';
import { validateAvatarConfigStrict } from '../../src/components/avatar/avatarValidation.js';
import {
  DEFAULT_SCORING_THRESHOLDS,
  PORTFOLIO_POLICY,
  evaluateAssessmentAttempt,
  validatePortfolioUpload,
} from '../services/marketplaceRules.js';
import { deleteUploadedFileRecord } from './uploadRoutes.js';
import { validateUploadedFileContent } from '../services/uploadValidation.js';
import { notifyUser, recalculateFreelancerMetrics } from '../services/reputationService.js';

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: PORTFOLIO_POLICY.maxFileBytes },
});

function sanitizeVerificationView(verif: any) {
  if (!verif) return null;
  return {
    _id: verif._id,
    userId: verif.userId,
    legalName: verif.legalName,
    country: verif.country,
    documentType: verif.documentType,
    documentReference: verif.documentReference,
    cnicFrontFileId: verif.cnicFrontFileId || '',
    cnicBackFileId: verif.cnicBackFileId || '',
    selfieFileId: verif.selfieFileId || '',
    cnicFrontUrl: verif.cnicFrontFileId ? `/api/v1/uploads/files/${verif.cnicFrontFileId}` : null,
    cnicBackUrl: verif.cnicBackFileId ? `/api/v1/uploads/files/${verif.cnicBackFileId}` : null,
    selfieUrl: verif.selfieFileId ? `/api/v1/uploads/files/${verif.selfieFileId}` : null,
    additionalInfo: verif.additionalInfo || '',
    status: verif.status,
    privateAdminNotes: verif.privateAdminNotes || '',
    reviewedAt: verif.reviewedAt,
    createdAt: verif.createdAt,
    updatedAt: verif.updatedAt,
  };
}

const UPLOADS_ROOT = path.resolve(process.cwd(), 'uploads');

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ---------- PUBLIC REFERENCE ROUTES ----------
router.get('/categories', async (_req, res) => {
  const categories = await db.find('categories', { active: true });
  return res.json({ success: true, message: 'Categories fetched', data: categories });
});

router.get('/skills', async (req, res) => {
  const categoryId = typeof req.query.categoryId === 'string' ? req.query.categoryId : undefined;
  const skills = await db.find('skills', categoryId ? { categoryId, active: true } : { active: true });
  return res.json({ success: true, message: 'Skills fetched', data: skills });
});

router.get('/levels', async (_req, res) => {
  const levels = (await db.find('freelancerLevels', {})).sort((a, b) => Number(a.level) - Number(b.level));
  return res.json({ success: true, message: 'Levels fetched', data: levels });
});

// ---------- FREELANCER DISCOVERY & PUBLIC PROFILES ----------
router.get('/freelancers', optionalAuthenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const {
      search = '',
      category = '',
      skill = '',
      level = '',
      minRating = '',
      maxPrice = '',
      country = '',
      availability = '',
      identityVerified = '',
      skillVerified = '',
      sort = 'rating',
      page = '1',
      limit = '12',
    } = req.query as Record<string, string>;

    const [users, profiles, avatars, badges, verifications, categories, saved] = await Promise.all([
      db.find('users', { role: 'freelancer', status: 'active' }),
      db.find('freelancerProfiles', {}),
      db.find('avatars', {}),
      db.find('skillBadges', {}),
      db.find('identityVerifications', {}),
      db.find('categories', {}),
      req.authUser ? db.find('savedFreelancers', { clientId: req.authUser._id }) : Promise.resolve([]),
    ]);

    const userMap = new Map(users.map((u) => [u._id, u]));
    const avatarMap = new Map(avatars.map((a) => [a.userId, a]));
    const verifMap = new Map(verifications.map((v) => [v.userId, v]));
    const catMap = new Map(categories.map((c) => [c._id, c]));
    const savedSet = new Set(saved.map((s) => s.freelancerId));

    let items = profiles
      .filter((p) => {
        if (!userMap.has(p.userId) || !p.profileActivated) return false;
        const verif = verifMap.get(p.userId);
        // Strictly hide freelancers from Explore until an admin approves their identity verification
        return verif?.status === 'Approved';
      })
      .map((p) => {
        const u = userMap.get(p.userId)!;
        const av = avatarMap.get(p.userId);
        const verif = verifMap.get(p.userId);
        const userBadges = badges.filter((b) => b.userId === p.userId);
        const cat = catMap.get(p.categoryId);

        return {
          userId: u._id,
          fullName: u.fullName,
          username: u.username,
          title: p.title,
          bio: p.bio,
          country: p.country,
          city: p.city,
          categoryId: p.categoryId,
          categoryName: cat?.name || 'General',
          skills: p.skills || [],
          startingPrice: Number(p.startingPrice || 150),
          availability: p.availability || 'Available',
          level: Number(p.level || 0),
          levelName: p.levelName || 'Unranked',
          rating: Number(p.rating || 0),
          reviewCount: Number(p.reviewCount || 0),
          completedProjects: Number(p.completedProjects || 0),
          avatarConfig: av?.avatarConfig || null,
          avatarStatus: av?.status || 'Not Started',
          identityVerified: verif?.status === 'Approved',
          skillBadges: userBadges.map((b) => ({ _id: b._id, name: b.name, tier: b.tier })),
          saved: savedSet.has(u._id),
          createdAt: p.createdAt,
        };
      });

    const q = search.trim().toLowerCase();
    if (q) {
      items = items.filter(
        (item) =>
          item.fullName.toLowerCase().includes(q) ||
          item.username.toLowerCase().includes(q) ||
          item.title.toLowerCase().includes(q) ||
          item.categoryName.toLowerCase().includes(q) ||
          item.skills.some((s: string) => s.toLowerCase().includes(q))
      );
    }

    if (category) {
      items = items.filter((i) => i.categoryId === category || i.categoryName.toLowerCase() === category.toLowerCase());
    }
    if (skill) {
      const sk = skill.toLowerCase();
      items = items.filter((i) => i.skills.some((s: string) => s.toLowerCase().includes(sk)));
    }
    if (level) {
      items = items.filter((i) => i.level >= Number(level));
    }
    if (minRating) {
      items = items.filter((i) => i.rating >= Number(minRating));
    }
    if (maxPrice) {
      items = items.filter((i) => i.startingPrice <= Number(maxPrice));
    }
    if (country) {
      items = items.filter((i) => i.country.toLowerCase().includes(country.toLowerCase()));
    }
    if (availability) {
      items = items.filter((i) => i.availability === availability);
    }
    if (identityVerified === 'true') {
      items = items.filter((i) => i.identityVerified);
    }
    if (skillVerified === 'true') {
      items = items.filter((i) => i.skillBadges.length > 0);
    }

    if (sort === 'completed') {
      items.sort((a, b) => b.completedProjects - a.completedProjects);
    } else if (sort === 'newest') {
      items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sort === 'price_asc') {
      items.sort((a, b) => a.startingPrice - b.startingPrice);
    } else {
      items.sort((a, b) => b.rating - a.rating || b.completedProjects - a.completedProjects);
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / limitNum));
    const paged = items.slice((pageNum - 1) * limitNum, pageNum * limitNum);

    return res.json({
      success: true,
      message: 'Freelancers fetched',
      data: {
        items: paged,
        pagination: { total, page: pageNum, limit: limitNum, totalPages },
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load freelancers' });
  }
});

router.get('/freelancers/:username', optionalAuthenticate, async (req: AuthenticatedRequest, res) => {
  const username = String(req.params.username || '').toLowerCase();
  const user = await db.findOne('users', { username, role: 'freelancer' });
  if (!user || user.status === 'suspended') {
    return res.status(404).json({ success: false, message: 'Freelancer profile not found' });
  }

  const [profile, avatar, verif, badges, portfolio, services, reviews, categories, usersAll] = await Promise.all([
    db.findOne('freelancerProfiles', { userId: user._id }),
    db.findOne('avatars', { userId: user._id }),
    db.findOne('identityVerifications', { userId: user._id }),
    db.find('skillBadges', { userId: user._id }),
    db.find('portfolioProjects', { userId: user._id }),
    db.find('services', { userId: user._id, published: true }),
    db.find('reviews', { revieweeId: user._id }),
    db.find('categories', {}),
    db.find('users', {}),
  ]);

  if (!profile) {
    return res.status(404).json({ success: false, message: 'Freelancer profile incomplete' });
  }

  const isOwnerOrAdmin = req.authUser && (req.authUser._id === user._id || req.authUser.role === 'admin');
  if (!isOwnerOrAdmin && verif?.status !== 'Approved') {
    return res.status(403).json({
      success: false,
      message: 'This freelancer profile is not publicly listed until identity verification is approved by an administrator.',
    });
  }

  const cat = categories.find((c) => c._id === profile.categoryId);
  const reviewerMap = new Map(usersAll.map((u) => [u._id, u]));
  const visibleReviews = reviews
    .filter((r) => !r.hiddenByAdmin)
    .map((r) => ({
      _id: r._id,
      overall: r.overall,
      workQuality: r.workQuality,
      communication: r.communication,
      timelyDelivery: r.timelyDelivery,
      professionalism: r.professionalism,
      comment: r.comment,
      createdAt: r.createdAt,
      reviewerName: reviewerMap.get(r.reviewerId)?.fullName || 'Client',
    }));

  return res.json({
    success: true,
    message: 'Freelancer profile loaded',
    data: {
      userId: user._id,
      fullName: user.fullName,
      username: user.username,
      title: profile.title,
      bio: profile.bio,
      country: profile.country,
      city: profile.city,
      industry: profile.industry,
      categoryName: cat?.name || 'General',
      skills: profile.skills || [],
      experienceYears: profile.experienceYears,
      languages: profile.languages || [],
      startingPrice: profile.startingPrice,
      availability: profile.availability,
      socialLinks: profile.socialLinks || {},
      level: profile.level,
      levelName: profile.levelName,
      rating: profile.rating,
      reviewCount: profile.reviewCount,
      completedProjects: profile.completedProjects,
      avatarConfig: avatar?.avatarConfig || null,
      avatarStatus: avatar?.status || 'Not Started',
      identityVerified: verif?.status === 'Approved',
      skillBadges: badges,
      portfolio,
      services,
      reviews: visibleReviews,
    },
  });
});

// ---------- AVATARS ----------
router.get('/avatars/me', authenticate, async (req: AuthenticatedRequest, res) => {
  const avatar = await db.findOne('avatars', { userId: req.authUser!._id });
  return res.json({ success: true, message: 'Avatar fetched', data: avatar });
});

router.put('/avatars/draft', authenticate, async (req: AuthenticatedRequest, res) => {
  const validation = validateAvatarConfigStrict(req.body?.avatarConfig);
  if (!validation.valid) {
    return res.status(400).json({
      success: false,
      message: validation.errors[0] || 'Invalid avatar configuration',
      errors: validation.errors,
    });
  }

  const existing = await db.findOne('avatars', { userId: req.authUser!._id });
  if (existing) {
    const updated = await db.updateById('avatars', existing._id, {
      avatarConfig: validation.config,
      avatarVersion: Number(existing.avatarVersion || 1) + 1,
      status: existing.status === 'Approved' ? 'Draft' : 'Draft',
      rejectionReason: null,
    });
    return res.json({ success: true, message: 'Avatar draft saved', data: updated });
  }

  const created = await db.insert('avatars', {
    userId: req.authUser!._id,
    avatarConfig: validation.config,
    avatarVersion: 1,
    status: 'Draft',
    reviewedAt: null,
    rejectionReason: null,
  });
  return res.json({ success: true, message: 'Avatar draft saved', data: created });
});

router.post('/avatars/submit', authenticate, async (req: AuthenticatedRequest, res) => {
  const validation = validateAvatarConfigStrict(req.body?.avatarConfig);
  if (!validation.valid) {
    return res.status(400).json({
      success: false,
      message: validation.errors[0] || 'Invalid avatar configuration',
      errors: validation.errors,
    });
  }

  const existing = await db.findOne('avatars', { userId: req.authUser!._id });
  let saved;
  if (existing) {
    saved = await db.updateById('avatars', existing._id, {
      avatarConfig: validation.config,
      avatarVersion: Number(existing.avatarVersion || 1) + 1,
      status: 'Pending',
      rejectionReason: null,
    });
  } else {
    saved = await db.insert('avatars', {
      userId: req.authUser!._id,
      avatarConfig: validation.config,
      avatarVersion: 1,
      status: 'Pending',
      reviewedAt: null,
      rejectionReason: null,
    });
  }

  await notifyUser(
    req.authUser!._id,
    'avatar_submitted',
    'Avatar Submitted for Review',
    'Your personalized digital avatar is queued for administrator approval.',
    '/freelancer/avatar'
  );

  return res.json({ success: true, message: 'Avatar submitted for admin approval', data: saved });
});

// ---------- IDENTITY VERIFICATION ----------
router.get('/verification/me', authenticate, async (req: AuthenticatedRequest, res) => {
  const verif = await db.findOne('identityVerifications', { userId: req.authUser!._id });
  return res.json({ success: true, message: 'Verification status loaded', data: sanitizeVerificationView(verif) });
});

router.post('/verification/submit', authenticate, async (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    legalName: z.string().trim().min(2).max(120),
    country: z.string().trim().min(2).max(80),
    documentType: z.enum(['CNIC / National ID', 'National ID', 'Passport', 'Driver License']),
    documentReference: z.string().trim().min(4).max(120),
    cnicFrontFileId: z.string().trim().min(1, 'CNIC front photo is required'),
    cnicBackFileId: z.string().trim().min(1, 'CNIC back photo is required'),
    selfieFileId: z.string().trim().min(1, 'Freelancer selfie photo is required'),
    additionalInfo: z.string().trim().max(500).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: parsed.error.issues[0]?.message || 'Validation failed' });
  }

  const userId = req.authUser!._id;
  const [frontFile, backFile, selfieFile] = await Promise.all([
    db.findById('uploadedFiles', parsed.data.cnicFrontFileId),
    db.findById('uploadedFiles', parsed.data.cnicBackFileId),
    db.findById('uploadedFiles', parsed.data.selfieFileId),
  ]);

  if (
    !frontFile ||
    frontFile.deletedAt ||
    frontFile.ownerId !== userId ||
    frontFile.category !== 'cnic_front' ||
    !frontFile.isPrivate
  ) {
    return res.status(400).json({ success: false, message: 'Invalid or missing private CNIC front image.' });
  }
  if (
    !backFile ||
    backFile.deletedAt ||
    backFile.ownerId !== userId ||
    backFile.category !== 'cnic_back' ||
    !backFile.isPrivate
  ) {
    return res.status(400).json({ success: false, message: 'Invalid or missing private CNIC back image.' });
  }
  if (
    !selfieFile ||
    selfieFile.deletedAt ||
    selfieFile.ownerId !== userId ||
    selfieFile.category !== 'identity_selfie' ||
    !selfieFile.isPrivate
  ) {
    return res.status(400).json({ success: false, message: 'Invalid or missing private selfie photo.' });
  }

  const existing = await db.findOne('identityVerifications', { userId });
  const staleFileIds: string[] = [];
  if (existing) {
    if (existing.cnicFrontFileId && existing.cnicFrontFileId !== frontFile._id) {
      staleFileIds.push(existing.cnicFrontFileId);
    }
    if (existing.cnicBackFileId && existing.cnicBackFileId !== backFile._id) {
      staleFileIds.push(existing.cnicBackFileId);
    }
    if (existing.selfieFileId && existing.selfieFileId !== selfieFile._id) {
      staleFileIds.push(existing.selfieFileId);
    }
  }

  let record;
  if (existing) {
    record = await db.updateById('identityVerifications', existing._id, {
      ...parsed.data,
      additionalInfo: parsed.data.additionalInfo || '',
      status: 'Pending',
      reviewedAt: null,
    });
  } else {
    record = await db.insert('identityVerifications', {
      userId,
      ...parsed.data,
      additionalInfo: parsed.data.additionalInfo || '',
      status: 'Pending',
      privateAdminNotes: '',
      reviewedAt: null,
    });
  }

  for (const staleId of staleFileIds) {
    await deleteUploadedFileRecord(staleId).catch(() => undefined);
  }

  await notifyUser(
    userId,
    'identity_submitted',
    'Identity Verification Submitted',
    'Your CNIC front/back and selfie documents are queued for administrator review. Selling unlocks upon approval.',
    '/freelancer/onboarding'
  );

  return res.json({
    success: true,
    message: 'Identity verification submitted for admin review',
    data: sanitizeVerificationView(record),
  });
});

// ---------- FREELANCER DASHBOARD, PROFILE, ONBOARDING & SKILLS ----------
router.get('/freelancer/dashboard', authenticate, requireRole('freelancer'), async (req: AuthenticatedRequest, res) => {
  const userId = req.authUser!._id;
  const [profile, avatar, verif, badges, portfolio, services, proposals, contracts, notifications, levelHistory, levels] =
    await Promise.all([
      db.findOne('freelancerProfiles', { userId }),
      db.findOne('avatars', { userId }),
      db.findOne('identityVerifications', { userId }),
      db.find('skillBadges', { userId }),
      db.find('portfolioProjects', { userId }),
      db.find('services', { userId }),
      db.find('proposals', { freelancerId: userId }),
      db.find('projectContracts', { freelancerId: userId }),
      db.find('notifications', { userId }),
      db.find('levelHistory', { userId }),
      db.find('freelancerLevels', {}),
    ]);

  // Calculate real profile completion percentage
  const checkpoints = [
    Boolean(profile?.title),
    Boolean(profile?.bio),
    Boolean(profile?.country),
    Boolean(profile?.categoryId),
    Boolean(profile?.skills?.length > 0),
    Boolean(avatar && avatar.status !== 'Not Started'),
    Boolean(verif && verif.status !== 'Not Submitted'),
    badges.length > 0,
    portfolio.length > 0,
    services.length > 0,
  ];
  const profileCompletion = Math.round((checkpoints.filter(Boolean).length / checkpoints.length) * 100);

  const metrics = await recalculateFreelancerMetrics(userId);

  return res.json({
    success: true,
    message: 'Dashboard data loaded',
    data: {
      profile: metrics?.profile || profile,
      levelEvaluation: metrics?.evaluation || null,
      levels: levels.sort((a, b) => Number(a.level) - Number(b.level)),
      levelHistory,
      avatar,
      verification: sanitizeVerificationView(verif),
      badges,
      portfolioCount: portfolio.length,
      servicesCount: services.length,
      profileCompletion,
      proposalStats: {
        total: proposals.length,
        submitted: proposals.filter((p) => p.status === 'Submitted').length,
        shortlisted: proposals.filter((p) => p.status === 'Shortlisted').length,
        accepted: proposals.filter((p) => p.status === 'Accepted').length,
      },
      activeContracts: contracts.filter((c) => ['Active', 'Submitted', 'Revision Requested'].includes(c.status)),
      recentNotifications: notifications
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 6),
    },
  });
});

router.put('/freelancer/profile', authenticate, requireRole('freelancer'), async (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    fullName: z.string().trim().min(2).max(80).optional(),
    title: z.string().trim().max(120).optional(),
    bio: z.string().trim().max(2000).optional(),
    country: z.string().trim().max(80).optional(),
    city: z.string().trim().max(80).optional(),
    industry: z.string().trim().max(80).optional(),
    categoryId: z.string().trim().max(60).optional(),
    skills: z.array(z.string().trim().max(40)).max(15).optional(),
    experienceYears: z.number().min(0).max(60).optional(),
    languages: z.array(z.string().trim().max(40)).max(10).optional(),
    startingPrice: z.number().min(5).max(50000).optional(),
    availability: z.enum(['Available', 'Limited', 'Unavailable']).optional(),
    socialLinks: z
      .object({
        website: z.string().max(200).optional(),
        github: z.string().max(200).optional(),
        linkedin: z.string().max(200).optional(),
        dribbble: z.string().max(200).optional(),
      })
      .optional(),
    profileActivated: z.boolean().optional(),
    onboardingStep: z.number().min(1).max(11).optional(),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: parsed.error.issues[0]?.message || 'Validation failed' });
  }

  const userId = req.authUser!._id;
  if (parsed.data.fullName) {
    await db.updateById('users', userId, { fullName: parsed.data.fullName });
  }

  const existing = await db.findOne('freelancerProfiles', { userId });
  const { fullName: _ignored, ...profileUpdates } = parsed.data;
  if (!existing) {
    return res.status(404).json({ success: false, message: 'Freelancer profile not found' });
  }

  await db.updateById('freelancerProfiles', existing._id, profileUpdates);
  const metrics = await recalculateFreelancerMetrics(userId);
  return res.json({ success: true, message: 'Freelancer profile updated', data: metrics?.profile || existing });
});

// ---------- ASSESSMENTS & SKILL BADGES ----------
router.get('/assessments', authenticate, async (req: AuthenticatedRequest, res) => {
  const [assessments, categories, attempts, badges] = await Promise.all([
    db.find('assessments', { active: true }),
    db.find('categories', {}),
    db.find('assessmentAttempts', { userId: req.authUser!._id }),
    db.find('skillBadges', { userId: req.authUser!._id }),
  ]);

  const catMap = new Map(categories.map((c) => [c._id, c]));
  const data = assessments.map((a) => {
    const userAttempts = attempts.filter((att) => att.assessmentId === a._id);
    const badge = badges.find((b) => b.assessmentId === a._id);
    return {
      ...a,
      categoryName: catMap.get(a.categoryId)?.name || 'General',
      attemptsCount: userAttempts.length,
      bestScore: userAttempts.reduce((max, cur) => Math.max(max, Number(cur.scorePercentage || 0)), 0),
      earnedBadge: badge || null,
    };
  });

  return res.json({ success: true, message: 'Assessments loaded', data });
});

router.post('/assessments/:id/start', authenticate, requireRole('freelancer'), async (req: AuthenticatedRequest, res) => {
  const assessment = await db.findById('assessments', String(req.params.id));
  if (!assessment || !assessment.active) {
    return res.status(404).json({ success: false, message: 'Assessment not found' });
  }

  const allQuestions = await db.find('assessmentQuestions', { assessmentId: assessment._id });
  const selected = shuffleArray(allQuestions).slice(0, Number(assessment.questionCount || 10));

  // Randomize choice order per question and track mapping implicitly by sending choice indices cleanly
  // Never expose correctIndex or explanation before submission!
  const clientQuestions = selected.map((q) => {
    const indexedChoices = (q.choices as string[]).map((text, idx) => ({ text, originalIndex: idx }));
    const shuffled = shuffleArray(indexedChoices);
    return {
      _id: q._id,
      questionText: q.questionText,
      topic: q.topic,
      difficulty: q.difficulty,
      choices: shuffled.map((c) => ({ text: c.text, value: c.originalIndex })),
    };
  });

  return res.json({
    success: true,
    message: 'Assessment started',
    data: {
      assessment: {
        _id: assessment._id,
        title: assessment.title,
        timeLimitMinutes: assessment.timeLimitMinutes,
        questionCount: clientQuestions.length,
      },
      startedAt: new Date().toISOString(),
      questions: clientQuestions,
    },
  });
});

router.post('/assessments/:id/submit', authenticate, requireRole('freelancer'), async (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    startedAt: z.string(),
    answers: z.array(
      z.object({
        questionId: z.string(),
        selectedIndex: z.number().int().min(-1).max(3),
      })
    ),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: 'Invalid assessment submission format' });
  }

  const assessment = await db.findById('assessments', String(req.params.id));
  if (!assessment) {
    return res.status(404).json({ success: false, message: 'Assessment not found' });
  }

  const [questions, categories, settingsRows] = await Promise.all([
    db.find('assessmentQuestions', { assessmentId: assessment._id }),
    db.find('categories', {}),
    db.find('platformSettings', {}),
  ]);

  const thresholds = settingsRows[0]?.scoringThresholds || DEFAULT_SCORING_THRESHOLDS;
  const evaluation = evaluateAssessmentAttempt(
    parsed.data.answers,
    questions.map((q) => ({
      id: q._id,
      correctIndex: Number(q.correctIndex),
      explanation: String(q.explanation || ''),
    })),
    thresholds
  );

  const attempt = await db.insert('assessmentAttempts', {
    userId: req.authUser!._id,
    assessmentId: assessment._id,
    categoryId: assessment.categoryId,
    questionIds: parsed.data.answers.map((a) => a.questionId),
    answers: evaluation.breakdown,
    scorePercentage: evaluation.percentage,
    tier: evaluation.tier,
    passed: evaluation.passed,
    startedAt: parsed.data.startedAt,
    submittedAt: new Date().toISOString(),
  });

  let badge = null;
  if (evaluation.passed && evaluation.tier !== 'Not Passed') {
    const category = categories.find((c) => c._id === assessment.categoryId);
    const badgeName = `${category?.name || assessment.title} — ${evaluation.tier}`;
    const existingBadge = await db.findOne('skillBadges', {
      userId: req.authUser!._id,
      assessmentId: assessment._id,
    });

    if (existingBadge) {
      if (evaluation.percentage >= Number(existingBadge.scorePercentage || 0)) {
        badge = await db.updateById('skillBadges', existingBadge._id, {
          name: badgeName,
          tier: evaluation.tier,
          scorePercentage: evaluation.percentage,
          awardedAt: new Date().toISOString(),
        });
      } else {
        badge = existingBadge;
      }
    } else {
      badge = await db.insert('skillBadges', {
        userId: req.authUser!._id,
        assessmentId: assessment._id,
        categoryId: assessment.categoryId,
        name: badgeName,
        tier: evaluation.tier,
        scorePercentage: evaluation.percentage,
        awardedAt: new Date().toISOString(),
      });
    }

    await notifyUser(
      req.authUser!._id,
      'badge_earned',
      `Badge Earned: ${badgeName}`,
      `You scored ${evaluation.percentage}% on ${assessment.title} and earned the ${evaluation.tier} badge.`,
      '/freelancer/badges'
    );
  }

  await recalculateFreelancerMetrics(req.authUser!._id);

  return res.json({
    success: true,
    message: evaluation.passed ? `Passed with ${evaluation.tier} tier!` : 'Assessment completed',
    data: {
      attempt,
      evaluation,
      badge,
    },
  });
});

router.get('/assessments/attempts/me', authenticate, async (req: AuthenticatedRequest, res) => {
  const attempts = await db.find('assessmentAttempts', { userId: req.authUser!._id });
  return res.json({
    success: true,
    message: 'Attempt history fetched',
    data: attempts.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()),
  });
});

router.get('/badges/me', authenticate, async (req: AuthenticatedRequest, res) => {
  const badges = await db.find('skillBadges', { userId: req.authUser!._id });
  return res.json({ success: true, message: 'Badges fetched', data: badges });
});

// ---------- PORTFOLIO & FILE UPLOADS ----------
router.get('/portfolio/me', authenticate, requireRole('freelancer'), async (req: AuthenticatedRequest, res) => {
  const items = await db.find('portfolioProjects', { userId: req.authUser!._id });
  const allPortfolio = await db.find('portfolioProjects', {});
  const globalBytes = allPortfolio.reduce((acc, p) => acc + Number(p.fileSizeBytes || 0), 0);
  const userBytes = items.reduce((acc, p) => acc + Number(p.fileSizeBytes || 0), 0);

  return res.json({
    success: true,
    message: 'Portfolio fetched',
    data: {
      items,
      quota: {
        userEntries: items.length,
        maxEntries: PORTFOLIO_POLICY.maxEntriesPerFreelancer,
        userBytes,
        globalBytes,
        globalMaxBytes: PORTFOLIO_POLICY.globalMaxBytes,
        maxFileBytes: PORTFOLIO_POLICY.maxFileBytes,
        maxImageBytes: PORTFOLIO_POLICY.maxImageBytes,
      },
    },
  });
});

router.post(
  '/portfolio/upload',
  authenticate,
  requireRole('freelancer'),
  upload.single('file'),
  async (req: AuthenticatedRequest, res) => {
    try {
      const file = req.file;
      if (!file) {
        return res.status(400).json({ success: false, message: 'No file uploaded' });
      }

      const [userItems, allItems] = await Promise.all([
        db.find('portfolioProjects', { userId: req.authUser!._id }),
        db.find('portfolioProjects', {}),
      ]);

      const globalBytes = allItems.reduce((acc, i) => acc + Number(i.fileSizeBytes || 0), 0);
      const check = validatePortfolioUpload({
        fileSizeBytes: file.size,
        mimeType: file.mimetype,
        currentEntriesCount: userItems.length,
        currentGlobalBytes: globalBytes,
      });

      if (!check.ok) {
        return res.status(400).json({ success: false, message: check.reason });
      }

      const uploadCategory =
        req.body?.assetKind === 'certificate'
          ? 'certificate'
          : file.mimetype === 'application/pdf'
          ? 'portfolio_pdf'
          : 'portfolio_image';

      const sigCheck = validateUploadedFileContent({
        category: uploadCategory,
        headerBytes: file.buffer.subarray(0, 32),
        sizeBytes: file.size,
        declaredMimeType: file.mimetype,
      });
      if (!sigCheck.ok) {
        return res.status(400).json({ success: false, message: sigCheck.reason });
      }

      const extMap: Record<string, string> = {
        'image/jpeg': '.jpg',
        'image/png': '.png',
        'image/webp': '.webp',
        'application/pdf': '.pdf',
      };
      const ext = extMap[sigCheck.verifiedMime] || '.bin';
      const safeFilename = `${crypto.randomUUID()}${ext}`;

      let fileUrl = '';
      let storageProvider: 'vercel_blob' | 'local' = 'local';
      let blobPathname = '';
      let localPath = '';

      const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
      if (blobToken) {
        const folder = uploadCategory === 'certificate' ? 'certificates' : 'portfolio';
        const blob = await put(`${folder}/${req.authUser!._id}/${safeFilename}`, file.buffer, {
          access: 'public',
          contentType: sigCheck.verifiedMime,
        });
        fileUrl = blob.url;
        blobPathname = blob.pathname;
        storageProvider = 'vercel_blob';
      } else if (process.env.NODE_ENV === 'production' || process.env.VERCEL) {
        return res.status(500).json({
          success: false,
          message: 'Persistent upload storage is not configured (missing BLOB_READ_WRITE_TOKEN).',
        });
      } else {
        const userDir = path.resolve(UPLOADS_ROOT, req.authUser!._id);
        if (!userDir.startsWith(UPLOADS_ROOT + path.sep)) {
          return res.status(400).json({ success: false, message: 'Invalid storage path' });
        }
        fs.mkdirSync(userDir, { recursive: true });
        const targetPath = path.resolve(userDir, safeFilename);
        if (!targetPath.startsWith(userDir + path.sep)) {
          return res.status(400).json({ success: false, message: 'Invalid filename' });
        }
        fs.writeFileSync(targetPath, file.buffer);
        localPath = `${req.authUser!._id}/${safeFilename}`;
        fileUrl = `/uploads/${localPath}`;
      }

      const fileRecord = await db.insert('uploadedFiles', {
        ownerId: req.authUser!._id,
        category: uploadCategory,
        isPrivate: false,
        storageProvider,
        blobUrl: storageProvider === 'vercel_blob' ? fileUrl : '',
        blobPathname,
        localPath,
        mimeType: sigCheck.verifiedMime,
        sizeBytes: file.size,
        verifiedSignature: true,
        deletedAt: null,
      });

      return res.json({
        success: true,
        message: 'File uploaded',
        data: {
          fileId: fileRecord._id,
          fileUrl,
          fileMimeType: sigCheck.verifiedMime,
          fileSizeBytes: file.size,
        },
      });
    } catch {
      return res.status(500).json({ success: false, message: 'Upload failed' });
    }
  }
);

router.post('/portfolio', authenticate, requireRole('freelancer'), async (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    title: z.string().trim().min(2, 'Project title must be at least 2 characters').max(120),
    description: z.string().trim().min(10, 'Description must be at least 10 characters').max(2000),
    category: z.string().trim().min(2, 'Please select or enter a category').max(80),
    skills: z.array(z.string().trim().max(40)).max(10).default([]),
    assetKind: z.enum(['portfolio', 'certificate']).default('portfolio'),
    fileId: z.string().max(120).optional(),
    thumbnailUrl: z.string().max(500).optional(),
    fileUrl: z.string().max(500).optional(),
    fileMimeType: z.string().max(80).optional(),
    fileSizeBytes: z.number().min(0).max(PORTFOLIO_POLICY.maxFileBytes).optional(),
    externalUrl: z.string().max(500).optional(),
    videoUrl: z.string().max(500).optional(),
    projectDate: z.string().max(30).optional(),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: parsed.error.issues[0]?.message || 'Validation failed' });
  }

  const userItems = await db.find('portfolioProjects', { userId: req.authUser!._id });
  if (userItems.length >= PORTFOLIO_POLICY.maxEntriesPerFreelancer) {
    return res.status(400).json({ success: false, message: 'Maximum 20 portfolio entries reached.' });
  }

  let resolvedFileId = parsed.data.fileId || '';
  let resolvedFileUrl = parsed.data.fileUrl || '';
  let resolvedMime = parsed.data.fileMimeType || '';
  let resolvedSize = parsed.data.fileSizeBytes || 0;

  if (resolvedFileId) {
    const fileDoc = await db.findById('uploadedFiles', resolvedFileId);
    if (
      !fileDoc ||
      fileDoc.deletedAt ||
      fileDoc.ownerId !== req.authUser!._id ||
      fileDoc.isPrivate ||
      !['portfolio_image', 'portfolio_pdf', 'certificate'].includes(fileDoc.category)
    ) {
      return res.status(400).json({ success: false, message: 'Invalid or unauthorized uploaded asset reference.' });
    }
    resolvedFileUrl =
      fileDoc.storageProvider === 'vercel_blob' ? fileDoc.blobUrl : `/uploads/${fileDoc.localPath}`;
    resolvedMime = fileDoc.mimeType;
    resolvedSize = fileDoc.sizeBytes;
  }

  const item = await db.insert('portfolioProjects', {
    userId: req.authUser!._id,
    ...parsed.data,
    fileId: resolvedFileId,
    thumbnailUrl: parsed.data.thumbnailUrl || (resolvedMime.startsWith('image/') ? resolvedFileUrl : ''),
    fileUrl: resolvedFileUrl,
    fileMimeType: resolvedMime,
    fileSizeBytes: resolvedSize,
    externalUrl: parsed.data.externalUrl || '',
    videoUrl: parsed.data.videoUrl || '',
    projectDate: parsed.data.projectDate || new Date().toISOString().slice(0, 7),
  });

  return res.status(201).json({ success: true, message: 'Portfolio entry added', data: item });
});

router.delete('/portfolio/:id', authenticate, requireRole('freelancer'), async (req: AuthenticatedRequest, res) => {
  const item = await db.findById('portfolioProjects', String(req.params.id));
  if (!item) {
    return res.status(404).json({ success: false, message: 'Portfolio item not found' });
  }
  if (item.userId !== req.authUser!._id) {
    return res.status(403).json({ success: false, message: 'You can only delete your own portfolio items' });
  }

  if (item.fileId) {
    await deleteUploadedFileRecord(item.fileId).catch(() => undefined);
  } else if (item.fileUrl) {
    if (item.fileUrl.startsWith('https://') && process.env.BLOB_READ_WRITE_TOKEN?.trim()) {
      try {
        await del(item.fileUrl, { token: process.env.BLOB_READ_WRITE_TOKEN.trim() });
      } catch {
        // Non-fatal if already removed
      }
    } else if (item.fileUrl.startsWith('/uploads/')) {
      const rel = item.fileUrl.replace(/^\/uploads\//, '');
      const resolved = path.resolve(UPLOADS_ROOT, rel);
      if (resolved.startsWith(UPLOADS_ROOT + path.sep) && fs.existsSync(resolved)) {
        fs.unlinkSync(resolved);
      }
    }
  }

  await db.deleteById('portfolioProjects', item._id);
  return res.json({ success: true, message: 'Portfolio item deleted', data: null });
});

// ---------- SERVICES ----------
router.get('/services/me', authenticate, requireRole('freelancer'), async (req: AuthenticatedRequest, res) => {
  const services = await db.find('services', { userId: req.authUser!._id });
  return res.json({ success: true, message: 'Services loaded', data: services });
});

router.post('/services', authenticate, requireRole('freelancer'), async (req: AuthenticatedRequest, res) => {
  const verif = await db.findOne('identityVerifications', { userId: req.authUser!._id });
  if (verif?.status !== 'Approved') {
    return res.status(403).json({
      success: false,
      message: 'Identity verification (CNIC front/back & selfie) must be approved by an admin before creating or selling services.',
    });
  }

  const pkgSchema = z.object({
    price: z.coerce.number().min(5, 'Package price must be at least $5').max(50000),
    deliveryDays: z.coerce.number().int().min(1).max(180),
    revisions: z.coerce.number().int().min(0).max(50),
    description: z.string().trim().min(3).max(300),
  });

  const schema = z.object({
    title: z.string().trim().min(5, 'Service title must be at least 5 characters').max(120),
    category: z.string().trim().min(2, 'Please select or enter a service category').max(80),
    description: z.string().trim().min(15, 'Service description must be at least 15 characters').max(2000),
    skills: z.array(z.string().trim().max(40)).max(10).default([]),
    thumbnailFileId: z.string().max(120).optional(),
    thumbnailUrl: z.string().max(500).optional(),
    packages: z.object({
      basic: pkgSchema,
      standard: pkgSchema,
      premium: pkgSchema,
    }),
    deliverables: z.array(z.string().trim().max(160)).max(10).default([]),
    requirements: z.string().trim().max(500).default(''),
    published: z.boolean().default(true),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: parsed.error.issues[0]?.message || 'Validation failed' });
  }

  let resolvedThumbUrl = parsed.data.thumbnailUrl || '';
  if (parsed.data.thumbnailFileId) {
    const fileDoc = await db.findById('uploadedFiles', parsed.data.thumbnailFileId);
    if (!fileDoc || fileDoc.deletedAt || fileDoc.ownerId !== req.authUser!._id || fileDoc.isPrivate) {
      return res.status(400).json({ success: false, message: 'Invalid or unauthorized service cover image.' });
    }
    resolvedThumbUrl =
      fileDoc.storageProvider === 'vercel_blob' ? fileDoc.blobUrl : `/uploads/${fileDoc.localPath}`;
  }

  const { thumbnailFileId: _tfid, ...servicePayload } = parsed.data;
  const created = await db.insert('services', {
    userId: req.authUser!._id,
    ...servicePayload,
    thumbnailUrl: resolvedThumbUrl,
    faqs: [],
  });

  return res.status(201).json({ success: true, message: 'Service created', data: created });
});

router.put('/services/:id', authenticate, requireRole('freelancer'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('services', String(req.params.id));
  if (!existing || existing.userId !== req.authUser!._id) {
    return res.status(404).json({ success: false, message: 'Service not found or unauthorized' });
  }
  const verif = await db.findOne('identityVerifications', { userId: req.authUser!._id });
  if (verif?.status !== 'Approved' && (req.body.published === true || existing.published)) {
    return res.status(403).json({
      success: false,
      message: 'Identity verification must be approved by an admin before publishing or selling services.',
    });
  }
  const updated = await db.updateById('services', existing._id, {
    ...req.body,
    userId: req.authUser!._id,
  });
  return res.json({ success: true, message: 'Service updated', data: updated });
});

router.delete('/services/:id', authenticate, requireRole('freelancer'), async (req: AuthenticatedRequest, res) => {
  const existing = await db.findById('services', String(req.params.id));
  if (!existing || existing.userId !== req.authUser!._id) {
    return res.status(404).json({ success: false, message: 'Service not found or unauthorized' });
  }
  await db.deleteById('services', existing._id);
  return res.json({ success: true, message: 'Service deleted', data: null });
});

export default router;
