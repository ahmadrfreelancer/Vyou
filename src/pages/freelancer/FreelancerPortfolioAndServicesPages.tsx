import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ExternalLink, FileText, Plus, Trash2, Upload } from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { apiRequest } from '../../services/api';
import { Button, EmptyState, LoadingSkeleton, StatusTag } from '../../components/common/UI';
import { useToast } from '../../context/AuthContext';

export const FreelancerPortfolioPage: React.FC = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['portfolio', 'me'],
    queryFn: async () => (await apiRequest<any>('/portfolio/me')).data,
  });

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('UI/UX Design');
  const [description, setDescription] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [uploadedFile, setUploadedFile] = useState<{
    fileUrl: string;
    fileMimeType: string;
    fileSizeBytes: number;
  } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleFileChange = async (file: File | null) => {
    if (!file) return;
    setUploadError('');
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('File exceeds the 10 MB individual upload limit.');
      return;
    }
    if (!['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(file.type)) {
      setUploadError('Supported formats: JPG, JPEG, PNG, WebP, or PDF.');
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await apiRequest<any>('/portfolio/upload', {
        method: 'POST',
        body: fd,
      });
      setUploadedFile(res.data);
      toast('File uploaded cleanly');
    } catch (err: any) {
      setUploadError(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const createMutation = useMutation({
    mutationFn: () =>
      apiRequest('/portfolio', {
        method: 'POST',
        body: JSON.stringify({
          title,
          category,
          description,
          skills: skillsText.split(',').map((s) => s.trim()).filter(Boolean),
          externalUrl,
          videoUrl,
          ...(uploadedFile || {}),
        }),
      }),
    onSuccess: () => {
      toast('Portfolio item added');
      setTitle('');
      setDescription('');
      setSkillsText('');
      setExternalUrl('');
      setVideoUrl('');
      setUploadedFile(null);
      queryClient.invalidateQueries({ queryKey: ['portfolio', 'me'] });
    },
    onError: (err: any) => toast(err.message || 'Could not add portfolio item', 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/portfolio/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      toast('Portfolio item deleted');
      setConfirmDeleteId(null);
      queryClient.invalidateQueries({ queryKey: ['portfolio', 'me'] });
    },
    onError: (err: any) => toast(err.message || 'Delete failed', 'error'),
  });

  const quota = data?.quota;

  return (
    <DashboardLayout title="Portfolio" subtitle="Upload case studies (JPG, PNG, WebP, PDF up to 10MB) and showcase live work">
      <div className="space-y-6">
        {quota && (
          <div className="bg-white border border-[#E7E9F0] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div>
              Entries used:{' '}
              <strong className="font-mono-tabular text-[#17152F]">
                {quota.userEntries} / {quota.maxEntries}
              </strong>
            </div>
            <div>
              Your uploaded storage:{' '}
              <strong className="font-mono-tabular text-[#17152F]">
                {(quota.userBytes / (1024 * 1024)).toFixed(2)} MB
              </strong>{' '}
              · Global MVP budget:{' '}
              <strong className="font-mono-tabular text-[#5146E5]">
                {(quota.globalBytes / (1024 * 1024)).toFixed(2)} / 510 MB
              </strong>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Add Portfolio Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createMutation.mutate();
            }}
            className="lg:col-span-5 bg-white border border-[#E7E9F0] rounded-2xl p-6 space-y-4 h-fit"
          >
            <h2 className="font-display text-base font-bold text-[#17152F]">Add Portfolio Entry</h2>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Project title"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
            />
            <input
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Category"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
            />
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the challenge, solution, and deliverables..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
            />
            <input
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              placeholder="Skills (comma-separated)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
            />
            <input
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              placeholder="External project URL (optional)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
            />
            <input
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="YouTube/Vimeo URL (optional)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
            />

            {/* Drag & Drop Upload Box */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileChange(e.dataTransfer.files?.[0] || null);
              }}
              className="border-2 border-dashed border-[#E7E9F0] hover:border-[#5146E5] rounded-xl p-4 text-center space-y-2 bg-[#F8F9FC]"
            >
              <Upload className="w-5 h-5 text-[#5146E5] mx-auto" />
              <div className="text-xs text-[#73778A]">
                Drag & drop JPG, PNG, WebP, or PDF (max 10 MB)
              </div>
              <label className="inline-block px-3 py-1.5 rounded-lg bg-white border border-[#E7E9F0] text-xs font-semibold text-[#17152F] cursor-pointer">
                {uploading ? 'Uploading...' : 'Browse File'}
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.pdf"
                  className="hidden"
                  onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                />
              </label>
              {uploadedFile && (
                <div className="text-xs font-semibold text-[#159B72]">
                  Attached ({(uploadedFile.fileSizeBytes / 1024).toFixed(0)} KB)
                </div>
              )}
              {uploadError && <div className="text-xs text-[#DC5353]">{uploadError}</div>}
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
                description="Add your first case study, uploaded artwork, or live link on the left."
              />
            ) : (
              data.items.map((item: any) => (
                <div key={item._id} className="bg-white border border-[#E7E9F0] rounded-2xl p-5 flex flex-col sm:flex-row gap-4 justify-between">
                  <div className="space-y-1.5 min-w-0">
                    <div className="text-xs text-[#73778A]">
                      {item.category} · {item.projectDate}
                    </div>
                    <h3 className="font-display text-base font-bold text-[#17152F]">{item.title}</h3>
                    <p className="text-xs text-[#73778A] leading-relaxed">{item.description}</p>
                    <div className="flex flex-wrap gap-3 pt-1">
                      {item.externalUrl && (
                        <a
                          href={item.externalUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#5146E5]"
                        >
                          External Link <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {item.fileUrl && (
                        <a
                          href={item.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#17152F]"
                        >
                          Uploaded Asset <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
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
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: services, isLoading } = useQuery({
    queryKey: ['services', 'me'],
    queryFn: async () => (await apiRequest<any[]>('/services/me')).data,
  });

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('UI/UX Design');
  const [description, setDescription] = useState('');
  const [basicPrice, setBasicPrice] = useState(250);
  const [stdPrice, setStdPrice] = useState(500);
  const [premPrice, setPremPrice] = useState(900);

  const createMutation = useMutation({
    mutationFn: () =>
      apiRequest('/services', {
        method: 'POST',
        body: JSON.stringify({
          title,
          category,
          description,
          skills: [],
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
      toast('Service published');
      setTitle('');
      setDescription('');
      queryClient.invalidateQueries({ queryKey: ['services', 'me'] });
    },
    onError: (err: any) => toast(err.message || 'Could not create service', 'error'),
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
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/services/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      toast('Service removed');
      queryClient.invalidateQueries({ queryKey: ['services', 'me'] });
    },
  });

  return (
    <DashboardLayout title="My Services" subtitle="Create and publish tiered service packages shown on your public profile">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="lg:col-span-5 bg-white border border-[#E7E9F0] rounded-2xl p-6 space-y-4 h-fit"
        >
          <h2 className="font-display text-base font-bold text-[#17152F]">Create Service Package</h2>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Service title (e.g. SaaS UI Design Sprint)"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
          />
          <input
            required
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Category"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
          />
          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe deliverables and process..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
          />
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[11px] font-semibold mb-1">Basic ($)</label>
              <input
                type="number"
                value={basicPrice}
                onChange={(e) => setBasicPrice(Number(e.target.value))}
                className="w-full px-2.5 py-2 rounded-xl border border-[#E7E9F0] text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">Standard ($)</label>
              <input
                type="number"
                value={stdPrice}
                onChange={(e) => setStdPrice(Number(e.target.value))}
                className="w-full px-2.5 py-2 rounded-xl border border-[#E7E9F0] text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">Premium ($)</label>
              <input
                type="number"
                value={premPrice}
                onChange={(e) => setPremPrice(Number(e.target.value))}
                className="w-full px-2.5 py-2 rounded-xl border border-[#E7E9F0] text-sm"
              />
            </div>
          </div>
          <Button type="submit" disabled={createMutation.isPending} className="w-full">
            Publish Service
          </Button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          {isLoading ? (
            <LoadingSkeleton rows={3} />
          ) : !services?.length ? (
            <EmptyState title="No services yet" description="Publish your first tiered service package to appear on your profile." />
          ) : (
            services.map((svc) => (
              <div key={svc._id} className="bg-white border border-[#E7E9F0] rounded-2xl p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[#5146E5]">{svc.category}</span>
                      <StatusTag status={svc.published ? 'Published' : 'Unpublished'} />
                    </div>
                    <h3 className="font-display text-base font-bold text-[#17152F] mt-1">{svc.title}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" onClick={() => togglePublishMutation.mutate(svc)}>
                      {svc.published ? 'Unpublish' : 'Publish'}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => deleteMutation.mutate(svc._id)}>
                      <Trash2 className="w-4 h-4 text-[#DC5353]" />
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-[#73778A]">{svc.description}</p>
                <div className="text-xs font-mono-tabular text-[#17152F]">
                  Basic ${svc.packages?.basic?.price} · Standard ${svc.packages?.standard?.price} · Premium $
                  {svc.packages?.premium?.price}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};
