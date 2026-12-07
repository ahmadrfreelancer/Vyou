import React, { useId } from 'react';
import { AvatarConfig } from './avatarOptions';
import { sanitizeAvatarConfig } from './avatarValidation';
import { BackgroundLayer } from './AvatarLayers/BackgroundLayer';
import { HairBackLayer } from './AvatarLayers/HairBackLayer';
import { BodyAndClothingLayer } from './AvatarLayers/BodyAndClothingLayer';
import { FaceAndEarsLayer } from './AvatarLayers/FaceAndEarsLayer';
import { FacialFeaturesLayer } from './AvatarLayers/FacialFeaturesLayer';
import { HairFrontLayer } from './AvatarLayers/HairFrontLayer';
import { AccessoryLayer } from './AvatarLayers/AccessoryLayer';

export interface AvatarRendererProps {
  config?: Partial<AvatarConfig> | null;
  size?: number;
  className?: string;
  alt?: string;
  roundedClassName?: string;
}

export const AvatarRenderer: React.FC<AvatarRendererProps> = ({
  config,
  size = 96,
  className = '',
  alt = 'vYou Digital Avatar',
  roundedClassName = 'rounded-2xl',
}) => {
  const uid = useId().replace(/:/g, '');
  const safe = sanitizeAvatarConfig(config);
  const clipId = `vyou-clip-${uid}`;

  return (
    <svg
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
        <HairBackLayer hairStyle={safe.hairStyle} hairColor={safe.hairColor} />
        <BodyAndClothingLayer
          skinTone={safe.skinTone}
          clothing={safe.clothing}
          clothingColor={safe.clothingColor}
        />
        <FaceAndEarsLayer faceShape={safe.faceShape} skinTone={safe.skinTone} />
        <FacialFeaturesLayer
          skinTone={safe.skinTone}
          eyes={safe.eyes}
          eyebrows={safe.eyebrows}
          nose={safe.nose}
          mouth={safe.mouth}
          facialHair={safe.facialHair}
          hairColor={safe.hairColor}
        />
        <HairFrontLayer hairStyle={safe.hairStyle} hairColor={safe.hairColor} accessory={safe.accessory} />
        <AccessoryLayer accessory={safe.accessory} />
      </g>
    </svg>
  );
};
