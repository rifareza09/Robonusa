/**
 * RoboNusa — Modal Buka Proyek Lokal
 */

import React, { useRef, useState } from 'react';

interface OpenProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFileSelect: (file: File) => void;
  isDarkMode?: boolean;
}

export const OpenProjectModal: React.FC<OpenProjectModalProps> = ({
  isOpen,
  onClose,
  onFileSelect,
  isDarkMode = false,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setSelectedFileName(file.name);
      setPendingFile(file);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFileName(file.name);
      setPendingFile(file);
    }
  };

  const handleConfirm = () => {
    if (pendingFile) {
      onFileSelect(pendingFile);
      onClose();
    }
  };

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
            <h2 className="text-lg font-extrabold tracking-tight">Buka proyek lokal</h2>
            <p className={`text-xs mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Pilih berkas proyek (.json) dari komputer.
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

        <div className="p-6 space-y-4">
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-6 text-center flex flex-col items-center justify-center transition-colors cursor-pointer ${
              isDragging
                ? isDarkMode
                  ? 'border-emerald-500 bg-emerald-950/30'
                  : 'border-emerald-600 bg-emerald-50/70'
                : isDarkMode
                  ? 'border-slate-600 hover:border-emerald-500 bg-[#111827]'
                  : 'border-slate-300 hover:border-emerald-600 bg-slate-50/60'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileInputChange}
              accept=".json,.robonusa.json,application/json"
              className="hidden"
            />
            <p className="text-sm font-bold">Tarik berkas proyek ke sini</p>
            <p className={`text-xs mt-1 mb-4 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Format: .json
            </p>
            <button
              type="button"
              className={`px-4 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                isDarkMode
                  ? 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-100'
                  : 'bg-white hover:bg-slate-50 border-slate-300 text-slate-800'
              }`}
            >
              Pilih Berkas
            </button>
          </div>

          {selectedFileName && (
            <div
              className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                isDarkMode
                  ? 'bg-emerald-950/35 border-emerald-700/60'
                  : 'bg-emerald-50 border-emerald-200'
              }`}
            >
              <div className="min-w-0">
                <p className="font-mono text-xs font-bold truncate">{selectedFileName}</p>
                <p className={`text-[11px] ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                  Siap dimuat
                </p>
              </div>
              <button
                type="button"
                onClick={handleConfirm}
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-colors flex-shrink-0 cursor-pointer"
              >
                Buka
              </button>
            </div>
          )}

          <div
            className={`flex items-center justify-end gap-2.5 pt-2 border-t ${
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
            {pendingFile && (
              <button
                type="button"
                onClick={handleConfirm}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                Buka Proyek
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
