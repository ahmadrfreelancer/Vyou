import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck, Flag, MessageSquare, Send, Star } from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { apiRequest } from '../../services/api';
import { AvatarRenderer } from '../../components/avatar/AvatarRenderer';
import { Button, EmptyState, LoadingSkeleton } from '../../components/common/UI';
import { useAuth, useToast } from '../../context/AuthContext';

export const MessagesPage: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');

  const { data: conversations, isLoading } = useQuery({
    queryKey: ['conversations'],
    queryFn: async () => (await apiRequest<any[]>('/conversations')).data,
    refetchInterval: 6000,
  });

  const activeId = selectedId || conversations?.[0]?._id || null;

  const { data: messages } = useQuery({
    queryKey: ['messages', activeId],
    enabled: Boolean(activeId),
    queryFn: async () => (await apiRequest<any[]>(`/conversations/${activeId}/messages`)).data,
    refetchInterval: 4000,
  });

  const sendMutation = useMutation({
    mutationFn: () =>
      apiRequest(`/conversations/${activeId}/messages`, {
        method: 'POST',
        body: JSON.stringify({ body: draft }),
      }),
    onSuccess: () => {
      setDraft('');
      queryClient.invalidateQueries({ queryKey: ['messages', activeId] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
    onError: (err: any) => toast(err.message || 'Could not send message', 'error'),
  });

  const activeConvo = conversations?.find((c) => c._id === activeId);

  return (
    <DashboardLayout title="Messages" subtitle="Direct communication with project participants">
      {isLoading ? (
        <LoadingSkeleton rows={4} />
      ) : !conversations?.length ? (
        <EmptyState
          icon={<MessageSquare className="w-6 h-6" />}
          title="No conversations yet"
          description="Message a freelancer from their profile or collaborate after a proposal is submitted."
        />
      ) : (
        <div className="bg-white border border-[#E6E8F4] shadow-[0_10px_30px_-14px_rgba(23,21,47,0.07)] rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[540px]">
          <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-[#E7E9F0] divide-y divide-[#E7E9F0]">
            {conversations.map((c) => (
              <button
                key={c._id}
                type="button"
                onClick={() => setSelectedId(c._id)}
                className={`w-full p-4 text-left flex items-center gap-3 transition-colors cursor-pointer ${
                  c._id === activeId ? 'bg-[#EEEDFF]/60' : 'hover:bg-[#F8F9FC]'
                }`}
              >
                <AvatarRenderer
                  config={c.otherUser?.avatarConfig}
                  size={44}
                  roundedClassName="rounded-xl"
                  alt={c.otherUser?.fullName || 'User'}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#17152F] truncate">
                      {c.otherUser?.fullName || 'Participant'}
                    </span>
                    {c.unreadCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-[#5146E5] text-white text-[10px] font-bold">
                        {c.unreadCount}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#73778A] truncate mt-0.5">{c.lastMessageText || 'Start chatting...'}</p>
                </div>
              </button>
            ))}
          </div>

          <div className="md:col-span-8 flex flex-col">
            <div className="p-4 border-b border-[#E7E9F0] flex items-center gap-3">
              <AvatarRenderer
                config={activeConvo?.otherUser?.avatarConfig}
                size={36}
                roundedClassName="rounded-lg"
                alt={activeConvo?.otherUser?.fullName || 'Recipient'}
              />
              <div>
                <div className="text-sm font-bold text-[#17152F]">{activeConvo?.otherUser?.fullName}</div>
                <div className="text-xs text-[#73778A] capitalize">{activeConvo?.otherUser?.role}</div>
              </div>
            </div>

            <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[380px] bg-[#F8F9FC]">
              {(messages || []).map((m) => {
                const mine = m.senderId === user?._id;
                return (
                  <div key={m._id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-md rounded-2xl px-4 py-2.5 text-sm ${
                        mine ? 'bg-[#5146E5] text-white' : 'bg-white border border-[#E6E8F4] shadow-[0_10px_30px_-14px_rgba(23,21,47,0.07)] text-[#17152F]'
                      }`}
                    >
                      <p>{m.body}</p>
                      <div className={`text-[10px] mt-1 ${mine ? 'text-white/75' : 'text-[#73778A]'}`}>
                        {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (draft.trim()) sendMutation.mutate();
              }}
              className="p-4 border-t border-[#E7E9F0] flex gap-2 bg-white"
            >
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Write a message..."
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
              />
              <Button type="submit" disabled={sendMutation.isPending || !draft.trim()}>
                <Send className="w-4 h-4" /> Send
              </Button>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export const ReviewsPage: React.FC = () => {
  const { toast } = useToast();
  const [reportingId, setReportingId] = useState<string | null>(null);
  const [reason, setReason] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['reviews', 'mine'],
    queryFn: async () => (await apiRequest<{ received: any[]; written: any[] }>('/reviews/mine')).data,
  });

  const reportMutation = useMutation({
    mutationFn: () =>
      apiRequest(`/reviews/${reportingId}/report`, {
        method: 'POST',
        body: JSON.stringify({ reason }),
      }),
    onSuccess: (res) => {
      toast(res.message);
      setReportingId(null);
      setReason('');
    },
    onError: (err: any) => toast(err.message || 'Could not report review', 'error'),
  });

  return (
    <DashboardLayout title="Reviews & Ratings" subtitle="Verified reviews from completed marketplace projects">
      {isLoading ? (
        <LoadingSkeleton rows={3} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#E6E8F4] shadow-[0_10px_30px_-14px_rgba(23,21,47,0.07)] rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-[#17152F]">Reviews Received</h2>
            {!data?.received?.length ? (
              <p className="text-xs text-[#73778A]">No reviews received yet.</p>
            ) : (
              <div className="divide-y divide-[#E7E9F0]">
                {data.received.map((r) => (
                  <div key={r._id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[#17152F]">{r.reviewerName}</span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold tabular-nums">
                        <Star className="w-3.5 h-3.5 text-[#E9A23B] fill-[#E9A23B]" /> {r.overall}
                      </span>
                    </div>
                    <div className="text-xs text-[#5146E5] font-medium">{r.projectTitle}</div>
                    <p className="text-xs text-[#73778A]">{r.comment}</p>
                    <button
                      type="button"
                      onClick={() => setReportingId(r._id)}
                      className="inline-flex items-center gap-1 text-[11px] text-[#73778A] hover:text-[#DC5353] cursor-pointer"
                    >
                      <Flag className="w-3 h-3" /> Report review
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-[#E6E8F4] shadow-[0_10px_30px_-14px_rgba(23,21,47,0.07)] rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-[#17152F]">Reviews Written</h2>
            {!data?.written?.length ? (
              <p className="text-xs text-[#73778A]">You have not written any project reviews yet.</p>
            ) : (
              <div className="divide-y divide-[#E7E9F0]">
                {data.written.map((r) => (
                  <div key={r._id} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[#17152F]">For {r.revieweeName}</span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold tabular-nums">
                        <Star className="w-3.5 h-3.5 text-[#E9A23B] fill-[#E9A23B]" /> {r.overall}
                      </span>
                    </div>
                    <div className="text-xs text-[#5146E5]">{r.projectTitle}</div>
                    <p className="text-xs text-[#73778A]">{r.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {reportingId && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#E7E9F0] max-w-md w-full p-6 space-y-4">
            <h3 className="font-display text-base font-bold text-[#17152F]">Report Review</h3>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Describe why this review violates marketplace guidelines..."
              className="w-full px-3 py-2 rounded-xl border border-[#E7E9F0] text-sm"
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setReportingId(null)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={() => reportMutation.mutate()}>
                Submit Report
              </Button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export const NotificationsPage: React.FC = () => {
  const { refreshSession } = useAuth();
  const queryClient = useQueryClient();

  const { data: items, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => (await apiRequest<any[]>('/notifications')).data,
  });

  const markReadMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/notifications/${id}/read`, { method: 'PATCH' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      refreshSession();
    },
  });

  const markAllMutation = useMutation({
    mutationFn: () => apiRequest('/notifications/read-all', { method: 'POST' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      refreshSession();
    },
  });

  return (
    <DashboardLayout
      title="Notifications"
      subtitle="Account updates, avatar approvals, skill badges, proposals, and deliveries"
      actions={
        <Button size="sm" variant="outline" onClick={() => markAllMutation.mutate()}>
          <CheckCheck className="w-4 h-4" /> Mark All Read
        </Button>
      }
    >
      {isLoading ? (
        <LoadingSkeleton rows={4} />
      ) : !items?.length ? (
        <EmptyState icon={<Bell className="w-6 h-6" />} title="All caught up" description="No notifications yet." />
      ) : (
        <div className="bg-white border border-[#E6E8F4] shadow-[0_10px_30px_-14px_rgba(23,21,47,0.07)] rounded-2xl divide-y divide-[#E7E9F0]">
          {items.map((n) => (
            <div
              key={n._id}
              className={`p-5 flex items-start justify-between gap-4 ${!n.read ? 'bg-[#EEEDFF]/30' : ''}`}
            >
              <div>
                <div className="text-sm font-bold text-[#17152F]">{n.title}</div>
                <p className="text-xs text-[#73778A] mt-0.5">{n.body}</p>
                <div className="text-[11px] text-[#73778A] mt-1">{new Date(n.createdAt).toLocaleString()}</div>
              </div>
              {!n.read && (
                <Button size="sm" variant="ghost" onClick={() => markReadMutation.mutate(n._id)}>
                  Mark read
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export const AccountSettingsPage: React.FC = () => {
  const { user } = useAuth();
  return (
    <DashboardLayout title="Account Settings" subtitle="Session details and platform account information">
      <div className="bg-white border border-[#E6E8F4] shadow-[0_10px_30px_-14px_rgba(23,21,47,0.07)] rounded-2xl p-6 max-w-xl space-y-4">
        <h2 className="font-display text-base font-bold text-[#17152F]">Account Summary</h2>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between py-2 border-b border-[#E7E9F0]">
            <span className="text-[#73778A]">Full Name</span>
            <span className="font-semibold text-[#17152F]">{user?.fullName}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-[#E7E9F0]">
            <span className="text-[#73778A]">Username</span>
            <span className="font-semibold text-[#17152F]">@{user?.username}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-[#E7E9F0]">
            <span className="text-[#73778A]">Email</span>
            <span className="font-semibold text-[#17152F]">{user?.email}</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-[#73778A]">Role</span>
            <span className="font-semibold capitalize text-[#5146E5]">{user?.role}</span>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
