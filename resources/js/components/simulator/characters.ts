/**
 * RoboKreasi — Registri & Metadata Karakter Simulator
 * Menyimpan definisi aset gambar dan konfigurasi tampilan tiap karakter.
 */

import type { CharacterId, CostumeId } from '../../types/robokreasi';

export interface CharacterDefinition {
  id: CharacterId;
  name: string;
  subtitle: string;
  baseWidth: number;
  baseHeight: number;
  showAntennaIndicator: boolean;
  poses: Record<CostumeId, string>;
}

export const VALID_COSTUMES: CostumeId[] = [
  'default',
  'walk_right',
  'walk_left',
  'mouth_open',
  'active',
];

export const VALID_CHARACTERS: CharacterId[] = ['robo', 'bambang'];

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
  },
};

export const CHARACTER_LIST: CharacterDefinition[] = [
  CHARACTERS.robo,
  CHARACTERS.bambang,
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
  if (id === 'bambang') {
    return CHARACTERS.bambang;
  }
  return CHARACTERS.robo;
}

