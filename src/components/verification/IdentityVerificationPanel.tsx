import React, { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Camera, CheckCircle2, CreditCard, Lock, ShieldCheck, Trash2, Upload } from 'lucide-react';
import { apiRequest } from '../../services/api';
import {
  ClientUploadCategory,
  deleteUploadedFile,
  uploadProtectedFile,
  validateFileBeforeUpload,
} from '../../services/uploadClient';
import { Button, StatusTag } from '../common/UI';
import { useAuth, useToast } from '../../context/AuthContext';

export interface IdentityVerificationRecord {
  status?: string;
  legalName?: string;
  country?: string;
  documentType?: string;
  documentReference?: string;
  cnicFrontFileId?: string;
  cnicBackFileId?: string;
  selfieFileId?: string;
  cnicFrontUrl?: string | null;
  cnicBackUrl?: string | null;
  selfieUrl?: string | null;
  privateAdminNotes?: string;
}

interface SlotConfig {
  key: 'front' | 'back' | 'selfie';
  category: ClientUploadCategory;
  title: string;
  hint: string;
  icon: React.ReactNode;
}

const SLOTS: SlotConfig[] = [
  {
    key: 'front',
    category: 'cnic_front',
    title: 'CNIC Front Photo',
    hint: 'JPG, PNG, or WebP · Max 5 MB',
    icon: <CreditCard className="w-4 h-4 text-[#5B4DF0]" />,
  },
  {
    key: 'back',
    category: 'cnic_back',
    title: 'CNIC Back Photo',
    hint: 'JPG, PNG, or WebP · Max 5 MB',
    icon: <CreditCard className="w-4 h-4 text-[#5B4DF0]" />,
  },
  {
    key: 'selfie',
    category: 'identity_selfie',
    title: 'Live Selfie Photo',
    hint: 'Clear face photo · Max 5 MB',
    icon: <Camera className="w-4 h-4 text-[#5B4DF0]" />,
  },
];

export const IdentityVerificationPanel: React.FC<{
  verification?: IdentityVerificationRecord | null;
  defaultCountry?: string;
  compact?: boolean;
}> = ({ verification, defaultCountry = '', compact = false }) => {
  const { user, refreshSession } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [legalName, setLegalName] = useState(user?.fullName || '');
  const [country, setCountry] = useState(defaultCountry);
  const [documentType, setDocumentType] = useState('CNIC / National ID');
  const [documentReference, setDocumentReference] = useState('');

  const [fileIds, setFileIds] = useState<{ front: string; back: string; selfie: string }>({
    front: '',
    back: '',
    selfie: '',
  });
  const [previews, setPreviews] = useState<{ front: string; back: string; selfie: string }>({
    front: '',
    back: '',
    selfie: '',
  });
  const [progress, setProgress] = useState<{ front: number; back: number; selfie: number }>({
    front: 0,
    back: 0,
    selfie: 0,
  });
  const [uploadingSlot, setUploadingSlot] = useState<'front' | 'back' | 'selfie' | null>(null);
  const [slotErrors, setSlotErrors] = useState<{ front?: string; back?: string; selfie?: string }>({});

  useEffect(() => {
    if (verification) {
      setLegalName(verification.legalName || user?.fullName || '');
      setCountry(verification.country || defaultCountry || '');
      setDocumentType(verification.documentType || 'CNIC / National ID');
      setDocumentReference(verification.documentReference || '');
      setFileIds({
        front: verification.cnicFrontFileId || '',
        back: verification.cnicBackFileId || '',
        selfie: verification.selfieFileId || '',
      });
      setPreviews({
        front: verification.cnicFrontUrl || '',
        back: verification.cnicBackUrl || '',
        selfie: verification.selfieUrl || '',
      });
    } else if (user) {
      setLegalName((prev) => prev || user.fullName || '');
      setCountry((prev) => prev || defaultCountry || '');
    }
  }, [verification, user, defaultCountry]);

  const handleSelectFile = async (slot: SlotConfig, file: File | null) => {
    if (!file || !user?._id) return;
    if (uploadingSlot) return; // Prevent duplicate concurrent uploads

    const validationError = validateFileBeforeUpload(file, slot.category);
    if (validationError) {
      setSlotErrors((prev) => ({ ...prev, [slot.key]: validationError }));
      return;
    }

    setSlotErrors((prev) => ({ ...prev, [slot.key]: undefined }));
    setUploadingSlot(slot.key);
    setProgress((prev) => ({ ...prev, [slot.key]: 5 }));

    const localObjUrl = URL.createObjectURL(file);

    try {
      const result = await uploadProtectedFile({
        file,
        category: slot.category,
        userId: user._id,
        onProgress: (pct) => setProgress((prev) => ({ ...prev, [slot.key]: pct })),
      });
      setFileIds((prev) => ({ ...prev, [slot.key]: result.fileId }));
      setPreviews((prev) => ({ ...prev, [slot.key]: localObjUrl }));
      setProgress((prev) => ({ ...prev, [slot.key]: 100 }));
      toast(`${slot.title} uploaded securely.`);
    } catch (err: any) {
      URL.revokeObjectURL(localObjUrl);
      const msg = err?.message || `Failed to upload ${slot.title}`;
      setProgress((prev) => ({ ...prev, [slot.key]: 0 }));
      setSlotErrors((prev) => ({ ...prev, [slot.key]: msg }));
      toast(msg, 'error');
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleRemoveSlot = async (slot: SlotConfig) => {
    const existingId = fileIds[slot.key];
    const committedId =
      slot.key === 'front'
        ? verification?.cnicFrontFileId
        : slot.key === 'back'
        ? verification?.cnicBackFileId
        : verification?.selfieFileId;

    if (existingId && existingId !== committedId) {
      await deleteUploadedFile(existingId).catch(() => undefined);
    }
    setFileIds((prev) => ({ ...prev, [slot.key]: '' }));
    setPreviews((prev) => ({ ...prev, [slot.key]: '' }));
    setProgress((prev) => ({ ...prev, [slot.key]: 0 }));
    setSlotErrors((prev) => ({ ...prev, [slot.key]: undefined }));
  };

  const submitMutation = useMutation({
    mutationFn: () =>
      apiRequest('/verification/submit', {
        method: 'POST',
        body: JSON.stringify({
          legalName: legalName.trim(),
          country: (country || defaultCountry || 'Pakistan').trim(),
          documentType,
          documentReference: documentReference.trim(),
          cnicFrontFileId: fileIds.front,
          cnicBackFileId: fileIds.back,
          selfieFileId: fileIds.selfie,
        }),
      }),
    onSuccess: (res) => {
      toast(res.message);
      queryClient.invalidateQueries({ queryKey: ['freelancer', 'dashboard'] });
      refreshSession();
    },
    onError: (err: any) => toast(err.message || 'Verification submission failed', 'error'),
  });

  const allUploaded = Boolean(fileIds.front && fileIds.back && fileIds.selfie);
  const canSubmit =
    Boolean(legalName.trim().length >= 2 && documentReference.trim().length >= 4 && allUploaded) &&
    !uploadingSlot &&
    !submitMutation.isPending;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#159B72]" />
          <h3 className="font-display text-base sm:text-lg font-bold text-[#13112B]">
            Private Identity Verification (CNIC + Selfie)
          </h3>
        </div>
        <StatusTag status={verification?.status || 'Not Submitted'} />
      </div>

      <div className="p-3.5 rounded-xl bg-[#F7F8FD] border border-[#E6E8F4] flex items-start gap-2.5 text-xs text-[#676B84] leading-relaxed">
        <Lock className="w-4 h-4 text-[#5B4DF0] shrink-0 mt-0.5" />
        <span>
          Your CNIC front, CNIC back, and selfie are stored in private storage with zero public URLs—accessible solely to
          you and authorized administrators. Your profile stays hidden from Explore and selling stays locked until approved.
        </span>
      </div>

      {(verification?.status === 'Rejected' || verification?.status === 'Resubmission Required') &&
        verification.privateAdminNotes && (
          <div className="p-3.5 rounded-xl bg-[#DC5353]/8 border border-[#DC5353]/25 text-xs text-[#DC5353]">
            <strong>Moderator Note:</strong> {verification.privateAdminNotes}
          </div>
        )}

      <div className={`grid grid-cols-1 ${compact ? '' : 'sm:grid-cols-2'} gap-3.5`}>
        <div>
          <label className="block text-xs font-semibold text-[#13112B] mb-1">Legal Full Name</label>
          <input
            value={legalName}
            onChange={(e) => setLegalName(e.target.value)}
            placeholder="Full legal name as on CNIC"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8F4] text-sm focus:border-[#5B4DF0] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#13112B] mb-1">Issuing Country</label>
          <input
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            placeholder={defaultCountry || 'e.g. Pakistan'}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8F4] text-sm focus:border-[#5B4DF0] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#13112B] mb-1">Document Type</label>
          <select
            value={documentType}
            onChange={(e) => setDocumentType(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8F4] text-sm bg-white focus:border-[#5B4DF0] focus:outline-none"
          >
            <option value="CNIC / National ID">CNIC / National ID</option>
            <option value="National ID">National ID</option>
            <option value="Passport">Passport</option>
            <option value="Driver License">Driver License</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#13112B] mb-1">CNIC / ID Number</label>
          <input
            value={documentReference}
            onChange={(e) => setDocumentReference(e.target.value)}
            placeholder="e.g. 35202-1234567-1"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8F4] text-sm font-mono-tabular focus:border-[#5B4DF0] focus:outline-none"
          />
        </div>
      </div>

      {/* 3 Private Document Upload Dropzones */}
      <div className={`grid grid-cols-1 ${compact ? '' : 'md:grid-cols-3'} gap-4`}>
        {SLOTS.map((slot) => {
          const isUploading = uploadingSlot === slot.key;
          const fileId = fileIds[slot.key];
          const preview = previews[slot.key];
          const pct = progress[slot.key];
          const err = slotErrors[slot.key];

          return (
            <div
              key={slot.key}
              className={`rounded-2xl border p-4 space-y-3 transition-colors ${
                err
                  ? 'border-[#DC5353]/40 bg-[#DC5353]/4'
                  : fileId
                  ? 'border-[#159B72]/35 bg-[#159B72]/4'
                  : 'border-[#E6E8F4] bg-[#F7F8FD]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {slot.icon}
                  <span className="text-xs font-bold text-[#13112B]">{slot.title}</span>
                </div>
                {fileId && <CheckCircle2 className="w-4 h-4 text-[#159B72] shrink-0" />}
              </div>

              {preview ? (
                <div className="relative rounded-xl overflow-hidden border border-[#E6E8F4] bg-white h-32 flex items-center justify-center">
                  <img
                    src={preview}
                    alt={slot.title}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveSlot(slot)}
                    disabled={Boolean(uploadingSlot)}
                    aria-label={`Remove ${slot.title}`}
                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-white/90 text-[#DC5353] hover:bg-white shadow-xs cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="h-32 rounded-xl border-2 border-dashed border-[#D8DCEB] bg-white flex flex-col items-center justify-center p-3 text-center">
                  <Upload className="w-5 h-5 text-[#5B4DF0] mb-1.5" />
                  <div className="text-[11px] font-medium text-[#676B84]">{slot.hint}</div>
                </div>
              )}

              {isUploading && (
                <div className="space-y-1">
                  <div className="w-full h-1.5 rounded-full bg-[#EEEDFF] overflow-hidden">
                    <div
                      className="h-full bg-[#5B4DF0] transition-all duration-150"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="text-[11px] font-mono-tabular text-[#5B4DF0]">Uploading... {pct}%</div>
                </div>
              )}

              {err && <div className="text-[11px] font-medium text-[#DC5353]">{err}</div>}

              <label
                className={`block text-center px-3 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                  uploadingSlot
                    ? 'border-[#E6E8F4] bg-[#F7F8FD] text-[#676B84] cursor-not-allowed'
                    : 'border-[#E6E8F4] bg-white hover:border-[#5B4DF0] text-[#13112B] cursor-pointer'
                }`}
              >
                {isUploading ? 'Uploading...' : fileId ? `Replace ${slot.title}` : `Upload ${slot.title}`}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={Boolean(uploadingSlot)}
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0] || null;
                    e.target.value = '';
                    handleSelectFile(slot, f);
                  }}
                />
              </label>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="text-xs text-[#676B84]">
          {allUploaded
            ? 'All 3 private verification photos uploaded cleanly.'
            : 'Please upload CNIC front, CNIC back, and a selfie photo to submit.'}
        </div>
        <Button
          type="button"
          onClick={() => submitMutation.mutate()}
          disabled={!canSubmit}
        >
          {submitMutation.isPending ? 'Submitting for Review...' : 'Submit Verification Package'}
        </Button>
      </div>
    </div>
  );
};
