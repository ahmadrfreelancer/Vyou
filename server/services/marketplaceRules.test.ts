import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAverageRating,
  evaluateAssessmentAttempt,
  evaluateFreelancerLevel,
  validatePortfolioUpload,
} from './marketplaceRules.js';

test('evaluateAssessmentAttempt scores accurately across all badge tiers', () => {
  const bank = Array.from({ length: 10 }, (_, idx) => ({
    id: `q${idx}`,
    correctIndex: 1,
    explanation: `Explanation ${idx}`,
  }));

  const makeAnswers = (correctTotal: number) =>
    bank.map((q, idx) => ({ questionId: q.id, selectedIndex: idx < correctTotal ? 1 : 0 }));

  assert.equal(evaluateAssessmentAttempt(makeAnswers(5), bank).tier, 'Not Passed');
  assert.equal(evaluateAssessmentAttempt(makeAnswers(6), bank).tier, 'Intermediate');
  assert.equal(evaluateAssessmentAttempt(makeAnswers(7), bank).tier, 'Intermediate');
  assert.equal(evaluateAssessmentAttempt(makeAnswers(8), bank).tier, 'Advanced');
  assert.equal(evaluateAssessmentAttempt(makeAnswers(9), bank).tier, 'Expert');
  assert.equal(evaluateAssessmentAttempt(makeAnswers(10), bank).percentage, 100);
});

test('evaluateFreelancerLevel enforces eligibility, excludes cancelled/duplicate projects, and upgrades tiers', () => {
  const unranked = evaluateFreelancerLevel({
    accountApproved: true,
    avatarApproved: false,
    passedAssessmentsCount: 1,
    profileActivated: true,
    contracts: [],
    averageRating: 5,
  });
  assert.equal(unranked.currentLevel, 0);

  const lvl1 = evaluateFreelancerLevel({
    accountApproved: true,
    avatarApproved: true,
    passedAssessmentsCount: 1,
    profileActivated: true,
    contracts: [
      { id: 'c1', projectId: 'p1', status: 'Cancelled', clientApproved: false },
      { id: 'c2', projectId: 'p2', status: 'Completed', clientApproved: true },
      { id: 'c3', projectId: 'p2', status: 'Completed', clientApproved: true }, // duplicate project
    ],
    averageRating: 4.9,
  });
  assert.equal(lvl1.currentLevel, 1);
  assert.equal(lvl1.completedProjects, 1);

  const tenProjects = Array.from({ length: 10 }, (_, i) => ({
    id: `c${i}`,
    projectId: `p${i}`,
    status: 'Completed',
    clientApproved: true,
  }));
  const lvl2 = evaluateFreelancerLevel({
    accountApproved: true,
    avatarApproved: true,
    passedAssessmentsCount: 2,
    profileActivated: true,
    contracts: tenProjects,
    averageRating: 4.2,
  });
  assert.equal(lvl2.currentLevel, 2);
  assert.equal(lvl2.levelName, 'Experienced Freelancer');
});

test('validatePortfolioUpload enforces MIME types, 5MB image / 8MB PDF limits, 20 items cap, and 510MB global budget', () => {
  assert.equal(
    validatePortfolioUpload({
      fileSizeBytes: 2 * 1024 * 1024,
      mimeType: 'image/png',
      currentEntriesCount: 3,
      currentGlobalBytes: 10 * 1024 * 1024,
    }).ok,
    true
  );

  assert.equal(
    validatePortfolioUpload({
      fileSizeBytes: 6 * 1024 * 1024,
      mimeType: 'image/png',
      currentEntriesCount: 1,
      currentGlobalBytes: 0,
    }).ok,
    false
  );

  assert.equal(
    validatePortfolioUpload({
      fileSizeBytes: 7 * 1024 * 1024,
      mimeType: 'application/pdf',
      currentEntriesCount: 1,
      currentGlobalBytes: 0,
    }).ok,
    true
  );

  assert.equal(
    validatePortfolioUpload({
      fileSizeBytes: 9 * 1024 * 1024,
      mimeType: 'application/pdf',
      currentEntriesCount: 1,
      currentGlobalBytes: 0,
    }).ok,
    false
  );

  assert.equal(
    validatePortfolioUpload({
      fileSizeBytes: 1024,
      mimeType: 'application/x-msdownload',
      currentEntriesCount: 0,
      currentGlobalBytes: 0,
    }).ok,
    false
  );

  assert.equal(
    validatePortfolioUpload({
      fileSizeBytes: 1024,
      mimeType: 'application/pdf',
      currentEntriesCount: 20,
      currentGlobalBytes: 0,
    }).ok,
    false
  );
});

test('calculateAverageRating computes server-side mean accurately', () => {
  assert.deepEqual(calculateAverageRating([]), { average: 0, count: 0 });
  assert.deepEqual(calculateAverageRating([{ overall: 5 }, { overall: 4 }, { overall: 5 }]), {
    average: 4.7,
    count: 3,
  });
});
