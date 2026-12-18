import React from 'react';
import { Head } from '@inertiajs/react';

/**
 * RoboNusa — Halaman Beranda
 * Desain bersih, langsung pada produk nyata (Simulator + LEGO Mindstorms EV3),
 * tanpa elemen dekoratif berlebihan.
 */
export default function Home() {
  return (
    <>
      <Head title="Beranda — RoboNusa" />

      <div className="min-h-screen bg-[#FAFAF9] text-slate-900 font-sans flex flex-col selection:bg-emerald-100 selection:text-emerald-900">
        {/* ─── Navbar ──────────────────────────────────────────────────────── */}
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
                <span className="text-white font-bold border-b-2 border-white/90 pb-0.5 cursor-default">
                  Beranda
                </span>
                <a
                  href="/contoh-proyek"
                  className="text-emerald-100 hover:text-white font-medium transition-colors"
                >
                  Contoh Proyek
                </a>
              </nav>
            </div>

            <div className="flex items-center gap-3">
              <a
                href="/contoh-proyek"
                className="sm:hidden text-xs font-semibold text-emerald-100 hover:text-white"
              >
                Contoh
              </a>
              <a
                href="/robokreasi"
                className="px-4 py-2 bg-white hover:bg-emerald-50 text-emerald-800 text-xs sm:text-sm font-bold rounded-xl transition-colors"
              >
                Buka Editor
              </a>
            </div>
          </div>
        </header>

        {/* ─── Konten Utama ────────────────────────────────────────────────── */}
        <main className="flex-1 w-full">
          {/* Hero: Produk Nyata di Atas Lipatan */}
          <section className="max-w-6xl mx-auto px-6 pt-12 pb-14 md:pt-16 md:pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Sisi Kiri: Pesan Utama */}
              <div className="lg:col-span-6">
                <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-slate-900 tracking-tight leading-[1.14]">
                  Belajar logika pemrograman lewat blok visual dan simulator robot.
                </h1>

                <p className="mt-5 text-base text-slate-600 leading-relaxed max-w-lg">
                  RoboNusa adalah ruang belajar koding berbasis web berbahasa Indonesia untuk
                  siswa. Susun blok perintah, uji algoritma di panggung simulator bersama Robo,
                  Bambang, atau Mobil EV3, pelajari padanan kode Python dan Java, serta dukung
                  eksperimen robotika LEGO EV3.
                </p>

                <div className="mt-8 flex items-center gap-3 flex-wrap">
                  <a
                    href="/robokreasi"
                    className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl transition-colors"
                  >
                    Mulai Koding
                  </a>
                  <a
                    href="/contoh-proyek"
                    className="px-5 py-3 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm rounded-xl border border-slate-300 transition-colors"
                  >
                    Lihat Contoh Proyek
                  </a>
                </div>
              </div>

              {/* Sisi Kanan: Pratinjau Mini Workspace Nyata */}
              <div className="lg:col-span-6">
                <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
                  {/* Bar atas mini */}
                  <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700">Ruang Kerja RoboNusa</span>
                    <span className="text-slate-400 font-mono text-[11px]">Simulasi + USB EV3</span>
                  </div>

                  {/* Isi split: blok kiri + panggung kanan */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
                    {/* Contoh tumpukan blok nyata */}
                    <div className="sm:col-span-6 p-4 bg-[#F8FAFC] flex flex-col justify-center gap-1.5">
                      <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#0D9488] text-white text-xs font-bold w-fit">
                        <span>ketika bendera hijau diklik</span>
                      </div>
                      <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#65A30D] text-white text-xs font-bold w-fit ml-2">
                        <span>EV3 Maju</span>
                        <span className="px-1.5 py-0.5 rounded bg-white text-slate-900 text-[11px]">
                          50
                        </span>
                        <span className="text-lime-100 font-medium">1 dtk</span>
                      </div>
                      <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#65A30D] text-white text-xs font-bold w-fit ml-2">
                        <span>EV3 Belok Kanan</span>
                        <span className="px-1.5 py-0.5 rounded bg-white text-slate-900 text-[11px]">
                          60°
                        </span>
                      </div>
                      <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-bold w-fit ml-2">
                        <span>Maju sejauh</span>
                        <span className="px-1.5 py-0.5 rounded bg-white text-slate-900 text-[11px]">
                          10
                        </span>
                      </div>
                    </div>

                    {/* Panggung mini dengan sprite asli */}
                    <div
                      className="sm:col-span-6 p-5 bg-white flex flex-col items-center justify-center relative min-h-[190px]"
                      style={{
                        backgroundImage:
                          'radial-gradient(#CBD5E1 1px, transparent 1px)',
                        backgroundSize: '18px 18px',
                      }}
                    >
                      <div className="flex items-end justify-center gap-4">
                        <img
                          src="/images/robot/pose_default.png"
                          alt="Karakter Robo"
                          className="w-14 h-14 object-contain"
                        />
                        <img
                          src="/images/ev3/car_default.png"
                          alt="Karakter Mobil EV3"
                          className="w-16 h-16 object-contain"
                        />
                        <img
                          src="/images/bambang/pose_default.png"
                          alt="Karakter Bambang"
                          className="w-14 h-16 object-contain"
                        />
                      </div>
                      <span className="mt-4 text-[11px] font-semibold text-slate-500 bg-white/90 px-2.5 py-0.5 rounded-md border border-slate-200">
                        Robo · Mobil EV3 · Bambang
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ─── Alur Kerja Singkat (3 Langkah Bernomor) ────────────────────── */}
          <section className="border-t border-slate-200 bg-white">
            <div className="max-w-6xl mx-auto px-6 py-14">
              <h2 className="text-lg font-extrabold text-slate-900 tracking-tight mb-8">
                Cara Menggunakan RoboNusa
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div>
                  <div className="text-xs font-mono font-bold text-emerald-700 mb-2">01</div>
                  <h3 className="text-base font-bold text-slate-900 mb-1.5">
                    Susun blok perintah
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Pilih blok gerakan, perulangan, sensor, atau blok khusus motor LEGO EV3
                    dengan istilah Bahasa Indonesia yang mudah dipahami siswa.
                  </p>
                </div>

                <div>
                  <div className="text-xs font-mono font-bold text-emerald-700 mb-2">02</div>
                  <h3 className="text-base font-bold text-slate-900 mb-1.5">
                    Uji langsung di simulator
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Klik bendera hijau untuk melihat karakter bergerak di panggung, ganti pose
                    atau pasang aksesoris Nusantara, dan lihat padanan kode teksnya.
                  </p>
                </div>

                <div>
                  <div className="text-xs font-mono font-bold text-emerald-700 mb-2">03</div>
                  <h3 className="text-base font-bold text-slate-900 mb-1.5">
                    Hubungkan ke LEGO EV3 via USB
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Colokkan kabel USB ke Brick EV3 melalui Chrome atau Edge untuk menjalankan
                    roda secara langsung atau menyimpan program ke memori EV3.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* ─── Footer ──────────────────────────────────────────────────────── */}
        <footer className="border-t border-slate-200 bg-[#FAFAF9] py-5 px-6 text-xs text-slate-500">
          <div className="max-w-6xl mx-auto flex items-center justify-between flex-wrap gap-3">
            <span>
              <strong className="text-slate-700">RoboNusa!</strong> · ©{' '}
              {new Date().getFullYear()} Racer Robotic
            </span>

            <div className="flex items-center gap-5 font-medium">
              <a href="/contoh-proyek" className="hover:text-emerald-700 transition-colors">
                Contoh Proyek
              </a>
              <a href="/robokreasi" className="hover:text-emerald-700 transition-colors">
                Ruang Pemrograman
              </a>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
