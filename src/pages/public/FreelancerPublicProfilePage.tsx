import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ArrowLeft, ExternalLink, Globe, MapPin, MessageSquare, Star } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { AvatarRenderer } from '../../components/avatar/AvatarRenderer';
import { apiRequest } from '../../services/api';
import {
  Button,
  EmptyState,
  LevelIndicator,
  LoadingSkeleton,
  RatingSummary,
  SkillBadgeMark,
  StatusTag,
  VerifiedMark,
} from '../../components/common/UI';
import { useAuth, useToast } from '../../context/AuthContext';

export const FreelancerPublicProfilePage: React.FC = () => {
  const { username } = useParams<{ username: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [selectedTier, setSelectedTier] = useState<'basic' | 'standard' | 'premium'>('basic');

  const { data: profile, isLoading, error } = useQuery({
    queryKey: ['public-freelancer', username],
    queryFn: async () => (await apiRequest<any>(`/freelancers/${username}`)).data,
  });

  const startConversationMutation = useMutation({
    mutationFn: () =>
      apiRequest('/conversations', {
        method: 'POST',
        body: JSON.stringify({ recipientId: profile.userId }),
      }),
    onSuccess: () => {
      navigate(user?.role === 'client' ? '/client/messages' : '/freelancer/messages');
    },
    onError: (err: any) => toast(err.message || 'Could not start conversation', 'error'),
  });

  return (
    <div className="min-h-screen bg-[#F7F8FD] flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
        <Link to="/explore" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#676B84] hover:text-[#13112B]">
          <ArrowLeft className="w-4 h-4" /> Back to Explore Freelancers
        </Link>

        {isLoading ? (
          <LoadingSkeleton rows={4} />
        ) : error || !profile ? (
          <EmptyState title="Freelancer not found" description="This profile may not exist or is pending identity approval." />
        ) : (
          <>
            {/* Top Identity Banner */}
            <section className="vyou-card-saas rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex flex-col sm:flex-row sm:items-center gap-6">
                <AvatarRenderer
                  config={profile.avatarConfig}
                  size={128}
                  roundedClassName="rounded-2xl"
                  interactive
                  mood="wave"
                  alt={profile.fullName}
                />
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#17152F]">{profile.fullName}</h1>
                    <StatusTag status={profile.availability} />
                  </div>
                  <p className="text-base font-medium text-[#73778A]">
                    {profile.title || profile.categoryName} · @{profile.username}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <LevelIndicator level={profile.level} levelName={profile.levelName} />
                    {profile.identityVerified && <VerifiedMark />}
                    <RatingSummary rating={profile.rating} count={profile.reviewCount} />
                    <span className="text-xs text-[#73778A] tabular-nums">
                      {profile.completedProjects} completed projects
                    </span>
                    {profile.country && (
                      <span className="inline-flex items-center gap-1 text-xs text-[#73778A]">
                        <MapPin className="w-3.5 h-3.5" />
                        {[profile.city, profile.country].filter(Boolean).join(', ')}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:items-end gap-2.5 shrink-0">
                <div className="text-xs text-[#73778A]">Starting rate</div>
                <div className="text-2xl font-bold text-[#17152F] font-mono-tabular">${profile.startingPrice}</div>
                {user && user._id !== profile.userId ? (
                  <Button onClick={() => startConversationMutation.mutate()} disabled={startConversationMutation.isPending}>
                    <MessageSquare className="w-4 h-4" />
                    Message Freelancer
                  </Button>
                ) : !user ? (
                  <Link
                    to="/login"
                    className="px-4 py-2.5 rounded-xl bg-[#5146E5] hover:bg-[#4035C9] text-white text-sm font-semibold"
                  >
                    Sign In to Contact
                  </Link>
                ) : null}
              </div>
            </section>

            {/* Skill Badges */}
            {profile.skillBadges?.length > 0 && (
              <section className="bg-white border border-[#E7E9F0] rounded-2xl p-6 space-y-3">
                <h2 className="font-display text-lg font-bold text-[#17152F]">Verified Skill Badges</h2>
                <div className="flex flex-wrap gap-2.5">
                  {profile.skillBadges.map((b: any) => (
                    <SkillBadgeMark key={b._id} name={b.name.split(' — ')[0]} tier={b.tier} />
                  ))}
                </div>
              </section>
            )}

            {/* About & Skills */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 bg-white border border-[#E7E9F0] rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-[#17152F]">About</h2>
                <p className="text-sm text-[#73778A] leading-relaxed whitespace-pre-line">
                  {profile.bio || 'No biography provided yet.'}
                </p>
              </div>
              <div className="lg:col-span-4 bg-white border border-[#E7E9F0] rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-[#17152F]">Core Skills & Details</h2>
                <div className="flex flex-wrap gap-1.5 text-xs font-medium text-[#17152F]">
                  {(profile.skills || []).map((s: string) => (
                    <span key={s} className="px-2.5 py-1 rounded-lg bg-[#F8F9FC] border border-[#E7E9F0]">
                      {s}
                    </span>
                  ))}
                </div>
                <div className="pt-3 border-t border-[#E7E9F0] text-xs text-[#73778A] space-y-1.5">
                  <div>
                    Experience: <strong className="text-[#17152F]">{profile.experienceYears || 0} years</strong>
                  </div>
                  <div>
                    Languages: <strong className="text-[#17152F]">{(profile.languages || ['English']).join(', ')}</strong>
                  </div>
                  {profile.socialLinks?.website && (
                    <a
                      href={profile.socialLinks.website}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[#5146E5] font-semibold hover:underline"
                    >
                      <Globe className="w-3.5 h-3.5" /> Website
                    </a>
                  )}
                </div>
              </div>
            </section>

            {/* Services */}
            {profile.services?.length > 0 && (
              <section className="space-y-4">
                <h2 className="font-display text-xl font-bold text-[#17152F]">Published Services</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {profile.services.map((svc: any) => {
                    const pkg = svc.packages?.[selectedTier];
                    return (
                      <div key={svc._id} className="bg-white border border-[#E7E9F0] rounded-2xl p-6 space-y-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="text-xs font-semibold text-[#5146E5]">{svc.category}</div>
                            <h3 className="font-display text-lg font-bold text-[#17152F] mt-0.5">{svc.title}</h3>
                          </div>
                        </div>
                        <p className="text-sm text-[#73778A] leading-relaxed">{svc.description}</p>

                        <div className="flex items-center gap-1 p-1 bg-[#F8F9FC] rounded-xl border border-[#E7E9F0]">
                          {(['basic', 'standard', 'premium'] as const).map((tier) => (
                            <button
                              key={tier}
                              type="button"
                              onClick={() => setSelectedTier(tier)}
                              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                                selectedTier === tier
                                  ? 'bg-white text-[#5146E5] shadow-xs'
                                  : 'text-[#73778A] hover:text-[#17152F]'
                              }`}
                            >
                              {tier}
                            </button>
                          ))}
                        </div>

                        {pkg && (
                          <div className="p-4 rounded-xl bg-[#F8F9FC] border border-[#E7E9F0] flex items-center justify-between gap-4">
                            <div>
                              <div className="text-sm font-semibold text-[#17152F]">{pkg.description}</div>
                              <div className="text-xs text-[#73778A] mt-0.5 tabular-nums">
                                {pkg.deliveryDays} days delivery · {pkg.revisions} revisions
                              </div>
                            </div>
                            <div className="text-xl font-bold text-[#17152F] font-mono-tabular">${pkg.price}</div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Portfolio */}
            {profile.portfolio?.length > 0 && (
              <section className="space-y-4">
                <h2 className="font-display text-xl font-bold text-[#17152F]">Portfolio</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {profile.portfolio.map((item: any) => (
                    <div key={item._id} className="vyou-card-saas rounded-2xl overflow-hidden flex flex-col">
                      {item.thumbnailUrl && (
                        <img
                          src={item.thumbnailUrl}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-44 object-cover border-b border-[#E6E8F4]"
                        />
                      )}
                      <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs text-[#676B84]">
                            <span>{item.category} · {item.projectDate}</span>
                            {item.assetKind === 'certificate' && (
                              <span className="font-semibold text-[#5B4DF0]">Certificate</span>
                            )}
                          </div>
                          <h3 className="font-display text-base font-bold text-[#13112B] mt-1">{item.title}</h3>
                          <p className="text-xs text-[#676B84] mt-1.5 leading-relaxed">{item.description}</p>
                        </div>
                        <div className="flex flex-wrap gap-3 pt-2">
                          {item.externalUrl && (
                            <a
                              href={item.externalUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5146E5] hover:underline"
                            >
                              Live Link <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                          {item.fileUrl && (
                            <a
                              href={item.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#17152F] hover:underline"
                            >
                              View Attachment <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Reviews */}
            <section className="bg-white border border-[#E7E9F0] rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-[#17152F]">Client Reviews</h2>
              {!profile.reviews?.length ? (
                <p className="text-sm text-[#73778A]">No client reviews published yet.</p>
              ) : (
                <div className="divide-y divide-[#E7E9F0]">
                  {profile.reviews.map((rev: any) => (
                    <div key={rev._id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-sm font-bold text-[#17152F]">{rev.reviewerName}</div>
                        <div className="inline-flex items-center gap-1 text-xs font-semibold text-[#17152F] tabular-nums">
                          <Star className="w-3.5 h-3.5 text-[#E9A23B] fill-[#E9A23B]" />
                          {rev.overall.toFixed(1)}
                        </div>
                      </div>
                      <p className="text-sm text-[#73778A] leading-relaxed">{rev.comment}</p>
                      <div className="text-[11px] text-[#73778A] tabular-nums">
                        Quality {rev.workQuality}/5 · Communication {rev.communication}/5 · Timeliness {rev.timelyDelivery}/5
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
};
