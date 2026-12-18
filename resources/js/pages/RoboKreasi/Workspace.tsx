/**
 * RoboKreasi — Halaman Workspace Utama
 * Mengacu pada Desain Sistem Figma:
 * - "Ruang pemrograman • Desktop terang.png"
 * - "Kit desain • RoboNusa.png"
 * - "Workspace • Contoh Proyek.png"
 * - "Workspace • Simpan proyek.png"
 * - "Workspace • Buka proyek lokal.png"
 * - "Workspace • Kode teks terbuka.png"
 */

import React, { useState, useCallback, useEffect } from 'react';
import { Head } from '@inertiajs/react';

import { useBlocklyWorkspace } from '../../hooks/useBlocklyWorkspace';
import { useSimulator } from '../../hooks/useSimulator';
import { SimulatorCanvas } from '../../components/simulator/SimulatorCanvas';
import { ProgramToolbar } from '../../components/blockly/ProgramToolbar';
import { CodeViewerPanel } from '../../components/blockly/CodeViewerPanel';
import { SaveProjectModal } from '../../components/modals/SaveProjectModal';
import { OpenProjectModal } from '../../components/modals/OpenProjectModal';
import { ExampleProjectsModal } from '../../components/modals/ExampleProjectsModal';
import { InteractiveTourModal } from '../../components/modals/InteractiveTourModal';
import { UnsavedChangesModal, type UnsavedModalMode } from '../../components/modals/UnsavedChangesModal';

import {
  exportProjectAsJSON,
  importProjectFromSelectedFile,
  loadExampleProject,
} from '../../lib/projectStorage';
import { ev3UsbClient } from '../../lib/ev3UsbClient';
import { compileWorkspaceToEv3Rbf, sanitizeEv3ProjectName } from '../../lib/ev3RbfCompiler';

import type { WorkspacePageProps, ExampleProject } from '../../types/robokreasi';

// ─── Komponen Halaman ─────────────────────────────────────────────────────────

const Workspace: React.FC<WorkspacePageProps> = ({
  blockCategories: _blockCategories = [],
  blockDefinitions: _blockDefinitions = [],
  exampleProjects = [],
  guides = [],
}) => {
  const [projectName, setProjectName] = useState('Proyek Saya');
  const [notificationMessage, setNotificationMessage] = useState<string | null>(null);
  const [isSavedLocally, setIsSavedLocally] = useState(false);

  // Modal states sesuai Figma
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isOpenModalOpen, setIsOpenModalOpen] = useState(false);
  const [isExamplesModalOpen, setIsExamplesModalOpen] = useState(false);
  const [isCodeViewerOpen, setIsCodeViewerOpen] = useState(false);
  const [isTourModalOpen, setIsTourModalOpen] = useState(false);
  const [generatedCode, setGeneratedCode] = useState<string>('');
  const [missionTip, setMissionTip] = useState<{ title: string; desc: string } | null>(null);
  const [mobileTab, setMobileTab] = useState<'program' | 'simulator'>('program');
  const [ev3Connected, setEv3Connected] = useState<boolean>(() => ev3UsbClient.isConnected());
  const [ev3DeviceName, setEv3DeviceName] = useState<string | null>(() => ev3UsbClient.getDeviceName());

  useEffect(() => {
    return ev3UsbClient.subscribe((connected, name) => {
      setEv3Connected(connected);
      setEv3DeviceName(name);
    });
  }, []);

  // Konfirmasi Perubahan Belum Disimpan Sesuai Figma
  const [unsavedConfirmation, setUnsavedConfirmation] = useState<{
    isOpen: boolean;
    mode: UnsavedModalMode;
    pendingAction: (() => void) | null;
  }>({ isOpen: false, mode: 'open', pendingAction: null });

  // Mode Gelap Sesuai Figma ("Ruang pemrograman • Desktop gelap.png")
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('robokreasi_theme') === 'dark';
    }
    return false;
  });

  const toggleDarkMode = useCallback(() => {
    setIsDarkMode((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        localStorage.setItem('robokreasi_theme', next ? 'dark' : 'light');
      }
      return next;
    });
  }, []);

  // Blockly workspace
  const {
    workspaceRef,
    workspace,
    blockCount,
    canUndo,
    canRedo,
    undo,
    redo,
    getCode,
  } = useBlocklyWorkspace();

  // Simulator
  const {
    simulatorState,
    programStatus,
    errorMessage,
    clearError,
    arenaMode,
    setArenaMode,
    addObstacle,
    removeObstacle,
    addLine,
    removeLine,
    runProgram,
    stopProgram,
    resetSimulator,
    setCharacter,
    setCostume,
    toggleAccessory,
    setAccessories,
    setSize,
  } = useSimulator();

  // ─── Notifikasi Toast ──────────────────────────────────────────────────────

  const showNotification = useCallback((message: string) => {
    setNotificationMessage(message);
    setTimeout(() => setNotificationMessage(null), 4000);
  }, []);

  const handleToggleEv3Connect = useCallback(async () => {
    if (ev3UsbClient.isConnected()) {
      await ev3UsbClient.disconnect();
      showNotification('Koneksi LEGO EV3 diputus.');
      return;
    }
    const res = await ev3UsbClient.connect();
    if (res.ok) {
      showNotification(`${res.deviceName || 'LEGO EV3'} terhubung lewat USB.`);
    } else if (res.error) {
      showNotification(res.error);
    }
  }, [showNotification]);

  const handleUploadToEv3 = useCallback(async () => {
    if (!workspace) {
      showNotification('Workspace belum siap.');
      return;
    }
    if (!ev3UsbClient.isConnected()) {
      showNotification('Hubungkan EV3 lewat USB terlebih dahulu.');
      return;
    }

    const compiled = compileWorkspaceToEv3Rbf(workspace);
    if (!compiled.ok || !compiled.rbf) {
      showNotification(compiled.error || 'Gagal mengompilasi program EV3.');
      return;
    }

    const safeName = sanitizeEv3ProjectName(projectName);
    const uploadRes = await ev3UsbClient.uploadRbfProgram(safeName, compiled.rbf);
    if (uploadRes.ok) {
      showNotification(`Tersimpan di EV3. Buka menu Projects → ${safeName} di layar Brick EV3.`);
    } else {
      showNotification(uploadRes.error || 'Gagal menyimpan ke EV3.');
    }
  }, [workspace, projectName, showNotification]);

  // ─── Handlers Eksekusi & Simpan ─────────────────────────────────────────────

  const handleRun = useCallback(async () => {
    const result = getCode?.();
    if (!result) {
      showNotification('Tidak dapat membuat program. Workspace mungkin kosong.');
      return;
    }
    if (
      (result.allBlockTypes.includes('sensor_line') ||
        result.allBlockTypes.includes('motion_forward_until_line')) &&
      simulatorState.arena.lines.length === 0
    ) {
      showNotification('Program memakai sensor garis. Pilih Arena "Garis" atau klik "+ Garis" untuk menggambar lintasan.');
    }
    await runProgram(result.code, result.topBlocks, result.allBlockTypes);
  }, [getCode, runProgram, simulatorState.arena.lines.length, showNotification]);

  const handleExport = useCallback((name: string) => {
    if (!workspace) {
      showNotification('Workspace belum siap.');
      return;
    }
    try {
      exportProjectAsJSON(
        workspace,
        name,
        simulatorState.robot.character,
        simulatorState.robot.accessories
      );
      setIsSavedLocally(true);
      showNotification(`Proyek "${name}" berhasil diunduh ke komputer.`);
    } catch {
      showNotification('Gagal menyimpan proyek. Silakan coba lagi.');
    }
  }, [workspace, simulatorState.robot.character, simulatorState.robot.accessories, showNotification]);

  const handleFileImport = useCallback((file: File) => {
    if (!workspace) {
      showNotification('Workspace belum siap.');
      return;
    }
    importProjectFromSelectedFile(file, workspace, (result) => {
      if (result.success) {
        if (result.projectName) setProjectName(result.projectName);
        resetSimulator();
        if (result.character) setCharacter(result.character);
        if (result.accessories) setAccessories(result.accessories);
        setIsSavedLocally(true);
        showNotification(`Proyek "${result.projectName ?? 'Proyek'}" berhasil dibuka.`);
      } else {
        showNotification(result.error ?? 'Gagal membuka berkas.');
      }
    });
  }, [workspace, resetSimulator, setCharacter, setAccessories, showNotification]);

  const handleLoadExample = useCallback((project: ExampleProject) => {
    if (!workspace) {
      showNotification('Workspace belum siap.');
      return;
    }
    const result = loadExampleProject(workspace, project.workspace_json);
    if (result.success) {
      setProjectName(project.name);
      setMissionTip({
        title: project.name,
        desc: project.description,
      });
      setIsSavedLocally(false);
      resetSimulator();

      // Sesuaikan arena latihan sesuai jenis proyek contoh
      if (project.slug.includes('rintangan')) {
        setArenaMode('obstacles');
      } else if (project.slug.includes('garis') || project.slug.includes('jalur')) {
        setArenaMode('lines');
      } else {
        setArenaMode('empty');
      }

      showNotification(`Proyek contoh "${project.name}" berhasil dimuat.`);
    } else {
      showNotification(result.error ?? 'Gagal memuat proyek contoh.');
    }
  }, [workspace, resetSimulator, setArenaMode, showNotification]);

  // Muat proyek contoh secara otomatis jika terdapat parameter query ?example=<slug>
  useEffect(() => {
    if (!workspace || exampleProjects.length === 0) return;
    try {
      const params = new URLSearchParams(window.location.search);
      const exampleSlug = params.get('example');
      if (exampleSlug) {
        const found = exampleProjects.find((p) => p.slug === exampleSlug);
        if (found) {
          handleLoadExample(found);
          window.history.replaceState({}, '', window.location.pathname);
        }
      }
    } catch {
      // ignore
    }
  }, [workspace, exampleProjects, handleLoadExample]);

  // Konfirmasi sebelum membuka proyek lain / keluar jika ada perubahan yang belum disimpan
  const confirmIfUnsaved = useCallback(
    (action: () => void, mode: UnsavedModalMode = 'open') => {
      if (blockCount > 1 && !isSavedLocally) {
        setUnsavedConfirmation({
          isOpen: true,
          mode,
          pendingAction: action,
        });
      } else {
        action();
      }
    },
    [blockCount, isSavedLocally]
  );

  const handleNavigateHome = useCallback(() => {
    confirmIfUnsaved(() => {
      window.location.href = '/beranda';
    }, 'leave');
  }, [confirmIfUnsaved]);

  // Toggle panel kode teks
  const handleToggleCodeViewer = useCallback(() => {
    if (!isCodeViewerOpen) {
      const res = getCode?.();
      setGeneratedCode(res?.code || '// Belum ada blok program di workspace.');
      setIsCodeViewerOpen(true);
    } else {
      setIsCodeViewerOpen(false);
    }
  }, [isCodeViewerOpen, getCode]);

  // Keyboard shortcuts (Ctrl+Z: Undo, Ctrl+Y: Redo)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        redo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  // Perbarui preview kode teks jika panel kode terbuka dan workspace berubah
  useEffect(() => {
    if (isCodeViewerOpen && workspace) {
      const listener = () => {
        const res = getCode?.();
        if (res?.code) {
          setGeneratedCode(res.code);
        }
      };
      workspace.addChangeListener(listener);
      return () => workspace.removeChangeListener(listener);
    }
  }, [isCodeViewerOpen, workspace, getCode]);

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <>
      <Head title={`RoboKreasi — ${projectName}`} />

      {/* Notifikasi Toast */}
      {notificationMessage && (
        <div
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl shadow-xl text-sm font-semibold text-white bg-gray-900 border border-gray-700 max-w-md text-center transition-all animate-in fade-in slide-in-from-top-3 duration-200"
        >
          {notificationMessage}
        </div>
      )}

      {/* Layout Utama Full Screen PictoBlox */}
      <div className={`flex flex-col h-screen ${isDarkMode ? 'dark bg-[#0F172A] text-gray-100' : 'bg-[#F0F2F5] text-gray-800'} overflow-hidden font-sans`}>
        {/* Header Navigasi */}
        <header className="flex-shrink-0 relative z-[60]">
          <ProgramToolbar
            programStatus={programStatus}
            canUndo={canUndo}
            canRedo={canRedo}
            errorMessage={errorMessage}
            projectName={projectName}
            onRun={handleRun}
            onStop={stopProgram}
            onReset={resetSimulator}
            onUndo={undo}
            onRedo={redo}
            onExport={() => setIsSaveModalOpen(true)}
            onImport={() => confirmIfUnsaved(() => setIsOpenModalOpen(true))}
            onProjectNameChange={setProjectName}
            onOpenGuide={() => setIsTourModalOpen(true)}
            onOpenExamplesModal={exampleProjects.length > 0 ? () => confirmIfUnsaved(() => setIsExamplesModalOpen(true)) : undefined}
            onNavigateHome={handleNavigateHome}
            isSavedLocally={isSavedLocally}
            isDarkMode={isDarkMode}
            onToggleDarkMode={toggleDarkMode}
            onDismissError={clearError}
            ev3Connected={ev3Connected}
            ev3DeviceName={ev3DeviceName}
            onToggleEv3Connect={handleToggleEv3Connect}
            onUploadToEv3={handleUploadToEv3}
          />
        </header>

        {/* Switcher Tab Layar Kecil (Mobile / Tablet) Sesuai Figma */}
        <div className={`lg:hidden flex border-b ${isDarkMode ? 'bg-[#1E293B] border-gray-800' : 'bg-white border-gray-200'}`}>
          <button
            type="button"
            onClick={() => setMobileTab('program')}
            className={`flex-1 py-2.5 flex items-center justify-center gap-2 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
              mobileTab === 'program'
                ? 'border-blue-600 text-blue-600 bg-blue-50/30'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2">
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
            </svg>
            <span>Program</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('simulator')}
            className={`flex-1 py-2.5 flex items-center justify-center gap-2 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
              mobileTab === 'simulator'
                ? 'border-blue-600 text-blue-600 bg-blue-50/30'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
            <span>Simulasi</span>
          </button>
        </div>

        {/* Area Konten Utama (Editor Tengah & Simulator/Kode Kanan) */}
        <main className="flex flex-1 overflow-hidden gap-3 p-3">
          {/* Kolom Tengah: Editor Blok Blockly */}
          <div
            id="block-category-panel"
            className={`flex-1 min-w-0 ${isDarkMode ? 'bg-[#182235] border-slate-700/80' : 'bg-white border-gray-200/90'} rounded-2xl shadow-sm overflow-hidden border ${
              mobileTab === 'program' ? 'flex' : 'hidden lg:flex'
            } flex-col`}
          >


            {/* Banner Misi/Tantangan Sesuai Figma (jika ada proyek contoh aktif) */}
            {missionTip && (
              <div
                className={`mx-4 mt-2.5 mb-1 p-3 rounded-2xl border flex items-center justify-between text-xs shadow-2xs animate-in fade-in slide-in-from-top-2 duration-150 ${
                  isDarkMode
                    ? 'bg-slate-800/90 border-slate-700 text-slate-100'
                    : 'bg-gradient-to-r from-blue-50/90 to-indigo-50/70 border-blue-200/80'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shadow-xs flex-shrink-0">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="9" />
                      <circle cx="12" cy="12" r="4" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <h4 className={`font-bold text-xs truncate ${isDarkMode ? 'text-slate-100' : 'text-gray-900'}`}>{missionTip.title}</h4>
                    <p className={`text-[11px] mt-0.5 line-clamp-1 ${isDarkMode ? 'text-slate-400' : 'text-gray-600'}`}>{missionTip.desc}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMissionTip(null)}
                  className={`p-1 text-xs rounded-lg transition-colors cursor-pointer flex-shrink-0 ml-2 ${
                    isDarkMode ? 'text-slate-400 hover:text-slate-200' : 'text-gray-400 hover:text-gray-600'
                  }`}
                  title="Sembunyikan panduan misi"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Target Injeksi Blockly dengan Floating Toolbar PictoBlox */}
            <div className="relative flex-1 w-full overflow-hidden">
              <div
                id="blockly-workspace"
                ref={workspaceRef}
                className="w-full h-full"
              />

              {/* Floating Action Controls PictoBlox (Undo, Redo, Zoom) */}
              <div
                className={`absolute right-3 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-1.5 backdrop-blur-xs p-1.5 rounded-2xl border shadow-md transition-colors ${
                  isDarkMode
                    ? 'bg-[#182235]/95 border-slate-700'
                    : 'bg-white/95 border-gray-200'
                }`}
              >
                <button
                  type="button"
                  onClick={undo}
                  disabled={!canUndo}
                  className={`w-8 h-8 rounded-xl flex items-center justify-center disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer text-sm ${
                    isDarkMode
                      ? 'text-slate-200 hover:bg-slate-700 hover:text-emerald-300'
                      : 'text-gray-700 hover:bg-purple-50 hover:text-purple-700'
                  }`}
                  title="Urungkan (Ctrl+Z)"
                >
                  ↶
                </button>
                <button
                  type="button"
                  onClick={redo}
                  disabled={!canRedo}
                  className={`w-8 h-8 rounded-xl flex items-center justify-center disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer text-sm ${
                    isDarkMode
                      ? 'text-slate-200 hover:bg-slate-700 hover:text-emerald-300'
                      : 'text-gray-700 hover:bg-purple-50 hover:text-purple-700'
                  }`}
                  title="Ulangi (Ctrl+Y)"
                >
                  ↷
                </button>
                <div className={`h-px mx-1 ${isDarkMode ? 'bg-slate-700' : 'bg-gray-200'}`} />
                <button
                  type="button"
                  onClick={() => workspace?.zoomCenter(1)}
                  className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors cursor-pointer text-sm font-bold ${
                    isDarkMode
                      ? 'text-slate-200 hover:bg-slate-700 hover:text-emerald-300'
                      : 'text-gray-700 hover:bg-purple-50 hover:text-purple-700'
                  }`}
                  title="Perbesar (Zoom In)"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => workspace?.zoomCenter(-1)}
                  className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors cursor-pointer text-sm font-bold ${
                    isDarkMode
                      ? 'text-slate-200 hover:bg-slate-700 hover:text-emerald-300'
                      : 'text-gray-700 hover:bg-purple-50 hover:text-purple-700'
                  }`}
                  title="Perkecil (Zoom Out)"
                >
                  −
                </button>
                <button
                  type="button"
                  onClick={() => {
                    workspace?.setScale(0.9);
                    workspace?.scrollCenter();
                  }}
                  className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors cursor-pointer text-sm font-bold ${
                    isDarkMode
                      ? 'text-slate-200 hover:bg-slate-700 hover:text-emerald-300'
                      : 'text-gray-700 hover:bg-purple-50 hover:text-purple-700'
                  }`}
                  title="Reset Zoom"
                >
                  =
                </button>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Simulator Robot ATAU Panel Kode Teks */}
          <div className={`w-full lg:w-[420px] xl:w-[450px] flex-shrink-0 flex-col gap-2 overflow-hidden ${
            mobileTab === 'simulator' ? 'flex' : 'hidden lg:flex'
          }`}>
            {isCodeViewerOpen ? (
              <CodeViewerPanel
                code={generatedCode}
                onClose={() => setIsCodeViewerOpen(false)}
                isDarkMode={isDarkMode}
              />
            ) : (
              <>
                <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                  <SimulatorCanvas
                    state={simulatorState}
                    programStatus={programStatus}
                    width={500}
                    height={400}
                    arenaMode={arenaMode}
                    onArenaModeChange={setArenaMode}
                    onAddObstacle={(x, y) => {
                      const ok = addObstacle(x, y);
                      if (!ok) {
                        showNotification('Tidak bisa menaruh rintangan tepat di atas posisi karakter.');
                      }
                    }}
                    onRemoveObstacle={removeObstacle}
                    onAddLine={(x1, y1, x2, y2) => {
                      const ok = addLine(x1, y1, x2, y2);
                      if (!ok) {
                        showNotification('Garis terlalu pendek. Klik dua titik yang sedikit lebih berjauhan.');
                      }
                    }}
                    onRemoveLine={removeLine}
                    onRun={handleRun}
                    onStop={stopProgram}
                    onReset={resetSimulator}
                    onCharacterChange={setCharacter}
                    onCostumeChange={setCostume}
                    onToggleAccessory={toggleAccessory}
                    onSizeChange={setSize}
                    onToggleCodeViewer={handleToggleCodeViewer}
                    isDarkMode={isDarkMode}
                  />
                </div>
              </>
            )}
          </div>
        </main>
      </div>

      {/* ─── Modal Dialogs (Sesuai Figma) ─────────────────────────────────── */}

      {/* Modal Tur Panduan Interaktif 3 Langkah */}
      <InteractiveTourModal
        isOpen={isTourModalOpen}
        onClose={() => setIsTourModalOpen(false)}
        isDarkMode={isDarkMode}
      />

      {/* Modal Konfirmasi Buka Proyek Lain / Keluar (Unsaved Changes) */}
      <UnsavedChangesModal
        isOpen={unsavedConfirmation.isOpen}
        mode={unsavedConfirmation.mode}
        projectName={projectName}
        isDarkMode={isDarkMode}
        onSaveAndProceed={() => {
          handleExport(projectName);
          const act = unsavedConfirmation.pendingAction;
          setUnsavedConfirmation((prev) => ({ ...prev, isOpen: false, pendingAction: null }));
          act?.();
        }}
        onProceedWithoutSaving={() => {
          const act = unsavedConfirmation.pendingAction;
          setUnsavedConfirmation((prev) => ({ ...prev, isOpen: false, pendingAction: null }));
          act?.();
        }}
        onCancel={() => {
          setUnsavedConfirmation((prev) => ({ ...prev, isOpen: false, pendingAction: null }));
        }}
      />

      {/* Modal Simpan Proyek */}
      <SaveProjectModal
        isOpen={isSaveModalOpen}
        initialProjectName={projectName}
        isDarkMode={isDarkMode}
        onClose={() => setIsSaveModalOpen(false)}
        onSave={(name) => {
          setProjectName(name);
          handleExport(name);
        }}
      />

      {/* Modal Buka Proyek */}
      <OpenProjectModal
        isOpen={isOpenModalOpen}
        isDarkMode={isDarkMode}
        onClose={() => setIsOpenModalOpen(false)}
        onFileSelect={handleFileImport}
      />

      {/* Modal Contoh Proyek */}
      <ExampleProjectsModal
        isOpen={isExamplesModalOpen}
        projects={exampleProjects}
        isDarkMode={isDarkMode}
        onClose={() => setIsExamplesModalOpen(false)}
        onSelectProject={handleLoadExample}
      />
    </>
  );
};

// ─── Error Boundary ──────────────────────────────────────────────────────────

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('[RoboKreasi Workspace Error]', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center h-screen bg-gray-50 p-6 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center text-3xl mb-4">
            🤖⚠️
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Terjadi Kesalahan di Workspace</h2>
          <p className="text-sm text-gray-600 max-w-md mb-4 font-mono bg-white p-3 rounded border border-gray-200">
            {this.state.error?.message ?? 'Kesalahan tidak diketahui'}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow"
          >
            🔄 Muat Ulang Halaman
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const WorkspacePage: React.FC<WorkspacePageProps> = (props) => (
  <ErrorBoundary>
    <Workspace {...props} />
  </ErrorBoundary>
);

export default WorkspacePage;
