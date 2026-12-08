export type BadgeTier = 'Not Passed' | 'Intermediate' | 'Advanced' | 'Expert';

export interface ScoringThresholds {
  intermediateMin: number;
  advancedMin: number;
  expertMin: number;
}

export const DEFAULT_SCORING_THRESHOLDS: ScoringThresholds = {
  intermediateMin: 60,
  advancedMin: 75,
  expertMin: 90,
};

export function evaluateAssessmentAttempt(
  submittedAnswers: { questionId: string; selectedIndex: number }[],
  questionBank: { id: string; correctIndex: number; explanation: string }[],
  thresholds: ScoringThresholds = DEFAULT_SCORING_THRESHOLDS
) {
  const bankMap = new Map(questionBank.map((q) => [q.id, q]));
  let correctCount = 0;

  const breakdown = submittedAnswers.map((ans) => {
    const q = bankMap.get(ans.questionId);
    const isCorrect = Boolean(q && q.correctIndex === ans.selectedIndex);
    if (isCorrect) correctCount += 1;
    return {
      questionId: ans.questionId,
      selectedIndex: ans.selectedIndex,
      correctIndex: q ? q.correctIndex : -1,
      isCorrect,
      explanation: q ? q.explanation : '',
    };
  });

  const totalQuestions = submittedAnswers.length || 1;
  const percentage = Math.round((correctCount / totalQuestions) * 100);

  let tier: BadgeTier = 'Not Passed';
  if (percentage >= thresholds.expertMin) {
    tier = 'Expert';
  } else if (percentage >= thresholds.advancedMin) {
    tier = 'Advanced';
  } else if (percentage >= thresholds.intermediateMin) {
    tier = 'Intermediate';
  }

  return {
    correctCount,
    totalQuestions: submittedAnswers.length,
    percentage,
    passed: tier !== 'Not Passed',
    tier,
    breakdown,
  };
}

export interface LevelThresholdConfig {
  level: number;
  name: string;
  minProjects: number;
  minRating: number;
}

export const DEFAULT_LEVEL_CONFIGS: LevelThresholdConfig[] = [
  { level: 1, name: 'Verified Starter', minProjects: 0, minRating: 0 },
  { level: 2, name: 'Experienced Freelancer', minProjects: 10, minRating: 4.0 },
  { level: 3, name: 'Professional', minProjects: 25, minRating: 4.5 },
  { level: 4, name: 'Expert', minProjects: 50, minRating: 4.7 },
  { level: 5, name: 'Elite', minProjects: 100, minRating: 4.8 },
];

export interface LevelEvaluationInput {
  accountApproved: boolean;
  avatarApproved: boolean;
  passedAssessmentsCount: number;
  profileActivated: boolean;
  contracts: { id: string; projectId: string; status: string; clientApproved: boolean }[];
  averageRating: number;
  levelConfigs?: LevelThresholdConfig[];
}

export function evaluateFreelancerLevel(input: LevelEvaluationInput) {
  const configs = [...(input.levelConfigs || DEFAULT_LEVEL_CONFIGS)].sort((a, b) => a.level - b.level);

  const level1Eligible =
    input.accountApproved &&
    input.avatarApproved &&
    input.passedAssessmentsCount >= 1 &&
    input.profileActivated;

  // Deduplicate by projectId and count only Completed & client-approved projects
  const validProjectIds = new Set<string>();
  for (const c of input.contracts) {
    if (c.status === 'Completed' && c.clientApproved) {
      validProjectIds.add(c.projectId);
    }
  }
  const completedProjects = validProjectIds.size;

  if (!level1Eligible) {
    const missing: string[] = [];
    if (!input.accountApproved) missing.push('Account active');
    if (!input.avatarApproved) missing.push('Avatar approved by admin');
    if (input.passedAssessmentsCount < 1) missing.push('Pass at least 1 skill assessment');
    if (!input.profileActivated) missing.push('Activate freelancer profile');

    return {
      currentLevel: 0,
      levelName: 'Unranked',
      completedProjects,
      averageRating: input.averageRating,
      nextLevel: configs[0] || DEFAULT_LEVEL_CONFIGS[0],
      remainingRequirements: missing,
    };
  }

  let achieved = configs[0];
  for (const cfg of configs) {
    if (cfg.level === 1) continue;
    if (completedProjects >= cfg.minProjects && input.averageRating >= cfg.minRating) {
      achieved = cfg;
    }
  }

  const nextLevel = configs.find((c) => c.level === achieved.level + 1) || null;
  const remainingRequirements: string[] = [];
  if (nextLevel) {
    if (completedProjects < nextLevel.minProjects) {
      remainingRequirements.push(
        `Complete ${nextLevel.minProjects - completedProjects} more client-approved project(s)`
      );
    }
    if (input.averageRating < nextLevel.minRating) {
      remainingRequirements.push(
        `Reach minimum ${nextLevel.minRating.toFixed(1)} rating (currently ${input.averageRating.toFixed(1)})`
      );
    }
  }

  return {
    currentLevel: achieved.level,
    levelName: achieved.name,
    completedProjects,
    averageRating: input.averageRating,
    nextLevel,
    remainingRequirements,
  };
}

export const PORTFOLIO_POLICY = {
  globalMaxBytes: 510 * 1024 * 1024, // 510 MB
  maxFileBytes: 8 * 1024 * 1024, // 8 MB max PDF
  maxImageBytes: 5 * 1024 * 1024, // 5 MB max portfolio image / certificate
  maxEntriesPerFreelancer: 20,
  allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
};

export function validatePortfolioUpload(params: {
  fileSizeBytes: number;
  mimeType: string;
  currentEntriesCount: number;
  currentGlobalBytes: number;
}) {
  if (!PORTFOLIO_POLICY.allowedMimeTypes.includes(params.mimeType)) {
    return { ok: false, reason: 'Unsupported file type. Allowed: JPG, JPEG, PNG, WebP, PDF.' };
  }
  const perFileLimit =
    params.mimeType === 'application/pdf' ? PORTFOLIO_POLICY.maxFileBytes : PORTFOLIO_POLICY.maxImageBytes;
  const limitLabel = params.mimeType === 'application/pdf' ? '8 MB' : '5 MB';
  if (params.fileSizeBytes <= 0 || params.fileSizeBytes > perFileLimit) {
    return { ok: false, reason: `File exceeds the ${limitLabel} individual file limit.` };
  }
  if (params.currentEntriesCount >= PORTFOLIO_POLICY.maxEntriesPerFreelancer) {
    return { ok: false, reason: 'Maximum 20 portfolio entries reached.' };
  }
  if (params.currentGlobalBytes + params.fileSizeBytes > PORTFOLIO_POLICY.globalMaxBytes) {
    return { ok: false, reason: 'Global MVP portfolio storage quota (510 MB) reached.' };
  }
  return { ok: true as const };
}

export function calculateAverageRating(reviews: { overall: number }[]): { average: number; count: number } {
  if (reviews.length === 0) return { average: 0, count: 0 };
  const sum = reviews.reduce((acc, r) => acc + r.overall, 0);
  return {
    average: Math.round((sum / reviews.length) * 10) / 10,
    count: reviews.length,
  };
}
