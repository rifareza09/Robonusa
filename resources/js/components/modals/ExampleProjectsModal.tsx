/**
 * RoboNusa — Modal Contoh Proyek
 */

import React, { useState } from 'react';
import type { ExampleProject } from '../../types/robokreasi';

interface ExampleProjectsModalProps {
  isOpen: boolean;
  projects: ExampleProject[];
  onClose: () => void;
  onSelectProject: (project: ExampleProject) => void;
  isDarkMode?: boolean;
}

export const ExampleProjectsModal: React.FC<ExampleProjectsModalProps> = ({
  isOpen,
  projects,
  onClose,
  onSelectProject,
  isDarkMode = false,
}) => {
  const [selectedProject, setSelectedProject] = useState<ExampleProject | null>(
    projects.length > 0 ? projects[0] : null
  );

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (selectedProject) {
      onSelectProject(selectedProject);
      onClose();
    }
  };

  const getTopicTag = (project: ExampleProject): string => {
    if (project.slug.includes('jalur')) return 'Percabangan';
    if (project.slug.includes('rintangan')) return 'Kontrol & sensor';
    if (project.slug.includes('garis')) return 'Sensor garis';
    if (project.slug.includes('hitung')) return 'Variabel & kontrol';
    if (project.slug.includes('pola')) return 'Gerak & perulangan';
    return 'Latihan robotika';
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4 backdrop-blur-xs">
      <div
        className={`rounded-2xl shadow-xl max-w-4xl w-full overflow-hidden border flex flex-col max-h-[90vh] text-left ${
          isDarkMode
            ? 'bg-[#182235] border-slate-700 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        {/* Header */}
        <div
          className={`px-6 py-4 flex items-start justify-between border-b ${
            isDarkMode ? 'border-slate-700' : 'border-slate-200'
          }`}
        >
          <div>
            <h2 className="text-lg font-extrabold tracking-tight">Contoh Proyek</h2>
            <p className={`text-xs mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Pilih satu latihan untuk dimuat ke ruang pemrograman.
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

        {/* Grid Proyek */}
        <div
          className={`p-5 overflow-y-auto flex-1 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 ${
            isDarkMode ? 'bg-[#111827]' : 'bg-slate-50'
          }`}
        >
          {projects.map((project) => {
            const isSelected = selectedProject?.id === project.id;
            const topic = getTopicTag(project);

            return (
              <div
                key={project.id}
                onClick={() => setSelectedProject(project)}
                className={`flex flex-col justify-between p-4 rounded-xl border-2 transition-colors cursor-pointer text-left ${
                  isSelected
                    ? isDarkMode
                      ? 'border-emerald-500 bg-emerald-950/35'
                      : 'border-emerald-600 bg-emerald-50/50'
                    : isDarkMode
                      ? 'border-slate-700 bg-[#182235] hover:border-slate-500'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div>
                  <span
                    className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md mb-2.5 ${
                      isDarkMode
                        ? 'bg-slate-800 text-emerald-300'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {topic}
                  </span>

                  <h3 className="font-bold text-sm leading-snug">{project.name}</h3>
                  <p
                    className={`text-xs mt-1.5 leading-relaxed ${
                      isDarkMode ? 'text-slate-400' : 'text-slate-600'
                    }`}
                  >
                    {project.description}
                  </p>
                </div>

                <div
                  className={`pt-3 mt-3 border-t flex items-center justify-between text-[11px] ${
                    isDarkMode ? 'border-slate-700/80' : 'border-slate-100'
                  }`}
                >
                  <span className={isDarkMode ? 'text-slate-400' : 'text-slate-500'}>
                    {project.difficulty
                      ? project.difficulty.charAt(0).toUpperCase() + project.difficulty.slice(1)
                      : 'Pemula'}
                  </span>
                  {isSelected ? (
                    <span className="font-bold text-emerald-600">Dipilih</span>
                  ) : (
                    <span className={isDarkMode ? 'text-slate-400 font-semibold' : 'text-slate-600 font-semibold'}>
                      Pilih
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Catatan */}
        <div
          className={`px-6 py-2.5 border-t text-xs ${
            isDarkMode
              ? 'bg-slate-800/60 border-slate-700 text-slate-300'
              : 'bg-amber-50/70 border-amber-200/70 text-amber-900'
          }`}
        >
          Memuat contoh proyek akan mengganti blok yang ada di kanvas saat ini.
        </div>

        {/* Footer */}
        <div
          className={`px-6 py-3.5 border-t flex items-center justify-end gap-2.5 ${
            isDarkMode ? 'border-slate-700 bg-[#182235]' : 'border-slate-200 bg-white'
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
            type="button"
            onClick={handleConfirm}
            disabled={!selectedProject}
            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
          >
            Gunakan Contoh
          </button>
        </div>
      </div>
    </div>
  );
};
