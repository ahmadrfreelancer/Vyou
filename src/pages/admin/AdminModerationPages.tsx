import React, { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { apiRequest } from '../../services/api';
import { Button, LoadingSkeleton, SkillBadgeMark, StatusTag } from '../../components/common/UI';
import { useToast } from '../../context/AuthContext';

export const AdminAssessmentsPage: React.FC = () => {
  const { data: assessments, isLoading } = useQuery({
    queryKey: ['admin', 'assessments'],
    queryFn: async () => (await apiRequest<any[]>('/admin/assessments')).data,
  });
  const { data: attempts } = useQuery({
    queryKey: ['admin', 'attempts'],
    queryFn: async () => (await apiRequest<any[]>('/admin/attempts')).data,
  });

  return (
    <DashboardLayout title="Assessments & Attempts" subtitle="Overview of active skill assessments and recorded attempt history">
      {isLoading ? (
        <LoadingSkeleton rows={4} />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(assessments || []).map((a) => (
              <div key={a._id} className="bg-white border border-[#E7E9F0] rounded-2xl p-5 space-y-2">
                <div className="text-xs font-semibold text-[#5146E5]">{a.categoryName}</div>
                <div className="font-bold text-base text-[#17152F]">{a.title}</div>
                <div className="text-xs text-[#73778A] tabular-nums">
                  Bank size: {a.bankCount} questions · {a.timeLimitMinutes} min limit
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white border border-[#E7E9F0] rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-[#17152F]">Recent Assessment Attempts ({attempts?.length || 0})</h2>
            {!attempts?.length ? (
              <p className="text-xs text-[#73778A]">No assessment attempts recorded yet.</p>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E7E9F0] text-[#73778A]">
                    <th className="py-2">User</th>
                    <th className="py-2">Assessment</th>
                    <th className="py-2">Score</th>
                    <th className="py-2">Tier</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E9F0]">
                  {attempts.map((att) => (
                    <tr key={att._id}>
                      <td className="py-2.5 font-semibold">{att.userFullName}</td>
                      <td className="py-2.5 text-[#73778A]">{att.assessmentTitle}</td>
                      <td className="py-2.5 font-mono-tabular font-bold">{att.scorePercentage}%</td>
                      <td className="py-2.5">
                        <StatusTag status={att.tier} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export const AdminQuestionBankPage: React.FC = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [filterCat, setFilterCat] = useState('');
  const [questionText, setQuestionText] = useState('');
  const [topic, setTopic] = useState('');
  const [choices, setChoices] = useState(['', '', '', '']);
  const [correctIndex, setCorrectIndex] = useState(0);
  const [explanation, setExplanation] = useState('');
  const [difficulty, setDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Intermediate');

  const { data: assessments } = useQuery({
    queryKey: ['admin', 'assessments'],
    queryFn: async () => (await apiRequest<any[]>('/admin/assessments')).data,
  });

  const { data: questions, isLoading } = useQuery({
    queryKey: ['admin', 'questions', filterCat],
    queryFn: async () =>
      (await apiRequest<any[]>(`/admin/questions${filterCat ? `?categoryId=${filterCat}` : ''}`)).data,
  });

  const addMutation = useMutation({
    mutationFn: () => {
      const targetAssessment =
        assessments?.find((a) => a.categoryId === filterCat) || assessments?.[0];
      return apiRequest('/admin/questions', {
        method: 'POST',
        body: JSON.stringify({
          assessmentId: targetAssessment._id,
          categoryId: targetAssessment.categoryId,
          questionText,
          choices,
          correctIndex: Number(correctIndex),
          explanation,
          difficulty,
          topic,
        }),
      });
    },
    onSuccess: () => {
      toast('Question added to bank');
      setQuestionText('');
      setTopic('');
      setChoices(['', '', '', '']);
      setExplanation('');
      queryClient.invalidateQueries({ queryKey: ['admin', 'questions'] });
    },
    onError: (err: any) => toast(err.message || 'Validation failed', 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/admin/questions/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      toast('Question deleted');
      queryClient.invalidateQueries({ queryKey: ['admin', 'questions'] });
    },
  });

  return (
    <DashboardLayout title="Question Bank" subtitle="Manage all 70+ multiple-choice assessment questions across 7 categories">
      <div className="space-y-6">
        <div className="bg-white border border-[#E7E9F0] rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[#17152F]">Add Question</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={filterCat}
              onChange={(e) => setFilterCat(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[#E7E9F0] text-sm bg-white"
            >
              <option value="">All Categories ({assessments?.[0]?.categoryName || 'Default'})</option>
              {(assessments || []).map((a) => (
                <option key={a._id} value={a.categoryId}>
                  {a.categoryName}
                </option>
              ))}
            </select>
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Topic (e.g. Flexbox)"
              className="px-3 py-2 rounded-xl border border-[#E7E9F0] text-sm"
            />
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as any)}
              className="px-3 py-2 rounded-xl border border-[#E7E9F0] text-sm bg-white"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <input
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            placeholder="Question prompt..."
            className="w-full px-3 py-2 rounded-xl border border-[#E7E9F0] text-sm"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {choices.map((c, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="correctIdx"
                  checked={correctIndex === idx}
                  onChange={() => setCorrectIndex(idx)}
                />
                <input
                  value={c}
                  onChange={(e) => {
                    const next = [...choices];
                    next[idx] = e.target.value;
                    setChoices(next);
                  }}
                  placeholder={`Choice ${idx + 1}`}
                  className="flex-1 px-3 py-2 rounded-xl border border-[#E7E9F0] text-xs"
                />
              </div>
            ))}
          </div>

          <input
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            placeholder="Answer explanation shown after submission..."
            className="w-full px-3 py-2 rounded-xl border border-[#E7E9F0] text-sm"
          />

          <Button size="sm" onClick={() => addMutation.mutate()} disabled={addMutation.isPending}>
            Save Question
          </Button>
        </div>

        {isLoading ? (
          <LoadingSkeleton rows={4} />
        ) : (
          <div className="bg-white border border-[#E7E9F0] rounded-2xl p-6 space-y-3">
            <h3 className="font-display text-base font-bold text-[#17152F]">
              Stored Questions ({questions?.length || 0})
            </h3>
            <div className="divide-y divide-[#E7E9F0]">
              {(questions || []).map((q) => (
                <div key={q._id} className="py-3 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-[#5146E5]">
                      {q.categoryName} · {q.topic} · {q.difficulty}
                    </div>
                    <div className="text-sm font-medium text-[#17152F]">{q.questionText}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteMutation.mutate(q._id)}
                    className="p-2 text-[#DC5353] hover:bg-[#DC5353]/10 rounded-lg cursor-pointer"
                    aria-label="Delete question"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export const AdminBadgesLevelsPage: React.FC<{ mode: 'badges' | 'levels' }> = ({ mode }) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: badges } = useQuery({
    queryKey: ['admin', 'badges'],
    queryFn: async () => (await apiRequest<any[]>('/admin/badges')).data,
  });

  const { data: levels } = useQuery({
    queryKey: ['levels'],
    queryFn: async () => (await apiRequest<any[]>('/levels')).data,
  });

  const [edits, setEdits] = useState<Record<string, { name: string; minProjects: number; minRating: number }>>({});

  useEffect(() => {
    if (levels) {
      const map: Record<string, any> = {};
      for (const l of levels) {
        map[l._id] = { name: l.name, minProjects: l.minProjects, minRating: l.minRating };
      }
      setEdits(map);
    }
  }, [levels]);

  const updateLevelMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest(`/admin/levels/${id}`, { method: 'PUT', body: JSON.stringify(edits[id]) }),
    onSuccess: (res) => {
      toast(res.message);
      queryClient.invalidateQueries({ queryKey: ['levels'] });
    },
  });

  return (
    <DashboardLayout
      title={mode === 'badges' ? 'Skill Badges Registry' : 'Freelancer Level Thresholds'}
      subtitle={mode === 'badges' ? 'Awarded badges verified by backend scoring' : 'Configure project and rating thresholds'}
    >
      {mode === 'badges' ? (
        <div className="bg-white border border-[#E7E9F0] rounded-2xl p-6 space-y-3">
          {(badges || []).map((b) => (
            <div key={b._id} className="py-2.5 border-b last:border-0 border-[#E7E9F0] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-[#17152F]">{b.userFullName}</span>
                <SkillBadgeMark name={b.name.split(' — ')[0]} tier={b.tier} />
              </div>
              <span className="font-mono-tabular text-xs font-bold">{b.scorePercentage}%</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-[#E7E9F0] rounded-2xl p-6 space-y-4">
          {(levels || []).map((l) => {
            const e = edits[l._id] || l;
            return (
              <div key={l._id} className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-center pb-3 border-b last:border-0 border-[#E7E9F0]">
                <div className="font-bold text-sm text-[#5146E5]">Level {l.level}</div>
                <input
                  value={e.name}
                  onChange={(ev) => setEdits({ ...edits, [l._id]: { ...e, name: ev.target.value } })}
                  className="px-3 py-2 rounded-xl border border-[#E7E9F0] text-sm"
                />
                <input
                  type="number"
                  value={e.minProjects}
                  onChange={(ev) => setEdits({ ...edits, [l._id]: { ...e, minProjects: Number(ev.target.value) } })}
                  className="px-3 py-2 rounded-xl border border-[#E7E9F0] text-sm"
                />
                <input
                  type="number"
                  step="0.1"
                  value={e.minRating}
                  onChange={(ev) => setEdits({ ...edits, [l._id]: { ...e, minRating: Number(ev.target.value) } })}
                  className="px-3 py-2 rounded-xl border border-[#E7E9F0] text-sm"
                />
                <Button size="sm" onClick={() => updateLevelMutation.mutate(l._id)}>
                  Save
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
};

export const AdminModerationPages: React.FC<{ section: 'projects' | 'reviews' | 'audit' | 'settings' }> = ({ section }) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: projects } = useQuery({
    queryKey: ['admin', 'projects'],
    enabled: section === 'projects',
    queryFn: async () => (await apiRequest<any[]>('/admin/projects')).data,
  });

  const { data: reviews } = useQuery({
    queryKey: ['admin', 'reviews'],
    enabled: section === 'reviews',
    queryFn: async () => (await apiRequest<any[]>('/admin/reviews')).data,
  });

  const { data: reports } = useQuery({
    queryKey: ['admin', 'reports'],
    enabled: section === 'reviews',
    queryFn: async () => (await apiRequest<any[]>('/admin/reports')).data,
  });

  const { data: logs } = useQuery({
    queryKey: ['admin', 'audit-logs'],
    enabled: section === 'audit',
    queryFn: async () => (await apiRequest<any[]>('/admin/audit-logs')).data,
  });

  const { data: settings } = useQuery({
    queryKey: ['admin', 'settings'],
    enabled: section === 'settings',
    queryFn: async () => (await apiRequest<any>('/admin/settings')).data,
  });

  const [thresholds, setThresholds] = useState({ intermediateMin: 60, advancedMin: 75, expertMin: 90 });

  useEffect(() => {
    if (settings?.scoringThresholds) {
      setThresholds(settings.scoringThresholds);
    }
  }, [settings]);

  const moderateProjectMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiRequest(`/admin/projects/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    onSuccess: (res) => {
      toast(res.message);
      queryClient.invalidateQueries({ queryKey: ['admin', 'projects'] });
    },
  });

  const toggleReviewMutation = useMutation({
    mutationFn: ({ id, hiddenByAdmin }: { id: string; hiddenByAdmin: boolean }) =>
      apiRequest(`/admin/reviews/${id}`, { method: 'PATCH', body: JSON.stringify({ hiddenByAdmin }) }),
    onSuccess: (res) => {
      toast(res.message);
      queryClient.invalidateQueries({ queryKey: ['admin', 'reviews'] });
    },
  });

  const resolveReportMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiRequest(`/admin/reports/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    onSuccess: (res) => {
      toast(res.message);
      queryClient.invalidateQueries({ queryKey: ['admin', 'reports'] });
    },
  });

  const saveSettingsMutation = useMutation({
    mutationFn: () =>
      apiRequest('/admin/settings', { method: 'PUT', body: JSON.stringify({ scoringThresholds: thresholds }) }),
    onSuccess: (res) => toast(res.message),
  });

  return (
    <DashboardLayout
      title={
        section === 'projects'
          ? 'Project Moderation'
          : section === 'reviews'
          ? 'Reviews & Reports'
          : section === 'audit'
          ? 'Admin Audit Logs'
          : 'Platform Settings'
      }
    >
      {section === 'projects' && (
        <div className="bg-white border border-[#E7E9F0] rounded-2xl p-6 space-y-3">
          {(projects || []).map((p) => (
            <div key={p._id} className="py-3 border-b last:border-0 border-[#E7E9F0] flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-[#17152F]">{p.title}</span>
                  <StatusTag status={p.status} />
                </div>
                <div className="text-xs text-[#73778A]">Client: {p.clientName} · {p.category}</div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => moderateProjectMutation.mutate({ id: p._id, status: 'Closed' })}>
                  Close
                </Button>
                <Button size="sm" variant="ghost" onClick={() => moderateProjectMutation.mutate({ id: p._id, status: 'Published' })}>
                  Restore
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {section === 'reviews' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#E7E9F0] rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-base font-bold text-[#17152F]">Open & Past Reports</h2>
            {!reports?.length ? (
              <p className="text-xs text-[#73778A]">No reports submitted.</p>
            ) : (
              reports.map((rep) => (
                <div key={rep._id} className="py-3 border-b last:border-0 border-[#E7E9F0] flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold">{rep.reporterName}</span>
                      <StatusTag status={rep.status} />
                    </div>
                    <p className="text-xs text-[#73778A] mt-0.5">{rep.reason}</p>
                  </div>
                  {rep.status === 'Open' && (
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => resolveReportMutation.mutate({ id: rep._id, status: 'Resolved' })}>
                        Resolve
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => resolveReportMutation.mutate({ id: rep._id, status: 'Dismissed' })}>
                        Dismiss
                      </Button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="bg-white border border-[#E7E9F0] rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-base font-bold text-[#17152F]">Platform Reviews</h2>
            {(reviews || []).map((r) => (
              <div key={r._id} className="py-3 border-b last:border-0 border-[#E7E9F0] flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-bold text-[#17152F]">
                    {r.reviewerName} → {r.revieweeName} ({r.overall}/5)
                  </div>
                  <p className="text-xs text-[#73778A]">{r.comment}</p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => toggleReviewMutation.mutate({ id: r._id, hiddenByAdmin: !r.hiddenByAdmin })}
                >
                  {r.hiddenByAdmin ? 'Unhide' : 'Hide Review'}
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'audit' && (
        <div className="bg-white border border-[#E7E9F0] rounded-2xl p-6 space-y-2">
          {(logs || []).map((l) => (
            <div key={l._id} className="py-2.5 border-b last:border-0 border-[#E7E9F0] flex items-center justify-between gap-4 text-xs">
              <div>
                <span className="font-mono-tabular font-bold text-[#5146E5] mr-2">{l.action}</span>
                <span className="font-semibold text-[#17152F]">{l.adminName}</span>
                {l.details && <span className="text-[#73778A]"> — {l.details}</span>}
              </div>
              <span className="text-[#73778A] shrink-0">{new Date(l.createdAt).toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}

      {section === 'settings' && (
        <div className="bg-white border border-[#E7E9F0] rounded-2xl p-6 max-w-lg space-y-4">
          <h2 className="font-display text-base font-bold text-[#17152F]">Assessment Scoring Thresholds (%)</h2>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Intermediate Min</label>
              <input
                type="number"
                value={thresholds.intermediateMin}
                onChange={(e) => setThresholds({ ...thresholds, intermediateMin: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-[#E7E9F0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Advanced Min</label>
              <input
                type="number"
                value={thresholds.advancedMin}
                onChange={(e) => setThresholds({ ...thresholds, advancedMin: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-[#E7E9F0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Expert Min</label>
              <input
                type="number"
                value={thresholds.expertMin}
                onChange={(e) => setThresholds({ ...thresholds, expertMin: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-[#E7E9F0] text-sm"
              />
            </div>
          </div>
          <Button onClick={() => saveSettingsMutation.mutate()} disabled={saveSettingsMutation.isPending}>
            Save Thresholds
          </Button>
        </div>
      )}
    </DashboardLayout>
  );
};
