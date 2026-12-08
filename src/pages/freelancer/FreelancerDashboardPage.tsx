import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Award, Briefcase, CheckCircle2, ClipboardCheck, Layers, ShieldCheck, Star } from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { apiRequest } from '../../services/api';
import { AvatarRenderer } from '../../components/avatar/AvatarRenderer';
import {
  LevelIndicator,
  LoadingSkeleton,
  SkillBadgeMark,
  StatusTag,
  VerificationGateBanner,
} from '../../components/common/UI';
import { useAuth } from '../../context/AuthContext';

export const FreelancerDashboardPage: React.FC = () => {
  const { user, verificationStatus } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ['freelancer', 'dashboard'],
    queryFn: async () => (await apiRequest<any>('/freelancer/dashboard')).data,
  });

  const effectiveVerifStatus = data?.verification?.status || verificationStatus;

  return (
    <DashboardLayout
      title="Freelancer Overview"
      subtitle="Live performance, avatar approval status, skill badges, and project activity"
      actions={
        <Link
          to={`/freelancer/${user?.username}`}
          className="px-3.5 py-2 rounded-xl border border-[#E6E8F4] bg-white hover:bg-[#F7F8FD] text-xs font-semibold text-[#13112B]"
        >
          View Public Profile
        </Link>
      }
    >
      {isLoading || !data ? (
        <LoadingSkeleton rows={5} />
      ) : (
        <div className="space-y-6">
          <VerificationGateBanner
            status={effectiveVerifStatus}
            actionLabel="appear on Explore, sell services, or submit proposals"
          />

          {/* Top Identity + Completion Banner */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 vyou-card-saas rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="flex items-center gap-4">
                <AvatarRenderer
                  config={data.avatar?.avatarConfig}
                  size={84}
                  roundedClassName="rounded-2xl"
                  interactive
                  mood={effectiveVerifStatus === 'Approved' ? 'celebrate' : 'wave'}
                  alt={user?.fullName || 'Avatar'}
                />
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="font-display text-lg font-bold text-[#13112B]">{user?.fullName}</h2>
                    <StatusTag status={`Avatar: ${data.avatar?.status || 'Not Started'}`} />
                  </div>
                  <p className="text-xs text-[#676B84]">{data.profile?.title || 'Complete your profile title in onboarding'}</p>
                  <div className="flex items-center gap-3 flex-wrap pt-0.5">
                    <LevelIndicator level={data.profile?.level || 0} levelName={data.profile?.levelName || 'Unranked'} />
                    {effectiveVerifStatus === 'Approved' && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#159B72]">
                        <ShieldCheck className="w-3.5 h-3.5" /> ID Verified
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 shrink-0">
                <Link
                  to="/freelancer/avatar"
                  className="px-4 py-2 rounded-xl bg-[#5B4DF0] hover:bg-[#483AD9] text-white text-xs font-semibold text-center"
                >
                  Open Avatar Studio
                </Link>
                {data.profileCompletion < 100 && (
                  <Link
                    to="/freelancer/onboarding"
                    className="px-4 py-2 rounded-xl border border-[#E6E8F4] hover:bg-[#F7F8FD] text-xs font-semibold text-[#13112B] text-center"
                  >
                    Continue Onboarding
                  </Link>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 vyou-card-saas rounded-2xl p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#13112B]">Profile Completion</span>
                <span className="font-mono-tabular text-sm font-bold text-[#5B4DF0]">{data.profileCompletion}%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[#EEEDFF] overflow-hidden my-3">
                <div
                  className="h-full bg-[#5B4DF0] rounded-full transition-all"
                  style={{ width: `${data.profileCompletion}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-[#676B84]">
                <span>Identity: {effectiveVerifStatus || 'Not Submitted'}</span>
                <Link to="/freelancer/onboarding" className="text-[#5B4DF0] font-semibold inline-flex items-center gap-1">
                  Checklist <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Active Projects', value: data.activeContracts?.length || 0, icon: <Briefcase className="w-4 h-4 text-[#5B4DF0]" /> },
              { label: 'Completed Projects', value: data.profile?.completedProjects || 0, icon: <CheckCircle2 className="w-4 h-4 text-[#159B72]" /> },
              {
                label: 'Average Rating',
                value: data.profile?.rating > 0 ? `${data.profile.rating.toFixed(1)} (${data.profile.reviewCount})` : 'New',
                icon: <Star className="w-4 h-4 text-[#E9A23B]" />,
              },
              {
                label: 'Proposals (Accepted)',
                value: `${data.proposalStats?.total || 0} (${data.proposalStats?.accepted || 0})`,
                icon: <Layers className="w-4 h-4 text-[#3478D4]" />,
              },
            ].map((kpi) => (
              <div key={kpi.label} className="vyou-card-saas rounded-2xl p-5 space-y-2">
                <div className="flex items-center justify-between text-xs font-medium text-[#676B84]">
                  <span>{kpi.label}</span>
                  {kpi.icon}
                </div>
                <div className="text-2xl font-bold text-[#13112B] font-mono-tabular">{kpi.value}</div>
              </div>
            ))}
          </div>

          {/* Level Progress + Skill Badges */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 vyou-card-saas rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-[#13112B] flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#5B4DF0]" /> Level Progression
                </h3>
                <Link to="/freelancer/level" className="text-xs font-semibold text-[#5B4DF0]">
                  View Details
                </Link>
              </div>
              <div className="p-4 rounded-xl bg-[#F7F8FD] border border-[#E6E8F4] space-y-2">
                <div className="text-sm font-bold text-[#13112B]">
                  Current: {data.levelEvaluation?.currentLevel > 0 ? `Level ${data.levelEvaluation.currentLevel} — ${data.levelEvaluation.levelName}` : 'Unranked (Working toward Level 1)'}
                </div>
                {data.levelEvaluation?.nextLevel && (
                  <div className="text-xs text-[#676B84]">
                    Next milestone: <strong className="text-[#13112B]">Level {data.levelEvaluation.nextLevel.level} ({data.levelEvaluation.nextLevel.name})</strong>
                  </div>
                )}
                {data.levelEvaluation?.remainingRequirements?.length > 0 && (
                  <ul className="pt-1 space-y-1 text-xs text-[#676B84]">
                    {data.levelEvaluation.remainingRequirements.map((req: string) => (
                      <li key={req}>• {req}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="lg:col-span-6 vyou-card-saas rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-[#13112B] flex items-center gap-2">
                  <ClipboardCheck className="w-4 h-4 text-[#159B72]" /> Earned Skill Badges ({data.badges?.length || 0})
                </h3>
                <Link to="/freelancer/assessments" className="text-xs font-semibold text-[#5B4DF0]">
                  Take Assessment
                </Link>
              </div>
              {data.badges?.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {data.badges.map((b: any) => (
                    <SkillBadgeMark key={b._id} name={b.name.split(' — ')[0]} tier={b.tier} />
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#676B84]">
                  Complete a skill assessment with 60%+ score to earn your first verified vYou skill badge.
                </p>
              )}
            </div>
          </div>

          {/* Recent Activity / Notifications */}
          <div className="vyou-card-saas rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[#13112B]">Recent Activity</h3>
              <Link to="/freelancer/notifications" className="text-xs font-semibold text-[#5B4DF0]">
                All Notifications
              </Link>
            </div>
            {!data.recentNotifications?.length ? (
              <p className="text-xs text-[#676B84]">No recent notifications.</p>
            ) : (
              <div className="divide-y divide-[#E6E8F4]">
                {data.recentNotifications.map((n: any) => (
                  <div key={n._id} className="py-3 flex items-start justify-between gap-4">
                    <div>
                      <div className="text-sm font-semibold text-[#13112B]">{n.title}</div>
                      <div className="text-xs text-[#676B84] mt-0.5">{n.body}</div>
                    </div>
                    <span className="text-[11px] text-[#676B84] whitespace-nowrap">
                      {new Date(n.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};
