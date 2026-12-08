import bcrypt from 'bcryptjs';
import { db } from '../db/store.js';
import { ASSESSMENT_CATEGORIES_SEED, SEVENTY_ASSESSMENT_QUESTIONS } from './assessmentQuestions.js';
import { AVATAR_PRESETS } from '../../src/components/avatar/avatarPresets.js';
import { DEFAULT_LEVEL_CONFIGS, DEFAULT_SCORING_THRESHOLDS } from '../services/marketplaceRules.js';

let seedInFlight: Promise<{ seeded: boolean }> | null = null;

export async function ensureSeeded(): Promise<{ seeded: boolean }> {
  if (seedInFlight) {
    return seedInFlight;
  }

  seedInFlight = (async () => {
    const [existingCategories, existingUsers, existingLevels] = await Promise.all([
      db.count('categories'),
      db.count('users'),
      db.count('freelancerLevels'),
    ]);

    if (existingCategories > 0 || existingUsers > 0 || existingLevels > 0) {
      return { seeded: false };
    }

    return runInitialSeed();
  })().finally(() => {
    seedInFlight = null;
  });

  return seedInFlight;
}

async function runInitialSeed(): Promise<{ seeded: boolean }> {
  const demoPassword =
    process.env.SEED_DEMO_PASSWORD || (process.env.NODE_ENV !== 'production' ? 'DemoVyou2026!' : '');
  const adminPassword =
    process.env.ADMIN_SEED_PASSWORD || (process.env.NODE_ENV !== 'production' ? 'AdminVyou2026!' : '');

  if (!demoPassword || !adminPassword) {
    throw new Error('SEED_DEMO_PASSWORD and ADMIN_SEED_PASSWORD must be set in production.');
  }

  const demoHash = await bcrypt.hash(demoPassword, 10);
  const adminHash = await bcrypt.hash(adminPassword, 10);

  // 1. Platform Settings
  await db.insert('platformSettings', {
    scoringThresholds: DEFAULT_SCORING_THRESHOLDS,
    globalPortfolioBytesLimit: 510 * 1024 * 1024,
    maxPortfolioFileBytes: 10 * 1024 * 1024,
    maxPortfolioEntries: 20,
  });

  // 2. Freelancer Levels (5 tiers)
  for (const lvl of DEFAULT_LEVEL_CONFIGS) {
    await db.insert('freelancerLevels', {
      level: lvl.level,
      name: lvl.name,
      minProjects: lvl.minProjects,
      minRating: lvl.minRating,
      description:
        lvl.level === 1
          ? 'Approved account, approved avatar, active profile, and at least 1 passed assessment.'
          : `Requires ${lvl.minProjects}+ completed client-approved projects and ${lvl.minRating.toFixed(1)}+ rating.`,
    });
  }

  // 3. Categories, Skills, Assessments, and all 70 Questions
  const categoryMap = new Map<string, string>();
  const assessmentMap = new Map<string, string>();

  const defaultSkillsBySlug: Record<string, string[]> = {
    'wordpress-development': ['WordPress', 'WooCommerce', 'Elementor', 'Custom Post Types', 'PHP'],
    'graphic-design': ['Brand Identity', 'Logo Design', 'Typography', 'Print Layout', 'Adobe Illustrator'],
    'video-editing': ['Premiere Pro', 'DaVinci Resolve', 'Color Grading', 'Audio Mixing', 'Motion Cuts'],
    'frontend-web-development': ['React', 'TypeScript', 'Tailwind CSS', 'Responsive UI', 'Accessibility'],
    'search-engine-optimization': ['Technical SEO', 'On-Page SEO', 'Keyword Research', 'Schema JSON-LD', 'Core Web Vitals'],
    'social-media-marketing': ['Content Strategy', 'Meta Ads', 'UTM Analytics', 'Short-Form Video', 'Community Growth'],
    'ui-ux-design': ['Figma', 'Design Systems', 'Wireframing', 'Usability Testing', 'User Flows'],
  };

  for (const cat of ASSESSMENT_CATEGORIES_SEED) {
    const createdCat = await db.insert('categories', {
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      active: true,
    });
    categoryMap.set(cat.slug, createdCat._id);

    for (const skillName of defaultSkillsBySlug[cat.slug] || []) {
      await db.insert('skills', {
        name: skillName,
        categoryId: createdCat._id,
        active: true,
      });
    }

    const createdAssessment = await db.insert('assessments', {
      categoryId: createdCat._id,
      title: `${cat.name} Skill Assessment`,
      description: cat.description,
      timeLimitMinutes: 15,
      questionCount: 10,
      retakeCooldownHours: 24,
      version: 1,
      active: true,
    });
    assessmentMap.set(cat.slug, createdAssessment._id);
  }

  for (const q of SEVENTY_ASSESSMENT_QUESTIONS) {
    const catId = categoryMap.get(q.categorySlug)!;
    const assId = assessmentMap.get(q.categorySlug)!;
    await db.insert('assessmentQuestions', {
      assessmentId: assId,
      categoryId: catId,
      questionText: q.questionText,
      choices: q.choices,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
      difficulty: q.difficulty,
      topic: q.topic,
      version: q.version,
    });
  }

  // 4. Demo Admin & Demo Client
  const adminUser = await db.insert('users', {
    fullName: 'vYou Platform Admin (Demo)',
    username: 'vyouadmin',
    email: 'admin@vyou.dev',
    passwordHash: adminHash,
    role: 'admin',
    status: 'active',
    termsAccepted: true,
  });

  const clientUser = await db.insert('users', {
    fullName: 'Claire Sterling (Demo Client)',
    username: 'claireclient',
    email: 'client@vyou.dev',
    passwordHash: demoHash,
    role: 'client',
    status: 'active',
    termsAccepted: true,
  });

  await db.insert('clientProfiles', {
    userId: clientUser._id,
    displayName: 'Claire Sterling',
    companyName: 'Northstar Product Labs',
    description: 'Product studio hiring verified independent designers, frontend engineers, and growth specialists.',
    country: 'Canada',
    city: 'Toronto',
    industry: 'SaaS & Digital Products',
    website: 'https://northstarlabs.example',
    contactPreference: 'Platform Messages',
    avatarConfig: AVATAR_PRESETS[6].config,
  });

  // 5. Six Diverse Demo Freelancers
  const demoFreelancers = [
    {
      fullName: 'Elena Vance (Demo)',
      username: 'elenavance',
      email: 'freelancer@vyou.dev',
      title: 'Senior UI/UX & Design Systems Architect',
      bio: 'I design high-clarity SaaS interfaces, Figma component libraries, and WCAG-accessible user journeys for early-stage software teams.',
      country: 'Germany',
      city: 'Berlin',
      industry: 'Software & Design',
      categorySlug: 'ui-ux-design',
      skills: ['Figma', 'Design Systems', 'Wireframing', 'Usability Testing'],
      experienceYears: 6,
      languages: ['English', 'German'],
      startingPrice: 450,
      availability: 'Available',
      level: 3,
      levelName: 'Professional',
      rating: 4.9,
      reviewCount: 14,
      completedProjects: 28,
      avatar: AVATAR_PRESETS[0].config,
      avatarStatus: 'Approved',
      identityStatus: 'Approved',
      badgeTier: 'Expert' as const,
      badgeScore: 95,
    },
    {
      fullName: 'Marcus Chen (Demo)',
      username: 'marcusdev',
      email: 'marcus@vyou.dev',
      title: 'Frontend Web Developer (React & TypeScript)',
      bio: 'Building fast, responsive React applications with clean semantic HTML, CSS Grid layouts, and rock-solid interactive state.',
      country: 'United States',
      city: 'Austin',
      industry: 'Web Engineering',
      categorySlug: 'frontend-web-development',
      skills: ['React', 'TypeScript', 'Tailwind CSS', 'Accessibility'],
      experienceYears: 5,
      languages: ['English'],
      startingPrice: 380,
      availability: 'Available',
      level: 2,
      levelName: 'Experienced Freelancer',
      rating: 4.8,
      reviewCount: 9,
      completedProjects: 14,
      avatar: AVATAR_PRESETS[1].config,
      avatarStatus: 'Approved',
      identityStatus: 'Approved',
      badgeTier: 'Expert' as const,
      badgeScore: 90,
    },
    {
      fullName: 'Clara Lindqvist (Demo)',
      username: 'clarawp',
      email: 'clara@vyou.dev',
      title: 'WordPress & WooCommerce Specialist',
      bio: 'Custom WordPress child themes, high-speed WooCommerce stores, Elementor design systems, and rock-solid security hardening.',
      country: 'Sweden',
      city: 'Stockholm',
      industry: 'Web Development',
      categorySlug: 'wordpress-development',
      skills: ['WordPress', 'WooCommerce', 'Elementor', 'Custom Post Types'],
      experienceYears: 7,
      languages: ['English', 'Swedish'],
      startingPrice: 320,
      availability: 'Available',
      level: 4,
      levelName: 'Expert',
      rating: 4.9,
      reviewCount: 22,
      completedProjects: 54,
      avatar: AVATAR_PRESETS[2].config,
      avatarStatus: 'Approved',
      identityStatus: 'Approved',
      badgeTier: 'Advanced' as const,
      badgeScore: 85,
    },
    {
      fullName: 'Tariq Al-Mansoor (Demo)',
      username: 'tariqvideo',
      email: 'tariq@vyou.dev',
      title: 'Commercial Video Editor & Colorist',
      bio: 'Narrative SaaS launch films, DaVinci Resolve color pipelines, crisp dialogue mixing, and vertical social cutdowns.',
      country: 'United Kingdom',
      city: 'London',
      industry: 'Media Production',
      categorySlug: 'video-editing',
      skills: ['DaVinci Resolve', 'Premiere Pro', 'Color Grading', 'Audio Mixing'],
      experienceYears: 4,
      languages: ['English', 'Arabic'],
      startingPrice: 280,
      availability: 'Limited',
      level: 2,
      levelName: 'Experienced Freelancer',
      rating: 4.7,
      reviewCount: 7,
      completedProjects: 12,
      avatar: AVATAR_PRESETS[3].config,
      avatarStatus: 'Approved',
      identityStatus: 'Approved',
      badgeTier: 'Advanced' as const,
      badgeScore: 80,
    },
    {
      fullName: 'Nadia Patel (Demo)',
      username: 'nadiaseo',
      email: 'nadia@vyou.dev',
      title: 'Technical SEO & Organic Growth Strategist',
      bio: 'Deep technical crawl audits, JSON-LD schema implementation, Core Web Vitals optimization, and high-intent search content.',
      country: 'India',
      city: 'Bengaluru',
      industry: 'Digital Marketing',
      categorySlug: 'search-engine-optimization',
      skills: ['Technical SEO', 'Schema JSON-LD', 'Keyword Research', 'Core Web Vitals'],
      experienceYears: 5,
      languages: ['English', 'Hindi'],
      startingPrice: 240,
      availability: 'Available',
      level: 1,
      levelName: 'Verified Starter',
      rating: 4.6,
      reviewCount: 4,
      completedProjects: 5,
      avatar: AVATAR_PRESETS[4].config,
      avatarStatus: 'Approved',
      identityStatus: 'Approved',
      badgeTier: 'Expert' as const,
      badgeScore: 90,
    },
    {
      fullName: 'Jonas Weber (Demo)',
      username: 'jonasbrand',
      email: 'jonas@vyou.dev',
      title: 'Brand Identity & Print Designer',
      bio: 'Distinctive vector wordmarks, cohesive typography systems, and print-ready packaging with crisp 300 PPI production prep.',
      country: 'Netherlands',
      city: 'Amsterdam',
      industry: 'Creative Design',
      categorySlug: 'graphic-design',
      skills: ['Brand Identity', 'Logo Design', 'Typography', 'Print Layout'],
      experienceYears: 3,
      languages: ['English', 'Dutch'],
      startingPrice: 260,
      availability: 'Available',
      level: 1,
      levelName: 'Verified Starter',
      rating: 4.8,
      reviewCount: 3,
      completedProjects: 3,
      avatar: AVATAR_PRESETS[5].config,
      avatarStatus: 'Pending',
      identityStatus: 'Pending',
      badgeTier: 'Intermediate' as const,
      badgeScore: 70,
    },
  ];

  const freelancerUserIds: string[] = [];

  for (const f of demoFreelancers) {
    const catId = categoryMap.get(f.categorySlug)!;
    const assId = assessmentMap.get(f.categorySlug)!;
    const catMeta = ASSESSMENT_CATEGORIES_SEED.find((c) => c.slug === f.categorySlug)!;

    const u = await db.insert('users', {
      fullName: f.fullName,
      username: f.username,
      email: f.email,
      passwordHash: demoHash,
      role: 'freelancer',
      status: 'active',
      termsAccepted: true,
    });
    freelancerUserIds.push(u._id);

    await db.insert('freelancerProfiles', {
      userId: u._id,
      title: f.title,
      bio: f.bio,
      country: f.country,
      city: f.city,
      industry: f.industry,
      categoryId: catId,
      skills: f.skills,
      experienceYears: f.experienceYears,
      languages: f.languages,
      startingPrice: f.startingPrice,
      availability: f.availability,
      socialLinks: {
        website: `https://${f.username}.example`,
        github: '',
        linkedin: '',
        dribbble: '',
      },
      level: f.level,
      levelName: f.levelName,
      rating: f.rating,
      reviewCount: f.reviewCount,
      completedProjects: f.completedProjects,
      profileActivated: true,
      onboardingStep: 11,
    });

    await db.insert('avatars', {
      userId: u._id,
      avatarConfig: f.avatar,
      avatarVersion: 1,
      status: f.avatarStatus,
      reviewedAt: f.avatarStatus === 'Approved' ? new Date().toISOString() : null,
      rejectionReason: null,
    });

    await db.insert('identityVerifications', {
      userId: u._id,
      legalName: f.fullName.replace(' (Demo)', ''),
      country: f.country,
      documentType: 'Passport',
      documentReference: `DEMO-ID-${f.username.toUpperCase()}`,
      additionalInfo: 'Demo seed verification submission',
      status: f.identityStatus,
      privateAdminNotes: f.identityStatus === 'Approved' ? 'Verified in demo seed' : '',
      reviewedAt: f.identityStatus === 'Approved' ? new Date().toISOString() : null,
    });

    await db.insert('assessmentAttempts', {
      userId: u._id,
      assessmentId: assId,
      scorePercentage: f.badgeScore,
      correctCount: Math.round((f.badgeScore / 100) * 10),
      totalQuestions: 10,
      passed: f.badgeScore >= 60,
      tier: f.badgeTier,
      answers: [],
      startedAt: new Date(Date.now() - 86400000).toISOString(),
      submittedAt: new Date(Date.now() - 86400000 + 480000).toISOString(),
    });

    await db.insert('skillBadges', {
      userId: u._id,
      assessmentId: assId,
      categoryId: catId,
      name: `${catMeta.name} — ${f.badgeTier}`,
      tier: f.badgeTier,
      scorePercentage: f.badgeScore,
      awardedAt: new Date().toISOString(),
    });

    await db.insert('portfolioProjects', {
      userId: u._id,
      title: `${catMeta.name} Case Study (Demo)`,
      description: `Comprehensive end-to-end deliverable crafted for a B2B client highlighting ${f.skills.slice(0, 2).join(' and ')}.`,
      category: catMeta.name,
      skills: f.skills.slice(0, 3),
      thumbnailUrl: '',
      fileUrl: '',
      fileMimeType: '',
      fileSizeBytes: 0,
      externalUrl: `https://${f.username}.example/work`,
      videoUrl: '',
      projectDate: '2026-09',
    });

    await db.insert('services', {
      userId: u._id,
      title: `${catMeta.name} Sprint Package`,
      category: catMeta.name,
      description: `Dedicated ${catMeta.name.toLowerCase()} engagement with clear milestones, clean source files, and transparent handoff.`,
      skills: f.skills.slice(0, 3),
      thumbnailUrl: '',
      packages: {
        basic: { price: f.startingPrice, deliveryDays: 5, revisions: 2, description: 'Core deliverable & handoff' },
        standard: { price: f.startingPrice * 2, deliveryDays: 10, revisions: 4, description: 'Full multi-view delivery' },
        premium: { price: f.startingPrice * 3, deliveryDays: 14, revisions: 6, description: 'End-to-end production system' },
      },
      deliverables: ['Source files & documentation', 'Responsive QA review', 'Post-handoff walkthrough'],
      requirements: 'Project brief, brand guidelines, and target deadline.',
      faqs: [{ question: 'How do we review progress?', answer: 'Milestone updates inside the vYou project workspace.' }],
      published: true,
    });
  }

  // 6. Demo Projects, Proposals, Completed Contract, Review, Conversation, and Notifications
  const openProject = await db.insert('projects', {
    clientId: clientUser._id,
    title: 'Design System & Interactive Dashboard UI Refresh',
    category: 'UI/UX Design',
    description:
      'Looking for an experienced UI/UX designer to audit our analytics workspace, standardize spacing/typography tokens, and deliver Figma components.',
    requiredSkills: ['Figma', 'Design Systems', 'Usability Testing'],
    budgetType: 'Fixed',
    minBudget: 1200,
    maxBudget: 2400,
    currency: 'USD',
    deadline: '2026-12-28',
    experienceLevel: 'Expert',
    visibility: 'Public',
    status: 'Published',
  });

  await db.insert('projects', {
    clientId: clientUser._id,
    title: 'WooCommerce Store Speed & Elementor Cleanup',
    category: 'WordPress Development',
    description:
      'Optimize an existing 120-product WooCommerce site: configure Redis object caching, child theme cleanup, and Core Web Vitals optimization.',
    requiredSkills: ['WordPress', 'WooCommerce', 'Elementor'],
    budgetType: 'Fixed',
    minBudget: 700,
    maxBudget: 1300,
    currency: 'USD',
    deadline: '2026-12-30',
    experienceLevel: 'Intermediate',
    visibility: 'Public',
    status: 'Published',
  });

  await db.insert('proposals', {
    projectId: openProject._id,
    freelancerId: freelancerUserIds[0], // Elena
    coverLetter:
      'I have built 12+ B2B SaaS design systems with strict WCAG AA contrast and Figma variable tokens. Happy to share a structured 2-week sprint plan.',
    proposedPrice: 1850,
    deliveryDays: 12,
    relevantPortfolioIds: [],
    notes: 'Includes Figma token JSON export.',
    status: 'Submitted',
  });

  await db.insert('proposals', {
    projectId: openProject._id,
    freelancerId: freelancerUserIds[1], // Marcus
    coverLetter:
      'Alongside UI refinement, I can also provide clean Tailwind & React reference implementations for every dashboard state.',
    proposedPrice: 1600,
    deliveryDays: 10,
    relevantPortfolioIds: [],
    notes: '',
    status: 'Shortlisted',
  });

  // Completed contract + verified review for Elena
  const completedProject = await db.insert('projects', {
    clientId: clientUser._id,
    title: 'Customer Onboarding Flow Prototype (Completed Demo)',
    category: 'UI/UX Design',
    description: 'Interactive Figma prototype and usability test report for our B2B onboarding wizard.',
    requiredSkills: ['Figma', 'User Flows', 'Usability Testing'],
    budgetType: 'Fixed',
    minBudget: 900,
    maxBudget: 1400,
    currency: 'USD',
    deadline: '2026-11-15',
    experienceLevel: 'Expert',
    visibility: 'Public',
    status: 'Completed',
  });

  const completedProposal = await db.insert('proposals', {
    projectId: completedProject._id,
    freelancerId: freelancerUserIds[0],
    coverLetter: 'Excited to craft a streamlined onboarding architecture.',
    proposedPrice: 1150,
    deliveryDays: 8,
    relevantPortfolioIds: [],
    notes: '',
    status: 'Accepted',
  });

  const completedContract = await db.insert('projectContracts', {
    projectId: completedProject._id,
    proposalId: completedProposal._id,
    clientId: clientUser._id,
    freelancerId: freelancerUserIds[0],
    agreedPrice: 1150,
    deliveryDays: 8,
    status: 'Completed',
    clientApproved: true,
    completedAt: new Date().toISOString(),
  });

  await db.insert('deliverables', {
    contractId: completedContract._id,
    projectId: completedProject._id,
    freelancerId: freelancerUserIds[0],
    summary: 'Delivered full Figma component library, interactive 11-step flow, and 5 usability test session summaries.',
    externalLink: 'https://elenavance.example/onboarding-handoff',
    fileUrl: '',
    status: 'Approved',
    clientFeedback: 'Clear structure and super smooth engineering handoff.',
  });

  await db.insert('reviews', {
    projectId: completedProject._id,
    contractId: completedContract._id,
    reviewerId: clientUser._id,
    revieweeId: freelancerUserIds[0],
    reviewerRole: 'client',
    workQuality: 5,
    communication: 5,
    timelyDelivery: 5,
    professionalism: 5,
    overall: 5,
    comment: 'Elena transformed our onboarding flow with remarkable clarity and clean Figma tokens.',
    hiddenByAdmin: false,
  });

  // Saved freelancer
  await db.insert('savedFreelancers', {
    clientId: clientUser._id,
    freelancerId: freelancerUserIds[0],
  });

  // Conversation & Messages
  const convo = await db.insert('conversations', {
    participants: [clientUser._id, freelancerUserIds[0]],
    projectId: openProject._id,
    lastMessageText: 'Hi Claire! Happy to walk through the design system audit timeline whenever you are ready.',
    lastMessageAt: new Date().toISOString(),
  });

  await db.insert('messages', {
    conversationId: convo._id,
    senderId: clientUser._id,
    body: 'Hi Elena, loved your previous onboarding work. Are you available to kick off the Design System audit next week?',
    readBy: [clientUser._id, freelancerUserIds[0]],
  });

  await db.insert('messages', {
    conversationId: convo._id,
    senderId: freelancerUserIds[0],
    body: 'Hi Claire! Happy to walk through the design system audit timeline whenever you are ready.',
    readBy: [freelancerUserIds[0]],
  });

  // Notifications
  await db.insert('notifications', {
    userId: freelancerUserIds[0],
    type: 'badge_earned',
    title: 'Skill Badge Earned',
    body: 'You earned UI/UX Design — Expert based on your verified assessment score.',
    link: '/freelancer/badges',
    read: false,
  });

  await db.insert('notifications', {
    userId: clientUser._id,
    type: 'new_proposal',
    title: 'New Proposal Received',
    body: 'Elena Vance submitted a proposal for Design System & Interactive Dashboard UI Refresh.',
    link: '/client/proposals',
    read: false,
  });

  await db.insert('adminAuditLogs', {
    adminId: adminUser._id,
    action: 'SEED_DATABASE',
    targetType: 'system',
    targetId: 'vyou-mvp',
    details: 'Initialized 7 categories, 70 assessment questions, 5 level tiers, and demo accounts.',
  });

  return { seeded: true };
}
