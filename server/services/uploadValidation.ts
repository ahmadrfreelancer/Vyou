import crypto from 'node:crypto';

export type UploadCategory =
  | 'portfolio_image'
  | 'portfolio_pdf'
  | 'certificate'
  | 'cnic_front'
  | 'cnic_back'
  | 'identity_selfie';

export type VerifiedMimeType = 'image/jpeg' | 'image/png' | 'image/webp' | 'application/pdf';

export interface UploadCategoryPolicy {
  category: UploadCategory;
  label: string;
  maxBytes: number;
  allowedMimes: VerifiedMimeType[];
  isPrivate: boolean;
  folder: 'portfolio' | 'certificates' | 'private-identity';
}

const MB = 1024 * 1024;

export const UPLOAD_CATEGORY_POLICIES: Record<UploadCategory, UploadCategoryPolicy> = {
  portfolio_image: {
    category: 'portfolio_image',
    label: 'Portfolio image',
    maxBytes: 5 * MB,
    allowedMimes: ['image/jpeg', 'image/png', 'image/webp'],
    isPrivate: false,
    folder: 'portfolio',
  },
  portfolio_pdf: {
    category: 'portfolio_pdf',
    label: 'Portfolio PDF',
    maxBytes: 8 * MB,
    allowedMimes: ['application/pdf'],
    isPrivate: false,
    folder: 'portfolio',
  },
  certificate: {
    category: 'certificate',
    label: 'Certificate',
    maxBytes: 5 * MB,
    allowedMimes: ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'],
    isPrivate: false,
    folder: 'certificates',
  },
  cnic_front: {
    category: 'cnic_front',
    label: 'CNIC front image',
    maxBytes: 5 * MB,
    allowedMimes: ['image/jpeg', 'image/png', 'image/webp'],
    isPrivate: true,
    folder: 'private-identity',
  },
  cnic_back: {
    category: 'cnic_back',
    label: 'CNIC back image',
    maxBytes: 5 * MB,
    allowedMimes: ['image/jpeg', 'image/png', 'image/webp'],
    isPrivate: true,
    folder: 'private-identity',
  },
  identity_selfie: {
    category: 'identity_selfie',
    label: 'Selfie photo',
    maxBytes: 5 * MB,
    allowedMimes: ['image/jpeg', 'image/png', 'image/webp'],
    isPrivate: true,
    folder: 'private-identity',
  },
};

export const MIME_TO_EXTENSION: Record<VerifiedMimeType, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'application/pdf': '.pdf',
};

export function isUploadCategory(value: unknown): value is UploadCategory {
  return typeof value === 'string' && value in UPLOAD_CATEGORY_POLICIES;
}

export function formatBytesLimit(bytes: number): string {
  return `${Math.round((bytes / MB) * 10) / 10} MB`;
}

export function validateUploadMetadata(params: {
  category: unknown;
  mimeType: unknown;
  sizeBytes?: unknown;
}): { ok: true; policy: UploadCategoryPolicy; mimeType: VerifiedMimeType } | { ok: false; reason: string } {
  if (!isUploadCategory(params.category)) {
    return { ok: false, reason: 'Invalid upload category.' };
  }
  const policy = UPLOAD_CATEGORY_POLICIES[params.category];

  if (typeof params.mimeType !== 'string' || !policy.allowedMimes.includes(params.mimeType as VerifiedMimeType)) {
    const allowedText = policy.allowedMimes
      .map((m) => (m === 'application/pdf' ? 'PDF' : m.replace('image/', '').toUpperCase()))
      .join(', ');
    return {
      ok: false,
      reason: `Unsupported file type for ${policy.label}. Allowed formats: ${allowedText}.`,
    };
  }

  if (params.sizeBytes !== undefined) {
    const size = Number(params.sizeBytes);
    if (!Number.isFinite(size) || size <= 0) {
      return { ok: false, reason: `${policy.label} appears empty or corrupted.` };
    }
    if (size > policy.maxBytes) {
      return {
        ok: false,
        reason: `${policy.label} exceeds the ${formatBytesLimit(policy.maxBytes)} maximum size limit.`,
      };
    }
  }

  return { ok: true, policy, mimeType: params.mimeType as VerifiedMimeType };
}

/**
 * Inspects actual file header bytes (magic bytes) rather than trusting client-supplied filenames or MIME types.
 */
export function detectMagicBytesSignature(bytes: Uint8Array): VerifiedMimeType | null {
  if (!bytes || bytes.length < 5) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'image/png';
  }

  // WebP: "RIFF" .... "WEBP"
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp';
  }

  // PDF: "%PDF-"
  if (bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46 && bytes[4] === 0x2d) {
    return 'application/pdf';
  }

  return null;
}

export function validateUploadedFileContent(params: {
  category: UploadCategory;
  headerBytes: Uint8Array;
  sizeBytes: number;
  declaredMimeType?: string;
}): { ok: true; policy: UploadCategoryPolicy; verifiedMime: VerifiedMimeType } | { ok: false; reason: string } {
  const policy = UPLOAD_CATEGORY_POLICIES[params.category];
  if (!policy) {
    return { ok: false, reason: 'Invalid upload category.' };
  }

  if (!Number.isFinite(params.sizeBytes) || params.sizeBytes <= 0) {
    return { ok: false, reason: `${policy.label} is empty.` };
  }

  if (params.sizeBytes > policy.maxBytes) {
    return {
      ok: false,
      reason: `${policy.label} exceeds the ${formatBytesLimit(policy.maxBytes)} limit.`,
    };
  }

  const detectedMime = detectMagicBytesSignature(params.headerBytes);
  if (!detectedMime) {
    return {
      ok: false,
      reason: `Unrecognized or unsafe file signature for ${policy.label}. Upload a valid image or PDF.`,
    };
  }

  if (!policy.allowedMimes.includes(detectedMime)) {
    const allowedText = policy.allowedMimes
      .map((m) => (m === 'application/pdf' ? 'PDF' : m.replace('image/', '').toUpperCase()))
      .join(', ');
    return {
      ok: false,
      reason: `Detected file format (${detectedMime}) is not permitted for ${policy.label}. Allowed: ${allowedText}.`,
    };
  }

  const normalizedDeclared =
    params.declaredMimeType === 'image/jpg' || params.declaredMimeType === 'image/pjpeg'
      ? 'image/jpeg'
      : params.declaredMimeType === 'application/octet-stream'
      ? ''
      : params.declaredMimeType;

  if (normalizedDeclared && normalizedDeclared !== detectedMime) {
    return {
      ok: false,
      reason: `File content signature (${detectedMime}) does not match declared file type (${params.declaredMimeType}).`,
    };
  }

  return { ok: true, policy, verifiedMime: detectedMime };
}

export function sanitizeOwnerSegment(userId: string): string {
  const safe = userId.replace(/[^a-zA-Z0-9_-]/g, '');
  if (!safe) {
    throw new Error('Invalid owner identifier');
  }
  return safe;
}

export function buildServerStoragePathname(
  category: UploadCategory,
  userId: string,
  mimeType: VerifiedMimeType
): { pathname: string; filename: string; isPrivate: boolean } {
  const policy = UPLOAD_CATEGORY_POLICIES[category];
  const ext = MIME_TO_EXTENSION[mimeType];
  const ownerSeg = sanitizeOwnerSegment(userId);
  const filename = `${crypto.randomUUID()}${ext}`;
  const pathname = `${policy.folder}/${ownerSeg}/${filename}`;
  return { pathname, filename, isPrivate: policy.isPrivate };
}

export function isTrustedVercelBlobUrlForUser(
  rawUrl: string,
  category: UploadCategory,
  userId: string
): { valid: true; pathname: string; url: string } | { valid: false; reason: string } {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') {
      return { valid: false, reason: 'Blob URL must use HTTPS.' };
    }
    const host = parsed.hostname.toLowerCase();
    if (!host.endsWith('.blob.vercel-storage.com')) {
      return { valid: false, reason: 'Untrusted storage host.' };
    }
    const policy = UPLOAD_CATEGORY_POLICIES[category];
    const ownerSeg = sanitizeOwnerSegment(userId);
    const decodedPath = decodeURIComponent(parsed.pathname).replace(/^\/+/, '');
    if (decodedPath.includes('..') || decodedPath.includes('\\')) {
      return { valid: false, reason: 'Invalid blob pathname.' };
    }
    const expectedPrefix = `${policy.folder}/${ownerSeg}/`;
    if (!decodedPath.startsWith(expectedPrefix)) {
      return { valid: false, reason: 'Upload ownership or category path mismatch.' };
    }
    return { valid: true, pathname: decodedPath, url: parsed.toString() };
  } catch {
    return { valid: false, reason: 'Invalid storage URL.' };
  }
}
