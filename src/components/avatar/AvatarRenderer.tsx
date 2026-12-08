import React, { useEffect, useId, useRef, useState } from 'react';
import {
  AvatarConfig,
  CLOTHING_COLORS,
  SKIN_TONES,
} from './avatarOptions';
import { sanitizeAvatarConfig } from './avatarValidation';
import { BackgroundLayer } from './AvatarLayers/BackgroundLayer';
import { HairBackLayer } from './AvatarLayers/HairBackLayer';
import { BodyAndClothingLayer } from './AvatarLayers/BodyAndClothingLayer';
import { FaceAndEarsLayer } from './AvatarLayers/FaceAndEarsLayer';
import { FacialFeaturesLayer } from './AvatarLayers/FacialFeaturesLayer';
import { HairFrontLayer } from './AvatarLayers/HairFrontLayer';
import { AccessoryLayer } from './AvatarLayers/AccessoryLayer';

export type AvatarMood = 'idle' | 'wave' | 'shy' | 'celebrate';

export interface AvatarRendererProps {
  config?: Partial<AvatarConfig> | null;
  size?: number;
  className?: string;
  alt?: string;
  roundedClassName?: string;
  interactive?: boolean;
  mood?: AvatarMood;
}

export const AvatarRenderer: React.FC<AvatarRendererProps> = ({
  config,
  size = 96,
  className = '',
  alt = 'vYou Digital Avatar',
  roundedClassName = 'rounded-2xl',
  interactive = false,
  mood = 'idle',
}) => {
  const uid = useId().replace(/:/g, '');
  const svgRef = useRef<SVGSVGElement | null>(null);
  const safe = sanitizeAvatarConfig(config);
  const clipId = `vyou-clip-${uid}`;
  const skin = SKIN_TONES.find((s) => s.id === safe.skinTone) ?? SKIN_TONES[2];
  const cloth = CLOTHING_COLORS.find((c) => c.id === safe.clothingColor) ?? CLOTHING_COLORS[0];

  const [gaze, setGaze] = useState({ x: 0, y: 0 });
  const [headTilt, setHeadTilt] = useState(0);
  const [blinking, setBlinking] = useState(false);

  useEffect(() => {
    if (!interactive && mood === 'idle') return;
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const blinkTimer = window.setInterval(() => {
      setBlinking(true);
      window.setTimeout(() => setBlinking(false), 140);
    }, 4200);

    return () => window.clearInterval(blinkTimer);
  }, [interactive, mood]);

  useEffect(() => {
    if (!interactive || typeof window === 'undefined') {
      setGaze({ x: 0, y: 0 });
      setHeadTilt(0);
      return;
    }
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const handleMove = (e: MouseEvent) => {
      const el = svgRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / Math.max(rect.width * 2.2, 240);
      const dy = (e.clientY - cy) / Math.max(rect.height * 2.2, 240);
      const clampedX = Math.max(-1, Math.min(1, dx));
      const clampedY = Math.max(-1, Math.min(1, dy));
      setGaze({ x: clampedX * 2.4, y: clampedY * 1.8 });
      setHeadTilt(clampedX * 2.6);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, [interactive]);

  const headTransform =
    mood === 'wave'
      ? `rotate(${(headTilt - 1.5).toFixed(2)} 120 155)`
      : interactive
      ? `rotate(${headTilt.toFixed(2)} 120 155)`
      : undefined;

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 240 240"
      width={size}
      height={size}
      role="img"
      aria-label={alt}
      className={`shrink-0 select-none overflow-hidden ${roundedClassName} ${className}`}
    >
      <defs>
        <clipPath id={clipId}>
          <rect width="240" height="240" rx="28" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <BackgroundLayer background={safe.background} uid={uid} />
        <g transform={headTransform} style={{ transition: 'transform 160ms ease-out' }}>
          <HairBackLayer hairStyle={safe.hairStyle} hairColor={safe.hairColor} />
        </g>

        <BodyAndClothingLayer
          skinTone={safe.skinTone}
          clothing={safe.clothing}
          clothingColor={safe.clothingColor}
        />

        <g transform={headTransform} style={{ transition: 'transform 160ms ease-out' }}>
          <FaceAndEarsLayer faceShape={safe.faceShape} skinTone={safe.skinTone} />
          <FacialFeaturesLayer
            skinTone={safe.skinTone}
            eyes={safe.eyes}
            eyebrows={safe.eyebrows}
            nose={safe.nose}
            mouth={safe.mouth}
            facialHair={safe.facialHair}
            hairColor={safe.hairColor}
            gaze={gaze}
            blinking={blinking}
          />
          <HairFrontLayer hairStyle={safe.hairStyle} hairColor={safe.hairColor} accessory={safe.accessory} />
          <AccessoryLayer accessory={safe.accessory} />
        </g>

        {/* Interactive Mood Overlays */}
        {mood === 'wave' && (
          <g className="vyou-avatar-wave" style={{ transformOrigin: '188px 228px' }}>
            {/* Sleeve / forearm waving */}
            <path
              d="M174 238 L188 186 C192 178, 205 182, 202 192 L192 238 Z"
              fill={cloth.primary}
              stroke="#17152F"
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            {/* Friendly waving hand */}
            <g transform="translate(196, 174) rotate(12)">
              <rect x="-10" y="-12" width="20" height="22" rx="9" fill={skin.fill} stroke="#17152F" strokeWidth="2.2" />
              <rect x="-12" y="-3" width="6" height="11" rx="3" fill={skin.fill} stroke="#17152F" strokeWidth="1.9" transform="rotate(-24 -9 2)" />
              <path d="M-4 -11 L-4 -18 M2 -12 L2 -19 M7 -10 L8 -17" stroke={skin.shadow} strokeWidth="1.6" strokeLinecap="round" />
            </g>
          </g>
        )}

        {mood === 'shy' && (
          <g className="vyou-avatar-shy">
            {/* Playful hands raised over eyes while password is focused */}
            <g transform="translate(0, 0)">
              <path
                d="M78 238 L86 122 C88 112, 108 112, 110 124 L106 238 Z"
                fill={skin.fill}
                stroke="#17152F"
                strokeWidth="2.2"
              />
              <rect x="82" y="96" width="30" height="26" rx="11" fill={skin.fill} stroke="#17152F" strokeWidth="2.2" />
              <path d="M90 98 L90 108 M98 98 L98 108 M105 99 L105 108" stroke={skin.shadow} strokeWidth="1.7" strokeLinecap="round" />

              <path
                d="M162 238 L154 122 C152 112, 132 112, 130 124 L134 238 Z"
                fill={skin.fill}
                stroke="#17152F"
                strokeWidth="2.2"
              />
              <rect x="128" y="96" width="30" height="26" rx="11" fill={skin.fill} stroke="#17152F" strokeWidth="2.2" />
              <path d="M135 99 L135 108 M142 98 L142 108 M150 98 L150 108" stroke={skin.shadow} strokeWidth="1.7" strokeLinecap="round" />
            </g>
          </g>
        )}

        {mood === 'celebrate' && (
          <g className="vyou-avatar-sparkle">
            <path
              d="M36 52 L40 62 L50 66 L40 70 L36 80 L32 70 L22 66 L32 62 Z"
              fill="#5B4DF0"
              opacity="0.88"
            />
            <path
              d="M204 42 L207 49 L214 52 L207 55 L204 62 L201 55 L194 52 L201 49 Z"
              fill="#159B72"
              opacity="0.9"
            />
            <circle cx="52" cy="184" r="5" fill="#F59E0B" opacity="0.85" />
          </g>
        )}
      </g>
    </svg>
  );
};
