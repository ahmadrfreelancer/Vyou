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
    acceptAttr: 'image/jpeg,image/png,image/webp',
    isPrivate: false,
    folder: 'portfolio',
  },
  portfolio_pdf: {
    label: 'Portfolio PDF',
    maxBytes: 8 * MB,
    maxLabel: '8 MB',
    allowedMimes: ['application/pdf'],
    acceptAttr: 'application/pdf',
    isPrivate: false,
    folder: 'portfolio',
  },
  certificate: {
    label: 'Certificate',
    maxBytes: 5 * MB,
    maxLabel: '5 MB',
    allowedMimes: ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'],
    acceptAttr: 'application/pdf,image/jpeg,image/png,image/webp',
    isPrivate: false,
    folder: 'certificates',
  },
  cnic_front: {
    label: 'CNIC front photo',
    maxBytes: 5 * MB,
    maxLabel: '5 MB',
    allowedMimes: ['image/jpeg', 'image/png', 'image/webp'],
    acceptAttr: 'image/jpeg,image/png,image/webp',
    isPrivate: true,
    folder: 'private-identity',
  },
  cnic_back: {
    label: 'CNIC back photo',
    maxBytes: 5 * MB,
    maxLabel: '5 MB',
    allowedMimes: ['image/jpeg', 'image/png', 'image/webp'],
    acceptAttr: 'image/jpeg,image/png,image/webp',
    isPrivate: true,
    folder: 'private-identity',
  },
  identity_selfie: {
    label: 'Selfie photo',
    maxBytes: 5 * MB,
    maxLabel: '5 MB',
    allowedMimes: ['image/jpeg', 'image/png', 'image/webp'],
    acceptAttr: 'image/jpeg,image/png,image/webp',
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

export function validateFileBeforeUpload(file: File, category: ClientUploadCategory): string | null {
  const rule = CLIENT_UPLOAD_RULES[category];
  if (!rule) return 'Unsupported upload category.';

  if (!file || file.size <= 0) {
    return `${rule.label} appears empty.`;
  }
  if (!rule.allowedMimes.includes(file.type)) {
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

function uploadViaLocalFallback(
  file: File,
  category: ClientUploadCategory,
  onProgress?: (percent: number) => void
): Promise<UploadResultData> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/v1/uploads/local');
    xhr.withCredentials = true;

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable && onProgress) {
        onProgress(Math.min(95, Math.round((ev.loaded / ev.total) * 95)));
      }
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

  const rule = CLIENT_UPLOAD_RULES[category];
  const ext = EXT_BY_MIME[file.type] || '.bin';
  const safeId =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const sanitizedOwner = userId.replace(/[^a-zA-Z0-9_-]/g, '');
  const targetPathname = `${rule.folder}/${sanitizedOwner}/${safeId}${ext}`;

  onProgress?.(5);

  try {
    const blobResult = await blobUpload(targetPathname, file, {
      access: rule.isPrivate ? 'private' : 'public',
      handleUploadUrl: '/api/v1/uploads/token',
      contentType: file.type,
      clientPayload: JSON.stringify({
        category,
        mimeType: file.type,
        sizeBytes: file.size,
      }),
      multipart: file.size > 4.5 * MB,
      onUploadProgress: (ev) => {
        if (onProgress) {
          onProgress(Math.max(10, Math.min(90, Math.round(ev.percentage * 0.9))));
        }
      },
    });

    onProgress?.(94);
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
    // Fallback strictly for local dev environments when BLOB_READ_WRITE_TOKEN is unset
    if (msg.includes('LOCAL_UPLOAD_FALLBACK') || msg.includes('Failed to  retrieve the client token') || msg.includes('BLOB_READ_WRITE_TOKEN not set')) {
      return uploadViaLocalFallback(file, category, onProgress);
    }
    throw err;
  }
}

export async function deleteUploadedFile(fileId: string): Promise<void> {
  if (!fileId) return;
  await apiRequest(`/uploads/files/${fileId}`, { method: 'DELETE' });
}
