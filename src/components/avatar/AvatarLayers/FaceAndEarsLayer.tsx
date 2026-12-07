import React from 'react';
import { FaceShapeId, SKIN_TONES, SkinToneId } from '../avatarOptions';

interface Props {
  faceShape: FaceShapeId;
  skinTone: SkinToneId;
}

const FACE_PATHS: Record<FaceShapeId, string> = {
  round:
    'M73 108 C73 74, 93 58, 120 58 C147 58, 167 74, 167 108 C167 142, 146 161, 120 161 C94 161, 73 142, 73 108 Z',
  oval:
    'M76 106 C76 72, 95 56, 120 56 C145 56, 164 72, 164 106 C164 140, 143 164, 120 164 C97 164, 76 140, 76 106 Z',
  square:
    'M76 102 C76 70, 93 58, 120 58 C147 58, 164 70, 164 102 L163 138 C162 152, 146 160, 120 160 C94 160, 78 152, 77 138 Z',
  heart:
    'M74 100 C74 70, 94 57, 120 57 C146 57, 166 70, 166 100 C166 124, 146 146, 128 160 C123 163, 117 163, 112 160 C94 146, 74 124, 74 100 Z',
  diamond:
    'M80 92 C86 68, 101 56, 120 56 C139 56, 154 68, 160 92 L166 112 C166 124, 146 150, 128 161 C123 164, 117 164, 112 161 C94 150, 74 124, 74 112 Z',
  oblong:
    'M79 102 C79 68, 96 54, 120 54 C144 54, 161 68, 161 102 L160 132 C158 154, 140 167, 120 167 C100 167, 82 154, 80 132 Z',
  softSquare:
    'M75 104 C75 70, 94 57, 120 57 C146 57, 165 70, 165 104 C165 132, 157 156, 134 161 C124 163, 116 163, 106 161 C83 156, 75 132, 75 104 Z',
};

export const FaceAndEarsLayer: React.FC<Props> = ({ faceShape, skinTone }) => {
  const skin = SKIN_TONES.find((s) => s.id === skinTone) ?? SKIN_TONES[2];
  const facePath = FACE_PATHS[faceShape] ?? FACE_PATHS.oval;

  return (
    <g>
      {/* Left Ear */}
      <path
        d="M77 104 C66 102, 65 126, 77 125"
        fill={skin.fill}
        stroke="#17152F"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path d="M74 110 C70 112, 71 119, 75 119" fill="none" stroke={skin.shadow} strokeWidth="2" strokeLinecap="round" />

      {/* Right Ear */}
      <path
        d="M163 104 C174 102, 175 126, 163 125"
        fill={skin.fill}
        stroke="#17152F"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path d="M166 110 C170 112, 169 119, 165 119" fill="none" stroke={skin.shadow} strokeWidth="2" strokeLinecap="round" />

      {/* Head / Face contour */}
      <path d={facePath} fill={skin.fill} stroke="#17152F" strokeWidth="2.4" strokeLinejoin="round" />

      {/* Subtle warm cheek blush */}
      <ellipse cx="91" cy="123" rx="7" ry="4" fill={skin.blush} opacity="0.28" />
      <ellipse cx="149" cy="123" rx="7" ry="4" fill={skin.blush} opacity="0.28" />
    </g>
  );
};
