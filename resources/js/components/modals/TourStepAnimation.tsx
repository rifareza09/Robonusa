/**
 * RoboNusa — Demo Animasi Visual untuk Panduan 4 Langkah
 * Menampilkan simulasi bergerak (geser blok, jalankan simulator, koneksi USB EV3, dan kode teks)
 * langsung di dalam modal panduan tanpa perlu buffering video eksternal.
 */

import React from 'react';

interface TourStepAnimationProps {
  step: number;
  isDarkMode?: boolean;
}

export const TourStepAnimation: React.FC<TourStepAnimationProps> = ({
  step,
  isDarkMode = false,
}) => {
  const bg = isDarkMode ? '#0F172A' : '#F8FAFC';
  const surface = isDarkMode ? '#1E293B' : '#FFFFFF';
  const border = isDarkMode ? '#334155' : '#E2E8F0';
  const mutedText = isDarkMode ? '#94A3B8' : '#64748B';

  if (step === 1) {
    // Langkah 1: Animasi geser & sambungkan blok
    return (
      <div
        className={`rounded-xl border overflow-hidden mb-4 ${
          isDarkMode ? 'border-slate-700 bg-[#0F172A]' : 'border-slate-200 bg-slate-50'
        }`}
      >
        <svg viewBox="0 0 380 150" className="w-full h-[150px] block" aria-label="Animasi menggeser dan menyambungkan blok">
          <rect width="380" height="150" fill={bg} />

          {/* Panel Palet Kiri */}
          <rect x="0" y="0" width="128" height="150" fill={surface} />
          <line x1="128" y1="0" x2="128" y2="150" stroke={border} strokeWidth="1" />
          <text x="14" y="22" fontSize="10" fontWeight="700" fill={mutedText} fontFamily="sans-serif">
            Palet Blok
          </text>

          {/* Ghost slot blok di palet */}
          <rect x="14" y="42" width="100" height="28" rx="6" fill={isDarkMode ? '#1E293B' : '#F1F5F9'} stroke={border} strokeDasharray="4,3" />
          <rect x="14" y="82" width="96" height="26" rx="6" fill="#D97706" opacity="0.85" />
          <text x="24" y="99" fontSize="10" fontWeight="700" fill="#FFFFFF" fontFamily="sans-serif">
            Ulangi 4 kali
          </text>

          {/* Area Workspace Kanan: Blok Kejadian */}
          <text x="148" y="22" fontSize="10" fontWeight="700" fill={mutedText} fontFamily="sans-serif">
            Area Kerja
          </text>
          <path
            d="M 150 40 C 165 30, 195 30, 210 40 L 315 40 Q 320 40 320 45 L 320 64 Q 320 69 315 69 L 155 69 Q 150 69 150 64 Z"
            fill="#0D9488"
          />
          <text x="162" y="58" fontSize="10.5" fontWeight="700" fill="#FFFFFF" fontFamily="sans-serif">
            ketika bendera hijau diklik
          </text>

          {/* Efek kilau saat blok tersambung */}
          <rect
            x="148"
            y="67"
            width="116"
            height="32"
            rx="7"
            fill="none"
            stroke="#34D399"
            strokeWidth="2.5"
            className="tour-snap-glow"
          />

          {/* Blok yang digeser oleh kursor */}
          <g className="tour-drag-block">
            <rect x="32" y="55" width="112" height="28" rx="6" fill="#2563EB" />
            <text x="42" y="73" fontSize="10.5" fontWeight="700" fill="#FFFFFF" fontFamily="sans-serif">
              Maju sejauh
            </text>
            <rect x="108" y="60" width="24" height="18" rx="5" fill="#FFFFFF" />
            <text x="120" y="73" fontSize="10" fontWeight="800" fill="#0F172A" textAnchor="middle" fontFamily="sans-serif">
              6
            </text>

            {/* Ikon Kursor Tangan/Panah */}
            <path
              d="M 96 76 L 96 94 L 101 90 L 105 97 L 108 95 L 104 88 L 110 88 Z"
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </g>
        </svg>
      </div>
    );
  }

  if (step === 2) {
    // Langkah 2: Klik bendera hijau & robot menggambar jejak pola di panggung
    return (
      <div
        className={`rounded-xl border overflow-hidden mb-4 ${
          isDarkMode ? 'border-slate-700 bg-[#0F172A]' : 'border-slate-200 bg-slate-50'
        }`}
      >
        <svg viewBox="0 0 380 150" className="w-full h-[150px] block" aria-label="Animasi menjalankan bendera hijau dan robot bergerak">
          <rect width="380" height="150" fill={bg} />

          {/* Tombol Bendera Hijau di kiri */}
          <g className="tour-flag-pulse">
            <rect x="36" y="54" width="44" height="44" rx="12" fill="#10B981" />
            <path d="M 60 66 L 59 64 L 50 64 L 50 86 L 53 86 L 53 77 L 59 77 L 60 79 L 68 79 L 68 66 Z" fill="#FFFFFF" />
          </g>
          <text x="58" y="114" fontSize="9.5" fontWeight="700" fill={mutedText} textAnchor="middle" fontFamily="sans-serif">
            Klik Bendera
          </text>

          {/* Panah ke panggung */}
          <path d="M 96 76 L 122 76 M 117 71 L 123 76 L 117 81" stroke="#10B981" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />

          {/* Panggung mini di kanan */}
          <rect x="138" y="14" width="218" height="122" rx="10" fill={surface} stroke={border} strokeWidth="1.2" />

          {/* Garis jejak persegi yang tergambar otomatis */}
          <path
            d="M 206 102 L 206 56 L 270 56 L 270 102 L 206 102"
            fill="none"
            stroke="#10B981"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="tour-trail-draw"
          />

          {/* Sprite Robo bergerak */}
          <g className="tour-robot-drive">
            <image
              href="/images/robot/pose_default.png"
              x="188"
              y="82"
              width="36"
              height="38"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
        </svg>
      </div>
    );
  }

  if (step === 3) {
    // Langkah 3: Koneksi USB ke LEGO EV3 & Upload .rbf
    return (
      <div
        className={`rounded-xl border overflow-hidden mb-4 ${
          isDarkMode ? 'border-slate-700 bg-[#0F172A]' : 'border-slate-200 bg-slate-50'
        }`}
      >
        <svg viewBox="0 0 380 150" className="w-full h-[150px] block" aria-label="Animasi koneksi kabel USB ke LEGO EV3">
          <rect width="380" height="150" fill={bg} />

          {/* Browser Chrome/Edge di kiri */}
          <rect x="26" y="34" width="106" height="76" rx="10" fill={surface} stroke={border} strokeWidth="1.4" />
          <rect x="26" y="34" width="106" height="18" rx="10" fill="#059669" />
          <text x="79" y="46" fontSize="9" fontWeight="800" fill="#FFFFFF" textAnchor="middle" fontFamily="sans-serif">
            RoboNusa!
          </text>
          <rect x="38" y="64" width="82" height="18" rx="5" fill="#F59E0B" />
          <text x="79" y="76" fontSize="8.5" fontWeight="800" fill="#064E3B" textAnchor="middle" fontFamily="sans-serif">
            Simpan ke EV3
          </text>
          <text x="79" y="99" fontSize="8.5" fontWeight="600" fill={mutedText} textAnchor="middle" fontFamily="sans-serif">
            Chrome / Edge
          </text>

          {/* Kabel USB */}
          <line x1="132" y1="72" x2="250" y2="72" stroke={border} strokeWidth="4" strokeLinecap="round" />
          <line x1="132" y1="72" x2="250" y2="72" stroke="#10B981" strokeWidth="2" strokeDasharray="5,5" />

          {/* Paket data .rbf berjalan */}
          <g className="tour-usb-packet">
            <rect x="136" y="62" width="28" height="20" rx="5" fill="#10B981" />
            <text x="150" y="75" fontSize="8.5" fontWeight="800" fill="#FFFFFF" textAnchor="middle" fontFamily="monospace">
              .rbf
            </text>
          </g>

          {/* Mobil Robot LEGO EV3 di kanan */}
          <rect x="250" y="24" width="104" height="98" rx="12" fill={surface} stroke={border} strokeWidth="1.4" />
          <image
            href="/images/ev3/car_default.png"
            x="272"
            y="32"
            width="60"
            height="64"
            preserveAspectRatio="xMidYMid meet"
          />
          <circle cx="264" cy="36" r="4" fill="#22C55E" />
          <text x="302" y="112" fontSize="9" fontWeight="700" fill={mutedText} textAnchor="middle" fontFamily="sans-serif">
            LEGO EV3 (USB)
          </text>
        </svg>
      </div>
    );
  }

  // Langkah 4: Simpan JSON & Lihat Kode Teks Python/Java
  return (
    <div
      className={`rounded-xl border overflow-hidden mb-4 ${
        isDarkMode ? 'border-slate-700 bg-[#0F172A]' : 'border-slate-200 bg-slate-50'
      }`}
    >
      <svg viewBox="0 0 380 150" className="w-full h-[150px] block" aria-label="Animasi simpan proyek dan kode teks Python Java">
        <rect width="380" height="150" fill={bg} />

        {/* Kartu Simpan JSON di kiri */}
        <rect x="24" y="32" width="112" height="86" rx="10" fill={surface} stroke={border} strokeWidth="1.4" />
        <rect x="44" y="48" width="72" height="24" rx="6" fill="#059669" />
        <text x="80" y="64" fontSize="9.5" fontWeight="700" fill="#FFFFFF" textAnchor="middle" fontFamily="sans-serif">
          Simpan .json
        </text>
        <text x="80" y="92" fontSize="9" fontWeight="600" fill={mutedText} textAnchor="middle" fontFamily="monospace">
          proyek-saya.json
        </text>

        {/* Panel Kode Teks Python / Java di kanan */}
        <rect x="156" y="18" width="200" height="114" rx="10" fill="#0F172A" stroke="#334155" strokeWidth="1.4" />
        {/* Tab bahasa */}
        <rect x="166" y="27" width="44" height="18" rx="5" fill="#059669" />
        <text x="188" y="39" fontSize="8.5" fontWeight="700" fill="#FFFFFF" textAnchor="middle" fontFamily="sans-serif">
          Python
        </text>
        <rect x="214" y="27" width="36" height="18" rx="5" fill="#1E293B" />
        <text x="232" y="39" fontSize="8.5" fontWeight="600" fill="#94A3B8" textAnchor="middle" fontFamily="sans-serif">
          Java
        </text>

        {/* Highlight baris berjalan */}
        <rect x="164" y="55" width="184" height="17" rx="4" fill="#10B981" opacity="0.18" className="tour-code-highlight" />

        <text x="170" y="67" fontSize="9.5" fill="#6EE7B7" fontFamily="monospace">
          for _ in range(4):
        </text>
        <text x="178" y="85" fontSize="9.5" fill="#A7F3D0" fontFamily="monospace">
          robot.maju(6)
        </text>
        <text x="178" y="103" fontSize="9.5" fill="#A7F3D0" fontFamily="monospace">
          robot.belok_kanan(90)
        </text>
      </svg>
    </div>
  );
};
