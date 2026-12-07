export interface AvatarConfig {
  version: number;
  faceShape: FaceShapeId;
  skinTone: SkinToneId;
  eyes: EyeStyleId;
  eyebrows: EyebrowStyleId;
  nose: NoseStyleId;
  mouth: MouthStyleId;
  hairStyle: HairStyleId;
  hairColor: HairColorId;
  facialHair: FacialHairId;
  clothing: ClothingId;
  clothingColor: ClothingColorId;
  accessory: AccessoryId;
  background: BackgroundId;
}

export const FACE_SHAPES = [
  { id: 'round', label: 'Round' },
  { id: 'oval', label: 'Oval' },
  { id: 'square', label: 'Square' },
  { id: 'heart', label: 'Heart' },
  { id: 'diamond', label: 'Diamond' },
  { id: 'oblong', label: 'Oblong' },
  { id: 'softSquare', label: 'Soft Square' },
] as const;

export type FaceShapeId = (typeof FACE_SHAPES)[number]['id'];

export const SKIN_TONES = [
  { id: 'porcelain', label: 'Porcelain', family: 'Light', fill: '#FCE0D2', shadow: '#E8B8A2', blush: '#F4A698' },
  { id: 'warmIvory', label: 'Warm Ivory', family: 'Light', fill: '#F3C7A4', shadow: '#D99E76', blush: '#E9967A' },
  { id: 'goldenTan', label: 'Golden Tan', family: 'Medium', fill: '#E0A474', shadow: '#C18050', blush: '#D47B62' },
  { id: 'oliveBronze', label: 'Olive Bronze', family: 'Medium', fill: '#C58657', shadow: '#A1653A', blush: '#B8654D' },
  { id: 'richUmber', label: 'Rich Umber', family: 'Deep', fill: '#A26441', shadow: '#7D482A', blush: '#B05F4B' },
  { id: 'deepEspresso', label: 'Deep Espresso', family: 'Deep', fill: '#75462D', shadow: '#542F1B', blush: '#8A4838' },
] as const;

export type SkinToneId = (typeof SKIN_TONES)[number]['id'];

export const HAIR_STYLES = [
  { id: 'shortClassic', label: 'Short Classic' },
  { id: 'sidePart', label: 'Side-Part' },
  { id: 'modernFade', label: 'Modern Fade' },
  { id: 'curlyShort', label: 'Curly Short' },
  { id: 'wavyMedium', label: 'Wavy Medium' },
  { id: 'longStraight', label: 'Long Straight' },
  { id: 'longWavy', label: 'Long Wavy' },
  { id: 'bun', label: 'Bun' },
  { id: 'texturedCrop', label: 'Textured Crop' },
  { id: 'sweptBack', label: 'Swept-Back' },
] as const;

export type HairStyleId = (typeof HAIR_STYLES)[number]['id'];

export const HAIR_COLORS = [
  { id: 'black', label: 'Black', fill: '#1D1D26', highlight: '#373748' },
  { id: 'darkBrown', label: 'Dark Brown', fill: '#3E2720', highlight: '#5A3A30' },
  { id: 'brown', label: 'Brown', fill: '#714933', highlight: '#8E5E44' },
  { id: 'blonde', label: 'Blonde', fill: '#D4A85B', highlight: '#E7C27D' },
  { id: 'auburn', label: 'Auburn', fill: '#8E3B27', highlight: '#AF523B' },
] as const;

export type HairColorId = (typeof HAIR_COLORS)[number]['id'];

export const EYE_STYLES = [
  { id: 'friendly', label: 'Friendly' },
  { id: 'focused', label: 'Focused' },
  { id: 'almond', label: 'Almond' },
  { id: 'wide', label: 'Bright Wide' },
  { id: 'relaxed', label: 'Relaxed' },
] as const;

export type EyeStyleId = (typeof EYE_STYLES)[number]['id'];

export const EYEBROW_STYLES = [
  { id: 'natural', label: 'Natural' },
  { id: 'arched', label: 'Arched' },
  { id: 'bold', label: 'Bold' },
  { id: 'straight', label: 'Straight' },
] as const;

export type EyebrowStyleId = (typeof EYEBROW_STYLES)[number]['id'];

export const NOSE_STYLES = [
  { id: 'small', label: 'Small' },
  { id: 'classic', label: 'Classic' },
  { id: 'sculpted', label: 'Sculpted' },
  { id: 'button', label: 'Button' },
] as const;

export type NoseStyleId = (typeof NOSE_STYLES)[number]['id'];

export const MOUTH_STYLES = [
  { id: 'friendlySmile', label: 'Friendly Smile' },
  { id: 'neutral', label: 'Neutral' },
  { id: 'confidentSmile', label: 'Confident Smile' },
  { id: 'laughing', label: 'Laughing' },
  { id: 'subtleSmile', label: 'Subtle Smile' },
] as const;

export type MouthStyleId = (typeof MOUTH_STYLES)[number]['id'];

export const FACIAL_HAIR_STYLES = [
  { id: 'cleanShaven', label: 'Clean Shaven' },
  { id: 'mustache', label: 'Mustache' },
  { id: 'lightStubble', label: 'Light Stubble' },
  { id: 'shortBeard', label: 'Short Beard' },
  { id: 'fullBeard', label: 'Full Beard' },
] as const;

export type FacialHairId = (typeof FACIAL_HAIR_STYLES)[number]['id'];

export const CLOTHING_STYLES = [
  { id: 'classicTee', label: 'Classic T-Shirt' },
  { id: 'hoodie', label: 'Hoodie' },
  { id: 'crewneck', label: 'Crewneck Sweatshirt' },
  { id: 'blazer', label: 'Professional Blazer' },
  { id: 'collaredShirt', label: 'Collared Shirt' },
  { id: 'poloShirt', label: 'Polo Shirt' },
  { id: 'cardigan', label: 'Cardigan' },
  { id: 'denimJacket', label: 'Denim Jacket' },
  { id: 'casualSweater', label: 'Casual Sweater' },
  { id: 'zipHoodie', label: 'Zip-Up Hoodie' },
] as const;

export type ClothingId = (typeof CLOTHING_STYLES)[number]['id'];

export const CLOTHING_COLORS = [
  { id: 'indigo', label: 'Indigo', primary: '#5146E5', secondary: '#3B32B8', accent: '#EEEDFF' },
  { id: 'slate', label: 'Slate', primary: '#334155', secondary: '#1E293B', accent: '#E2E8F0' },
  { id: 'emerald', label: 'Emerald', primary: '#159B72', secondary: '#0E7555', accent: '#D1FAE5' },
  { id: 'cobalt', label: 'Cobalt', primary: '#2563EB', secondary: '#1D4ED8', accent: '#DBEAFE' },
  { id: 'burgundy', label: 'Burgundy', primary: '#9F2D49', secondary: '#7B1E35', accent: '#FCE7F3' },
  { id: 'ochre', label: 'Ochre', primary: '#D98A2B', secondary: '#B06A19', accent: '#FEF3C7' },
  { id: 'charcoal', label: 'Charcoal', primary: '#1E1B3A', secondary: '#121024', accent: '#E7E9F0' },
  { id: 'sage', label: 'Sage', primary: '#4D7C6F', secondary: '#375B51', accent: '#ECFDF5' },
] as const;

export type ClothingColorId = (typeof CLOTHING_COLORS)[number]['id'];

export const ACCESSORY_STYLES = [
  { id: 'none', label: 'None' },
  { id: 'regularGlasses', label: 'Regular Glasses' },
  { id: 'roundGlasses', label: 'Round Glasses' },
  { id: 'sunglasses', label: 'Sunglasses' },
  { id: 'earrings', label: 'Earrings' },
  { id: 'cap', label: 'Cap' },
  { id: 'headphones', label: 'Headphones' },
  { id: 'headsetMic', label: 'Studio Headset' },
] as const;

export type AccessoryId = (typeof ACCESSORY_STYLES)[number]['id'];

export const BACKGROUND_STYLES = [
  { id: 'softLavender', label: 'Soft Lavender', from: '#EEEDFF', to: '#E0DEFF', ring: '#D4D0FA' },
  { id: 'mistSlate', label: 'Mist Slate', from: '#F4F6FA', to: '#E7EBF3', ring: '#DCE2EC' },
  { id: 'mintWhisper', label: 'Mint Whisper', from: '#ECFDF5', to: '#D8F6EA', ring: '#BEEAD8' },
  { id: 'skyTint', label: 'Sky Tint', from: '#EFF6FF', to: '#DCEAFE', ring: '#C4DCFD' },
  { id: 'peachGlow', label: 'Warm Apricot', from: '#FFF4ED', to: '#FDE6D8', ring: '#F9D3BC' },
  { id: 'butterCream', label: 'Warm Sand', from: '#FEF9EC', to: '#FBEFD0', ring: '#F4DFA8' },
  { id: 'deepIndigo', label: 'Deep Indigo', from: '#2B246D', to: '#1D184E', ring: '#423996' },
  { id: 'obsidian', label: 'Midnight Ink', from: '#17152F', to: '#252248', ring: '#383466' },
] as const;

export type BackgroundId = (typeof BACKGROUND_STYLES)[number]['id'];

export const DEFAULT_AVATAR_CONFIG: AvatarConfig = {
  version: 1,
  faceShape: 'oval',
  skinTone: 'goldenTan',
  eyes: 'friendly',
  eyebrows: 'natural',
  nose: 'classic',
  mouth: 'friendlySmile',
  hairStyle: 'sidePart',
  hairColor: 'darkBrown',
  facialHair: 'cleanShaven',
  clothing: 'blazer',
  clothingColor: 'indigo',
  accessory: 'none',
  background: 'softLavender',
};
