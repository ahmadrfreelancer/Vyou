import mongoose, { Schema } from 'mongoose';

const { Types } = Schema;

const UserSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    username: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['freelancer', 'client', 'admin'], required: true, index: true },
    status: { type: String, enum: ['active', 'suspended'], default: 'active' },
    termsAccepted: { type: Boolean, default: true },
    resetTokenHash: { type: String, default: null },
    resetTokenExpiresAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const FreelancerProfileSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    title: { type: String, default: '' },
    bio: { type: String, default: '' },
    country: { type: String, default: '' },
    city: { type: String, default: '' },
    industry: { type: String, default: '' },
    categoryId: { type: String, default: '', index: true },
    skills: [{ type: String }],
    experienceYears: { type: Number, default: 0 },
    languages: [{ type: String }],
    startingPrice: { type: Number, default: 150 },
    availability: { type: String, enum: ['Available', 'Limited', 'Unavailable'], default: 'Available' },
    socialLinks: {
      website: { type: String, default: '' },
      github: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      dribbble: { type: String, default: '' },
    },
    level: { type: Number, default: 0 },
    levelName: { type: String, default: 'Unranked' },
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    completedProjects: { type: Number, default: 0 },
    profileActivated: { type: Boolean, default: false },
    onboardingStep: { type: Number, default: 1 },
  },
  { timestamps: true }
);

const ClientProfileSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    displayName: { type: String, default: '' },
    companyName: { type: String, default: '' },
    description: { type: String, default: '' },
    country: { type: String, default: '' },
    city: { type: String, default: '' },
    industry: { type: String, default: '' },
    website: { type: String, default: '' },
    contactPreference: { type: String, default: 'Platform Messages' },
    avatarConfig: { type: Schema.Types.Mixed, default: null },
  },
  { timestamps: true }
);

const AvatarSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    avatarConfig: { type: Schema.Types.Mixed, required: true },
    avatarVersion: { type: Number, default: 1 },
    status: { type: String, enum: ['Not Started', 'Draft', 'Pending', 'Approved', 'Rejected'], default: 'Draft' },
    reviewedAt: { type: Date, default: null },
    rejectionReason: { type: String, default: null },
  },
  { timestamps: true }
);

const IdentityVerificationSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    legalName: { type: String, required: true },
    country: { type: String, required: true },
    documentType: { type: String, required: true },
    documentReference: { type: String, required: true },
    cnicFrontFileId: { type: String, default: '' },
    cnicBackFileId: { type: String, default: '' },
    selfieFileId: { type: String, default: '' },
    additionalInfo: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Not Submitted', 'Pending', 'Approved', 'Rejected', 'Resubmission Required'],
      default: 'Pending',
    },
    privateAdminNotes: { type: String, default: '' },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const CategorySchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: '' },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const SkillSchema = new Schema(
  {
    name: { type: String, required: true },
    categoryId: { type: String, required: true, index: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const AssessmentSchema = new Schema(
  {
    categoryId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    timeLimitMinutes: { type: Number, default: 15 },
    questionCount: { type: Number, default: 10 },
    retakeCooldownHours: { type: Number, default: 24 },
    version: { type: Number, default: 1 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const AssessmentQuestionSchema = new Schema(
  {
    assessmentId: { type: String, required: true, index: true },
    categoryId: { type: String, required: true, index: true },
    questionText: { type: String, required: true },
    choices: [{ type: String }],
    correctIndex: { type: Number, required: true },
    explanation: { type: String, required: true },
    difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Intermediate' },
    topic: { type: String, required: true },
    version: { type: Number, default: 1 },
  },
  { timestamps: true }
);

const AssessmentAttemptSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    assessmentId: { type: String, required: true, index: true },
    categoryId: { type: String, required: true },
    questionIds: [{ type: String }],
    answers: [{ questionId: String, selectedIndex: Number, correctIndex: Number, isCorrect: Boolean }],
    scorePercentage: { type: Number, required: true },
    tier: { type: String, enum: ['Not Passed', 'Intermediate', 'Advanced', 'Expert'], required: true },
    passed: { type: Boolean, required: true },
    startedAt: { type: Date, required: true },
    submittedAt: { type: Date, required: true },
  },
  { timestamps: true }
);

const SkillBadgeSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    assessmentId: { type: String, required: true },
    categoryId: { type: String, required: true },
    name: { type: String, required: true },
    tier: { type: String, enum: ['Intermediate', 'Advanced', 'Expert'], required: true },
    scorePercentage: { type: Number, required: true },
    awardedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const FreelancerSkillSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    skillName: { type: String, required: true },
    categoryId: { type: String, default: '' },
    yearsExperience: { type: Number, default: 1 },
  },
  { timestamps: true }
);

const FreelancerLevelSchema = new Schema(
  {
    level: { type: Number, required: true, unique: true },
    name: { type: String, required: true },
    minProjects: { type: Number, required: true },
    minRating: { type: Number, required: true },
    description: { type: String, default: '' },
  },
  { timestamps: true }
);

const LevelHistorySchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    previousLevel: { type: Number, required: true },
    newLevel: { type: Number, required: true },
    newLevelName: { type: String, required: true },
    reason: { type: String, required: true },
  },
  { timestamps: true }
);

const PortfolioProjectSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    skills: [{ type: String }],
    assetKind: { type: String, enum: ['portfolio', 'certificate'], default: 'portfolio' },
    fileId: { type: String, default: '' },
    thumbnailUrl: { type: String, default: '' },
    fileUrl: { type: String, default: '' },
    fileMimeType: { type: String, default: '' },
    fileSizeBytes: { type: Number, default: 0 },
    externalUrl: { type: String, default: '' },
    videoUrl: { type: String, default: '' },
    projectDate: { type: String, default: '' },
  },
  { timestamps: true }
);

const ServiceSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    category: { type: String, required: true },
    description: { type: String, required: true },
    skills: [{ type: String }],
    thumbnailUrl: { type: String, default: '' },
    packages: {
      basic: { price: Number, deliveryDays: Number, revisions: Number, description: String },
      standard: { price: Number, deliveryDays: Number, revisions: Number, description: String },
      premium: { price: Number, deliveryDays: Number, revisions: Number, description: String },
    },
    deliverables: [{ type: String }],
    requirements: { type: String, default: '' },
    faqs: [{ question: String, answer: String }],
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const ProjectSchema = new Schema(
  {
    clientId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    category: { type: String, required: true, index: true },
    description: { type: String, required: true },
    requiredSkills: [{ type: String }],
    budgetType: { type: String, enum: ['Fixed', 'Hourly'], default: 'Fixed' },
    minBudget: { type: Number, required: true },
    maxBudget: { type: Number, required: true },
    currency: { type: String, default: 'USD' },
    deadline: { type: String, default: '' },
    experienceLevel: { type: String, default: 'Intermediate' },
    visibility: { type: String, enum: ['Public', 'Invite Only'], default: 'Public' },
    status: {
      type: String,
      enum: ['Draft', 'Published', 'In Progress', 'Completed', 'Cancelled', 'Closed'],
      default: 'Published',
      index: true,
    },
  },
  { timestamps: true }
);

const ProposalSchema = new Schema(
  {
    projectId: { type: String, required: true, index: true },
    freelancerId: { type: String, required: true, index: true },
    coverLetter: { type: String, required: true },
    proposedPrice: { type: Number, required: true },
    deliveryDays: { type: Number, required: true },
    relevantPortfolioIds: [{ type: String }],
    notes: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Submitted', 'Under Review', 'Shortlisted', 'Accepted', 'Rejected', 'Withdrawn'],
      default: 'Submitted',
    },
  },
  { timestamps: true }
);

const ProjectContractSchema = new Schema(
  {
    projectId: { type: String, required: true, index: true },
    proposalId: { type: String, required: true },
    clientId: { type: String, required: true, index: true },
    freelancerId: { type: String, required: true, index: true },
    agreedPrice: { type: Number, required: true },
    deliveryDays: { type: Number, required: true },
    status: {
      type: String,
      enum: ['Active', 'Submitted', 'Revision Requested', 'Completed', 'Cancelled', 'Disputed'],
      default: 'Active',
    },
    clientApproved: { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const DeliverableSchema = new Schema(
  {
    contractId: { type: String, required: true, index: true },
    projectId: { type: String, required: true },
    freelancerId: { type: String, required: true },
    summary: { type: String, required: true },
    externalLink: { type: String, default: '' },
    fileUrl: { type: String, default: '' },
    status: { type: String, enum: ['Submitted', 'Approved', 'Revision Requested'], default: 'Submitted' },
    clientFeedback: { type: String, default: '' },
  },
  { timestamps: true }
);

const ConversationSchema = new Schema(
  {
    participants: [{ type: String, index: true }],
    projectId: { type: String, default: null },
    lastMessageText: { type: String, default: '' },
    lastMessageAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const MessageSchema = new Schema(
  {
    conversationId: { type: String, required: true, index: true },
    senderId: { type: String, required: true },
    body: { type: String, required: true },
    readBy: [{ type: String }],
  },
  { timestamps: true }
);

const ReviewSchema = new Schema(
  {
    projectId: { type: String, required: true, index: true },
    contractId: { type: String, required: true },
    reviewerId: { type: String, required: true },
    revieweeId: { type: String, required: true, index: true },
    reviewerRole: { type: String, enum: ['client', 'freelancer'], required: true },
    workQuality: { type: Number, min: 1, max: 5, required: true },
    communication: { type: Number, min: 1, max: 5, required: true },
    timelyDelivery: { type: Number, min: 1, max: 5, required: true },
    professionalism: { type: Number, min: 1, max: 5, required: true },
    overall: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, required: true },
    hiddenByAdmin: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const NotificationSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    type: { type: String, required: true },
    title: { type: String, required: true },
    body: { type: String, required: true },
    link: { type: String, default: '' },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const SavedFreelancerSchema = new Schema(
  {
    clientId: { type: String, required: true, index: true },
    freelancerId: { type: String, required: true },
  },
  { timestamps: true }
);

const ReportSchema = new Schema(
  {
    reporterId: { type: String, required: true },
    targetType: { type: String, enum: ['review', 'project', 'user'], required: true },
    targetId: { type: String, required: true },
    reason: { type: String, required: true },
    status: { type: String, enum: ['Open', 'Resolved', 'Dismissed'], default: 'Open' },
    resolutionNote: { type: String, default: '' },
  },
  { timestamps: true }
);

const AdminAuditLogSchema = new Schema(
  {
    adminId: { type: String, required: true, index: true },
    action: { type: String, required: true },
    targetType: { type: String, required: true },
    targetId: { type: String, required: true },
    details: { type: String, default: '' },
  },
  { timestamps: true }
);

const UploadedFileSchema = new Schema(
  {
    ownerId: { type: String, required: true, index: true },
    category: {
      type: String,
      enum: ['portfolio_image', 'portfolio_pdf', 'certificate', 'cnic_front', 'cnic_back', 'identity_selfie'],
      required: true,
      index: true,
    },
    isPrivate: { type: Boolean, required: true, default: false },
    storageProvider: { type: String, enum: ['vercel_blob', 'local'], required: true },
    blobUrl: { type: String, default: '' },
    blobPathname: { type: String, default: '' },
    localPath: { type: String, default: '' },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    verifiedSignature: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const PlatformSettingSchema = new Schema(
  {
    scoringThresholds: { type: Schema.Types.Mixed, required: true },
    globalPortfolioBytesLimit: { type: Number, default: 510 * 1024 * 1024 },
    maxPortfolioFileBytes: { type: Number, default: 8 * 1024 * 1024 },
    maxPortfolioEntries: { type: Number, default: 20 },
  },
  { timestamps: true }
);

export const MongooseModels = {
  User: mongoose.models.User || mongoose.model('User', UserSchema),
  FreelancerProfile:
    mongoose.models.FreelancerProfile || mongoose.model('FreelancerProfile', FreelancerProfileSchema),
  ClientProfile: mongoose.models.ClientProfile || mongoose.model('ClientProfile', ClientProfileSchema),
  Avatar: mongoose.models.Avatar || mongoose.model('Avatar', AvatarSchema),
  IdentityVerification:
    mongoose.models.IdentityVerification || mongoose.model('IdentityVerification', IdentityVerificationSchema),
  Category: mongoose.models.Category || mongoose.model('Category', CategorySchema),
  Skill: mongoose.models.Skill || mongoose.model('Skill', SkillSchema),
  Assessment: mongoose.models.Assessment || mongoose.model('Assessment', AssessmentSchema),
  AssessmentQuestion:
    mongoose.models.AssessmentQuestion || mongoose.model('AssessmentQuestion', AssessmentQuestionSchema),
  AssessmentAttempt:
    mongoose.models.AssessmentAttempt || mongoose.model('AssessmentAttempt', AssessmentAttemptSchema),
  SkillBadge: mongoose.models.SkillBadge || mongoose.model('SkillBadge', SkillBadgeSchema),
  FreelancerSkill: mongoose.models.FreelancerSkill || mongoose.model('FreelancerSkill', FreelancerSkillSchema),
  FreelancerLevel: mongoose.models.FreelancerLevel || mongoose.model('FreelancerLevel', FreelancerLevelSchema),
  LevelHistory: mongoose.models.LevelHistory || mongoose.model('LevelHistory', LevelHistorySchema),
  PortfolioProject:
    mongoose.models.PortfolioProject || mongoose.model('PortfolioProject', PortfolioProjectSchema),
  Service: mongoose.models.Service || mongoose.model('Service', ServiceSchema),
  Project: mongoose.models.Project || mongoose.model('Project', ProjectSchema),
  Proposal: mongoose.models.Proposal || mongoose.model('Proposal', ProposalSchema),
  ProjectContract: mongoose.models.ProjectContract || mongoose.model('ProjectContract', ProjectContractSchema),
  Deliverable: mongoose.models.Deliverable || mongoose.model('Deliverable', DeliverableSchema),
  Conversation: mongoose.models.Conversation || mongoose.model('Conversation', ConversationSchema),
  Message: mongoose.models.Message || mongoose.model('Message', MessageSchema),
  Review: mongoose.models.Review || mongoose.model('Review', ReviewSchema),
  Notification: mongoose.models.Notification || mongoose.model('Notification', NotificationSchema),
  SavedFreelancer: mongoose.models.SavedFreelancer || mongoose.model('SavedFreelancer', SavedFreelancerSchema),
  Report: mongoose.models.Report || mongoose.model('Report', ReportSchema),
  AdminAuditLog: mongoose.models.AdminAuditLog || mongoose.model('AdminAuditLog', AdminAuditLogSchema),
  UploadedFile: mongoose.models.UploadedFile || mongoose.model('UploadedFile', UploadedFileSchema),
  PlatformSetting: mongoose.models.PlatformSetting || mongoose.model('PlatformSetting', PlatformSettingSchema),
};
