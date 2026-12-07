import React from 'react';
import { HAIR_COLORS, HairColorId, HairStyleId } from '../avatarOptions';

interface Props {
  hairStyle: HairStyleId;
  hairColor: HairColorId;
}

export const HairBackLayer: React.FC<Props> = ({ hairStyle, hairColor }) => {
  const palette = HAIR_COLORS.find((c) => c.id === hairColor) ?? HAIR_COLORS[1];

  switch (hairStyle) {
    case 'bun':
      return (
        <g>
          <circle cx="120" cy="42" r="24" fill={palette.fill} stroke="#17152F" strokeWidth="2.2" />
          <path
            d="M104 38 C112 28, 128 28, 136 38"
            fill="none"
            stroke={palette.highlight}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path d="M98 54 Q120 48 142 54" fill="none" stroke="#17152F" strokeWidth="2" />
        </g>
      );
    case 'longStraight':
      return (
        <g>
          <path
            d="M66 96 C62 132, 60 176, 66 210 L174 210 C180 176, 178 132, 174 96 C172 62, 148 44, 120 44 C92 44, 68 62, 66 96 Z"
            fill={palette.fill}
            stroke="#17152F"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M76 118 L74 198 M164 118 L166 198" stroke={palette.highlight} strokeWidth="2" strokeLinecap="round" opacity="0.6" />
        </g>
      );
    case 'longWavy':
      return (
        <g>
          <path
            d="M68 92 C58 118, 66 138, 58 162 C52 180, 62 198, 66 214 L174 214 C178 198, 188 180, 182 162 C174 138, 182 118, 172 92 C166 60, 146 44, 120 44 C94 44, 74 60, 68 92 Z"
            fill={palette.fill}
            stroke="#17152F"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M68 138 Q78 152 68 172 Q76 190 70 206"
            fill="none"
            stroke={palette.highlight}
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.65"
          />
          <path
            d="M172 138 Q162 152 172 172 Q164 190 170 206"
            fill="none"
            stroke={palette.highlight}
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.65"
          />
        </g>
      );
    case 'wavyMedium':
      return (
        <g>
          <path
            d="M67 92 C58 114, 64 134, 60 154 C58 168, 68 176, 76 176 L164 176 C172 176, 182 168, 180 154 C176 134, 182 114, 173 92 C168 62, 148 44, 120 44 C92 44, 72 62, 67 92 Z"
            fill={palette.fill}
            stroke="#17152F"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
        </g>
      );
    case 'curlyShort':
      return (
        <g>
          <circle cx="72" cy="96" r="14" fill={palette.fill} stroke="#17152F" strokeWidth="2.2" />
          <circle cx="168" cy="96" r="14" fill={palette.fill} stroke="#17152F" strokeWidth="2.2" />
          <circle cx="76" cy="76" r="15" fill={palette.fill} stroke="#17152F" strokeWidth="2.2" />
          <circle cx="164" cy="76" r="15" fill={palette.fill} stroke="#17152F" strokeWidth="2.2" />
        </g>
      );
    default:
      return (
        <path
          d="M72 96 C70 64, 92 44, 120 44 C148 44, 170 64, 168 96 L168 118 L72 118 Z"
          fill={palette.fill}
        />
      );
  }
};
