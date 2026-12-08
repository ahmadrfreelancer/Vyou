import {
  ACCESSORY_STYLES,
  AvatarConfig,
  BACKGROUND_STYLES,
  CLOTHING_COLORS,
  CLOTHING_STYLES,
  DEFAULT_AVATAR_CONFIG,
  EYEBROW_STYLES,
  EYE_STYLES,
  FACE_SHAPES,
  FACIAL_HAIR_STYLES,
  HAIR_COLORS,
  HAIR_STYLES,
  MOUTH_STYLES,
  NOSE_STYLES,
  SKIN_TONES,
} from './avatarOptions.js';

const isValidOption = <T extends readonly { id: string }[]>(list: T, value: unknown): value is T[number]['id'] =>
  typeof value === 'string' && list.some((item) => item.id === value);

/**
 * Safely normalizes any partial or untrusted avatar configuration into a
 * guaranteed valid AvatarConfig with zero arbitrary SVG or invalid option IDs.
 */
export function sanitizeAvatarConfig(input: unknown): AvatarConfig {
  if (!input || typeof input !== 'object') {
    return { ...DEFAULT_AVATAR_CONFIG };
  }

  const raw = input as Record<string, unknown>;

  return {
    version: 1,
    faceShape: isValidOption(FACE_SHAPES, raw.faceShape) ? raw.faceShape : DEFAULT_AVATAR_CONFIG.faceShape,
    skinTone: isValidOption(SKIN_TONES, raw.skinTone) ? raw.skinTone : DEFAULT_AVATAR_CONFIG.skinTone,
    eyes: isValidOption(EYE_STYLES, raw.eyes) ? raw.eyes : DEFAULT_AVATAR_CONFIG.eyes,
    eyebrows: isValidOption(EYEBROW_STYLES, raw.eyebrows) ? raw.eyebrows : DEFAULT_AVATAR_CONFIG.eyebrows,
    nose: isValidOption(NOSE_STYLES, raw.nose) ? raw.nose : DEFAULT_AVATAR_CONFIG.nose,
    mouth: isValidOption(MOUTH_STYLES, raw.mouth) ? raw.mouth : DEFAULT_AVATAR_CONFIG.mouth,
    hairStyle: isValidOption(HAIR_STYLES, raw.hairStyle) ? raw.hairStyle : DEFAULT_AVATAR_CONFIG.hairStyle,
    hairColor: isValidOption(HAIR_COLORS, raw.hairColor) ? raw.hairColor : DEFAULT_AVATAR_CONFIG.hairColor,
    facialHair: isValidOption(FACIAL_HAIR_STYLES, raw.facialHair) ? raw.facialHair : DEFAULT_AVATAR_CONFIG.facialHair,
    clothing: isValidOption(CLOTHING_STYLES, raw.clothing) ? raw.clothing : DEFAULT_AVATAR_CONFIG.clothing,
    clothingColor: isValidOption(CLOTHING_COLORS, raw.clothingColor)
      ? raw.clothingColor
      : DEFAULT_AVATAR_CONFIG.clothingColor,
    accessory: isValidOption(ACCESSORY_STYLES, raw.accessory) ? raw.accessory : DEFAULT_AVATAR_CONFIG.accessory,
    background: isValidOption(BACKGROUND_STYLES, raw.background) ? raw.background : DEFAULT_AVATAR_CONFIG.background,
  };
}

export function validateAvatarConfigStrict(input: unknown): { valid: boolean; errors: string[]; config: AvatarConfig } {
  const errors: string[] = [];
  if (!input || typeof input !== 'object') {
    return { valid: false, errors: ['Avatar configuration must be an object'], config: { ...DEFAULT_AVATAR_CONFIG } };
  }
  const raw = input as Record<string, unknown>;
  const checks: [string, readonly { id: string }[], unknown][] = [
    ['faceShape', FACE_SHAPES, raw.faceShape],
    ['skinTone', SKIN_TONES, raw.skinTone],
    ['eyes', EYE_STYLES, raw.eyes],
    ['eyebrows', EYEBROW_STYLES, raw.eyebrows],
    ['nose', NOSE_STYLES, raw.nose],
    ['mouth', MOUTH_STYLES, raw.mouth],
    ['hairStyle', HAIR_STYLES, raw.hairStyle],
    ['hairColor', HAIR_COLORS, raw.hairColor],
    ['facialHair', FACIAL_HAIR_STYLES, raw.facialHair],
    ['clothing', CLOTHING_STYLES, raw.clothing],
    ['clothingColor', CLOTHING_COLORS, raw.clothingColor],
    ['accessory', ACCESSORY_STYLES, raw.accessory],
    ['background', BACKGROUND_STYLES, raw.background],
  ];

  for (const [field, list, val] of checks) {
    if (!isValidOption(list, val)) {
      errors.push(`Invalid or missing ${field}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    config: sanitizeAvatarConfig(input),
  };
}

function pickRandom<T extends readonly { id: string }[]>(list: T): T[number]['id'] {
  return list[Math.floor(Math.random() * list.length)].id;
}

export function randomizeAvatarConfig(): AvatarConfig {
  return {
    version: 1,
    faceShape: pickRandom(FACE_SHAPES),
    skinTone: pickRandom(SKIN_TONES),
    eyes: pickRandom(EYE_STYLES),
    eyebrows: pickRandom(EYEBROW_STYLES),
    nose: pickRandom(NOSE_STYLES),
    mouth: pickRandom(MOUTH_STYLES),
    hairStyle: pickRandom(HAIR_STYLES),
    hairColor: pickRandom(HAIR_COLORS),
    facialHair: Math.random() > 0.55 ? pickRandom(FACIAL_HAIR_STYLES) : 'cleanShaven',
    clothing: pickRandom(CLOTHING_STYLES),
    clothingColor: pickRandom(CLOTHING_COLORS),
    accessory: Math.random() > 0.45 ? pickRandom(ACCESSORY_STYLES) : 'none',
    background: pickRandom(BACKGROUND_STYLES),
  };
}
