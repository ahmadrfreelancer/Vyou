import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import express from 'express';
import multer from 'multer';
import { del, get, head } from '@vercel/blob';
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { db } from '../db/store.js';
import { AuthenticatedRequest, authenticate } from '../middleware/auth.js';
import { PORTFOLIO_POLICY } from '../services/marketplaceRules.js';
import {
  MIME_TO_EXTENSION,
  UPLOAD_CATEGORY_POLICIES,
  buildServerStoragePathname,
  isTrustedVercelBlobUrlForUser,
  isUploadCategory,
  sanitizeOwnerSegment,
  validateUploadMetadata,
  validateUploadedFileContent,
} from '../services/uploadValidation.js';

const router = express.Router();

const PUBLIC_UPLOADS_ROOT = path.resolve(process.cwd(), 'uploads');
const PRIVATE_UPLOADS_ROOT = path.resolve(process.cwd(), '.private-uploads');

const localUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: PORTFOLIO_POLICY.maxFileBytes },
});

function isProdRuntime(): boolean {
  return process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
}

async function readHeadBytes(stream: ReadableStream<Uint8Array>, maxBytes = 32): Promise<Uint8Array> {
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (total < maxBytes) {
      const { value, done } = await reader.read();
      if (done || !value) break;
      chunks.push(value);
      total += value.byteLength;
    }
  } finally {
    try {
      await reader.cancel();
    } catch {
      // Ignore cancel errors
    }
  }
  const merged = new Uint8Array(Math.min(total, maxBytes));
  let offset = 0;
  for (const chunk of chunks) {
    const remaining = merged.length - offset;
    if (remaining <= 0) break;
    const slice = chunk.subarray(0, remaining);
    merged.set(slice, offset);
    offset += slice.byteLength;
  }
  return merged;
}

export async function deleteUploadedFileRecord(fileId: string): Promise<void> {
  if (!fileId) return;
  const record = await db.findById('uploadedFiles', fileId);
  if (!record || record.deletedAt) return;

  if (record.storageProvider === 'vercel_blob') {
    const target = record.blobUrl || record.blobPathname;
    if (target && process.env.BLOB_READ_WRITE_TOKEN?.trim()) {
      try {
        await del(target);
      } catch {
        // Ignore missing blob on cleanup
      }
    }
  } else if (record.storageProvider === 'local' && record.localPath) {
    const baseRoot = record.isPrivate ? PRIVATE_UPLOADS_ROOT : PUBLIC_UPLOADS_ROOT;
    const resolved = path.resolve(baseRoot, record.localPath);
    if (resolved.startsWith(baseRoot + path.sep) && fs.existsSync(resolved)) {
      try {
        fs.unlinkSync(resolved);
      } catch {
        // Ignore fs cleanup failure
      }
    }
  }

  await db.deleteById('uploadedFiles', record._id);
}

/**
 * Generates short-lived Vercel Blob client upload tokens strictly scoped to authenticated owner & category.
 * Also handles Vercel's signed `blob.upload-completed` callback when deployed.
 */
router.post('/uploads/token', async (req: AuthenticatedRequest, res) => {
  const body = req.body as HandleUploadBody;
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();

  if (!blobToken) {
    if (!isProdRuntime()) {
      return res.status(503).json({
        success: false,
        code: 'LOCAL_UPLOAD_FALLBACK',
        message: 'BLOB_READ_WRITE_TOKEN not set in local dev; using /api/v1/uploads/local.',
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Persistent upload storage is not configured (missing BLOB_READ_WRITE_TOKEN).',
    });
  }

  const isCompletedWebhook = body?.type === 'blob.upload-completed';
  if (!isCompletedWebhook) {
    let authPassed = false;
    await new Promise<void>((resolve) => {
      authenticate(req, res, () => {
        authPassed = true;
        resolve();
      });
      // If authenticate responded (401/403), headersSent becomes true
      setImmediate(() => {
        if (res.headersSent) resolve();
      });
    });
    if (!authPassed || !req.authUser) return;
  }

  try {
    const originHeader = req.headers.origin;
    const hostHeader = req.headers['x-forwarded-host'] || req.headers.host;
    const requestUrl = originHeader
      ? `${originHeader}${req.originalUrl}`
      : `https://${Array.isArray(hostHeader) ? hostHeader[0] : hostHeader || 'localhost'}${req.originalUrl}`;

    const webRequest = new Request(requestUrl, {
      method: req.method,
      headers: req.headers as Record<string, string>,
      body: JSON.stringify(body),
    });

    const jsonResponse = await handleUpload({
      token: blobToken,
      body,
      request: webRequest,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        if (!req.authUser) {
          throw new Error('Authentication required');
        }
        let parsedPayload: { category?: unknown; mimeType?: unknown; sizeBytes?: unknown } = {};
        try {
          parsedPayload = clientPayload ? JSON.parse(clientPayload) : {};
        } catch {
          throw new Error('Invalid upload payload');
        }

        const check = validateUploadMetadata({
          category: parsedPayload.category,
          mimeType: parsedPayload.mimeType,
          sizeBytes: parsedPayload.sizeBytes,
        });
        if (!check.ok) {
          throw new Error(check.reason);
        }

        const ownerSeg = sanitizeOwnerSegment(req.authUser._id);
        const expectedPrefix = `${check.policy.folder}/${ownerSeg}/`;
        if (
          typeof pathname !== 'string' ||
          pathname.includes('..') ||
          pathname.includes('\\') ||
          !pathname.startsWith(expectedPrefix)
        ) {
          throw new Error('Invalid upload destination path.');
        }

        const expectedExt = MIME_TO_EXTENSION[check.mimeType];
        if (!pathname.toLowerCase().endsWith(expectedExt)) {
          throw new Error(`Upload pathname must end with ${expectedExt}`);
        }

        return {
          allowedContentTypes: [check.mimeType],
          maximumSizeInBytes: check.policy.maxBytes,
          addRandomSuffix: false,
          validUntil: Date.now() + 10 * 60 * 1000,
          tokenPayload: JSON.stringify({
            userId: req.authUser._id,
            category: check.policy.category,
          }),
        };
      },
      onUploadCompleted: async () => {
        // Finalization & magic-byte verification is enforced synchronously by /uploads/finalize
      },
    });

    return res.json(jsonResponse);
  } catch (err) {
    const msg = (err as Error).message || 'Unable to authorize upload';
    const status = msg.includes('Authentication') ? 401 : 400;
    return res.status(status).json({ success: false, error: msg, message: msg });
  }
});

/**
 * Verifies uploaded Vercel Blob bytes (magic bytes + actual byte length + ownership),
 * deletes any spoofed/oversized blobs, and stores metadata in MongoDB.
 */
router.post('/uploads/finalize', authenticate, async (req: AuthenticatedRequest, res) => {
  const { blobUrl, category } = req.body || {};

  if (!isUploadCategory(category)) {
    return res.status(400).json({ success: false, message: 'Invalid upload category.' });
  }
  if (typeof blobUrl !== 'string' || !blobUrl.trim()) {
    return res.status(400).json({ success: false, message: 'Missing uploaded blob reference.' });
  }

  const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  if (!blobToken) {
    return res.status(500).json({ success: false, message: 'Server Blob token not configured.' });
  }

  const trustCheck = isTrustedVercelBlobUrlForUser(blobUrl, category, req.authUser!._id);
  if (!trustCheck.valid) {
    return res.status(403).json({ success: false, message: trustCheck.reason });
  }

  const policy = UPLOAD_CATEGORY_POLICIES[category];

  try {
    const headInfo = await head(trustCheck.url, { token: blobToken });
    const blobResp = await get(trustCheck.url, {
      access: policy.isPrivate ? 'private' : 'public',
      useCache: false,
      token: blobToken,
    });

    if (!blobResp || blobResp.statusCode !== 200 || !blobResp.stream) {
      return res.status(400).json({ success: false, message: 'Uploaded file could not be retrieved for inspection.' });
    }

    const headerBytes = await readHeadBytes(blobResp.stream, 32);
    const contentCheck = validateUploadedFileContent({
      category,
      headerBytes,
      sizeBytes: headInfo.size,
      declaredMimeType: headInfo.contentType,
    });

    if (!contentCheck.ok) {
      try {
        await del(trustCheck.url, { token: blobToken });
      } catch {
        // Cleanup best effort
      }
      return res.status(400).json({ success: false, message: contentCheck.reason });
    }

    // Enforce global & user portfolio quotas when saving portfolio assets
    if (category === 'portfolio_image' || category === 'portfolio_pdf' || category === 'certificate') {
      const [userItems, allItems] = await Promise.all([
        db.find('portfolioProjects', { userId: req.authUser!._id }),
        db.find('portfolioProjects', {}),
      ]);
      const globalBytes = allItems.reduce((acc, i) => acc + Number(i.fileSizeBytes || 0), 0);
      if (userItems.length >= PORTFOLIO_POLICY.maxEntriesPerFreelancer) {
        await del(trustCheck.url, { token: blobToken }).catch(() => undefined);
        return res.status(400).json({ success: false, message: 'Maximum 20 portfolio entries reached.' });
      }
      if (globalBytes + headInfo.size > PORTFOLIO_POLICY.globalMaxBytes) {
        await del(trustCheck.url, { token: blobToken }).catch(() => undefined);
        return res.status(400).json({ success: false, message: 'Global MVP portfolio storage quota reached.' });
      }
    }

    const record = await db.insert('uploadedFiles', {
      ownerId: req.authUser!._id,
      category,
      isPrivate: policy.isPrivate,
      storageProvider: 'vercel_blob',
      blobUrl: headInfo.url,
      blobPathname: headInfo.pathname,
      localPath: '',
      mimeType: contentCheck.verifiedMime,
      sizeBytes: headInfo.size,
      verifiedSignature: true,
      deletedAt: null,
    });

    // Never return raw permanent URLs for private CNIC / selfie documents
    return res.status(201).json({
      success: true,
      message: 'File uploaded and verified',
      data: {
        fileId: record._id,
        category,
        isPrivate: policy.isPrivate,
        mimeType: record.mimeType,
        sizeBytes: record.sizeBytes,
        fileUrl: policy.isPrivate ? null : record.blobUrl,
        viewUrl: `/api/v1/uploads/files/${record._id}`,
      },
    });
  } catch (err) {
    const errMsg = (err as Error).message || 'Verification failed';
    return res.status(400).json({ success: false, message: `Upload verification failed: ${errMsg}` });
  }
});

/**
 * Local development upload fallback when BLOB_READ_WRITE_TOKEN is not configured.
 * Never active in production or when Vercel Blob token is configured.
 */
router.post(
  '/uploads/local',
  authenticate,
  localUpload.single('file'),
  async (req: AuthenticatedRequest, res) => {
    if (isProdRuntime() || process.env.BLOB_READ_WRITE_TOKEN?.trim()) {
      return res.status(403).json({
        success: false,
        message: 'Direct Vercel Blob upload is required in this environment.',
      });
    }

    const file = req.file;
    const category = req.body?.category;
    if (!file) {
      return res.status(400).json({ success: false, message: 'No file provided.' });
    }
    if (!isUploadCategory(category)) {
      return res.status(400).json({ success: false, message: 'Invalid upload category.' });
    }

    const contentCheck = validateUploadedFileContent({
      category,
      headerBytes: file.buffer.subarray(0, 32),
      sizeBytes: file.size,
      declaredMimeType: file.mimetype,
    });

    if (!contentCheck.ok) {
      return res.status(400).json({ success: false, message: contentCheck.reason });
    }

    if (category === 'portfolio_image' || category === 'portfolio_pdf' || category === 'certificate') {
      const [userItems, allItems] = await Promise.all([
        db.find('portfolioProjects', { userId: req.authUser!._id }),
        db.find('portfolioProjects', {}),
      ]);
      const globalBytes = allItems.reduce((acc, i) => acc + Number(i.fileSizeBytes || 0), 0);
      if (userItems.length >= PORTFOLIO_POLICY.maxEntriesPerFreelancer) {
        return res.status(400).json({ success: false, message: 'Maximum 20 portfolio entries reached.' });
      }
      if (globalBytes + file.size > PORTFOLIO_POLICY.globalMaxBytes) {
        return res.status(400).json({ success: false, message: 'Global MVP portfolio storage quota reached.' });
      }
    }

    const storage = buildServerStoragePathname(category, req.authUser!._id, contentCheck.verifiedMime);
    const baseRoot = storage.isPrivate ? PRIVATE_UPLOADS_ROOT : PUBLIC_UPLOADS_ROOT;
    const ownerDir = path.resolve(baseRoot, sanitizeOwnerSegment(req.authUser!._id));
    if (!ownerDir.startsWith(baseRoot + path.sep)) {
      return res.status(400).json({ success: false, message: 'Invalid upload directory.' });
    }
    fs.mkdirSync(ownerDir, { recursive: true });
    const fullTarget = path.resolve(ownerDir, storage.filename);
    if (!fullTarget.startsWith(ownerDir + path.sep)) {
      return res.status(400).json({ success: false, message: 'Invalid file destination.' });
    }

    fs.writeFileSync(fullTarget, file.buffer);
    const relativeLocalPath = `${sanitizeOwnerSegment(req.authUser!._id)}/${storage.filename}`;

    const record = await db.insert('uploadedFiles', {
      ownerId: req.authUser!._id,
      category,
      isPrivate: storage.isPrivate,
      storageProvider: 'local',
      blobUrl: '',
      blobPathname: '',
      localPath: relativeLocalPath,
      mimeType: contentCheck.verifiedMime,
      sizeBytes: file.size,
      verifiedSignature: true,
      deletedAt: null,
    });

    return res.status(201).json({
      success: true,
      message: 'File uploaded and verified',
      data: {
        fileId: record._id,
        category,
        isPrivate: storage.isPrivate,
        mimeType: record.mimeType,
        sizeBytes: record.sizeBytes,
        fileUrl: storage.isPrivate ? null : `/uploads/${relativeLocalPath}`,
        viewUrl: `/api/v1/uploads/files/${record._id}`,
      },
    });
  }
);

/**
 * Authenticated private document retrieval.
 * Restricts CNIC front/back and selfie images strictly to document owner and authorized admins.
 */
router.get('/uploads/files/:id', authenticate, async (req: AuthenticatedRequest, res) => {
  const record = await db.findById('uploadedFiles', String(req.params.id));
  if (!record || record.deletedAt) {
    return res.status(404).json({ success: false, message: 'Document not found' });
  }

  const isOwnerOrAdmin = record.ownerId === req.authUser!._id || req.authUser!.role === 'admin';
  if (record.isPrivate && !isOwnerOrAdmin) {
    return res.status(403).json({ success: false, message: 'Unauthorized access to private identity document' });
  }

  res.setHeader('Content-Type', record.mimeType);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader(
    'Content-Disposition',
    `inline; filename="vyou-${record.category}${MIME_TO_EXTENSION[record.mimeType as keyof typeof MIME_TO_EXTENSION] || ''}"`
  );
  if (record.isPrivate) {
    res.setHeader('Cache-Control', 'private, no-store, max-age=0');
  }

  if (record.storageProvider === 'vercel_blob') {
    const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
    if (!blobToken) {
      return res.status(500).json({ success: false, message: 'Blob storage unavailable' });
    }
    const target = record.blobUrl || record.blobPathname;
    const blobResult = await get(target, {
      access: record.isPrivate ? 'private' : 'public',
      token: blobToken,
    });
    if (!blobResult || blobResult.statusCode !== 200 || !blobResult.stream) {
      return res.status(404).json({ success: false, message: 'Stored blob not found' });
    }
    Readable.fromWeb(blobResult.stream as any).pipe(res);
    return;
  }

  const baseRoot = record.isPrivate ? PRIVATE_UPLOADS_ROOT : PUBLIC_UPLOADS_ROOT;
  const resolved = path.resolve(baseRoot, record.localPath);
  if (!resolved.startsWith(baseRoot + path.sep) || !fs.existsSync(resolved)) {
    return res.status(404).json({ success: false, message: 'Local file not found' });
  }
  fs.createReadStream(resolved).pipe(res);
});

/**
 * Authenticated deletion for uploaded files (owner or admin only).
 */
router.delete('/uploads/files/:id', authenticate, async (req: AuthenticatedRequest, res) => {
  const record = await db.findById('uploadedFiles', String(req.params.id));
  if (!record || record.deletedAt) {
    return res.status(404).json({ success: false, message: 'File not found' });
  }

  if (record.ownerId !== req.authUser!._id && req.authUser!.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'You are not authorized to delete this file' });
  }

  await deleteUploadedFileRecord(record._id);
  return res.json({ success: true, message: 'File deleted securely', data: null });
});

export default router;
