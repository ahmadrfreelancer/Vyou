import React, { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Award, CheckCircle2, ExternalLink, FileText, Image as ImageIcon, Lock, Plus, Trash2, Upload, X } from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { apiRequest } from '../../services/api';
import { Button, EmptyState, LoadingSkeleton, StatusTag, VerificationGateBanner } from '../../components/common/UI';
import { useAuth, useToast } from '../../context/AuthContext';
import {
  CLIENT_UPLOAD_RULES,
  ClientUploadCategory,
  deleteUploadedFile,
  uploadProtectedFile,
  validateFileBeforeUpload,
} from '../../services/uploadClient';

type AssetOption = {
  id: 'portfolio_image' | 'portfolio_pdf' | 'certificate';
  label: string;
  assetKind: 'portfolio' | 'certificate';
  hint: string;
};

const ASSET_OPTIONS: AssetOption[] = [
  { id: 'portfolio_image', label: 'Portfolio Image', assetKind: 'portfolio', hint: 'JPG, PNG, WebP · Max 5 MB' },
  { id: 'portfolio_pdf', label: 'Portfolio PDF', assetKind: 'portfolio', hint: 'PDF Case Study · Max 8 MB' },
  { id: 'certificate', label: 'Certificate', assetKind: 'certificate', hint: 'PDF or Image · Max 5 MB' },
];

const DEFAULT_CATEGORIES = [
  'UI/UX Design',
  'Frontend Web Development',
  'WordPress Development',
  'Graphic Design',
  'Video Editing',
  'Search Engine Optimization',
  'Social Media Marketing',
];

export const FreelancerPortfolioPage: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['portfolio', 'me'],
    queryFn: async () => (await apiRequest<any>('/portfolio/me')).data,
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await apiRequest<{ _id: string; name: string }[]>('/categories')).data,
  });

  const categoryChoices =
    categories && categories.length > 0 ? categories.map((c) => c.name) : DEFAULT_CATEGORIES;

  const [assetCategory, setAssetCategory] = useState<ClientUploadCategory>('portfolio_image');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(DEFAULT_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [uploadedFile, setUploadedFile] = useState<{
    fileId: string;
    fileUrl: string;
    fileMimeType: string;
    fileSizeBytes: number;
    assetKind: 'portfolio' | 'certificate';
    previewUrl?: string;
  } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const [formError, setFormError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const selectedOption = ASSET_OPTIONS.find((o) => o.id === assetCategory) || ASSET_OPTIONS[0];
  const activeRule = CLIENT_UPLOAD_RULES[assetCategory];

  const handleFileChange = async (file: File | null) => {
    if (!file || !user?._id) return;
    if (uploading) return;

    setUploadError('');
    setFormError('');
    const preError = validateFileBeforeUpload(file, assetCategory);
    if (preError) {
      setUploadError(preError);
      return;
    }

    setUploading(true);
    setUploadProgress(5);
    const localPreview = file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined;

    try {
      if (uploadedFile?.fileId) {
        await deleteUploadedFile(uploadedFile.fileId).catch(() => undefined);
      }

      const res = await uploadProtectedFile({
        file,
        category: assetCategory,
        userId: user._id,
        onProgress: setUploadProgress,
      });

      setUploadedFile({
        fileId: res.fileId,
        fileUrl: res.fileUrl || res.viewUrl,
        fileMimeType: res.mimeType,
        fileSizeBytes: res.sizeBytes,
        assetKind: selectedOption.assetKind,
        previewUrl: localPreview || res.fileUrl || undefined,
      });
      setUploadProgress(100);
      toast(`${selectedOption.label} uploaded cleanly`);
    } catch (err: any) {
      if (localPreview) URL.revokeObjectURL(localPreview);
      const msg = err?.message || 'Upload failed';
      setUploadProgress(0);
      setUploadError(msg);
      toast(msg, 'error');
    } finally {
      setUploading(false);
    }
  };

  const clearPendingUpload = async () => {
    if (uploadedFile?.fileId) {
      await deleteUploadedFile(uploadedFile.fileId).catch(() => undefined);
    }
    setUploadedFile(null);
    setUploadProgress(0);
    setUploadError('');
  };

  const createMutation = useMutation({
    mutationFn: () =>
      apiRequest('/portfolio', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          category: category.trim(),
          description: description.trim(),
          skills: skillsText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          assetKind: uploadedFile?.assetKind || selectedOption.assetKind,
          externalUrl: externalUrl.trim(),
          videoUrl: videoUrl.trim(),
          ...(uploadedFile
            ? {
                fileId: uploadedFile.fileId,
                fileUrl: uploadedFile.fileUrl,
                fileMimeType: uploadedFile.fileMimeType,
                fileSizeBytes: uploadedFile.fileSizeBytes,
              }
            : {}),
        }),
      }),
    onSuccess: () => {
      toast('Portfolio item published');
      setTitle('');
      setDescription('');
      setSkillsText('');
      setExternalUrl('');
      setVideoUrl('');
      setUploadedFile(null);
      setUploadProgress(0);
      setFormError('');
      queryClient.invalidateQueries({ queryKey: ['portfolio', 'me'] });
      queryClient.invalidateQueries({ queryKey: ['freelancer', 'dashboard'] });
    },
    onError: (err: any) => {
      const msg = err.message || 'Could not add portfolio item';
      setFormError(msg);
      toast(msg, 'error');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/portfolio/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      toast('Portfolio item deleted');
      setConfirmDeleteId(null);
      queryClient.invalidateQueries({ queryKey: ['portfolio', 'me'] });
      queryClient.invalidateQueries({ queryKey: ['freelancer', 'dashboard'] });
    },
    onError: (err: any) => toast(err.message || 'Delete failed', 'error'),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (uploading || createMutation.isPending) return;
    setFormError('');

    if (title.trim().length < 2) {
      setFormError('Project title must be at least 2 characters.');
      return;
    }
    if (description.trim().length < 10) {
      setFormError('Please write at least 10 characters describing your project or certificate.');
      return;
    }
    createMutation.mutate();
  };

  const quota = data?.quota;

  return (
    <DashboardLayout
      title="Portfolio & Certificates"
      subtitle="Upload verified images, PDF case studies (up to 8 MB), and certificates (up to 5 MB)"
    >
      <div className="space-y-6">
        {quota && (
          <div className="vyou-card-saas rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div>
              Entries used:{' '}
              <strong className="font-mono-tabular text-[#07153B]">
                {quota.userEntries} / {quota.maxEntries}
              </strong>
            </div>
            <div>
              Your uploaded storage:{' '}
              <strong className="font-mono-tabular text-[#07153B]">
                {(quota.userBytes / (1024 * 1024)).toFixed(2)} MB
              </strong>{' '}
              · Global MVP budget:{' '}
              <strong className="font-mono-tabular text-[#5E43F3]">
                {(quota.globalBytes / (1024 * 1024)).toFixed(2)} / 510 MB
              </strong>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Add Portfolio Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-5 vyou-card-saas rounded-2xl p-6 space-y-4 h-fit">
            <h2 className="font-display text-base font-bold text-[#07153B]">Add Portfolio or Certificate</h2>

            {formError && (
              <div className="p-3 rounded-xl bg-[#DC5353]/10 border border-[#DC5353]/25 text-xs font-medium text-[#DC5353]">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#F6F9FC] border border-[#E3EAF4]">
              {ASSET_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  disabled={uploading}
                  onClick={() => {
                    setAssetCategory(opt.id);
                    setUploadError('');
                  }}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                    assetCategory === opt.id
                      ? 'bg-[#5E43F3] text-white'
                      : 'text-[#5A647D] hover:text-[#07153B]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <input
              required
              minLength={2}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                selectedOption.assetKind === 'certificate'
                  ? 'Certificate title (e.g. AWS Solutions Architect)'
                  : 'Project title (min 2 chars)'
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3EAF4] text-sm focus:border-[#5E43F3] focus:outline-none"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3EAF4] text-sm bg-white focus:border-[#5E43F3] focus:outline-none"
            >
              {categoryChoices.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <textarea
              required
              minLength={10}
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the challenge, solution, and deliverables (min 10 chars)..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3EAF4] text-sm focus:border-[#5E43F3] focus:outline-none"
            />
            <input
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              placeholder="Skills (comma-separated)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3EAF4] text-sm focus:border-[#5E43F3] focus:outline-none"
            />
            <input
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              placeholder="External project URL (optional)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3EAF4] text-sm focus:border-[#5E43F3] focus:outline-none"
            />
            <input
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="YouTube/Vimeo URL (optional)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3EAF4] text-sm focus:border-[#5E43F3] focus:outline-none"
            />

            {/* Drag & Drop Direct Upload Box */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileChange(e.dataTransfer.files?.[0] || null);
              }}
              className="border-2 border-dashed border-[#CBD5E7] hover:border-[#5E43F3] rounded-xl p-4 text-center space-y-2.5 bg-[#F6F9FC] transition-colors"
            >
              {uploadedFile?.previewUrl && uploadedFile.fileMimeType.startsWith('image/') ? (
                <img
                  src={uploadedFile.previewUrl}
                  alt="Uploaded preview"
                  className="h-28 w-auto mx-auto rounded-lg border border-[#E3EAF4] object-cover"
                />
              ) : (
                <Upload className="w-5 h-5 text-[#5E43F3] mx-auto" />
              )}
              <div className="text-xs text-[#5A647D] font-medium">{selectedOption.hint}</div>
              <label
                className={`inline-block px-3.5 py-1.5 rounded-lg bg-white border border-[#E3EAF4] text-xs font-semibold text-[#07153B] ${
                  uploading ? 'opacity-50 cursor-not-allowed' : 'hover:border-[#5E43F3] cursor-pointer'
                }`}
              >
                {uploading ? `Uploading ${uploadProgress}%...` : `Choose ${selectedOption.label}`}
                <input
                  type="file"
                  accept={activeRule.acceptAttr}
                  disabled={uploading}
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0] || null;
                    e.target.value = '';
                    handleFileChange(f);
                  }}
                />
              </label>

              {uploading && (
                <div className="space-y-1 text-left">
                  <div className="w-full h-1.5 rounded-full bg-[#EEF0FF] overflow-hidden">
                    <div
                      className="h-full bg-[#5E43F3] transition-all duration-150"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {uploadedFile && !uploading && (
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#159B72]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Attached ({(uploadedFile.fileSizeBytes / 1024).toFixed(0)} KB)</span>
                  <button
                    type="button"
                    onClick={clearPendingUpload}
                    aria-label="Remove uploaded file"
                    className="text-[#DC5353] hover:text-[#B91C1C] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              {uploadError && <div className="text-xs font-medium text-[#DC5353]">{uploadError}</div>}
            </div>

            <Button type="submit" disabled={createMutation.isPending || uploading} className="w-full">
              <Plus className="w-4 h-4" />
              {createMutation.isPending ? 'Saving...' : 'Publish Portfolio Item'}
            </Button>
          </form>

          {/* Portfolio List */}
          <div className="lg:col-span-7 space-y-4">
            {isLoading ? (
              <LoadingSkeleton rows={3} />
            ) : !data?.items?.length ? (
              <EmptyState
                icon={<FileText className="w-6 h-6" />}
                title="No portfolio entries yet"
                description="Add your first case study, uploaded artwork, certificate, or live link on the left."
              />
            ) : (
              data.items.map((item: any) => (
                <div key={item._id} className="vyou-card-saas rounded-2xl p-5 flex flex-col sm:flex-row gap-4 justify-between">
                  <div className="flex gap-4 min-w-0">
                    {item.fileUrl && item.fileMimeType?.startsWith('image/') && (
                      <img
                        src={item.fileUrl}
                        alt={item.title}
                        className="w-20 h-20 rounded-xl object-cover border border-[#E3EAF4] shrink-0"
                      />
                    )}
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A647D]">
                        <span>
                          {item.category} · {item.projectDate}
                        </span>
                        {item.assetKind === 'certificate' && (
                          <span className="inline-flex items-center gap-1 font-semibold text-[#5E43F3]">
                            <Award className="w-3.5 h-3.5" /> Certificate
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-base font-bold text-[#07153B]">{item.title}</h3>
                      <p className="text-xs text-[#5A647D] leading-relaxed">{item.description}</p>
                      <div className="flex flex-wrap gap-3 pt-1">
                        {item.externalUrl && (
                          <a
                            href={item.externalUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#5E43F3]"
                          >
                            External Link <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                        {item.fileUrl && (
                          <a
                            href={item.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#07153B]"
                          >
                            View Asset <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-start">
                    {confirmDeleteId === item._id ? (
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="danger" onClick={() => deleteMutation.mutate(item._id)}>
                          Confirm
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setConfirmDeleteId(null)}>
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item._id)}
                        aria-label={`Delete ${item.title}`}
                        className="p-2 rounded-lg text-[#DC5353] hover:bg-[#DC5353]/10 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export const FreelancerServicesPage: React.FC = () => {
  const { user, verificationStatus, refreshSession } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    refreshSession().catch(() => undefined);
  }, [refreshSession]);

  const { data: liveVerification } = useQuery({
    queryKey: ['verification', 'me'],
    queryFn: async () => (await apiRequest<any>('/verification/me')).data,
  });

  const { data: services, isLoading } = useQuery({
    queryKey: ['services', 'me'],
    queryFn: async () => (await apiRequest<any[]>('/services/me')).data,
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await apiRequest<{ _id: string; name: string }[]>('/categories')).data,
  });

  const categoryChoices =
    categories && categories.length > 0 ? categories.map((c) => c.name) : DEFAULT_CATEGORIES;

  const effectiveStatus = liveVerification?.status || verificationStatus;
  const isIdentityApproved = effectiveStatus === 'Approved';

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(DEFAULT_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [basicPrice, setBasicPrice] = useState('250');
  const [stdPrice, setStdPrice] = useState('500');
  const [premPrice, setPremPrice] = useState('900');
  const [formError, setFormError] = useState('');

  const [thumbUpload, setThumbUpload] = useState<{
    fileId: string;
    previewUrl: string;
  } | null>(null);
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [thumbProgress, setThumbProgress] = useState(0);
  const [thumbError, setThumbError] = useState('');

  const handleThumbSelect = async (file: File | null) => {
    if (!file || !user?._id || uploadingThumb) return;
    setThumbError('');
    const preErr = validateFileBeforeUpload(file, 'portfolio_image');
    if (preErr) {
      setThumbError(preErr);
      return;
    }

    setUploadingThumb(true);
    setThumbProgress(5);
    const localPreview = URL.createObjectURL(file);
    try {
      if (thumbUpload?.fileId) {
        await deleteUploadedFile(thumbUpload.fileId).catch(() => undefined);
      }
      const res = await uploadProtectedFile({
        file,
        category: 'portfolio_image',
        userId: user._id,
        onProgress: setThumbProgress,
      });
      setThumbUpload({ fileId: res.fileId, previewUrl: localPreview });
      setThumbProgress(100);
      toast('Service cover image uploaded');
    } catch (err: any) {
      URL.revokeObjectURL(localPreview);
      const msg = err?.message || 'Cover image upload failed';
      setThumbProgress(0);
      setThumbError(msg);
      toast(msg, 'error');
    } finally {
      setUploadingThumb(false);
    }
  };

  const createMutation = useMutation({
    mutationFn: () =>
      apiRequest('/services', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          category: category.trim(),
          description: description.trim(),
          skills: [],
          ...(thumbUpload?.fileId ? { thumbnailFileId: thumbUpload.fileId } : {}),
          packages: {
            basic: { price: Number(basicPrice), deliveryDays: 5, revisions: 2, description: 'Core starter deliverable' },
            standard: { price: Number(stdPrice), deliveryDays: 10, revisions: 4, description: 'Complete multi-screen scope' },
            premium: { price: Number(premPrice), deliveryDays: 14, revisions: 6, description: 'Full production handoff' },
          },
          deliverables: ['Source files', 'Documentation'],
          published: true,
        }),
      }),
    onSuccess: () => {
      toast('Service published successfully');
      setTitle('');
      setDescription('');
      setThumbUpload(null);
      setThumbProgress(0);
      setFormError('');
      queryClient.invalidateQueries({ queryKey: ['services', 'me'] });
      queryClient.invalidateQueries({ queryKey: ['freelancer', 'dashboard'] });
    },
    onError: (err: any) => {
      const msg = err.message || 'Could not create service';
      setFormError(msg);
      toast(msg, 'error');
    },
  });

  const togglePublishMutation = useMutation({
    mutationFn: (svc: any) =>
      apiRequest(`/services/${svc._id}`, {
        method: 'PUT',
        body: JSON.stringify({ published: !svc.published }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services', 'me'] });
    },
    onError: (err: any) => toast(err.message || 'Action blocked', 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/services/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      toast('Service removed');
      queryClient.invalidateQueries({ queryKey: ['services', 'me'] });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!isIdentityApproved) {
      const msg = 'Admin identity approval is required before publishing services.';
      setFormError(msg);
      toast(msg, 'error');
      return;
    }
    if (title.trim().length < 5) {
      setFormError('Service title must be at least 5 characters.');
      return;
    }
    if (description.trim().length < 15) {
      setFormError('Service description must be at least 15 characters.');
      return;
    }
    if (Number(basicPrice) < 5 || Number(stdPrice) < 5 || Number(premPrice) < 5) {
      setFormError('All package prices must be at least $5.');
      return;
    }
    if (uploadingThumb || createMutation.isPending) return;
    createMutation.mutate();
  };

  return (
    <DashboardLayout title="My Services" subtitle="Create and publish tiered service packages shown on your public profile">
      <div className="space-y-6">
        <VerificationGateBanner status={effectiveStatus} actionLabel="create or publish services" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleSubmit} className="lg:col-span-5 vyou-card-saas rounded-2xl p-6 space-y-4 h-fit">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#07153B]">Create Service Package</h2>
              {!isIdentityApproved && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B47418]">
                  <Lock className="w-3.5 h-3.5" /> Locked until approved
                </span>
              )}
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-[#DC5353]/10 border border-[#DC5353]/25 text-xs font-medium text-[#DC5353]">
                {formError}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#07153B] mb-1">Service Title</label>
              <input
                required
                minLength={5}
                disabled={!isIdentityApproved}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. SaaS Product UI Design Sprint (min 5 chars)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3EAF4] text-sm disabled:bg-[#F6F9FC] focus:border-[#5E43F3] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#07153B] mb-1">Category</label>
              <select
                disabled={!isIdentityApproved}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3EAF4] text-sm bg-white disabled:bg-[#F6F9FC] focus:border-[#5E43F3] focus:outline-none"
              >
                {categoryChoices.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#07153B] mb-1">Description</label>
              <textarea
                required
                minLength={15}
                disabled={!isIdentityApproved}
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe deliverables, scope, and workflow (min 15 chars)..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3EAF4] text-sm disabled:bg-[#F6F9FC] focus:border-[#5E43F3] focus:outline-none"
              />
            </div>

            {/* Optional Service Cover Image */}
            <div className="rounded-xl border border-dashed border-[#CBD5E7] bg-[#F6F9FC] p-3.5 space-y-2 text-center">
              {thumbUpload?.previewUrl ? (
                <div className="relative inline-block">
                  <img
                    src={thumbUpload.previewUrl}
                    alt="Service cover preview"
                    className="h-24 rounded-lg border border-[#E3EAF4] object-cover mx-auto"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (thumbUpload.fileId) deleteUploadedFile(thumbUpload.fileId).catch(() => undefined);
                      setThumbUpload(null);
                    }}
                    aria-label="Remove cover image"
                    className="absolute -top-2 -right-2 p-1 rounded-full bg-white border border-[#E3EAF4] text-[#DC5353] shadow-xs cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-1.5 text-xs text-[#5A647D]">
                  <ImageIcon className="w-4 h-4 text-[#5E43F3]" />
                  <span>Optional Cover Image (JPG, PNG, WebP · Max 5 MB)</span>
                </div>
              )}

              <label
                className={`inline-block px-3 py-1.5 rounded-lg bg-white border border-[#E3EAF4] text-xs font-semibold text-[#07153B] ${
                  !isIdentityApproved || uploadingThumb
                    ? 'opacity-50 cursor-not-allowed'
                    : 'hover:border-[#5E43F3] cursor-pointer'
                }`}
              >
                {uploadingThumb ? `Uploading ${thumbProgress}%...` : thumbUpload ? 'Replace Cover Image' : 'Upload Cover Image'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                  disabled={!isIdentityApproved || uploadingThumb}
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0] || null;
                    e.target.value = '';
                    handleThumbSelect(f);
                  }}
                />
              </label>

              {uploadingThumb && (
                <div className="w-full h-1.5 rounded-full bg-[#EEF0FF] overflow-hidden">
                  <div className="h-full bg-[#5E43F3] transition-all duration-150" style={{ width: `${thumbProgress}%` }} />
                </div>
              )}
              {thumbError && <div className="text-xs font-medium text-[#DC5353]">{thumbError}</div>}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] font-semibold mb-1">Basic ($)</label>
                <input
                  type="number"
                  min={5}
                  required
                  disabled={!isIdentityApproved}
                  value={basicPrice}
                  onChange={(e) => setBasicPrice(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl border border-[#E3EAF4] text-sm disabled:bg-[#F6F9FC]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Standard ($)</label>
                <input
                  type="number"
                  min={5}
                  required
                  disabled={!isIdentityApproved}
                  value={stdPrice}
                  onChange={(e) => setStdPrice(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl border border-[#E3EAF4] text-sm disabled:bg-[#F6F9FC]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Premium ($)</label>
                <input
                  type="number"
                  min={5}
                  required
                  disabled={!isIdentityApproved}
                  value={premPrice}
                  onChange={(e) => setPremPrice(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl border border-[#E3EAF4] text-sm disabled:bg-[#F6F9FC]"
                />
              </div>
            </div>
            <Button
              type="submit"
              disabled={!isIdentityApproved || createMutation.isPending || uploadingThumb}
              className="w-full"
            >
              {createMutation.isPending
                ? 'Publishing Service...'
                : isIdentityApproved
                ? 'Publish Service'
                : 'Verification Approval Required'}
            </Button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            {isLoading ? (
              <LoadingSkeleton rows={3} />
            ) : !services?.length ? (
              <EmptyState title="No services yet" description="Publish your first tiered service package to appear on your profile." />
            ) : (
              services.map((svc) => (
                <div key={svc._id} className="vyou-card-saas rounded-2xl p-5 flex gap-4">
                  {svc.thumbnailUrl && (
                    <img
                      src={svc.thumbnailUrl}
                      alt={svc.title}
                      className="w-24 h-24 rounded-xl object-cover border border-[#E3EAF4] shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-[#5E43F3]">{svc.category}</span>
                          <StatusTag status={svc.published ? 'Published' : 'Unpublished'} />
                        </div>
                        <h3 className="font-display text-base font-bold text-[#07153B] mt-1">{svc.title}</h3>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={!isIdentityApproved && !svc.published}
                          onClick={() => togglePublishMutation.mutate(svc)}
                        >
                          {svc.published ? 'Unpublish' : 'Publish'}
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => deleteMutation.mutate(svc._id)}>
                          <Trash2 className="w-4 h-4 text-[#DC5353]" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-xs text-[#5A647D]">{svc.description}</p>
                    <div className="text-xs font-mono-tabular text-[#07153B]">
                      Basic ${svc.packages?.basic?.price} · Standard ${svc.packages?.standard?.price} · Premium $
                      {svc.packages?.premium?.price}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
