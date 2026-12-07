import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { MongooseModels } from '../models/schemas';

export type BaseRecord = {
  _id: string;
  createdAt: string;
  updatedAt: string;
  [key: string]: any;
};

type DbShape = Record<string, BaseRecord[]>;

const COLLECTION_NAMES = [
  'users',
  'freelancerProfiles',
  'clientProfiles',
  'avatars',
  'identityVerifications',
  'categories',
  'skills',
  'assessments',
  'assessmentQuestions',
  'assessmentAttempts',
  'skillBadges',
  'freelancerSkills',
  'freelancerLevels',
  'levelHistory',
  'portfolioProjects',
  'services',
  'projects',
  'proposals',
  'projectContracts',
  'deliverables',
  'conversations',
  'messages',
  'reviews',
  'notifications',
  'savedFreelancers',
  'reports',
  'adminAuditLogs',
  'platformSettings',
] as const;

export type CollectionName = (typeof COLLECTION_NAMES)[number];

const MONGOOSE_MAP: Partial<Record<CollectionName, mongoose.Model<any>>> = {
  users: MongooseModels.User,
  freelancerProfiles: MongooseModels.FreelancerProfile,
  clientProfiles: MongooseModels.ClientProfile,
  avatars: MongooseModels.Avatar,
  identityVerifications: MongooseModels.IdentityVerification,
  categories: MongooseModels.Category,
  skills: MongooseModels.Skill,
  assessments: MongooseModels.Assessment,
  assessmentQuestions: MongooseModels.AssessmentQuestion,
  assessmentAttempts: MongooseModels.AssessmentAttempt,
  skillBadges: MongooseModels.SkillBadge,
  freelancerSkills: MongooseModels.FreelancerSkill,
  freelancerLevels: MongooseModels.FreelancerLevel,
  levelHistory: MongooseModels.LevelHistory,
  portfolioProjects: MongooseModels.PortfolioProject,
  services: MongooseModels.Service,
  projects: MongooseModels.Project,
  proposals: MongooseModels.Proposal,
  projectContracts: MongooseModels.ProjectContract,
  deliverables: MongooseModels.Deliverable,
  conversations: MongooseModels.Conversation,
  messages: MongooseModels.Message,
  reviews: MongooseModels.Review,
  notifications: MongooseModels.Notification,
  savedFreelancers: MongooseModels.SavedFreelancer,
  reports: MongooseModels.Report,
  adminAuditLogs: MongooseModels.AdminAuditLog,
};

let mongoConnected = false;
const DATA_DIR = path.resolve(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'vyou-db.json');

function createEmptyDb(): DbShape {
  const db: DbShape = {};
  for (const name of COLLECTION_NAMES) {
    db[name] = [];
  }
  return db;
}

let memoryDb: DbShape | null = null;

function loadLocalDb(): DbShape {
  if (memoryDb) return memoryDb;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (fs.existsSync(DATA_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8')) as DbShape;
      for (const name of COLLECTION_NAMES) {
        if (!Array.isArray(parsed[name])) parsed[name] = [];
      }
      memoryDb = parsed;
      return memoryDb;
    } catch {
      memoryDb = createEmptyDb();
      return memoryDb;
    }
  }
  memoryDb = createEmptyDb();
  persistLocalDb();
  return memoryDb;
}

function persistLocalDb() {
  if (!memoryDb) return;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(memoryDb, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DATA_FILE);
}

export async function connectDatabase(): Promise<{ mode: 'mongodb' | 'local' }> {
  const uri = process.env.MONGODB_URI?.trim();
  if (uri) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
      mongoConnected = true;
      console.log('[vYou DB] Connected to MongoDB Atlas');
      return { mode: 'mongodb' };
    } catch (err) {
      console.error('[vYou DB] MongoDB connection error, falling back to local store:', (err as Error).message);
      mongoConnected = false;
    }
  }
  loadLocalDb();
  console.log('[vYou DB] Using local persistent store (.data/vyou-db.json)');
  return { mode: 'local' };
}

export function isMongoMode() {
  return mongoConnected;
}

function matchesQuery(doc: BaseRecord, filter: Record<string, any>): boolean {
  for (const [key, expected] of Object.entries(filter)) {
    if (expected === undefined) continue;
    const actual = doc[key];
    if (expected && typeof expected === 'object' && !Array.isArray(expected)) {
      if ('$in' in expected && Array.isArray(expected.$in)) {
        if (Array.isArray(actual)) {
          if (!actual.some((v) => expected.$in.includes(v))) return false;
        } else if (!expected.$in.includes(actual)) {
          return false;
        }
        continue;
      }
    }
    if (Array.isArray(actual)) {
      if (!actual.includes(expected)) return false;
    } else if (String(actual ?? '') !== String(expected ?? '')) {
      return false;
    }
  }
  return true;
}

function normalizeDoc(doc: any): BaseRecord {
  if (!doc) return doc;
  const plain = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  return {
    ...plain,
    _id: String(plain._id),
    createdAt: plain.createdAt ? new Date(plain.createdAt).toISOString() : new Date().toISOString(),
    updatedAt: plain.updatedAt ? new Date(plain.updatedAt).toISOString() : new Date().toISOString(),
  };
}

export const db = {
  async find(collection: CollectionName, filter: Record<string, any> = {}): Promise<BaseRecord[]> {
    const model = MONGOOSE_MAP[collection];
    if (mongoConnected && model) {
      const rows = await model.find(filter).lean();
      return rows.map(normalizeDoc);
    }
    const store = loadLocalDb();
    return store[collection].filter((item) => matchesQuery(item, filter)).map((r) => ({ ...r }));
  },

  async findOne(collection: CollectionName, filter: Record<string, any>): Promise<BaseRecord | null> {
    const model = MONGOOSE_MAP[collection];
    if (mongoConnected && model) {
      const row = await model.findOne(filter).lean();
      return row ? normalizeDoc(row) : null;
    }
    const store = loadLocalDb();
    const found = store[collection].find((item) => matchesQuery(item, filter));
    return found ? { ...found } : null;
  },

  async findById(collection: CollectionName, id: string): Promise<BaseRecord | null> {
    const model = MONGOOSE_MAP[collection];
    if (mongoConnected && model) {
      if (!mongoose.Types.ObjectId.isValid(id)) return null;
      const row = await model.findById(id).lean();
      return row ? normalizeDoc(row) : null;
    }
    const store = loadLocalDb();
    const found = store[collection].find((item) => item._id === id);
    return found ? { ...found } : null;
  },

  async insert(collection: CollectionName, data: Record<string, any>): Promise<BaseRecord> {
    const model = MONGOOSE_MAP[collection];
    if (mongoConnected && model) {
      const created = await model.create(data);
      return normalizeDoc(created);
    }
    const store = loadLocalDb();
    const now = new Date().toISOString();
    const record: BaseRecord = {
      ...data,
      _id: data._id || new mongoose.Types.ObjectId().toString() || crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    };
    store[collection].push(record);
    persistLocalDb();
    return { ...record };
  },

  async updateById(
    collection: CollectionName,
    id: string,
    updates: Record<string, any>
  ): Promise<BaseRecord | null> {
    const model = MONGOOSE_MAP[collection];
    if (mongoConnected && model) {
      if (!mongoose.Types.ObjectId.isValid(id)) return null;
      const updated = await model.findByIdAndUpdate(id, { $set: updates }, { new: true }).lean();
      return updated ? normalizeDoc(updated) : null;
    }
    const store = loadLocalDb();
    const idx = store[collection].findIndex((item) => item._id === id);
    if (idx === -1) return null;
    store[collection][idx] = {
      ...store[collection][idx],
      ...updates,
      _id: store[collection][idx]._id,
      updatedAt: new Date().toISOString(),
    };
    persistLocalDb();
    return { ...store[collection][idx] };
  },

  async deleteById(collection: CollectionName, id: string): Promise<boolean> {
    const model = MONGOOSE_MAP[collection];
    if (mongoConnected && model) {
      if (!mongoose.Types.ObjectId.isValid(id)) return false;
      const res = await model.deleteOne({ _id: id });
      return (res.deletedCount || 0) > 0;
    }
    const store = loadLocalDb();
    const before = store[collection].length;
    store[collection] = store[collection].filter((item) => item._id !== id);
    if (store[collection].length !== before) {
      persistLocalDb();
      return true;
    }
    return false;
  },

  async count(collection: CollectionName, filter: Record<string, any> = {}): Promise<number> {
    const model = MONGOOSE_MAP[collection];
    if (mongoConnected && model) {
      return model.countDocuments(filter);
    }
    const store = loadLocalDb();
    if (Object.keys(filter).length === 0) return store[collection].length;
    return store[collection].filter((item) => matchesQuery(item, filter)).length;
  },
};
