import React from 'react';
import { BACKGROUND_STYLES, BackgroundId } from '../avatarOptions';

interface Props {
  background: BackgroundId;
  uid: string;
}

export const BackgroundLayer: React.FC<Props> = ({ background, uid }) => {
  const bg = BACKGROUND_STYLES.find((b) => b.id === background) ?? BACKGROUND_STYLES[0];
  const gradId = `vyou-bg-${uid}`;

  return (
    <g>
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={bg.from} />
          <stop offset="100%" stopColor={bg.to} />
        </linearGradient>
      </defs>
      <rect width="240" height="240" fill={`url(#${gradId})`} />
      <circle cx="120" cy="122" r="96" fill="none" stroke={bg.ring} strokeWidth="1.5" opacity="0.7" />
      <circle cx="188" cy="46" r="18" fill={bg.ring} opacity="0.32" />
      <circle cx="44" cy="186" r="12" fill={bg.ring} opacity="0.28" />
    </g>
  );
};
