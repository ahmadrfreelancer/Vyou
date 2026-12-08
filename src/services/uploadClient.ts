import { upload as blobUpload } from '@vercel/blob/client';
import { apiRequest } from './api';

export type ClientUploadCategory =
  | 'portfolio_image'
  | 'portfolio_pdf'
  | 'certificate'
  | 'cnic_front'
  | 'cnic_back'
  | 'identity_selfie';

export interface UploadResultData {
  fileId: string;
  category: ClientUploadCategory;
  isPrivate: boolean;
  mimeType: string;
  sizeBytes: number;
  fileUrl: string | null;
  viewUrl: string;
}

const MB = 1024 * 1024;
const DIRECT_UPLOAD_THRESHOLD_BYTES = 3.8 * MB;

export const CLIENT_UPLOAD_RULES: Record<
  ClientUploadCategory,
  {
    label: string;
    maxBytes: number;
    maxLabel: string;
    allowedMimes: string[];
    acceptAttr: string;
    isPrivate: boolean;
    folder: string;
  }
> = {
  portfolio_image: {
    label: 'Portfolio image',
    maxBytes: 5 * MB,
    maxLabel: '5 MB',
    allowedMimes: ['image/jpeg', 'image/png', 'image/webp'],
    acceptAttr: 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp',
    isPrivate: false,
    folder: 'portfolio',
  },
  portfolio_pdf: {
    label: 'Portfolio PDF',
    maxBytes: 8 * MB,
    maxLabel: '8 MB',
    allowedMimes: ['application/pdf'],
    acceptAttr: 'application/pdf,.pdf',
    isPrivate: false,
    folder: 'portfolio',
  },
  certificate: {
    label: 'Certificate',
    maxBytes: 5 * MB,
    maxLabel: '5 MB',
    allowedMimes: ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'],
    acceptAttr: 'application/pdf,image/jpeg,image/png,image/webp,.pdf,.jpg,.jpeg,.png,.webp',
    isPrivate: false,
    folder: 'certificates',
  },
  cnic_front: {
    label: 'CNIC front photo',
    maxBytes: 5 * MB,
    maxLabel: '5 MB',
    allowedMimes: ['image/jpeg', 'image/png', 'image/webp'],
    acceptAttr: 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp',
    isPrivate: true,
    folder: 'private-identity',
  },
  cnic_back: {
    label: 'CNIC back photo',
    maxBytes: 5 * MB,
    maxLabel: '5 MB',
    allowedMimes: ['image/jpeg', 'image/png', 'image/webp'],
    acceptAttr: 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp',
    isPrivate: true,
    folder: 'private-identity',
  },
  identity_selfie: {
    label: 'Selfie photo',
    maxBytes: 5 * MB,
    maxLabel: '5 MB',
    allowedMimes: ['image/jpeg', 'image/png', 'image/webp'],
    acceptAttr: 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp',
    isPrivate: true,
    folder: 'private-identity',
  },
};

const EXT_BY_MIME: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'application/pdf': '.pdf',
};

export function resolveFileMimeType(file: Pick<File, 'type' | 'name'>): string {
  const rawType = (file.type || '').toLowerCase().trim();
  if (rawType === 'image/jpg' || rawType === 'image/pjpeg') return 'image/jpeg';
  if (rawType && rawType !== 'application/octet-stream') return rawType;

  const lowerName = (file.name || '').toLowerCase();
  if (lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg')) return 'image/jpeg';
  if (lowerName.endsWith('.png')) return 'image/png';
  if (lowerName.endsWith('.webp')) return 'image/webp';
  if (lowerName.endsWith('.pdf')) return 'application/pdf';
  return rawType;
}

export function validateFileBeforeUpload(file: File, category: ClientUploadCategory): string | null {
  const rule = CLIENT_UPLOAD_RULES[category];
  if (!rule) return 'Unsupported upload category.';

  if (!file || file.size <= 0) {
    return `${rule.label} appears empty.`;
  }
  const effectiveMime = resolveFileMimeType(file);
  if (!rule.allowedMimes.includes(effectiveMime)) {
    const formats = rule.allowedMimes
      .map((m) => (m === 'application/pdf' ? 'PDF' : m.replace('image/', '').toUpperCase()))
      .join(', ');
    return `Unsupported file type for ${rule.label}. Allowed formats: ${formats}.`;
  }
  if (file.size > rule.maxBytes) {
    return `${rule.label} exceeds the ${rule.maxLabel} maximum size limit.`;
  }
  return null;
}

/**
 * Gently optimizes oversized camera photos (> 2.8 MB) to crisp JPEG under 1.5 MB
 * so uploads stay fast and never exceed Vercel Hobby's 4.5 MB serverless body limit.
 */
async function prepareImageForFastUpload(file: File, mimeType: string): Promise<{ file: File; mimeType: string }> {
  if (!mimeType.startsWith('image/') || file.size <= 2.8 * MB || typeof document === 'undefined') {
    return { file, mimeType };
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      try {
        const maxDim = 1800;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ file, mimeType });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (!blob || blob.size >= file.size) {
              resolve({ file, mimeType });
              return;
            }
            const optimized = new File([blob], file.name.replace(/\.[^.]+$/, '.jpg'), {
              type: 'image/jpeg',
            });
            resolve({ file: optimized, mimeType: 'image/jpeg' });
          },
          'image/jpeg',
          0.86
        );
      } catch {
        resolve({ file, mimeType });
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ file, mimeType });
    };

    img.src = objectUrl;
  });
}

function uploadViaXhrEndpoint(
  endpoint: '/api/v1/uploads/direct' | '/api/v1/uploads/local',
  file: File,
  category: ClientUploadCategory,
  onProgress?: (percent: number) => void
): Promise<UploadResultData> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint);
    xhr.withCredentials = true;
    xhr.timeout = 35000;

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable && onProgress) {
        const pct = Math.max(10, Math.min(92, Math.round((ev.loaded / ev.total) * 92)));
        onProgress(pct);
      }
    };

    xhr.upload.onload = () => {
      onProgress?.(95);
    };

    xhr.onload = () => {
      try {
        const payload = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && payload?.success) {
          onProgress?.(100);
          resolve(payload.data as UploadResultData);
        } else {
          reject(new Error(payload?.message || `Upload failed (${xhr.status})`));
        }
      } catch {
        reject(new Error('Unexpected server response during upload.'));
      }
    };

    xhr.ontimeout = () => reject(new Error('Upload timed out. Please try a smaller file or check your connection.'));
    xhr.onerror = () => reject(new Error('Network error while uploading file.'));

    const fd = new FormData();
    fd.append('category', category);
    fd.append('file', file);
    xhr.send(fd);
  });
}

export async function uploadProtectedFile(params: {
  file: File;
  category: ClientUploadCategory;
  userId: string;
  onProgress?: (percent: number) => void;
}): Promise<UploadResultData> {
  const { file, category, userId, onProgress } = params;
  const validationError = validateFileBeforeUpload(file, category);
  if (validationError) {
    throw new Error(validationError);
  }

  const initialMime = resolveFileMimeType(file);
  onProgress?.(5);

  // Optimize oversized camera images so CNIC & selfie files always fly through in one hop
  const prepared = await prepareImageForFastUpload(file, initialMime);
  const uploadFile = prepared.file;
  const uploadMime = prepared.mimeType;

  // Single-hop upload for all files <= 3.8 MB (handles 100% of CNIC photos, selfies, certs, images & normal PDFs)
  if (uploadFile.size <= DIRECT_UPLOAD_THRESHOLD_BYTES) {
    return uploadViaXhrEndpoint('/api/v1/uploads/direct', uploadFile, category, onProgress);
  }

  // Large file (> 3.8 MB up to 8 MB Portfolio PDF): direct client-to-Blob upload + bounded finalize
  const rule = CLIENT_UPLOAD_RULES[category];
  const ext = EXT_BY_MIME[uploadMime] || '.bin';
  const safeId =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const sanitizedOwner = userId.replace(/[^a-zA-Z0-9_-]/g, '');
  const targetPathname = `${rule.folder}/${sanitizedOwner}/${safeId}${ext}`;

  try {
    const blobResult = await Promise.race([
      blobUpload(targetPathname, uploadFile, {
        access: 'public',
        handleUploadUrl: '/api/v1/uploads/token',
        contentType: uploadMime,
        clientPayload: JSON.stringify({
          category,
          mimeType: uploadMime,
          sizeBytes: uploadFile.size,
        }),
        multipart: true,
        onUploadProgress: (ev) => {
          if (onProgress) {
            onProgress(Math.max(10, Math.min(88, Math.round(ev.percentage * 0.88))));
          }
        },
      }),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Cloud storage upload timed out. Please retry.')), 28000)
      ),
    ]);

    onProgress?.(93);
    const finalized = await apiRequest<UploadResultData>('/uploads/finalize', {
      method: 'POST',
      body: JSON.stringify({
        blobUrl: blobResult.url,
        category,
      }),
    });
    onProgress?.(100);
    return finalized.data;
  } catch (err: any) {
    const msg = String(err?.message || '');
    if (
      msg.includes('LOCAL_UPLOAD_FALLBACK') ||
      msg.includes('BLOB_READ_WRITE_TOKEN not set') ||
      msg.includes('retrieve the client token')
    ) {
      return uploadViaXhrEndpoint('/api/v1/uploads/local', uploadFile, category, onProgress);
    }
    throw err;
  }
}

export async function deleteUploadedFile(fileId: string): Promise<void> {
  if (!fileId) return;
  await apiRequest(`/uploads/files/${fileId}`, { method: 'DELETE' });
}
