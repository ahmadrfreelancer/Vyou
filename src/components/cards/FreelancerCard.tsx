import React from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, MapPin, ShieldCheck } from 'lucide-react';
import { AvatarRenderer } from '../avatar/AvatarRenderer';
import { AvatarConfig } from '../avatar/avatarOptions';
import { LevelIndicator, RatingSummary, SkillBadgeMark } from '../common/UI';

export interface FreelancerSummary {
  userId: string;
  fullName: string;
  username: string;
  title: string;
  country: string;
  categoryName: string;
  skills: string[];
  startingPrice: number;
  availability: string;
  level: number;
  levelName: string;
  rating: number;
  reviewCount: number;
  completedProjects: number;
  avatarConfig: Partial<AvatarConfig> | null;
  identityVerified?: boolean;
  skillBadges?: { _id: string; name: string; tier: string }[];
  saved?: boolean;
}

export const FreelancerCard: React.FC<{
  freelancer: FreelancerSummary;
  onToggleSave?: (freelancerId: string) => void;
  showSaveButton?: boolean;
}> = ({ freelancer, onToggleSave, showSaveButton = false }) => {
  return (
    <article className="vyou-card-saas vyou-card-saas-hover rounded-2xl p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <AvatarRenderer
              config={freelancer.avatarConfig}
              size={64}
              roundedClassName="rounded-2xl"
              alt={`${freelancer.fullName} avatar`}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="font-display text-base font-bold text-[#13112B] truncate">{freelancer.fullName}</h3>
                {freelancer.identityVerified && (
                  <ShieldCheck className="w-4 h-4 text-[#159B72] shrink-0" aria-label="Identity Verified" />
                )}
              </div>
              <p className="text-xs font-medium text-[#676B84] truncate mt-0.5">
                {freelancer.title || freelancer.categoryName}
              </p>
              <div className="mt-1.5 flex items-center gap-2 flex-wrap">
                <LevelIndicator level={freelancer.level} levelName={freelancer.levelName} />
              </div>
            </div>
          </div>

          {showSaveButton && onToggleSave && (
            <button
              type="button"
              onClick={() => onToggleSave(freelancer.userId)}
              aria-label={freelancer.saved ? `Remove ${freelancer.fullName} from saved` : `Save ${freelancer.fullName}`}
              className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                freelancer.saved
                  ? 'border-[#5B4DF0] bg-[#EEEDFF] text-[#5B4DF0]'
                  : 'border-[#E6E8F4] text-[#676B84] hover:text-[#13112B]'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${freelancer.saved ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>

        {/* Clean metadata row */}
        <div className="mt-4 flex items-center flex-wrap gap-2 text-xs text-[#676B84] tabular-nums">
          <RatingSummary rating={freelancer.rating} count={freelancer.reviewCount} />
          <span aria-hidden="true">·</span>
          <span>{freelancer.completedProjects} completed</span>
          {freelancer.country && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {freelancer.country}
              </span>
            </>
          )}
        </div>

        {/* Verified Skill Badges */}
        {freelancer.skillBadges && freelancer.skillBadges.length > 0 && (
          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {freelancer.skillBadges.slice(0, 2).map((badge) => (
              <SkillBadgeMark key={badge._id} name={badge.name.split(' — ')[0]} tier={badge.tier} />
            ))}
          </div>
        )}

        {/* Skills line */}
        {freelancer.skills && freelancer.skills.length > 0 && (
          <p className="mt-3 text-xs text-[#676B84] truncate">
            {freelancer.skills.slice(0, 4).join(' · ')}
          </p>
        )}
      </div>

      <div className="mt-5 pt-4 border-t border-[#E6E8F4] flex items-center justify-between gap-3">
        <div>
          <div className="text-[11px] text-[#676B84]">Starting at</div>
          <div className="text-base font-bold text-[#13112B] font-mono-tabular">${freelancer.startingPrice}</div>
        </div>
        <Link
          to={`/freelancer/${freelancer.username}`}
          className="px-4 py-2 rounded-xl bg-[#EEEDFF] hover:bg-[#5B4DF0] text-[#5B4DF0] hover:text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          View Profile
        </Link>
      </div>
    </article>
  );
};
