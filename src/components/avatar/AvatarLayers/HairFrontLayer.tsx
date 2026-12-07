import React from 'react';
import { AccessoryId, HAIR_COLORS, HairColorId, HairStyleId } from '../avatarOptions';

interface Props {
  hairStyle: HairStyleId;
  hairColor: HairColorId;
  accessory: AccessoryId;
}

export const HairFrontLayer: React.FC<Props> = ({ hairStyle, hairColor, accessory }) => {
  const palette = HAIR_COLORS.find((c) => c.id === hairColor) ?? HAIR_COLORS[1];

  // If wearing cap, render neat hair fringe under cap brim so there is zero clipping
  if (accessory === 'cap') {
    return (
      <path
        d="M75 96 C75 78, 92 70, 120 70 C148 70, 165 78, 165 96 C158 86, 146 80, 120 80 C94 80, 82 86, 75 96 Z"
        fill={palette.fill}
        stroke="#17152F"
        strokeWidth="2"
      />
    );
  }

  switch (hairStyle) {
    case 'shortClassic':
      return (
        <g>
          <path
            d="M73 102 C72 64, 94 46, 120 46 C146 46, 168 64, 167 102 C164 82, 152 72, 134 72 C118 72, 102 74, 88 82 C80 86, 76 94, 73 102 Z"
            fill={palette.fill}
            stroke="#17152F"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <path d="M94 58 Q118 52 142 58" fill="none" stroke={palette.highlight} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
    case 'sidePart':
      return (
        <g>
          <path
            d="M73 102 C72 62, 92 44, 122 44 C150 44, 168 64, 167 102 C164 84, 150 72, 126 70 C110 68, 96 78, 82 84 C77 88, 75 96, 73 102 Z"
            fill={palette.fill}
            stroke="#17152F"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <path d="M102 52 Q128 52 148 64" fill="none" stroke={palette.highlight} strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );
    case 'modernFade':
      return (
        <g>
          <path
            d="M76 98 C76 80, 82 68, 86 58 C96 42, 144 42, 154 58 C158 68, 164 80, 164 98 C160 82, 148 74, 120 74 C92 74, 80 82, 76 98 Z"
            fill={palette.fill}
            stroke="#17152F"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <path d="M96 54 L144 54" stroke={palette.highlight} strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );
    case 'curlyShort':
      return (
        <g>
          <path
            d="M74 96 C72 72, 86 50, 120 48 C154 50, 168 72, 166 96 C158 84, 148 76, 134 78 C126 72, 114 72, 106 78 C92 76, 82 84, 74 96 Z"
            fill={palette.fill}
            stroke="#17152F"
            strokeWidth="2.3"
          />
          <circle cx="95" cy="60" r="10" fill={palette.fill} stroke="#17152F" strokeWidth="2" />
          <circle cx="120" cy="54" r="11" fill={palette.fill} stroke="#17152F" strokeWidth="2" />
          <circle cx="145" cy="60" r="10" fill={palette.fill} stroke="#17152F" strokeWidth="2" />
        </g>
      );
    case 'wavyMedium':
      return (
        <g>
          <path
            d="M72 104 C72 64, 92 46, 120 46 C148 46, 168 64, 168 104 C162 82, 144 68, 120 70 C96 68, 78 82, 72 104 Z"
            fill={palette.fill}
            stroke="#17152F"
            strokeWidth="2.3"
          />
          <path d="M92 60 Q108 54 120 62 Q134 54 148 60" fill="none" stroke={palette.highlight} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
    case 'longStraight':
      return (
        <g>
          <path
            d="M72 106 C72 64, 92 46, 120 46 C148 46, 168 64, 168 106 C160 80, 144 68, 122 66 C100 68, 80 80, 72 106 Z"
            fill={palette.fill}
            stroke="#17152F"
            strokeWidth="2.3"
          />
          <line x1="120" y1="48" x2="120" y2="66" stroke="#17152F" strokeWidth="1.8" />
        </g>
      );
    case 'longWavy':
      return (
        <g>
          <path
            d="M72 106 C72 64, 92 46, 120 46 C148 46, 168 64, 168 106 C158 80, 140 70, 120 72 C100 70, 82 80, 72 106 Z"
            fill={palette.fill}
            stroke="#17152F"
            strokeWidth="2.3"
          />
          <path d="M90 62 Q120 52 150 62" fill="none" stroke={palette.highlight} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
    case 'bun':
      return (
        <g>
          <path
            d="M74 102 C74 66, 94 48, 120 48 C146 48, 166 66, 166 102 C160 82, 144 70, 120 70 C96 70, 80 82, 74 102 Z"
            fill={palette.fill}
            stroke="#17152F"
            strokeWidth="2.3"
          />
          <path d="M92 64 Q120 56 148 64" fill="none" stroke={palette.highlight} strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case 'texturedCrop':
      return (
        <g>
          <path
            d="M74 100 C74 66, 94 48, 120 48 C146 48, 166 66, 166 100 C158 86, 150 80, 140 84 L132 76 L120 84 L108 76 L100 84 C90 80, 82 86, 74 100 Z"
            fill={palette.fill}
            stroke="#17152F"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <path d="M98 62 L114 56 M126 56 L142 62" stroke={palette.highlight} strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case 'sweptBack':
      return (
        <g>
          <path
            d="M74 102 C72 64, 92 42, 120 42 C148 42, 168 64, 166 102 C162 80, 148 66, 120 66 C92 66, 78 80, 74 102 Z"
            fill={palette.fill}
            stroke="#17152F"
            strokeWidth="2.3"
          />
          <path
            d="M94 58 Q120 48 146 58 M98 66 Q120 58 142 66"
            fill="none"
            stroke={palette.highlight}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      );
  }
};
