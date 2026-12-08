import React from 'react';
import { Award, CheckCircle2, ShieldAlert, ShieldCheck, Star } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'dark';
    size?: 'sm' | 'md' | 'lg';
  }
> = ({ variant = 'primary', size = 'md', className = '', children, ...props }) => {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B4DF0] focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer';

  const variants = {
    primary: 'bg-[#5B4DF0] text-white hover:bg-[#483AD9] shadow-[0_8px_20px_-6px_rgba(91,77,240,0.45)]',
    dark: 'bg-[#13112B] text-white hover:bg-[#232046] shadow-[0_8px_18px_-6px_rgba(19,17,43,0.35)]',
    secondary: 'bg-[#EEEDFF] text-[#5B4DF0] hover:bg-[#E2E0FF]',
    outline: 'border border-[#E6E8F4] bg-white text-[#13112B] hover:bg-[#F7F8FD] hover:border-[#D3D7EB]',
    ghost: 'text-[#676B84] hover:text-[#13112B] hover:bg-[#F7F8FD]',
    danger: 'bg-[#DC5353] text-white hover:bg-[#C43E3E]',
  };

  const sizes = {
    sm: 'px-3.5 py-1.5 text-xs',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  );
};

export const StatusTag: React.FC<{
  status: string;
  tone?: 'neutral' | 'success' | 'warning' | 'error' | 'info' | 'indigo';
}> = ({ status, tone }) => {
  const resolvedTone =
    tone ||
    (/approved|completed|active|expert|accepted|published|available/i.test(status)
      ? 'success'
      : /pending|submitted|under review|shortlisted|advanced/i.test(status)
      ? 'info'
      : /revision|warning|limited|intermediate|not submitted/i.test(status)
      ? 'warning'
      : /rejected|suspended|cancelled|failed|not passed/i.test(status)
      ? 'error'
      : 'neutral');

  const styles = {
    neutral: 'bg-[#F7F8FD] text-[#676B84] border-[#E6E8F4]',
    success: 'bg-[#159B72]/10 text-[#159B72] border-[#159B72]/20',
    warning: 'bg-[#E9A23B]/10 text-[#B47418] border-[#E9A23B]/25',
    error: 'bg-[#DC5353]/10 text-[#DC5353] border-[#DC5353]/20',
    info: 'bg-[#3478D4]/10 text-[#3478D4] border-[#3478D4]/20',
    indigo: 'bg-[#EEEDFF] text-[#5B4DF0] border-[#5B4DF0]/20',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md border text-xs font-semibold whitespace-nowrap shrink-0 ${styles[resolvedTone]}`}
    >
      {status}
    </span>
  );
};

export const LevelIndicator: React.FC<{ level: number; levelName: string }> = ({ level, levelName }) => (
  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B4DF0]">
    <Award className="w-3.5 h-3.5 shrink-0" />
    <span>{level > 0 ? `Level ${level} · ${levelName}` : 'Unranked'}</span>
  </span>
);

export const VerifiedMark: React.FC<{ label?: string }> = ({ label = 'Identity Verified' }) => (
  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#159B72]">
    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
    <span>{label}</span>
  </span>
);

export const SkillBadgeMark: React.FC<{ name: string; tier: string }> = ({ name, tier }) => (
  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EEEDFF]/75 border border-[#5B4DF0]/15 text-xs font-semibold text-[#13112B]">
    <CheckCircle2 className="w-3.5 h-3.5 text-[#5B4DF0] shrink-0" />
    <span className="truncate max-w-[200px]">{name}</span>
    <span className="text-[#5B4DF0]">({tier})</span>
  </span>
);

export const RatingSummary: React.FC<{ rating: number; count?: number }> = ({ rating, count }) => (
  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#13112B] tabular-nums">
    <Star className="w-3.5 h-3.5 text-[#E9A23B] fill-[#E9A23B]" />
    <span>{rating > 0 ? rating.toFixed(1) : 'New'}</span>
    {typeof count === 'number' && <span className="text-[#676B84] font-normal">({count})</span>}
  </span>
);

export const VerificationGateBanner: React.FC<{
  status?: string | null;
  actionLabel?: string;
}> = ({ status, actionLabel = 'sell services or submit proposals' }) => {
  if (status === 'Approved') return null;

  const isPending = status === 'Pending';
  const needsResubmit = status === 'Rejected' || status === 'Resubmission Required';

  return (
    <div
      className={`rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
        needsResubmit
          ? 'bg-[#DC5353]/5 border-[#DC5353]/25'
          : isPending
          ? 'bg-[#3478D4]/5 border-[#3478D4]/25'
          : 'bg-[#E9A23B]/8 border-[#E9A23B]/30'
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
            needsResubmit
              ? 'bg-[#DC5353]/12 text-[#DC5353]'
              : isPending
              ? 'bg-[#3478D4]/12 text-[#3478D4]'
              : 'bg-[#E9A23B]/15 text-[#B47418]'
          }`}
        >
          <ShieldAlert className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-display text-sm font-bold text-[#13112B]">
              {isPending
                ? 'Identity Verification Under Admin Review'
                : needsResubmit
                ? 'Identity Verification Requires Action'
                : 'Identity Verification Required Before Selling'}
            </span>
            <StatusTag status={status || 'Not Submitted'} />
          </div>
          <p className="text-xs text-[#676B84] leading-relaxed">
            {isPending
              ? `Your CNIC front, CNIC back, and selfie are with the moderation team. Your profile stays hidden from Explore and you cannot ${actionLabel} until an administrator approves your identity.`
              : `Upload your CNIC front, CNIC back, and selfie in Onboarding Step 4 and await administrator approval before appearing on Explore or trying to ${actionLabel}.`}
          </p>
        </div>
      </div>

      <Link
        to="/freelancer/onboarding"
        className="px-4 py-2 rounded-xl bg-[#5B4DF0] hover:bg-[#483AD9] text-white text-xs font-semibold whitespace-nowrap shrink-0 self-start sm:self-center"
      >
        {isPending ? 'View Verification Status' : 'Complete CNIC Verification'}
      </Link>
    </div>
  );
};

export const EmptyState: React.FC<{
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="vyou-card-saas rounded-2xl p-10 text-center flex flex-col items-center justify-center max-w-lg mx-auto">
    {icon && (
      <div className="w-12 h-12 rounded-xl bg-[#EEEDFF] text-[#5B4DF0] flex items-center justify-center mb-4">
        {icon}
      </div>
    )}
    <h3 className="text-base font-bold text-[#13112B]">{title}</h3>
    <p className="text-sm text-[#676B84] mt-1.5 leading-relaxed">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const LoadingSkeleton: React.FC<{ rows?: number }> = ({ rows = 3 }) => (
  <div className="space-y-3" aria-busy="true" aria-label="Loading content">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="h-20 rounded-2xl bg-[#F7F8FD] border border-[#E6E8F4] animate-pulse" />
    ))}
  </div>
);
