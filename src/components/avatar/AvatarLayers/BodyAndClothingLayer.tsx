import React from 'react';
import { CLOTHING_COLORS, ClothingColorId, ClothingId, SKIN_TONES, SkinToneId } from '../avatarOptions';

interface Props {
  skinTone: SkinToneId;
  clothing: ClothingId;
  clothingColor: ClothingColorId;
}

export const BodyAndClothingLayer: React.FC<Props> = ({ skinTone, clothing, clothingColor }) => {
  const skin = SKIN_TONES.find((s) => s.id === skinTone) ?? SKIN_TONES[2];
  const cloth = CLOTHING_COLORS.find((c) => c.id === clothingColor) ?? CLOTHING_COLORS[0];

  return (
    <g>
      {/* Neck */}
      <path
        d="M103 148 L103 184 L137 184 L137 148 Z"
        fill={skin.fill}
        stroke="#17152F"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Chin shadow on neck */}
      <path d="M104 152 Q120 172 136 152 L136 164 Q120 178 104 164 Z" fill={skin.shadow} opacity="0.65" />

      {/* Torso base */}
      <path
        d="M46 240 C48 196, 72 178, 102 175 L138 175 C168 178, 192 196, 194 240 Z"
        fill={cloth.primary}
        stroke="#17152F"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      {/* Outfit-specific SVG construction */}
      {clothing === 'classicTee' && (
        <g>
          {/* Skin chest triangle / crew neckline */}
          <path
            d="M96 175 Q120 198 144 175 L137 174 Q120 188 103 174 Z"
            fill={skin.fill}
            stroke="#17152F"
            strokeWidth="2"
          />
          <path
            d="M94 175 Q120 202 146 175"
            fill="none"
            stroke={cloth.secondary}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M72 190 L64 240 M168 190 L176 240"
            stroke={cloth.secondary}
            strokeWidth="2"
            opacity="0.7"
          />
        </g>
      )}

      {clothing === 'hoodie' && (
        <g>
          {/* Hood folds around neck */}
          <path
            d="M84 178 C88 164, 100 166, 120 172 C140 166, 152 164, 156 178 C146 196, 134 202, 120 202 C106 202, 94 196, 84 178 Z"
            fill={cloth.secondary}
            stroke="#17152F"
            strokeWidth="2.2"
          />
          {/* Drawstrings */}
          <path
            d="M110 198 L108 225 M130 198 L132 225"
            stroke={cloth.accent}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="108" cy="226" r="2.2" fill={cloth.accent} />
          <circle cx="132" cy="226" r="2.2" fill={cloth.accent} />
          {/* Kangaroo pocket top seam */}
          <path d="M88 240 L94 222 L146 222 L152 240" fill="none" stroke={cloth.secondary} strokeWidth="2.2" />
        </g>
      )}

      {clothing === 'crewneck' && (
        <g>
          {/* Ribbed wide collar */}
          <path
            d="M92 175 Q120 202 148 175 L142 172 Q120 190 98 172 Z"
            fill={cloth.secondary}
            stroke="#17152F"
            strokeWidth="2.2"
          />
          {/* V-stitch gusset */}
          <path
            d="M112 189 L120 202 L128 189 Z"
            fill={cloth.accent}
            opacity="0.28"
            stroke="#17152F"
            strokeWidth="1.6"
          />
          {/* Raglan seams */}
          <path d="M96 184 L62 238 M144 184 L178 238" stroke={cloth.secondary} strokeWidth="2.2" />
        </g>
      )}

      {clothing === 'blazer' && (
        <g>
          {/* Inner crisp shirt V */}
          <path d="M102 175 L120 226 L138 175 Z" fill="#FFFFFF" stroke="#17152F" strokeWidth="2" />
          {/* Tailored jacket lapels */}
          <path
            d="M102 175 L88 190 L98 202 L92 210 L118 240 L102 175 Z"
            fill={cloth.secondary}
            stroke="#17152F"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M138 175 L152 190 L142 202 L148 210 L122 240 L138 175 Z"
            fill={cloth.secondary}
            stroke="#17152F"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Pocket square hint */}
          <path d="M148 216 L166 216 L164 210 L150 212 Z" fill={cloth.accent} stroke="#17152F" strokeWidth="1.4" />
        </g>
      )}

      {clothing === 'collaredShirt' && (
        <g>
          {/* Center placket */}
          <rect x="115" y="182" width="10" height="58" fill={cloth.secondary} opacity="0.45" />
          <path d="M115 182 L115 240 M125 182 L125 240" stroke="#17152F" strokeWidth="1.5" opacity="0.55" />
          {/* Crisp pointed collar */}
          <path
            d="M101 174 L94 196 L116 188 Z"
            fill={cloth.accent}
            stroke="#17152F"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M139 174 L146 196 L124 188 Z"
            fill={cloth.accent}
            stroke="#17152F"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="120" cy="202" r="2.2" fill="#FFFFFF" stroke="#17152F" strokeWidth="1.2" />
          <circle cx="120" cy="222" r="2.2" fill="#FFFFFF" stroke="#17152F" strokeWidth="1.2" />
        </g>
      )}

      {clothing === 'poloShirt' && (
        <g>
          {/* Soft fold collar */}
          <path
            d="M99 174 L92 190 L114 186 Z"
            fill={cloth.secondary}
            stroke="#17152F"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M141 174 L148 190 L126 186 Z"
            fill={cloth.secondary}
            stroke="#17152F"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Short placket */}
          <rect x="115" y="185" width="10" height="28" rx="2" fill={cloth.accent} stroke="#17152F" strokeWidth="1.6" />
          <circle cx="120" cy="195" r="1.8" fill={cloth.secondary} />
          <circle cx="120" cy="205" r="1.8" fill={cloth.secondary} />
        </g>
      )}

      {clothing === 'cardigan' && (
        <g>
          {/* Inner tee */}
          <path d="M102 175 L108 240 L132 240 L138 175 Z" fill="#FFFFFF" stroke="#17152F" strokeWidth="1.8" />
          {/* Cardigan placket trim */}
          <path
            d="M100 175 L106 240 M140 175 L134 240"
            stroke={cloth.secondary}
            strokeWidth="7"
            strokeLinecap="round"
          />
          <circle cx="106" cy="208" r="2.5" fill={cloth.accent} stroke="#17152F" strokeWidth="1.4" />
          <circle cx="107" cy="226" r="2.5" fill={cloth.accent} stroke="#17152F" strokeWidth="1.4" />
        </g>
      )}

      {clothing === 'denimJacket' && (
        <g>
          {/* Inner white tee */}
          <path d="M103 175 L108 240 L132 240 L137 175 Z" fill="#F8F9FC" stroke="#17152F" strokeWidth="1.8" />
          {/* Structured denim collar */}
          <path d="M98 174 L84 192 L106 190 Z" fill={cloth.secondary} stroke="#17152F" strokeWidth="2" />
          <path d="M142 174 L156 192 L134 190 Z" fill={cloth.secondary} stroke="#17152F" strokeWidth="2" />
          {/* Chest flap pockets & topstitching */}
          <rect x="74" y="206" width="24" height="22" rx="2" fill={cloth.secondary} stroke="#17152F" strokeWidth="1.8" />
          <rect x="142" y="206" width="24" height="22" rx="2" fill={cloth.secondary} stroke="#17152F" strokeWidth="1.8" />
          <path d="M74 214 L98 214 M142 214 L166 214" stroke={cloth.accent} strokeWidth="1.5" strokeDasharray="3 2" />
          <circle cx="86" cy="212" r="2" fill="#E9A23B" />
          <circle cx="154" cy="212" r="2" fill="#E9A23B" />
        </g>
      )}

      {clothing === 'casualSweater' && (
        <g>
          {/* Cozy mock ribbed neck */}
          <path
            d="M97 170 C97 186, 143 186, 143 170 L141 180 C134 192, 106 192, 99 180 Z"
            fill={cloth.secondary}
            stroke="#17152F"
            strokeWidth="2.2"
          />
          {/* Knit cable texture lines */}
          <path
            d="M84 196 Q88 216 84 238 M156 196 Q152 216 156 238 M120 192 L120 238"
            fill="none"
            stroke={cloth.accent}
            strokeWidth="2"
            strokeDasharray="4 4"
            opacity="0.55"
          />
        </g>
      )}

      {clothing === 'zipHoodie' && (
        <g>
          {/* Open inner tee */}
          <path d="M104 175 L114 218 L126 218 L136 175 Z" fill="#FFFFFF" stroke="#17152F" strokeWidth="1.8" />
          {/* Hood collar */}
          <path
            d="M86 178 L104 174 L114 218 L92 198 Z"
            fill={cloth.secondary}
            stroke="#17152F"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M154 178 L136 174 L126 218 L148 198 Z"
            fill={cloth.secondary}
            stroke="#17152F"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Metallic zipper track */}
          <line x1="120" y1="212" x2="120" y2="240" stroke="#CBD5E1" strokeWidth="3.2" />
          <line x1="120" y1="212" x2="120" y2="240" stroke="#17152F" strokeWidth="1" strokeDasharray="2 2" />
          <rect x="117" y="210" width="6" height="8" rx="1.5" fill="#E2E8F0" stroke="#17152F" strokeWidth="1.4" />
        </g>
      )}
    </g>
  );
};
