import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACCESSORY_STYLES,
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
import { sanitizeAvatarConfig, validateAvatarConfigStrict, randomizeAvatarConfig } from './avatarValidation.js';
import { AVATAR_PRESETS } from './avatarPresets.js';

test('avatar library meets required option counts', () => {
  assert.equal(FACE_SHAPES.length, 7);
  assert.equal(SKIN_TONES.length, 6);
  assert.equal(HAIR_STYLES.length, 10);
  assert.equal(HAIR_COLORS.length, 5);
  assert.equal(CLOTHING_STYLES.length, 10);
  assert.equal(EYE_STYLES.length, 5);
  assert.equal(EYEBROW_STYLES.length, 4);
  assert.equal(NOSE_STYLES.length, 4);
  assert.equal(MOUTH_STYLES.length, 5);
  assert.equal(FACIAL_HAIR_STYLES.length, 5);
  assert.ok(ACCESSORY_STYLES.length >= 7);
  assert.ok(BACKGROUND_STYLES.length >= 6);
  assert.ok(CLOTHING_COLORS.length >= 6);
  assert.ok(AVATAR_PRESETS.length >= 8);
});

test('sanitizeAvatarConfig falls back safely on invalid or malicious input', () => {
  const sanitized = sanitizeAvatarConfig({
    faceShape: '<svg onload=alert(1)>',
    skinTone: 'neonGreen',
    hairStyle: 'bun',
    clothing: 'unknownOutfit',
  });

  assert.equal(sanitized.faceShape, DEFAULT_AVATAR_CONFIG.faceShape);
  assert.equal(sanitized.skinTone, DEFAULT_AVATAR_CONFIG.skinTone);
  assert.equal(sanitized.hairStyle, 'bun');
  assert.equal(sanitized.clothing, DEFAULT_AVATAR_CONFIG.clothing);
});

test('all 8 starter presets pass strict validation', () => {
  for (const preset of AVATAR_PRESETS) {
    const result = validateAvatarConfigStrict(preset.config);
    assert.equal(result.valid, true, `Preset ${preset.id} failed: ${result.errors.join(', ')}`);
  }
});

test('randomizeAvatarConfig always produces valid configurations', () => {
  for (let i = 0; i < 30; i += 1) {
    const cfg = randomizeAvatarConfig();
    const res = validateAvatarConfigStrict(cfg);
    assert.equal(res.valid, true, `Randomize iteration ${i} invalid: ${res.errors.join(', ')}`);
  }
});
