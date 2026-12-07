import React, { useCallback, useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Clock, Play, XCircle } from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { apiRequest } from '../../services/api';
import { Button, LoadingSkeleton, SkillBadgeMark, StatusTag } from '../../components/common/UI';
import { useToast } from '../../context/AuthContext';

interface ActiveQuestion {
  _id: string;
  questionText: string;
  topic: string;
  difficulty: string;
  choices: { text: string; value: number }[];
}

export const FreelancerAssessmentsPage: React.FC = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: assessments, isLoading } = useQuery({
    queryKey: ['assessments'],
    queryFn: async () => (await apiRequest<any[]>('/assessments')).data,
  });

  const { data: attempts } = useQuery({
    queryKey: ['assessment-attempts'],
    queryFn: async () => (await apiRequest<any[]>('/assessments/attempts/me')).data,
  });

  const [session, setSession] = useState<{
    assessmentId: string;
    title: string;
    startedAt: string;
    questions: ActiveQuestion[];
    secondsLeft: number;
  } | null>(null);

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [reviewMode, setReviewMode] = useState(false);
  const [result, setResult] = useState<any>(null);

  const startMutation = useMutation({
    mutationFn: (id: string) => apiRequest<any>(`/assessments/${id}/start`, { method: 'POST' }),
    onSuccess: (res) => {
      setResult(null);
      setReviewMode(false);
      setAnswers({});
      setSession({
        assessmentId: res.data.assessment._id,
        title: res.data.assessment.title,
        startedAt: res.data.startedAt,
        questions: res.data.questions,
        secondsLeft: (res.data.assessment.timeLimitMinutes || 15) * 60,
      });
    },
    onError: (err: any) => toast(err.message || 'Unable to start assessment', 'error'),
  });

  const submitMutation = useMutation({
    mutationFn: (payload: { assessmentId: string; startedAt: string; answers: { questionId: string; selectedIndex: number }[] }) =>
      apiRequest<any>(`/assessments/${payload.assessmentId}/submit`, {
        method: 'POST',
        body: JSON.stringify({ startedAt: payload.startedAt, answers: payload.answers }),
      }),
    onSuccess: (res) => {
      setResult(res.data);
      setSession(null);
      toast(res.message);
      queryClient.invalidateQueries({ queryKey: ['assessments'] });
      queryClient.invalidateQueries({ queryKey: ['assessment-attempts'] });
      queryClient.invalidateQueries({ queryKey: ['freelancer', 'dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['badges', 'me'] });
    },
    onError: (err: any) => toast(err.message || 'Submission failed', 'error'),
  });

  const handleSubmit = useCallback(() => {
    if (!session || submitMutation.isPending) return;
    const formatted = session.questions.map((q) => ({
      questionId: q._id,
      selectedIndex: typeof answers[q._id] === 'number' ? answers[q._id] : -1,
    }));
    submitMutation.mutate({
      assessmentId: session.assessmentId,
      startedAt: session.startedAt,
      answers: formatted,
    });
  }, [session, answers, submitMutation]);

  useEffect(() => {
    if (!session) return;
    const timer = setInterval(() => {
      setSession((prev) => {
        if (!prev) return null;
        if (prev.secondsLeft <= 1) {
          clearInterval(timer);
          return { ...prev, secondsLeft: 0 };
        }
        return { ...prev, secondsLeft: prev.secondsLeft - 1 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [session?.assessmentId]);

  useEffect(() => {
    if (session && session.secondsLeft === 0) {
      handleSubmit();
    }
  }, [session?.secondsLeft, handleSubmit]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <DashboardLayout
      title="Skill Assessments"
      subtitle="7 core categories · 10 randomized questions · 15-minute timer · server-verified badges"
    >
      {session ? (
        <div className="space-y-6">
          {/* Active Timer & Progress Header */}
          <div className="bg-white border border-[#E7E9F0] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 sticky top-20 z-20">
            <div>
              <h2 className="font-display text-lg font-bold text-[#17152F]">{session.title}</h2>
              <p className="text-xs text-[#73778A] tabular-nums">
                Answered {Object.keys(answers).length} of {session.questions.length} questions
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono-tabular text-sm font-bold ${
                  session.secondsLeft < 120 ? 'bg-[#DC5353]/10 text-[#DC5353]' : 'bg-[#EEEDFF] text-[#5146E5]'
                }`}
              >
                <Clock className="w-4 h-4" />
                {formatTime(session.secondsLeft)}
              </div>
              <Button variant="outline" size="sm" onClick={() => setReviewMode((r) => !r)}>
                {reviewMode ? 'Back to Questions' : 'Review Answers'}
              </Button>
              <Button size="sm" onClick={handleSubmit} disabled={submitMutation.isPending}>
                {submitMutation.isPending ? 'Grading...' : 'Submit Assessment'}
              </Button>
            </div>
          </div>

          {reviewMode ? (
            <div className="bg-white border border-[#E7E9F0] rounded-2xl p-6 space-y-4">
              <h3 className="font-display text-base font-bold text-[#17152F]">Review Before Submission</h3>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {session.questions.map((q, idx) => {
                  const answered = typeof answers[q._id] === 'number';
                  return (
                    <div
                      key={q._id}
                      className={`p-3 rounded-xl border text-xs font-semibold ${
                        answered
                          ? 'bg-[#159B72]/10 border-[#159B72]/25 text-[#159B72]'
                          : 'bg-[#E9A23B]/10 border-[#E9A23B]/30 text-[#B47418]'
                      }`}
                    >
                      Q{idx + 1}: {answered ? 'Answered' : 'Unanswered'}
                    </div>
                  );
                })}
              </div>
              <Button onClick={handleSubmit} disabled={submitMutation.isPending}>
                Confirm & Submit Now
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {session.questions.map((q, idx) => (
                <div key={q._id} className="bg-white border border-[#E7E9F0] rounded-2xl p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#73778A]">
                    <span className="font-semibold text-[#5146E5]">
                      Question {idx + 1} · {q.topic}
                    </span>
                    <span>{q.difficulty}</span>
                  </div>
                  <p className="text-sm sm:text-base font-semibold text-[#17152F]">{q.questionText}</p>
                  <div className="space-y-2 pt-1">
                    {q.choices.map((choice) => {
                      const selected = answers[q._id] === choice.value;
                      return (
                        <label
                          key={choice.value}
                          className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                            selected ? 'border-[#5146E5] bg-[#EEEDFF]/60' : 'border-[#E7E9F0] hover:bg-[#F8F9FC]'
                          }`}
                        >
                          <input
                            type="radio"
                            name={`q-${q._id}`}
                            checked={selected}
                            onChange={() => setAnswers((prev) => ({ ...prev, [q._id]: choice.value }))}
                            className="mt-1 text-[#5146E5]"
                          />
                          <span className="text-sm text-[#17152F]">{choice.text}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Result Breakdown Banner */}
          {result && (
            <div className="bg-white border border-[#E7E9F0] rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#17152F]">
                    Assessment Result: {result.evaluation.percentage}% ({result.evaluation.tier})
                  </h2>
                  <p className="text-xs text-[#73778A] mt-1">
                    Correct answers: {result.evaluation.correctCount} / {result.evaluation.totalQuestions}
                  </p>
                </div>
                {result.badge && (
                  <SkillBadgeMark name={result.badge.name.split(' — ')[0]} tier={result.badge.tier} />
                )}
              </div>

              <div className="space-y-3 pt-2 border-t border-[#E7E9F0]">
                <h3 className="text-sm font-bold text-[#17152F]">Question Explanations</h3>
                {result.evaluation.breakdown.map((b: any, idx: number) => (
                  <div key={b.questionId} className="p-3.5 rounded-xl bg-[#F8F9FC] border border-[#E7E9F0] text-xs space-y-1">
                    <div className="flex items-center gap-1.5 font-semibold">
                      {b.isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-[#159B72]" />
                      ) : (
                        <XCircle className="w-4 h-4 text-[#DC5353]" />
                      )}
                      <span>
                        Question {idx + 1}: {b.isCorrect ? 'Correct' : 'Incorrect'}
                      </span>
                    </div>
                    <p className="text-[#73778A]">{b.explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Available Assessments Grid */}
          {isLoading ? (
            <LoadingSkeleton rows={4} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {(assessments || []).map((a) => (
                <div key={a._id} className="bg-white border border-[#E7E9F0] rounded-2xl p-6 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#5146E5]">{a.categoryName}</span>
                      {a.earnedBadge && <StatusTag status={a.earnedBadge.tier} tone="success" />}
                    </div>
                    <h3 className="font-display text-base font-bold text-[#17152F]">{a.title}</h3>
                    <p className="text-xs text-[#73778A] leading-relaxed">{a.description}</p>
                    <div className="text-xs text-[#73778A] pt-1 tabular-nums">
                      {a.questionCount} questions · {a.timeLimitMinutes} min ·{' '}
                      {a.attemptsCount > 0 ? `Best: ${a.bestScore}%` : 'Not attempted yet'}
                    </div>
                  </div>
                  <Button
                    onClick={() => startMutation.mutate(a._id)}
                    disabled={startMutation.isPending}
                    className="w-full"
                  >
                    <Play className="w-4 h-4" />
                    {a.attemptsCount > 0 ? 'Retake Assessment' : 'Start Assessment'}
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* Attempt History */}
          {attempts && attempts.length > 0 && (
            <div className="bg-white border border-[#E7E9F0] rounded-2xl p-6 space-y-4">
              <h3 className="font-display text-base font-bold text-[#17152F]">Attempt History</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E7E9F0] text-[#73778A]">
                      <th className="py-2 font-semibold">Date</th>
                      <th className="py-2 font-semibold">Score</th>
                      <th className="py-2 font-semibold">Tier</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E7E9F0] tabular-nums">
                    {attempts.map((att) => (
                      <tr key={att._id}>
                        <td className="py-2.5 text-[#73778A]">{new Date(att.submittedAt).toLocaleString()}</td>
                        <td className="py-2.5 font-mono-tabular font-bold text-[#17152F]">{att.scorePercentage}%</td>
                        <td className="py-2.5">
                          <StatusTag status={att.tier} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
};
