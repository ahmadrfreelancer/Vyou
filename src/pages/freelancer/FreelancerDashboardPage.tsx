import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Award, Briefcase, CheckCircle2, ClipboardCheck, Layers, ShieldCheck, Star } from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { apiRequest } from '../../services/api';
import { AvatarRenderer } from '../../components/avatar/AvatarRenderer';
import { LevelIndicator, LoadingSkeleton, SkillBadgeMark, StatusTag } from '../../components/common/UI';
import { useAuth } from '../../context/AuthContext';

export const FreelancerDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ['freelancer', 'dashboard'],
    queryFn: async () => (await apiRequest<any>('/freelancer/dashboard')).data,
  });

  return (
    <DashboardLayout
      title="Freelancer Overview"
      subtitle="Live performance, avatar approval status, skill badges, and project activity"
      actions={
        <Link
          to={`/freelancer/${user?.username}`}
          className="px-3.5 py-2 rounded-xl border border-[#E7E9F0] bg-white hover:bg-[#F8F9FC] text-xs font-semibold text-[#17152F]"
        >
          View Public Profile
        </Link>
      }
    >
      {isLoading || !data ? (
        <LoadingSkeleton rows={5} />
      ) : (
        <div className="space-y-6">
          {/* Top Identity + Completion Banner */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-[#E7E9F0] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="flex items-center gap-4">
                <AvatarRenderer
                  config={data.avatar?.avatarConfig}
                  size={84}
                  roundedClassName="rounded-2xl"
                  alt={user?.fullName || 'Avatar'}
                />
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="font-display text-lg font-bold text-[#17152F]">{user?.fullName}</h2>
                    <StatusTag status={`Avatar: ${data.avatar?.status || 'Not Started'}`} />
                  </div>
                  <p className="text-xs text-[#73778A]">{data.profile?.title || 'Complete your profile title in onboarding'}</p>
                  <div className="flex items-center gap-3 flex-wrap pt-0.5">
                    <LevelIndicator level={data.profile?.level || 0} levelName={data.profile?.levelName || 'Unranked'} />
                    {data.verification?.status === 'Approved' && (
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
                  className="px-4 py-2 rounded-xl bg-[#5146E5] hover:bg-[#4035C9] text-white text-xs font-semibold text-center"
                >
                  Open Avatar Studio
                </Link>
                {data.profileCompletion < 100 && (
                  <Link
                    to="/freelancer/onboarding"
                    className="px-4 py-2 rounded-xl border border-[#E7E9F0] hover:bg-[#F8F9FC] text-xs font-semibold text-[#17152F] text-center"
                  >
                    Continue Onboarding
                  </Link>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-[#E7E9F0] rounded-2xl p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#17152F]">Profile Completion</span>
                <span className="font-mono-tabular text-sm font-bold text-[#5146E5]">{data.profileCompletion}%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[#EEEDFF] overflow-hidden my-3">
                <div
                  className="h-full bg-[#5146E5] rounded-full transition-all"
                  style={{ width: `${data.profileCompletion}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-[#73778A]">
                <span>Identity: {data.verification?.status || 'Not Submitted'}</span>
                <Link to="/freelancer/onboarding" className="text-[#5146E5] font-semibold inline-flex items-center gap-1">
                  Checklist <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Active Projects', value: data.activeContracts?.length || 0, icon: <Briefcase className="w-4 h-4 text-[#5146E5]" /> },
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
              <div key={kpi.label} className="bg-white border border-[#E7E9F0] rounded-2xl p-5 space-y-2">
                <div className="flex items-center justify-between text-xs font-medium text-[#73778A]">
                  <span>{kpi.label}</span>
                  {kpi.icon}
                </div>
                <div className="text-2xl font-bold text-[#17152F] font-mono-tabular">{kpi.value}</div>
              </div>
            ))}
          </div>

          {/* Level Progress + Skill Badges */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 bg-white border border-[#E7E9F0] rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-[#17152F] flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#5146E5]" /> Level Progression
                </h3>
                <Link to="/freelancer/level" className="text-xs font-semibold text-[#5146E5]">
                  View Details
                </Link>
              </div>
              <div className="p-4 rounded-xl bg-[#F8F9FC] border border-[#E7E9F0] space-y-2">
                <div className="text-sm font-bold text-[#17152F]">
                  Current: {data.levelEvaluation?.currentLevel > 0 ? `Level ${data.levelEvaluation.currentLevel} — ${data.levelEvaluation.levelName}` : 'Unranked (Working toward Level 1)'}
                </div>
                {data.levelEvaluation?.nextLevel && (
                  <div className="text-xs text-[#73778A]">
                    Next milestone: <strong className="text-[#17152F]">Level {data.levelEvaluation.nextLevel.level} ({data.levelEvaluation.nextLevel.name})</strong>
                  </div>
                )}
                {data.levelEvaluation?.remainingRequirements?.length > 0 && (
                  <ul className="pt-1 space-y-1 text-xs text-[#73778A]">
                    {data.levelEvaluation.remainingRequirements.map((req: string) => (
                      <li key={req}>• {req}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="lg:col-span-6 bg-white border border-[#E7E9F0] rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-[#17152F] flex items-center gap-2">
                  <ClipboardCheck className="w-4 h-4 text-[#159B72]" /> Earned Skill Badges ({data.badges?.length || 0})
                </h3>
                <Link to="/freelancer/assessments" className="text-xs font-semibold text-[#5146E5]">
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
                <p className="text-xs text-[#73778A]">
                  Complete a skill assessment with 60%+ score to earn your first verified vYou skill badge.
                </p>
              )}
            </div>
          </div>

          {/* Recent Activity / Notifications */}
          <div className="bg-white border border-[#E7E9F0] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[#17152F]">Recent Activity</h3>
              <Link to="/freelancer/notifications" className="text-xs font-semibold text-[#5146E5]">
                All Notifications
              </Link>
            </div>
            {!data.recentNotifications?.length ? (
              <p className="text-xs text-[#73778A]">No recent notifications.</p>
            ) : (
              <div className="divide-y divide-[#E7E9F0]">
                {data.recentNotifications.map((n: any) => (
                  <div key={n._id} className="py-3 flex items-start justify-between gap-4">
                    <div>
                      <div className="text-sm font-semibold text-[#17152F]">{n.title}</div>
                      <div className="text-xs text-[#73778A] mt-0.5">{n.body}</div>
                    </div>
                    <span className="text-[11px] text-[#73778A] whitespace-nowrap">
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
