import React from 'react';
import { Award, CheckCircle2, ShieldCheck, Star } from 'lucide-react';

export const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
    size?: 'sm' | 'md' | 'lg';
  }
> = ({ variant = 'primary', size = 'md', className = '', children, ...props }) => {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5146E5] focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer';

  const variants = {
    primary: 'bg-[#5146E5] text-white hover:bg-[#4035C9]',
    secondary: 'bg-[#EEEDFF] text-[#5146E5] hover:bg-[#E0DEFF]',
    outline: 'border border-[#E7E9F0] bg-white text-[#17152F] hover:bg-[#F8F9FC]',
    ghost: 'text-[#73778A] hover:text-[#17152F] hover:bg-[#F8F9FC]',
    danger: 'bg-[#DC5353] text-white hover:bg-[#C43E3E]',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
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
      : /revision|warning|limited|intermediate/i.test(status)
      ? 'warning'
      : /rejected|suspended|cancelled|failed|not passed/i.test(status)
      ? 'error'
      : 'neutral');

  const styles = {
    neutral: 'bg-[#F8F9FC] text-[#73778A] border-[#E7E9F0]',
    success: 'bg-[#159B72]/10 text-[#159B72] border-[#159B72]/20',
    warning: 'bg-[#E9A23B]/10 text-[#B47418] border-[#E9A23B]/25',
    error: 'bg-[#DC5353]/10 text-[#DC5353] border-[#DC5353]/20',
    info: 'bg-[#3478D4]/10 text-[#3478D4] border-[#3478D4]/20',
    indigo: 'bg-[#EEEDFF] text-[#5146E5] border-[#5146E5]/20',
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
  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5146E5]">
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
  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EEEDFF]/70 border border-[#5146E5]/15 text-xs font-semibold text-[#17152F]">
    <CheckCircle2 className="w-3.5 h-3.5 text-[#5146E5] shrink-0" />
    <span className="truncate max-w-[200px]">{name}</span>
    <span className="text-[#5146E5]">({tier})</span>
  </span>
);

export const RatingSummary: React.FC<{ rating: number; count?: number }> = ({ rating, count }) => (
  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#17152F] tabular-nums">
    <Star className="w-3.5 h-3.5 text-[#E9A23B] fill-[#E9A23B]" />
    <span>{rating > 0 ? rating.toFixed(1) : 'New'}</span>
    {typeof count === 'number' && <span className="text-[#73778A] font-normal">({count})</span>}
  </span>
);

export const EmptyState: React.FC<{
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="bg-white border border-[#E7E9F0] rounded-2xl p-10 text-center flex flex-col items-center justify-center max-w-lg mx-auto">
    {icon && (
      <div className="w-12 h-12 rounded-xl bg-[#EEEDFF] text-[#5146E5] flex items-center justify-center mb-4">
        {icon}
      </div>
    )}
    <h3 className="text-base font-bold text-[#17152F]">{title}</h3>
    <p className="text-sm text-[#73778A] mt-1.5 leading-relaxed">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const LoadingSkeleton: React.FC<{ rows?: number }> = ({ rows = 3 }) => (
  <div className="space-y-3" aria-busy="true" aria-label="Loading content">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="h-20 rounded-2xl bg-[#F8F9FC] border border-[#E7E9F0] animate-pulse" />
    ))}
  </div>
);
