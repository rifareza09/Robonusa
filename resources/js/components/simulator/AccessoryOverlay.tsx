/**
 * RoboKreasi — Komponen SVG Aksesoris Karakter
 * Dirender di dalam grup <g> karakter agar otomatis ikut bergerak, berputar, dan berubah ukuran.
 */

import React from 'react';
import type { AccessoryId } from '../../types/robokreasi';
import type { AccessoryAnchors } from './characters';

/** Ilustrasi vektor aksesoris pada kanvas SVG (viewBox pusat 0,0, lebar ~36px) */
function renderAccessoryVector(id: AccessoryId) {
  switch (id) {
    case 'topi':
      return (
        <g>
          {/* Kubah topi merah */}
          <path
            d="M -13 2 C -13 -10, 13 -10, 13 2 Z"
            fill="#DC2626"
            stroke="#7F1D1D"
            strokeWidth="1.4"
          />
          {/* Garis panel putih */}
          <path d="M -5 -7 Q 0 -9 5 -7" stroke="#FEE2E2" strokeWidth="1.2" fill="none" />
          {/* Kancing atas */}
          <circle cx="0" cy="-9" r="1.8" fill="#FDE047" stroke="#7F1D1D" strokeWidth="0.9" />
          {/* Visor/lidah topi ke kanan-depan */}
          <path
            d="M -13 2 Q 2 5 18 2 Q 16 6 1 6 Q -12 5 -13 2 Z"
            fill="#B91C1C"
            stroke="#7F1D1D"
            strokeWidth="1.2"
          />
        </g>
      );

    case 'peci':
      return (
        <g>
          {/* Badan peci hitam beludru */}
          <path
            d="M -12 3 L -11 -7 C -10 -10, 10 -10, 11 -7 L 12 3 C 6 5, -6 5, -12 3 Z"
            fill="#1E293B"
            stroke="#0F172A"
            strokeWidth="1.4"
          />
          {/* Lis emas halus di tepi bawah */}
          <path
            d="M -11.5 1.5 C -5 3.3, 5 3.3, 11.5 1.5"
            stroke="#F59E0B"
            strokeWidth="1.3"
            fill="none"
          />
          {/* Kilau halus atas */}
          <path
            d="M -7 -6.5 C -2 -7.5, 3 -7.5, 7 -6.5"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="1.1"
            fill="none"
          />
        </g>
      );

    case 'mahkota':
      return (
        <g>
          {/* Bentuk mahkota emas 3 puncak */}
          <path
            d="M -12 4 L -14 -7 L -6 -1 L 0 -10 L 6 -1 L 14 -7 L 12 4 Z"
            fill="#FACC15"
            stroke="#B45309"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Permata tengah & samping */}
          <circle cx="0" cy="-2" r="2.2" fill="#EF4444" stroke="#991B1B" strokeWidth="0.8" />
          <circle cx="-7" cy="0.5" r="1.5" fill="#10B981" />
          <circle cx="7" cy="0.5" r="1.5" fill="#3B82F6" />
          {/* Titik puncak */}
          <circle cx="-14" cy="-7.5" r="1.5" fill="#FEF08A" stroke="#B45309" strokeWidth="0.8" />
          <circle cx="0" cy="-10.5" r="1.8" fill="#FEF08A" stroke="#B45309" strokeWidth="0.8" />
          <circle cx="14" cy="-7.5" r="1.5" fill="#FEF08A" stroke="#B45309" strokeWidth="0.8" />
        </g>
      );

    case 'kacamata':
      return (
        <g>
          {/* Bingkai kiri */}
          <rect
            x="-13"
            y="-4"
            width="10.5"
            height="7.5"
            rx="2.5"
            fill="#0F172A"
            fillOpacity="0.88"
            stroke="#38BDF8"
            strokeWidth="1.5"
          />
          {/* Bingkai kanan */}
          <rect
            x="2.5"
            y="-4"
            width="10.5"
            height="7.5"
            rx="2.5"
            fill="#0F172A"
            fillOpacity="0.88"
            stroke="#38BDF8"
            strokeWidth="1.5"
          />
          {/* Jembatan tengah */}
          <line x1="-2.5" y1="-0.5" x2="2.5" y2="-0.5" stroke="#38BDF8" strokeWidth="1.8" />
          {/* Kilau lensa */}
          <line x1="-10.5" y1="-2" x2="-8" y2="1.5" stroke="rgba(255,255,255,0.6)" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="5" y1="-2" x2="7.5" y2="1.5" stroke="rgba(255,255,255,0.6)" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      );

    case 'selendang_batik':
      return (
        <g>
          {/* Lilitan selendang di leher */}
          <path
            d="M -14 -2 C -8 4, 8 4, 14 -2 L 15 3 C 8 9, -8 9, -15 3 Z"
            fill="#92400E"
            stroke="#451A03"
            strokeWidth="1.3"
          />
          {/* Ujung selendang menjuntai ke kanan */}
          <path
            d="M 5 3 L 13 15 L 7 17 L 1 5 Z"
            fill="#B45309"
            stroke="#451A03"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Motif batik emas (titik & garis kawung/parang) */}
          <circle cx="-8" cy="2" r="1.3" fill="#FDE68A" />
          <circle cx="0" cy="4" r="1.4" fill="#FDE68A" />
          <circle cx="8" cy="2" r="1.3" fill="#FDE68A" />
          <circle cx="7" cy="10" r="1.2" fill="#FDE68A" />
          <circle cx="9.5" cy="13.5" r="1.1" fill="#FDE68A" />
          <path d="M -4 3 L -2 5 M 3 4 L 5 6" stroke="#F59E0B" strokeWidth="1" strokeLinecap="round" />
        </g>
      );
  }
}

/** Layer aksesoris yang dipasang di atas sprite karakter di panggung SVG */
export const CharacterAccessoriesLayer: React.FC<{
  accessories?: AccessoryId[];
  spriteHeight: number;
  scaleFactor: number;
  anchors: AccessoryAnchors;
}> = ({ accessories = [], spriteHeight, scaleFactor, anchors }) => {
  if (!accessories || accessories.length === 0) return null;

  const getY = (id: AccessoryId) => {
    if (id === 'kacamata') return spriteHeight * anchors.eyesY;
    if (id === 'selendang_batik') return spriteHeight * anchors.neckY;
    return spriteHeight * anchors.headY;
  };

  // Urutkan render: selendang dulu (leher), lalu kacamata, lalu penutup kepala
  const ordered = [...accessories].sort((a, b) => {
    const order: Record<AccessoryId, number> = {
      selendang_batik: 0,
      kacamata: 1,
      topi: 2,
      peci: 2,
      mahkota: 2,
    };
    return order[a] - order[b];
  });

  return (
    <g pointerEvents="none">
      {ordered.map((accId) => {
        const y = getY(accId);
        const s = scaleFactor * anchors.scale;
        return (
          <g key={accId} transform={`translate(0, ${y}) scale(${s})`}>
            {renderAccessoryVector(accId)}
          </g>
        );
      })}
    </g>
  );
};

/** Ikon pratinjau kecil untuk tombol pemilih aksesoris di panel UI */
export const AccessoryPreviewIcon: React.FC<{ id: AccessoryId; className?: string }> = ({
  id,
  className = 'w-5 h-5',
}) => (
  <svg viewBox="-18 -14 36 32" className={className} aria-hidden="true">
    {renderAccessoryVector(id)}
  </svg>
);
