import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';

// ─── Tipe Data ───────────────────────────────────────────────────────────────

export interface ExampleProject {
  id: number;
  name: string;
  slug: string;
  description: string;
  difficulty: 'pemula' | 'menengah' | 'mahir';
  thumbnail: string | null;
  workspace_json: Record<string, unknown> | null;
  sort_order: number;
  tags?: string[];
  estimated_minutes?: number;
}

interface Props {
  exampleProjects?: ExampleProject[];
}

// ─── Proyek Contoh Default ───────────────────────────────────────────────────

const DEFAULT_EXAMPLE_PROJECTS: ExampleProject[] = [
  {
    id: 1,
    name: 'Robot Pemilih Jalur',
    slug: 'robot-pemilih-jalur',
    description: 'Bantu robot memilih arah di persimpangan menggunakan kondisi jika-maka.',
    difficulty: 'menengah',
    thumbnail: null,
    workspace_json: null,
    sort_order: 1,
    tags: ['Logika & sensor'],
    estimated_minutes: 15,
  },
  {
    id: 2,
    name: 'Robot Menghindari Rintangan',
    slug: 'menghindari-rintangan-virtual',
    description: 'Gunakan sensor jarak agar robot dapat berbelok sebelum menabrak benda.',
    difficulty: 'pemula',
    thumbnail: null,
    workspace_json: null,
    sort_order: 2,
    tags: ['Sensor jarak'],
    estimated_minutes: 10,
  },
  {
    id: 3,
    name: 'Robot Mengikuti Garis',
    slug: 'robot-mengikuti-garis',
    description: 'Arahkan robot mengikuti garis dengan membaca sensor dan menyesuaikan gerakan.',
    difficulty: 'menengah',
    thumbnail: null,
    workspace_json: null,
    sort_order: 3,
    tags: ['Sensor & perulangan'],
    estimated_minutes: 20,
  },
  {
    id: 4,
    name: 'Program Hitung Mundur Interaktif',
    slug: 'hitung-mundur-interaktif',
    description: 'Susun hitungan dari 3 hingga 1, lalu beri tanda saat robot siap bergerak.',
    difficulty: 'pemula',
    thumbnail: null,
    workspace_json: null,
    sort_order: 4,
    tags: ['Variabel & waktu'],
    estimated_minutes: 10,
  },
  {
    id: 5,
    name: 'Robot Bergerak Membentuk Pola',
    slug: 'robot-bergerak-membentuk-pola',
    description: 'Ulangi gerak maju dan putaran untuk membuat jalur berbentuk persegi.',
    difficulty: 'pemula',
    thumbnail: null,
    workspace_json: null,
    sort_order: 5,
    tags: ['Gerak & perulangan'],
    estimated_minutes: 15,
  },
];

const DIFFICULTY_LABELS: Record<string, string> = {
  pemula: 'Pemula',
  menengah: 'Menengah',
  mahir: 'Mahir',
};

const DIFFICULTY_COLORS: Record<string, string> = {
  pemula: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
  menengah: 'bg-amber-50 text-amber-800 border border-amber-200',
  mahir: 'bg-rose-50 text-rose-800 border border-rose-200',
};

// ─── Thumbnail Diagram Arena ─────────────────────────────────────────────────

function RobotIcon({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <image
        href="/images/robot/pose_default.png"
        x={-18}
        y={-20}
        width={36}
        height={40}
        preserveAspectRatio="xMidYMid meet"
      />
    </g>
  );
}

function ThumbnailDiagram({ slug }: { slug: string }) {
  if (slug.includes('jalur') || slug.includes('pemilih')) {
    return (
      <svg viewBox="0 0 300 132" className="w-full h-full" fill="none">
        <rect width="300" height="132" fill="#F8FAFC" />
        <line x1="80" y1="100" x2="140" y2="62" stroke="#10B981" strokeWidth="2.5" strokeDasharray="6,4" />
        <line x1="140" y1="62" x2="220" y2="34" stroke="#10B981" strokeWidth="2.5" strokeDasharray="6,4" />
        <line x1="140" y1="62" x2="110" y2="28" stroke="#94A3B8" strokeWidth="2.5" strokeDasharray="6,4" />
        <RobotIcon x={80} y={100} />
      </svg>
    );
  }

  if (slug.includes('rintangan')) {
    return (
      <svg viewBox="0 0 300 132" className="w-full h-full" fill="none">
        <rect width="300" height="132" fill="#F8FAFC" />
        <g transform="translate(130, 30)">
          <rect width="34" height="34" rx="6" fill="#FFEDD5" stroke="#EA580C" strokeWidth="1.5" />
          <line x1="9" y1="9" x2="25" y2="25" stroke="#EA580C" strokeWidth="2" strokeLinecap="round" />
          <line x1="25" y1="9" x2="9" y2="25" stroke="#EA580C" strokeWidth="2" strokeLinecap="round" />
        </g>
        <path d="M 147 100 C 147 76, 200 76, 200 42" stroke="#10B981" strokeWidth="2.5" strokeDasharray="6,4" fill="none" />
        <RobotIcon x={147} y={100} />
      </svg>
    );
  }

  if (slug.includes('garis')) {
    return (
      <svg viewBox="0 0 300 132" className="w-full h-full" fill="none">
        <rect width="300" height="132" fill="#F8FAFC" />
        <path
          d="M 60 94 L 110 94 C 170 94, 160 38, 220 38 L 245 38"
          stroke="#1E293B"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <RobotIcon x={60} y={94} />
      </svg>
    );
  }

  if (slug.includes('hitung')) {
    return (
      <svg viewBox="0 0 300 132" className="w-full h-full" fill="none">
        <rect width="300" height="132" fill="#F8FAFC" />
        <g transform="translate(75, 20)">
          <rect width="150" height="92" rx="12" fill="#0F172A" />
          <text x="75" y="64" fontSize="48" fill="#FFFFFF" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">
            3
          </text>
        </g>
      </svg>
    );
  }

  if (slug.includes('pola') || slug.includes('persegi')) {
    return (
      <svg viewBox="0 0 300 132" className="w-full h-full" fill="none">
        <rect width="300" height="132" fill="#F8FAFC" />
        <rect
          x="100"
          y="26"
          width="130"
          height="78"
          rx="4"
          stroke="#10B981"
          strokeWidth="2.5"
          strokeDasharray="6,4"
          fill="none"
        />
        <RobotIcon x={100} y={104} />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 300 132" className="w-full h-full" fill="none">
      <rect width="300" height="132" fill="#F8FAFC" />
      <RobotIcon x={150} y={66} />
    </svg>
  );
}

// ─── Halaman Contoh Proyek ───────────────────────────────────────────────────

export default function ExampleProjects({ exampleProjects = [] }: Props) {
  const [search, setSearch] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('semua');

  const allProjects = useMemo(() => {
    const list = [...exampleProjects];
    for (const defProj of DEFAULT_EXAMPLE_PROJECTS) {
      if (!list.some((p) => p.slug === defProj.slug)) {
        list.push(defProj);
      }
    }
    return list.sort((a, b) => a.sort_order - b.sort_order);
  }, [exampleProjects]);

  const filtered = useMemo(() => {
    return allProjects.filter((p) => {
      const matchSearch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.description.toLowerCase().includes(search.toLowerCase());
      const matchDiff =
        difficultyFilter === 'semua' || p.difficulty === difficultyFilter;
      return matchSearch && matchDiff;
    });
  }, [allProjects, search, difficultyFilter]);

  function handleOpenProject(project: ExampleProject) {
    router.visit(`/robokreasi?example=${project.slug}`);
  }

  function handleNewProject() {
    router.visit('/robokreasi');
  }

  return (
    <>
      <Head title="Contoh Proyek — RoboNusa" />

      <div className="min-h-screen bg-[#FAFAF9] flex flex-col font-sans text-slate-900">
        {/* ─── Navbar (Senada dengan Beranda & Workspace) ──────────────────── */}
        <header className="bg-emerald-600 text-white border-b border-emerald-700 sticky top-0 z-20">
          <div className="max-w-6xl mx-auto px-6 py-3.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-8">
              <a
                href="/beranda"
                className="text-xl sm:text-2xl font-black tracking-tight text-white"
              >
                RoboNusa!
              </a>

              <nav className="hidden sm:flex items-center gap-6 text-sm">
                <a
                  href="/beranda"
                  className="text-emerald-100 hover:text-white font-medium transition-colors"
                >
                  Beranda
                </a>
                <span className="text-white font-bold border-b-2 border-white/90 pb-0.5 cursor-default">
                  Contoh Proyek
                </span>
              </nav>
            </div>

            <div className="flex items-center gap-3">
              <a
                href="/beranda"
                className="sm:hidden text-xs font-semibold text-emerald-100 hover:text-white"
              >
                Beranda
              </a>
              <button
                type="button"
                onClick={handleNewProject}
                className="px-4 py-2 bg-white hover:bg-emerald-50 text-emerald-800 text-xs sm:text-sm font-bold rounded-xl transition-colors cursor-pointer"
              >
                Proyek Baru
              </button>
            </div>
          </div>
        </header>

        {/* ─── Konten Utama ────────────────────────────────────────────────── */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-6 pt-10 pb-14">
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Contoh Proyek
            </h1>
            <p className="text-slate-600 text-sm mt-1.5 max-w-xl">
              Pilih latihan siap pakai untuk dipelajari susunan bloknya, lalu ubah sesuai kebutuhanmu di editor.
            </p>
          </div>

          {/* Filter & Pencarian */}
          <div className="flex items-center justify-between gap-3 flex-wrap mb-7 pb-4 border-b border-slate-200">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="relative w-64">
                <svg
                  className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
                </svg>
                <input
                  type="text"
                  placeholder="Cari contoh proyek..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-600"
                />
              </div>

              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value)}
                className="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-600 cursor-pointer"
              >
                <option value="semua">Semua tingkat</option>
                <option value="pemula">Pemula</option>
                <option value="menengah">Menengah</option>
                <option value="mahir">Mahir</option>
              </select>
            </div>

            <span className="text-xs text-slate-500 font-medium">
              {filtered.length} proyek tersedia
            </span>
          </div>

          {/* Grid Kartu Proyek */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((project) => {
              const minutes = project.estimated_minutes ?? 15;
              const diffLabel = DIFFICULTY_LABELS[project.difficulty] ?? project.difficulty;
              const diffColor = DIFFICULTY_COLORS[project.difficulty] ?? 'bg-slate-100 text-slate-700';

              return (
                <div
                  key={project.id || project.slug}
                  className="border border-slate-200 rounded-2xl overflow-hidden bg-white hover:border-slate-300 transition-colors flex flex-col"
                >
                  <div className="h-[132px] bg-slate-50 border-b border-slate-200">
                    <ThumbnailDiagram slug={project.slug} />
                  </div>

                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex items-center justify-between mb-2.5">
                      <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md ${diffColor}`}>
                        {diffLabel}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">
                        {minutes} menit
                      </span>
                    </div>

                    <h2 className="font-bold text-slate-900 text-sm leading-snug mb-1.5">
                      {project.name}
                    </h2>
                    <p className="text-xs text-slate-600 leading-relaxed flex-1">
                      {project.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 mt-3.5 mb-5">
                      {(project.tags || ['Logika & sensor']).map((tag) => (
                        <span
                          key={tag}
                          className="text-[11px] text-slate-600 bg-slate-100 rounded-md px-2 py-0.5 font-medium"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenProject(project)}
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                    >
                      Buka Proyek
                    </button>
                  </div>
                </div>
              );
            })}

            {/* Kartu Mulai Kosong */}
            <div className="border border-dashed border-slate-300 bg-white rounded-2xl p-6 flex flex-col items-center justify-center text-center">
              <h2 className="text-base font-bold text-slate-900 mb-1.5">
                Mulai dari kanvas kosong
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed mb-6 max-w-xs">
                Buat program robot virtual atau LEGO EV3 sendiri dari awal sesuai idemu.
              </p>
              <button
                type="button"
                onClick={handleNewProject}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                Buat Proyek Baru
              </button>
            </div>
          </div>
        </main>

        {/* ─── Footer ──────────────────────────────────────────────────────── */}
        <footer className="border-t border-slate-200 bg-white py-5 px-6 text-xs text-slate-500">
          <div className="max-w-6xl mx-auto flex items-center justify-between flex-wrap gap-3">
            <span>
              <strong className="text-slate-700">RoboNusa!</strong> · ©{' '}
              {new Date().getFullYear()} Racer Robotic
            </span>
            <span>Proyek contoh dapat dimodifikasi dan disimpan ke komputer.</span>
          </div>
        </footer>
      </div>
    </>
  );
}
