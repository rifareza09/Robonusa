/**
 * RoboNusa — Modal Panduan Singkat 4 Langkah
 */

import React, { useEffect, useState } from 'react';
import { TourStepAnimation } from './TourStepAnimation';

interface InteractiveTourModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode?: boolean;
}

const TOUR_STEPS = [
  {
    step: 1,
    title: 'Susun blok perintah',
    description:
      'Pilih kategori di panel kiri, lalu tarik blok ke area kerja dan sambungkan di bawah blok "ketika bendera hijau diklik". Klik angka di dalam blok untuk mengubah nilainya.',
    tip: 'Blok yang tidak tersambung ke blok kejadian (bendera hijau) tidak akan dijalankan.',
  },
  {
    step: 2,
    title: 'Jalankan di simulator & kustomisasi karakter',
    description:
      'Klik tombol bendera hijau di bawah panggung untuk menjalankan program. Kamu bisa mengganti karakter (Robo, Bambang, atau Mobil EV3), memilih pose, mengatur ukuran, dan memasang aksesoris.',
    tip: 'Aksesoris seperti Topi, Peci, Mahkota, Kacamata, dan Selendang Batik otomatis ikut bergerak dan berputar bersama karakter.',
  },
  {
    step: 3,
    title: 'Hubungkan ke LEGO Mindstorms EV3 via USB',
    description:
      'Gunakan browser Chrome atau Edge, colokkan kabel USB ke Brick EV3, lalu klik "Hubungkan EV3 (USB)" di pojok kanan atas. Gunakan blok di kategori LEGO EV3 untuk menggerakkan roda atau belok sesuai derajat.',
    tip: 'Klik "Simpan ke EV3" untuk mengunggah program (.rbf) ke memori Brick agar bisa dijalankan tanpa kabel USB.',
  },
  {
    step: 4,
    title: 'Simpan, buka proyek, dan lihat kode teks',
    description:
      'Klik ikon simpan di sebelah nama proyek (atau menu File → Simpan proyek) untuk mengunduh berkas JSON ke komputer. Klik tombol "Kode teks" di kanan bawah untuk melihat padanan kodenya.',
    tip: 'Berkas proyek menyimpan seluruh blok, pilihan karakter, dan aksesoris yang terpasang.',
  },
];

export const InteractiveTourModal: React.FC<InteractiveTourModalProps> = ({
  isOpen,
  onClose,
  isDarkMode = false,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);

  useEffect(() => {
    if (!isOpen) return;
    setCurrentStep(1);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalSteps = TOUR_STEPS.length;
  const current = TOUR_STEPS[currentStep - 1];

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="panduan-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
    >
      <div
        className={`rounded-2xl shadow-xl max-w-lg w-full border overflow-hidden text-left ${
          isDarkMode
            ? 'bg-[#182235] border-slate-700 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        {/* Header & Progress */}
        <div className="px-6 pt-5 pb-2">
          <div className="flex items-center justify-between text-xs font-bold mb-3">
            <span className="text-emerald-600 font-bold">
              Langkah {current.step} dari {totalSteps}
            </span>
            <button
              type="button"
              onClick={onClose}
              className={`transition-colors cursor-pointer ${
                isDarkMode ? 'text-slate-400 hover:text-slate-200' : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              Tutup
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {TOUR_STEPS.map((s) => (
              <button
                key={s.step}
                type="button"
                onClick={() => setCurrentStep(s.step)}
                aria-label={`Langkah ${s.step}`}
                className={`h-1.5 rounded-full transition-colors cursor-pointer ${
                  s.step <= currentStep
                    ? 'bg-emerald-600'
                    : isDarkMode
                      ? 'bg-slate-700 hover:bg-slate-600'
                      : 'bg-slate-200 hover:bg-slate-300'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Konten */}
        <div className="p-6 pt-4">
          <TourStepAnimation step={current.step} isDarkMode={isDarkMode} />

          <h3 id="panduan-modal-title" className="text-xl font-extrabold tracking-tight mb-2">
            {current.title}
          </h3>
          <p className={`text-sm leading-relaxed mb-5 ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
            {current.description}
          </p>

          <div
            className={`p-3.5 rounded-xl border text-xs leading-relaxed mb-6 ${
              isDarkMode
                ? 'bg-slate-800/80 border-slate-700 text-slate-300'
                : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            {current.tip}
          </div>

          <div
            className={`flex items-center justify-between pt-3 border-t ${
              isDarkMode ? 'border-slate-700' : 'border-slate-200'
            }`}
          >
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={handlePrev}
                className={`px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                  isDarkMode ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                ← Kembali
              </button>
            ) : (
              <span className={`text-xs ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                Panduan singkat RoboNusa
              </span>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
            >
              {currentStep === totalSteps ? 'Selesai' : 'Lanjut →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
