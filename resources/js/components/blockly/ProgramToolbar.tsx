/**
 * RoboKreasi — Toolbar & Header Navigasi Hijau Alami
 * Menu dropdown PictoBlox / Scratch (File, Edit, Panduan/Belajar)
 */

import React, { useState, useCallback, useRef, useEffect } from 'react';
import type { ProgramStatus } from '../../types/robokreasi';

interface ProgramToolbarProps {
  programStatus?: ProgramStatus;
  canUndo: boolean;
  canRedo: boolean;
  errorMessage: string | null;
  projectName: string;
  onRun?: () => void;
  onStop?: () => void;
  onReset?: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onExport: (name: string) => void;
  onImport: () => void;
  onProjectNameChange: (name: string) => void;
  onOpenGuide?: () => void;
  onOpenExamplesModal?: () => void;
  onNavigateHome?: () => void;
  isSavedLocally?: boolean;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
  onDismissError?: () => void;
  ev3Connected?: boolean;
  ev3DeviceName?: string | null;
  onToggleEv3Connect?: () => void;
  onUploadToEv3?: () => void;
}

export const ProgramToolbar: React.FC<ProgramToolbarProps> = ({
  canUndo,
  canRedo,
  errorMessage,
  projectName,
  onUndo,
  onRedo,
  onExport,
  onImport,
  onProjectNameChange,
  onOpenGuide,
  onOpenExamplesModal,
  onNavigateHome,
  isDarkMode = false,
  onToggleDarkMode,
  onDismissError,
  ev3Connected = false,
  ev3DeviceName = null,
  onToggleEv3Connect,
  onUploadToEv3,
}) => {
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(projectName);
  const [openMenu, setOpenMenu] = useState<'file' | 'edit' | 'learn' | null>(null);

  const menuContainerRef = useRef<HTMLDivElement>(null);

  // Tutup dropdown saat klik di luar area menu atau tombol Escape ditekan
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuContainerRef.current && !menuContainerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleNameSubmit = useCallback(() => {
    const name = tempName.trim() || 'Proyek Saya';
    onProjectNameChange(name);
    setIsEditingName(false);
  }, [tempName, onProjectNameChange]);

  const handleExport = useCallback(() => {
    onExport(projectName);
  }, [projectName, onExport]);

  const toggleMenu = (menu: 'file' | 'edit' | 'learn') => {
    setOpenMenu((prev) => (prev === menu ? null : menu));
  };

  const handleMouseEnterMenu = (menu: 'file' | 'edit' | 'learn') => {
    if (openMenu !== null) {
      setOpenMenu(menu);
    }
  };

  return (
    <div
      className={`w-full ${
        isDarkMode ? 'bg-[#064E3B] border-emerald-950' : 'bg-emerald-600 border-emerald-700'
      } text-white border-b select-none shadow-xs transition-colors`}
    >
      {/* ─── Baris Navigasi Tunggal Alami (Sedikit Lebih Besar Sesuai Permintaan) ───── */}
      <div className="px-5 py-2.5 sm:py-3 flex items-center justify-between flex-wrap gap-3">
        {/* Sisi Kiri: Logo Brand, Navigasi Beranda, Menus (File, Edit, Panduan/Belajar), & Nama Proyek */}
        <div className="flex items-center flex-wrap gap-2.5 sm:gap-4">
          {/* Logo Brand: Tanpa emoji robot, teks RoboNusa! diperbesar */}
          <div className="flex items-center mr-1">
            <span className="text-xl sm:text-2xl font-black tracking-tight text-white drop-shadow-xs">
              RoboNusa!
            </span>
          </div>

          {/* Tombol Beranda */}
          {onNavigateHome ? (
            <button
              type="button"
              onClick={onNavigateHome}
              className="text-xs font-semibold px-2.5 py-1.5 rounded-lg text-white/90 hover:text-white hover:bg-white/15 transition-colors cursor-pointer flex items-center gap-1.5"
              title="Kembali ke Beranda"
            >
              <span>←</span>
              <span>Beranda</span>
            </button>
          ) : (
            <a
              href="/beranda"
              className="text-xs font-semibold px-2.5 py-1.5 rounded-lg text-white/90 hover:text-white hover:bg-white/15 transition-colors flex items-center gap-1.5"
            >
              <span>←</span>
              <span>Beranda</span>
            </a>
          )}

          <div className="h-5 w-px bg-white/20 hidden sm:block" />

          {/* ─── Menu Dropdown PictoBlox (File, Edit, Panduan/Belajar) ─────────── */}
          <div ref={menuContainerRef} className="flex items-center gap-1 text-xs">
            {/* Menu: File */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleMenu('file')}
                onMouseEnter={() => handleMouseEnterMenu('file')}
                className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                  openMenu === 'file'
                    ? 'bg-white/25 text-white shadow-inner'
                    : 'text-white/95 hover:text-white hover:bg-white/15'
                }`}
                title="Menu File"
              >
                <span>File</span>
                <span className="text-[9px] opacity-70">▼</span>
              </button>

              {openMenu === 'file' && (
                <div
                  className={`absolute left-0 top-full mt-1.5 w-48 rounded-xl border shadow-xl py-1 z-[70] animate-in fade-in zoom-in-95 duration-100 ${
                    isDarkMode
                      ? 'border-slate-700 bg-[#182235] text-slate-100'
                      : 'border-gray-200 bg-white text-gray-800'
                  }`}
                >
                  <button
                    type="button"
                    id="btn-open-project"
                    onClick={() => {
                      onImport();
                      setOpenMenu(null);
                    }}
                    className={`w-full text-left px-3.5 py-2.5 flex items-center gap-2 transition-colors cursor-pointer ${
                      isDarkMode
                        ? 'hover:bg-slate-700/70 text-slate-100'
                        : 'hover:bg-gray-100 text-gray-800'
                    }`}
                  >
                    <svg className="w-4 h-4 opacity-70 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
                    </svg>
                    <span className="font-medium">Buka proyek</span>
                  </button>
                  <button
                    type="button"
                    id="btn-save-project"
                    onClick={() => {
                      handleExport();
                      setOpenMenu(null);
                    }}
                    className={`w-full text-left px-3.5 py-2.5 flex items-center gap-2 transition-colors cursor-pointer ${
                      isDarkMode
                        ? 'hover:bg-slate-700/70 text-slate-100'
                        : 'hover:bg-gray-100 text-gray-800'
                    }`}
                  >
                    <svg className="w-4 h-4 opacity-70 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                      <polyline points="17 21 17 13 7 13 7 21" />
                      <polyline points="7 3 7 8 15 8" />
                    </svg>
                    <span className="font-medium">Simpan proyek</span>
                  </button>
                </div>
              )}
            </div>

            {/* Menu: Edit */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleMenu('edit')}
                onMouseEnter={() => handleMouseEnterMenu('edit')}
                className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                  openMenu === 'edit'
                    ? 'bg-white/25 text-white shadow-inner'
                    : 'text-white/95 hover:text-white hover:bg-white/15'
                }`}
                title="Menu Edit"
              >
                <span>Edit</span>
                <span className="text-[9px] opacity-70">▼</span>
              </button>

              {openMenu === 'edit' && (
                <div
                  className={`absolute left-0 top-full mt-1.5 w-52 rounded-xl border shadow-xl py-1 z-[70] animate-in fade-in zoom-in-95 duration-100 ${
                    isDarkMode
                      ? 'border-slate-700 bg-[#182235] text-slate-100'
                      : 'border-gray-200 bg-white text-gray-800'
                  }`}
                >
                  <button
                    type="button"
                    id="menu-undo"
                    onClick={() => {
                      if (canUndo) {
                        onUndo();
                        setOpenMenu(null);
                      }
                    }}
                    disabled={!canUndo}
                    className={`w-full text-left px-3.5 py-2.5 flex items-center justify-between transition-colors ${
                      canUndo
                        ? (isDarkMode
                            ? 'hover:bg-slate-700/70 text-slate-100 cursor-pointer'
                            : 'hover:bg-gray-100 text-gray-800 cursor-pointer')
                        : 'opacity-40 cursor-not-allowed text-gray-400'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 opacity-70 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 7v6h6" />
                        <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
                      </svg>
                      <span className="font-medium">Urungkan</span>
                    </div>
                    <span className={`text-[10px] font-mono ${isDarkMode ? 'text-slate-400' : 'text-gray-400'}`}>Ctrl+Z</span>
                  </button>
                  <button
                    type="button"
                    id="menu-redo"
                    onClick={() => {
                      if (canRedo) {
                        onRedo();
                        setOpenMenu(null);
                      }
                    }}
                    disabled={!canRedo}
                    className={`w-full text-left px-3.5 py-2.5 flex items-center justify-between transition-colors ${
                      canRedo
                        ? (isDarkMode
                            ? 'hover:bg-slate-700/70 text-slate-100 cursor-pointer'
                            : 'hover:bg-gray-100 text-gray-800 cursor-pointer')
                        : 'opacity-40 cursor-not-allowed text-gray-400'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 opacity-70 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 7v6h-6" />
                        <path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7" />
                      </svg>
                      <span className="font-medium">Ulangi</span>
                    </div>
                    <span className={`text-[10px] font-mono ${isDarkMode ? 'text-slate-400' : 'text-gray-400'}`}>Ctrl+Y</span>
                  </button>
                </div>
              )}
            </div>

            {/* Menu: Panduan/Belajar */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleMenu('learn')}
                onMouseEnter={() => handleMouseEnterMenu('learn')}
                className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                  openMenu === 'learn'
                    ? 'bg-white/25 text-white shadow-inner'
                    : 'text-white/95 hover:text-white hover:bg-white/15'
                }`}
                title="Menu Panduan / Belajar"
              >
                <span>Panduan/Belajar</span>
                <span className="text-[9px] opacity-70">▼</span>
              </button>

              {openMenu === 'learn' && (
                <div
                  className={`absolute left-0 top-full mt-1.5 w-52 rounded-xl border shadow-xl py-1 z-[70] animate-in fade-in zoom-in-95 duration-100 ${
                    isDarkMode
                      ? 'border-slate-700 bg-[#182235] text-slate-100'
                      : 'border-gray-200 bg-white text-gray-800'
                  }`}
                >
                  {onOpenExamplesModal && (
                    <button
                      type="button"
                      id="btn-example-projects"
                      onClick={() => {
                        onOpenExamplesModal();
                        setOpenMenu(null);
                      }}
                      className={`w-full text-left px-3.5 py-2.5 flex items-center gap-2 transition-colors cursor-pointer ${
                        isDarkMode
                          ? 'hover:bg-slate-700/70 text-slate-100'
                          : 'hover:bg-gray-100 text-gray-800'
                      }`}
                    >
                      <svg className="w-4 h-4 opacity-70 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="3" width="7" height="7" rx="1" />
                        <rect x="14" y="3" width="7" height="7" rx="1" />
                        <rect x="3" y="14" width="7" height="7" rx="1" />
                        <rect x="14" y="14" width="7" height="7" rx="1" />
                      </svg>
                      <span className="font-medium">Contoh Proyek</span>
                    </button>
                  )}
                  {onOpenGuide && (
                    <button
                      type="button"
                      id="btn-guide-tour"
                      onClick={() => {
                        onOpenGuide();
                        setOpenMenu(null);
                      }}
                      className={`w-full text-left px-3.5 py-2.5 flex items-center gap-2 transition-colors cursor-pointer ${
                        isDarkMode
                          ? 'hover:bg-slate-700/70 text-slate-100'
                          : 'hover:bg-gray-100 text-gray-800'
                      }`}
                    >
                      <svg className="w-4 h-4 opacity-70 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                      </svg>
                      <span className="font-medium">Panduan</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="h-5 w-px bg-white/20 hidden sm:block" />

          {/* Nama Dokumen Proyek (Kotak Bergaya PictoBlox Sesuai Gambar Referensi) */}
          <div className="flex items-center gap-2">
            <div className="relative">
              {isEditingName ? (
                <input
                  type="text"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  onBlur={handleNameSubmit}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleNameSubmit();
                    if (e.key === 'Escape') {
                      setTempName(projectName);
                      setIsEditingName(false);
                    }
                  }}
                  className="text-sm sm:text-base font-bold px-4 py-1.5 rounded-xl bg-emerald-800/90 text-white placeholder-white/60 border border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50 shadow-inner min-w-[160px] sm:min-w-[200px]"
                  autoFocus
                  maxLength={60}
                />
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setTempName(projectName);
                    setIsEditingName(true);
                  }}
                  className="text-sm sm:text-base font-bold text-left px-4 py-1.5 rounded-xl cursor-pointer bg-emerald-700/60 hover:bg-emerald-700/80 active:bg-emerald-800 text-white border border-emerald-500/40 shadow-xs transition-all min-w-[160px] sm:min-w-[200px] flex items-center justify-between"
                  title="Klik untuk mengubah nama proyek"
                >
                  <span className="truncate">{projectName}</span>
                </button>
              )}
            </div>

            {/* Tombol Simpan Cepat (Ikon Floppy Disk Sesuai Gambar PictoBlox) */}
            <button
              type="button"
              id="btn-quick-save"
              onClick={handleExport}
              className="p-2 text-white hover:bg-white/20 active:bg-white/30 rounded-xl transition-all cursor-pointer flex items-center justify-center shadow-2xs hover:scale-105 active:scale-95"
              title="Simpan proyek ke komputer"
              aria-label="Simpan proyek"
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M17 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7l-4-4zm-5 16a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm3-10H6V5h9v4z" />
              </svg>
            </button>
          </div>
        </div>

        {/* Sisi Kanan: Koneksi EV3 & Pengaturan (Mode Gelap) */}
        <div className="flex items-center gap-2">
          {ev3Connected && onUploadToEv3 && (
            <button
              type="button"
              id="btn-upload-ev3"
              onClick={onUploadToEv3}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-400 hover:bg-amber-300 text-emerald-950 transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
              title="Simpan program ke memori Brick EV3 agar bisa dijalankan tanpa kabel USB"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              <span>Simpan ke EV3</span>
            </button>
          )}
          {onToggleEv3Connect && (
            <button
              type="button"
              id="btn-connect-ev3"
              onClick={onToggleEv3Connect}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs ${
                ev3Connected
                  ? 'bg-lime-400/25 border-lime-300/60 text-white hover:bg-lime-400/35'
                  : 'bg-white/15 border-white/25 text-white hover:bg-white/25'
              }`}
              title={
                ev3Connected
                  ? `Terhubung ke ${ev3DeviceName || 'LEGO EV3'} — klik untuk putuskan`
                  : 'Hubungkan LEGO Mindstorms EV3 lewat kabel USB (Chrome/Edge)'
              }
            >
              {ev3Connected ? (
                <span className="w-2 h-2 rounded-full bg-lime-300 flex-shrink-0" />
              ) : (
                <svg className="w-3.5 h-3.5 opacity-90 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22v-5" />
                  <path d="M9 8V2" />
                  <path d="M15 8V2" />
                  <path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8z" />
                </svg>
              )}
              <span>{ev3Connected ? 'EV3 Terhubung' : 'Hubungkan EV3 (USB)'}</span>
            </button>
          )}
          {onToggleDarkMode && (
            <button
              type="button"
              onClick={onToggleDarkMode}
              className="p-2 rounded-lg text-xs text-white/80 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
              title={isDarkMode ? 'Mode Terang' : 'Mode Gelap'}
            >
              {isDarkMode ? (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Notifikasi Peringatan/Kesalahan yang Lembut & Bisa Ditutup */}
      {errorMessage && (
        <div
          role="alert"
          className={`px-5 py-2 text-xs font-medium border-t flex items-center justify-between gap-3 ${
            isDarkMode
              ? 'bg-slate-900/95 border-amber-500/30 text-amber-200'
              : 'bg-amber-50 border-amber-200 text-amber-950'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <svg
              className={`w-4 h-4 flex-shrink-0 ${isDarkMode ? 'text-amber-400' : 'text-amber-600'}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span className="truncate">{errorMessage}</span>
          </div>
          {onDismissError && (
            <button
              type="button"
              onClick={onDismissError}
              className={`px-2 py-0.5 rounded-md text-xs font-bold transition-colors cursor-pointer flex-shrink-0 ${
                isDarkMode
                  ? 'text-amber-300/80 hover:text-amber-100 hover:bg-slate-800'
                  : 'text-amber-700 hover:text-amber-950 hover:bg-amber-100'
              }`}
              title="Tutup pesan"
              aria-label="Tutup pesan"
            >
              ✕
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default ProgramToolbar;
