/**
 * RoboNusa — Modal Konfirmasi Perubahan Belum Disimpan
 */

import React from 'react';

export type UnsavedModalMode = 'open' | 'leave';

interface UnsavedChangesModalProps {
  isOpen: boolean;
  mode?: UnsavedModalMode;
  projectName: string;
  onSaveAndProceed: () => void;
  onProceedWithoutSaving: () => void;
  onCancel: () => void;
  isDarkMode?: boolean;
}

export const UnsavedChangesModal: React.FC<UnsavedChangesModalProps> = ({
  isOpen,
  mode = 'open',
  projectName,
  onSaveAndProceed,
  onProceedWithoutSaving,
  onCancel,
  isDarkMode = false,
}) => {
  if (!isOpen) return null;

  const isLeave = mode === 'leave';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs">
      <div
        className={`rounded-2xl shadow-xl max-w-md w-full border overflow-hidden text-left ${
          isDarkMode
            ? 'bg-[#182235] border-slate-700 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div className="p-6">
          <div className="flex items-start justify-between mb-3">
            <div>
              <h3 className="text-lg font-extrabold tracking-tight">
                {isLeave ? 'Simpan sebelum keluar?' : 'Simpan sebelum membuka proyek lain?'}
              </h3>
              <p className={`text-xs mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Perubahan pada <strong className={isDarkMode ? 'text-slate-200' : 'text-slate-700'}>{projectName}</strong> belum diunduh ke komputer.
              </p>
            </div>
            <button
              type="button"
              onClick={onCancel}
              className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold transition-colors cursor-pointer ${
                isDarkMode
                  ? 'text-slate-400 hover:bg-slate-700 hover:text-slate-100'
                  : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
              }`}
              title="Tutup"
            >
              ✕
            </button>
          </div>

          <div
            className={`p-3.5 rounded-xl border mb-5 text-xs leading-relaxed ${
              isDarkMode
                ? 'bg-amber-950/35 border-amber-700/60 text-amber-200'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            {isLeave
              ? 'Jika kamu keluar tanpa menyimpan, perubahan terbaru pada proyek ini akan hilang.'
              : 'Jika kamu membuka proyek lain tanpa menyimpan, perubahan terbaru pada proyek ini akan hilang.'}
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={onSaveAndProceed}
              className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
            >
              {isLeave ? 'Simpan, lalu ke Beranda' : 'Simpan, lalu buka proyek lain'}
            </button>

            <button
              type="button"
              onClick={onProceedWithoutSaving}
              className={`w-full py-2.5 px-4 font-bold text-xs rounded-xl border transition-colors cursor-pointer ${
                isDarkMode
                  ? 'bg-slate-800 hover:bg-slate-700 text-slate-100 border-slate-600'
                  : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-300'
              }`}
            >
              {isLeave ? 'Keluar tanpa menyimpan' : 'Buka tanpa menyimpan'}
            </button>

            <button
              type="button"
              onClick={onCancel}
              className={`w-full py-2 px-4 font-semibold text-xs rounded-xl transition-colors cursor-pointer ${
                isDarkMode
                  ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Batal
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
