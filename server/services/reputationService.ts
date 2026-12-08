import { db } from '../db/store.js';
import { calculateAverageRating, evaluateFreelancerLevel } from './marketplaceRules.js';

export async function notifyUser(
  userId: string,
  type: string,
  title: string,
  body: string,
  link = ''
) {
  return db.insert('notifications', {
    userId,
    type,
    title,
    body,
    link,
    read: false,
  });
}

export async function recordAdminAudit(
  adminId: string,
  action: string,
  targetType: string,
  targetId: string,
  details = ''
) {
  return db.insert('adminAuditLogs', {
    adminId,
    action,
    targetType,
    targetId,
    details,
  });
}

export async function recalculateFreelancerMetrics(userId: string) {
  const user = await db.findById('users', userId);
  const profile = await db.findOne('freelancerProfiles', { userId });
  if (!user || !profile) return null;

  const avatar = await db.findOne('avatars', { userId });
  const badges = await db.find('skillBadges', { userId });
  const contracts = await db.find('projectContracts', { freelancerId: userId });
  const reviews = await db.find('reviews', { revieweeId: userId });
  const levelDocs = await db.find('freelancerLevels', {});

  const visibleReviews = reviews.filter((r) => !r.hiddenByAdmin);
  const { average: computedAvg, count: computedCount } = calculateAverageRating(
    visibleReviews.map((r) => ({ overall: Number(r.overall) || 0 }))
  );

  // Preserve demo seeded stats if no actual contract/review rows exist yet, otherwise compute strictly from DB records
  const hasRealReviews = visibleReviews.length > 0;
  const completedContractsCount = new Set(
    contracts.filter((c) => c.status === 'Completed' && c.clientApproved).map((c) => c.projectId)
  ).size;

  const effectiveRating = hasRealReviews ? computedAvg : Number(profile.rating || 0);
  const effectiveReviewCount = hasRealReviews ? computedCount : Number(profile.reviewCount || 0);
  const effectiveCompleted =
    completedContractsCount > 0 ? Math.max(completedContractsCount, Number(profile.completedProjects || 0)) : Number(profile.completedProjects || 0);

  const syntheticContracts = Array.from({ length: effectiveCompleted }, (_, i) => ({
    id: `eff-${i}`,
    projectId: `eff-p-${i}`,
    status: 'Completed',
    clientApproved: true,
  }));

  const evaluation = evaluateFreelancerLevel({
    accountApproved: user.status === 'active',
    avatarApproved: avatar?.status === 'Approved',
    passedAssessmentsCount: badges.length,
    profileActivated: Boolean(profile.profileActivated),
    contracts: syntheticContracts,
    averageRating: effectiveRating,
    levelConfigs: levelDocs.map((d) => ({
      level: Number(d.level),
      name: String(d.name),
      minProjects: Number(d.minProjects),
      minRating: Number(d.minRating),
    })),
  });

  const previousLevel = Number(profile.level || 0);
  if (evaluation.currentLevel !== previousLevel) {
    await db.insert('levelHistory', {
      userId,
      previousLevel,
      newLevel: evaluation.currentLevel,
      newLevelName: evaluation.levelName,
      reason:
        evaluation.currentLevel > previousLevel
          ? `Promoted to Level ${evaluation.currentLevel}: ${evaluation.levelName}`
          : `Level adjusted to ${evaluation.currentLevel}: ${evaluation.levelName}`,
    });

    if (evaluation.currentLevel > previousLevel) {
      await notifyUser(
        userId,
        'level_upgrade',
        `Level Up: ${evaluation.levelName}`,
        `You reached Level ${evaluation.currentLevel} (${evaluation.levelName}) on vYou.`,
        '/freelancer/level'
      );
    }
  }

  const updated = await db.updateById('freelancerProfiles', profile._id, {
    level: evaluation.currentLevel,
    levelName: evaluation.levelName,
    rating: effectiveRating,
    reviewCount: effectiveReviewCount,
    completedProjects: effectiveCompleted,
  });

  return { profile: updated, evaluation };
}
