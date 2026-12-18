/**
 * RoboNusa — Modal Simpan Proyek ke Komputer
 */

import React, { useState } from 'react';

interface SaveProjectModalProps {
  isOpen: boolean;
  initialProjectName: string;
  onClose: () => void;
  onSave: (projectName: string) => void;
  isDarkMode?: boolean;
}

export const SaveProjectModal: React.FC<SaveProjectModalProps> = ({
  isOpen,
  initialProjectName,
  onClose,
  onSave,
  isDarkMode = false,
}) => {
  const [projectName, setProjectName] = useState(initialProjectName);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = projectName.trim() || 'proyek-saya';
    onSave(trimmed);
    onClose();
  };

  const slug = (projectName.trim() || 'proyek-saya')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  return (
    <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4 backdrop-blur-xs">
      <div
        className={`rounded-2xl shadow-xl max-w-md w-full overflow-hidden border text-left ${
          isDarkMode
            ? 'bg-[#182235] border-slate-700 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div
          className={`px-6 py-4 flex items-start justify-between border-b ${
            isDarkMode ? 'border-slate-700' : 'border-slate-200'
          }`}
        >
          <div>
            <h2 className="text-lg font-extrabold tracking-tight">Simpan proyek ke komputer</h2>
            <p className={`text-xs mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Berkas proyek akan diunduh ke komputer dalam format JSON.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold transition-colors cursor-pointer ${
              isDarkMode
                ? 'text-slate-400 hover:bg-slate-700 hover:text-slate-100'
                : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
            }`}
            title="Tutup"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className={`block text-xs font-bold mb-1.5 ${isDarkMode ? 'text-slate-200' : 'text-slate-700'}`}>
              Nama proyek
            </label>
            <input
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-600 ${
                isDarkMode
                  ? 'bg-[#111827] border-slate-600 text-slate-100 placeholder-slate-500'
                  : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400'
              }`}
              placeholder="Masukkan nama proyek..."
              maxLength={80}
              autoFocus
            />
            <p className={`text-xs font-mono mt-1.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              {slug}.json
            </p>
          </div>

          <div
            className={`flex items-center justify-end gap-2.5 pt-3 border-t ${
              isDarkMode ? 'border-slate-700' : 'border-slate-200'
            }`}
          >
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                isDarkMode
                  ? 'text-slate-200 bg-slate-800 border-slate-600 hover:bg-slate-700'
                  : 'text-slate-700 bg-white border-slate-300 hover:bg-slate-50'
              }`}
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
            >
              Unduh Berkas
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
