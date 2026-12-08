import React from 'react';
import {
  EyebrowStyleId,
  EyeStyleId,
  FacialHairId,
  HAIR_COLORS,
  HairColorId,
  MouthStyleId,
  NoseStyleId,
  SKIN_TONES,
  SkinToneId,
} from '../avatarOptions';

interface Props {
  skinTone: SkinToneId;
  eyes: EyeStyleId;
  eyebrows: EyebrowStyleId;
  nose: NoseStyleId;
  mouth: MouthStyleId;
  facialHair: FacialHairId;
  hairColor: HairColorId;
  gaze?: { x: number; y: number };
  blinking?: boolean;
}

export const FacialFeaturesLayer: React.FC<Props> = ({
  skinTone,
  eyes,
  eyebrows,
  nose,
  mouth,
  facialHair,
  hairColor,
  gaze = { x: 0, y: 0 },
  blinking = false,
}) => {
  const skin = SKIN_TONES.find((s) => s.id === skinTone) ?? SKIN_TONES[2];
  const hair = HAIR_COLORS.find((c) => c.id === hairColor) ?? HAIR_COLORS[1];
  const gx = Math.max(-2.6, Math.min(2.6, gaze.x));
  const gy = Math.max(-2.0, Math.min(2.0, gaze.y));

  return (
    <g>
      {/* EYES — centered at (100, 108) and (140, 108) */}
      {blinking ? (
        <g>
          <path d="M93 109 Q100 113 107 109" fill="none" stroke="#17152F" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M133 109 Q140 113 147 109" fill="none" stroke="#17152F" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      ) : (
        <>
          {eyes === 'friendly' && (
            <g transform={`translate(${gx}, ${gy})`}>
              <circle cx="100" cy="108" r="5" fill="#17152F" />
              <circle cx="140" cy="108" r="5" fill="#17152F" />
              <circle cx="101.8" cy="106.2" r="1.7" fill="#FFFFFF" />
              <circle cx="141.8" cy="106.2" r="1.7" fill="#FFFFFF" />
            </g>
          )}
          {eyes === 'focused' && (
            <g>
              <ellipse cx="100" cy="109" rx="6.2" ry="3.8" fill="#FFFFFF" stroke="#17152F" strokeWidth="1.8" />
              <ellipse cx="140" cy="109" rx="6.2" ry="3.8" fill="#FFFFFF" stroke="#17152F" strokeWidth="1.8" />
              <g transform={`translate(${gx * 0.7}, ${gy * 0.55})`}>
                <circle cx="100" cy="109" r="2.9" fill="#17152F" />
                <circle cx="140" cy="109" r="2.9" fill="#17152F" />
                <circle cx="101" cy="107.8" r="1" fill="#FFFFFF" />
                <circle cx="141" cy="107.8" r="1" fill="#FFFFFF" />
              </g>
            </g>
          )}
          {eyes === 'almond' && (
            <g>
              <path d="M93 109 Q100 102 107 109 Q100 115 93 109 Z" fill="#FFFFFF" stroke="#17152F" strokeWidth="1.8" />
              <path d="M133 109 Q140 102 147 109 Q140 115 133 109 Z" fill="#FFFFFF" stroke="#17152F" strokeWidth="1.8" />
              <g transform={`translate(${gx * 0.75}, ${gy * 0.65})`}>
                <circle cx="100" cy="109" r="3.2" fill="#17152F" />
                <circle cx="140" cy="109" r="3.2" fill="#17152F" />
                <circle cx="101.2" cy="107.7" r="1.1" fill="#FFFFFF" />
                <circle cx="141.2" cy="107.7" r="1.1" fill="#FFFFFF" />
              </g>
            </g>
          )}
          {eyes === 'wide' && (
            <g>
              <circle cx="100" cy="108" r="6.5" fill="#FFFFFF" stroke="#17152F" strokeWidth="1.8" />
              <circle cx="140" cy="108" r="6.5" fill="#FFFFFF" stroke="#17152F" strokeWidth="1.8" />
              <g transform={`translate(${gx * 0.85}, ${gy * 0.85})`}>
                <circle cx="100" cy="108" r="3.8" fill="#17152F" />
                <circle cx="140" cy="108" r="3.8" fill="#17152F" />
                <circle cx="101.5" cy="106.5" r="1.4" fill="#FFFFFF" />
                <circle cx="141.5" cy="106.5" r="1.4" fill="#FFFFFF" />
              </g>
            </g>
          )}
          {eyes === 'relaxed' && (
            <g>
              <path d="M94 109 Q100 104 106 109" fill="none" stroke="#17152F" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M134 109 Q140 104 146 109" fill="none" stroke="#17152F" strokeWidth="2.4" strokeLinecap="round" />
              <g transform={`translate(${gx * 0.6}, ${gy * 0.4})`}>
                <circle cx="100" cy="110" r="2.2" fill="#17152F" />
                <circle cx="140" cy="110" r="2.2" fill="#17152F" />
              </g>
            </g>
          )}
        </>
      )}

      {/* EYEBROWS — anchored at Y=95 */}
      {eyebrows === 'natural' && (
        <g fill="none" stroke={hair.fill} strokeWidth="3.2" strokeLinecap="round">
          <path d="M91 96 Q100 92 109 95" />
          <path d="M131 95 Q140 92 149 96" />
        </g>
      )}
      {eyebrows === 'arched' && (
        <g fill="none" stroke={hair.fill} strokeWidth="2.8" strokeLinecap="round">
          <path d="M91 97 Q100 89 109 95" />
          <path d="M131 95 Q140 89 149 97" />
        </g>
      )}
      {eyebrows === 'bold' && (
        <g fill="none" stroke={hair.fill} strokeWidth="4.6" strokeLinecap="round">
          <path d="M90 95 Q100 91 109 94" />
          <path d="M131 94 Q140 91 150 95" />
        </g>
      )}
      {eyebrows === 'straight' && (
        <g fill="none" stroke={hair.fill} strokeWidth="3.2" strokeLinecap="round">
          <path d="M91 95 L109 95" />
          <path d="M131 95 L149 95" />
        </g>
      )}

      {/* NOSE — centered at (120, 120) */}
      {nose === 'small' && (
        <path d="M117 121 Q120 124 123 121" fill="none" stroke={skin.shadow} strokeWidth="2.2" strokeLinecap="round" />
      )}
      {nose === 'classic' && (
        <path
          d="M120 110 L118 122 Q120 125 124 122"
          fill="none"
          stroke={skin.shadow}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {nose === 'sculpted' && (
        <path
          d="M120 107 L116 121 L123 123"
          fill="none"
          stroke={skin.shadow}
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {nose === 'button' && (
        <ellipse cx="120" cy="121" rx="4.2" ry="2.8" fill={skin.shadow} opacity="0.7" />
      )}

      {/* FACIAL HAIR (under mouth/jaw so mouth reads cleanly) */}
      {facialHair === 'lightStubble' && (
        <path
          d="M84 126 C84 148, 100 160, 120 160 C140 160, 156 148, 156 126 C152 138, 138 148, 120 148 C102 148, 88 138, 84 126 Z"
          fill={hair.fill}
          opacity="0.2"
        />
      )}
      {facialHair === 'shortBeard' && (
        <path
          d="M82 122 C82 149, 98 164, 120 164 C142 164, 158 149, 158 122 C154 134, 140 145, 120 145 C100 145, 86 134, 82 122 Z"
          fill={hair.fill}
          stroke="#17152F"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      )}
      {facialHair === 'fullBeard' && (
        <path
          d="M78 118 C76 152, 95 174, 120 174 C145 174, 164 152, 162 118 C156 132, 140 142, 120 142 C100 142, 84 132, 78 118 Z"
          fill={hair.fill}
          stroke="#17152F"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}

      {/* MOUTH — centered at (120, 137) */}
      {mouth === 'friendlySmile' && (
        <path d="M108 135 Q120 145 132 135" fill="none" stroke="#17152F" strokeWidth="2.5" strokeLinecap="round" />
      )}
      {mouth === 'neutral' && (
        <path d="M111 137 L129 137" fill="none" stroke="#17152F" strokeWidth="2.4" strokeLinecap="round" />
      )}
      {mouth === 'confidentSmile' && (
        <path
          d="M106 134 Q120 146 134 133 Q120 137 106 134 Z"
          fill="#FFFFFF"
          stroke="#17152F"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}
      {mouth === 'laughing' && (
        <g>
          <path
            d="M106 133 Q120 149 134 133 Z"
            fill="#9F2D49"
            stroke="#17152F"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M109 134 L131 134" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {mouth === 'subtleSmile' && (
        <path d="M110 137 Q121 141 131 135" fill="none" stroke="#17152F" strokeWidth="2.3" strokeLinecap="round" />
      )}

      {/* Mustache renders just above upper lip */}
      {(facialHair === 'mustache' || facialHair === 'fullBeard') && (
        <path
          d="M105 131 Q113 125 120 129 Q127 125 135 131 Q127 134 120 131 Q113 134 105 131 Z"
          fill={hair.fill}
          stroke="#17152F"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      )}
    </g>
  );
};
