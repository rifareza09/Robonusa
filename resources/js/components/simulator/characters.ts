/**
 * RoboKreasi — Registri & Metadata Karakter & Aksesoris Simulator
 * Menyimpan definisi aset gambar, titik pasang aksesoris, dan konfigurasi tampilan tiap karakter.
 */

import type { AccessoryId, AccessorySlot, CharacterId, CostumeId } from '../../types/robokreasi';

export interface AccessoryAnchors {
  headY: number;   // rasio terhadap spriteHeight (relatif dari pusat 0, negatif = atas)
  eyesY: number;
  neckY: number;
  scale: number;   // skala relatif aksesoris terhadap karakter
}

export interface CharacterDefinition {
  id: CharacterId;
  name: string;
  subtitle: string;
  baseWidth: number;
  baseHeight: number;
  showAntennaIndicator: boolean;
  poses: Record<CostumeId, string>;
  accessoryAnchors: AccessoryAnchors;
}

export interface AccessoryDefinition {
  id: AccessoryId;
  name: string;
  slot: AccessorySlot;
  description: string;
}

export const VALID_COSTUMES: CostumeId[] = [
  'default',
  'walk_right',
  'walk_left',
  'mouth_open',
  'active',
];

export const VALID_CHARACTERS: CharacterId[] = ['robo', 'bambang', 'ev3'];

export const VALID_ACCESSORIES: AccessoryId[] = [
  'topi',
  'peci',
  'mahkota',
  'kacamata',
  'selendang_batik',
];

export const ACCESSORIES: Record<AccessoryId, AccessoryDefinition> = {
  topi: {
    id: 'topi',
    name: 'Topi',
    slot: 'head',
    description: 'Topi merah sporty',
  },
  peci: {
    id: 'peci',
    name: 'Peci',
    slot: 'head',
    description: 'Peci hitam Nusantara',
  },
  mahkota: {
    id: 'mahkota',
    name: 'Mahkota',
    slot: 'head',
    description: 'Mahkota emas juara',
  },
  kacamata: {
    id: 'kacamata',
    name: 'Kacamata',
    slot: 'eyes',
    description: 'Kacamata keren',
  },
  selendang_batik: {
    id: 'selendang_batik',
    name: 'Selendang Batik',
    slot: 'neck',
    description: 'Selendang batik Nusantara',
  },
};

export const ACCESSORY_LIST: AccessoryDefinition[] = [
  ACCESSORIES.topi,
  ACCESSORIES.peci,
  ACCESSORIES.mahkota,
  ACCESSORIES.kacamata,
  ACCESSORIES.selendang_batik,
];

/**
 * Mengaktifkan/menonaktifkan aksesoris dengan aturan slot:
 * - Slot 'head' (Topi / Peci / Mahkota) saling menggantikan
 * - Slot 'eyes' (Kacamata) dan 'neck' (Selendang Batik) bisa dikombinasikan
 */
export function toggleAccessorySelection(
  current: AccessoryId[],
  accessoryId: AccessoryId
): AccessoryId[] {
  if (current.includes(accessoryId)) {
    return current.filter((id) => id !== accessoryId);
  }
  const targetSlot = ACCESSORIES[accessoryId].slot;
  const filtered = current.filter((id) => ACCESSORIES[id].slot !== targetSlot);
  return [...filtered, accessoryId];
}

export const CHARACTERS: Record<CharacterId, CharacterDefinition> = {
  robo: {
    id: 'robo',
    name: 'Robo',
    subtitle: 'Robot pintar',
    baseWidth: 56,
    baseHeight: 60,
    showAntennaIndicator: true,
    poses: {
      default: '/images/robot/pose_default.png',
      walk_right: '/images/robot/pose_walk_right.png',
      walk_left: '/images/robot/pose_walk_left.png',
      mouth_open: '/images/robot/pose_mouth_open.png',
      active: '/images/robot/pose_active.png',
    },
    accessoryAnchors: {
      headY: -0.34,
      eyesY: -0.17,
      neckY: 0.04,
      scale: 0.92,
    },
  },
  bambang: {
    id: 'bambang',
    name: 'Bambang',
    subtitle: 'Anak Nusantara',
    baseWidth: 68,
    baseHeight: 76,
    showAntennaIndicator: false,
    poses: {
      default: '/images/bambang/pose_default.png',
      walk_right: '/images/bambang/pose_walk_right.png',
      walk_left: '/images/bambang/pose_walk_left.png',
      mouth_open: '/images/bambang/pose_mouth_open.png',
      active: '/images/bambang/pose_active.png',
    },
    accessoryAnchors: {
      headY: -0.40,
      eyesY: -0.22,
      neckY: -0.02,
      scale: 0.95,
    },
  },
  ev3: {
    id: 'ev3',
    name: 'Mobil EV3',
    subtitle: 'Robot LEGO EV3',
    baseWidth: 64,
    baseHeight: 74,
    showAntennaIndicator: false,
    poses: {
      default: '/images/ev3/car_default.png',
      walk_right: '/images/ev3/car_default.png',
      walk_left: '/images/ev3/car_default.png',
      mouth_open: '/images/ev3/car_default.png',
      active: '/images/ev3/car_default.png',
    },
    accessoryAnchors: {
      headY: -0.28,
      eyesY: -0.12,
      neckY: 0.14,
      scale: 0.9,
    },
  },
};

export const CHARACTER_LIST: CharacterDefinition[] = [
  CHARACTERS.robo,
  CHARACTERS.bambang,
  CHARACTERS.ev3,
];

export const POSE_METADATA: Array<{
  id: CostumeId;
  label: string;
  desc: string;
}> = [
  { id: 'default', label: 'Berdiri', desc: 'Pose santai' },
  { id: 'walk_right', label: 'Kanan', desc: 'Langkah kanan' },
  { id: 'walk_left', label: 'Kiri', desc: 'Langkah kiri' },
  { id: 'mouth_open', label: 'Kaget', desc: 'Mulut terbuka' },
  { id: 'active', label: 'Lompat', desc: 'Lompat ceria' },
];

/** Mengambil definisi karakter dengan fallback aman ke 'robo' */
export function getCharacterDefinition(id?: string): CharacterDefinition {
  if (id === 'bambang') return CHARACTERS.bambang;
  if (id === 'ev3') return CHARACTERS.ev3;
  return CHARACTERS.robo;
}
