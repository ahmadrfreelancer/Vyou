import test from 'node:test';
import assert from 'node:assert/strict';
import {
  UPLOAD_CATEGORY_POLICIES,
  buildServerStoragePathname,
  detectMagicBytesSignature,
  isTrustedVercelBlobUrlForUser,
  validateUploadMetadata,
  validateUploadedFileContent,
} from './uploadValidation.js';

const JPEG_HEADER = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46]);
const PNG_HEADER = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
const WEBP_HEADER = Uint8Array.from([
  0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
]);
const PDF_HEADER = Uint8Array.from([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37]);
const EXE_HEADER = Uint8Array.from([0x4d, 0x5a, 0x90, 0x00, 0x03, 0x00, 0x00, 0x00]); // MZ executable
const HTML_HEADER = new TextEncoder().encode('<html lang="en"><script>alert(1)</script></html>');

test('UPLOAD_CATEGORY_POLICIES enforces exact byte limits and privacy settings', () => {
  assert.equal(UPLOAD_CATEGORY_POLICIES.portfolio_pdf.maxBytes, 8 * 1024 * 1024);
  assert.equal(UPLOAD_CATEGORY_POLICIES.portfolio_image.maxBytes, 5 * 1024 * 1024);
  assert.equal(UPLOAD_CATEGORY_POLICIES.certificate.maxBytes, 5 * 1024 * 1024);
  assert.equal(UPLOAD_CATEGORY_POLICIES.cnic_front.maxBytes, 5 * 1024 * 1024);
  assert.equal(UPLOAD_CATEGORY_POLICIES.cnic_back.maxBytes, 5 * 1024 * 1024);
  assert.equal(UPLOAD_CATEGORY_POLICIES.identity_selfie.maxBytes, 5 * 1024 * 1024);

  assert.equal(UPLOAD_CATEGORY_POLICIES.cnic_front.isPrivate, true);
  assert.equal(UPLOAD_CATEGORY_POLICIES.cnic_back.isPrivate, true);
  assert.equal(UPLOAD_CATEGORY_POLICIES.identity_selfie.isPrivate, true);
  assert.equal(UPLOAD_CATEGORY_POLICIES.portfolio_image.isPrivate, false);
  assert.equal(UPLOAD_CATEGORY_POLICIES.certificate.isPrivate, false);
});

test('validateUploadMetadata rejects oversized files and disallowed category formats', () => {
  assert.equal(
    validateUploadMetadata({
      category: 'portfolio_pdf',
      mimeType: 'application/pdf',
      sizeBytes: 7.5 * 1024 * 1024,
    }).ok,
    true
  );

  assert.equal(
    validateUploadMetadata({
      category: 'portfolio_pdf',
      mimeType: 'application/pdf',
      sizeBytes: 8.5 * 1024 * 1024,
    }).ok,
    false
  );

  assert.equal(
    validateUploadMetadata({
      category: 'cnic_front',
      mimeType: 'application/pdf', // PDF not allowed for CNIC image
      sizeBytes: 1024 * 1024,
    }).ok,
    false
  );

  assert.equal(
    validateUploadMetadata({
      category: 'cnic_front',
      mimeType: 'image/jpeg',
      sizeBytes: 5.5 * 1024 * 1024,
    }).ok,
    false
  );

  assert.equal(
    validateUploadMetadata({
      category: 'certificate',
      mimeType: 'application/pdf',
      sizeBytes: 4 * 1024 * 1024,
    }).ok,
    true
  );
});

test('detectMagicBytesSignature identifies authentic formats and blocks spoofed executables/HTML', () => {
  assert.equal(detectMagicBytesSignature(JPEG_HEADER), 'image/jpeg');
  assert.equal(detectMagicBytesSignature(PNG_HEADER), 'image/png');
  assert.equal(detectMagicBytesSignature(WEBP_HEADER), 'image/webp');
  assert.equal(detectMagicBytesSignature(PDF_HEADER), 'application/pdf');
  assert.equal(detectMagicBytesSignature(EXE_HEADER), null);
  assert.equal(detectMagicBytesSignature(HTML_HEADER), null);
});

test('validateUploadedFileContent blocks spoofed extensions and mismatched MIME headers', () => {
  const spoofedExe = validateUploadedFileContent({
    category: 'cnic_front',
    headerBytes: EXE_HEADER,
    sizeBytes: 250_000,
    declaredMimeType: 'image/jpeg',
  });
  assert.equal(spoofedExe.ok, false);

  const mismatchedMime = validateUploadedFileContent({
    category: 'cnic_front',
    headerBytes: PNG_HEADER,
    sizeBytes: 250_000,
    declaredMimeType: 'image/jpeg',
  });
  assert.equal(mismatchedMime.ok, false);

  const validSelfie = validateUploadedFileContent({
    category: 'identity_selfie',
    headerBytes: JPEG_HEADER,
    sizeBytes: 1_200_000,
    declaredMimeType: 'image/jpeg',
  });
  assert.equal(validSelfie.ok, true);

  const jpegAlias = validateUploadedFileContent({
    category: 'cnic_front',
    headerBytes: JPEG_HEADER,
    sizeBytes: 800_000,
    declaredMimeType: 'image/jpg',
  });
  assert.equal(jpegAlias.ok, true);
  if (jpegAlias.ok) assert.equal(jpegAlias.verifiedMime, 'image/jpeg');

  const octetStreamValid = validateUploadedFileContent({
    category: 'cnic_back',
    headerBytes: PNG_HEADER,
    sizeBytes: 900_000,
    declaredMimeType: 'application/octet-stream',
  });
  assert.equal(octetStreamValid.ok, true);
  if (octetStreamValid.ok) assert.equal(octetStreamValid.verifiedMime, 'image/png');
});

test('buildServerStoragePathname isolates private CNIC files from public portfolio folders', () => {
  const cnicPath = buildServerStoragePathname('cnic_front', 'user_123', 'image/png');
  assert.equal(cnicPath.isPrivate, true);
  assert.ok(cnicPath.pathname.startsWith('private-identity/user_123/'));
  assert.ok(cnicPath.pathname.endsWith('.png'));

  const portPath = buildServerStoragePathname('portfolio_pdf', 'user_123', 'application/pdf');
  assert.equal(portPath.isPrivate, false);
  assert.ok(portPath.pathname.startsWith('portfolio/user_123/'));
});

test('isTrustedVercelBlobUrlForUser blocks SSRF hosts and cross-user paths', () => {
  assert.equal(
    isTrustedVercelBlobUrlForUser(
      'https://abc123.public.blob.vercel-storage.com/private-identity/u1/doc.jpg',
      'cnic_front',
      'u1'
    ).valid,
    true
  );

  // Cross-user path attempt
  assert.equal(
    isTrustedVercelBlobUrlForUser(
      'https://abc123.public.blob.vercel-storage.com/private-identity/u2/doc.jpg',
      'cnic_front',
      'u1'
    ).valid,
    false
  );

  // SSRF / arbitrary host attempt
  assert.equal(
    isTrustedVercelBlobUrlForUser('https://evil.example.com/private-identity/u1/doc.jpg', 'cnic_front', 'u1').valid,
    false
  );

  // Category isolation: CNIC cannot claim a portfolio path
  assert.equal(
    isTrustedVercelBlobUrlForUser(
      'https://abc123.public.blob.vercel-storage.com/portfolio/u1/doc.jpg',
      'cnic_front',
      'u1'
    ).valid,
    false
  );
});
