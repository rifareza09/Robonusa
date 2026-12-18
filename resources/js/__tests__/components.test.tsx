/**
 * Tests — UI Components (Toolbar, Simulator Canvas, Example Projects Panel)
 */

import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ProgramToolbar } from '../components/blockly/ProgramToolbar';
import { ExampleProjectsPanel } from '../components/blockly/ExampleProjectsPanel';
import { SimulatorCanvas } from '../components/simulator/SimulatorCanvas';
import { InteractiveTourModal } from '../components/modals/InteractiveTourModal';
import { CodeViewerPanel, translateProgramCode } from '../components/blockly/CodeViewerPanel';
import { buildToolboxConfig } from '../components/blockly/toolboxConfig';
import { createDefaultArena } from '../components/simulator/robotSimulator';
import type { ExampleProject, SimulatorState } from '../types/robokreasi';

describe('Toolbox Configuration', () => {
  it('harus memiliki semua 9 kategori yang disyaratkan termasuk LEGO EV3', () => {
    const toolbox = buildToolboxConfig() as {
      kind: string;
      contents: Array<{ kind: string; name: string }>;
    };
    expect(toolbox.kind).toBe('categoryToolbox');

    const names = toolbox.contents.map((c) => c.name);
    expect(names.some((n) => n.includes('Kejadian'))).toBe(true);
    expect(names.some((n) => n.includes('Gerakan'))).toBe(true);
    expect(names.some((n) => n.includes('Kontrol'))).toBe(true);
    expect(names.some((n) => n.includes('Operator'))).toBe(true);
    expect(names.some((n) => n.includes('Variabel'))).toBe(true);
    expect(names.some((n) => n.includes('Sensor'))).toBe(true);
    expect(names.some((n) => n.includes('Tampilan'))).toBe(true);
    expect(names.some((n) => n.includes('Suara'))).toBe(true);
    expect(names.some((n) => n.includes('LEGO EV3'))).toBe(true);
    expect(toolbox.contents.length).toBe(9);
  });
});

describe('ProgramToolbar', () => {
  const defaultProps = {
    programStatus: 'idle' as const,
    canUndo: true,
    canRedo: false,
    errorMessage: null,
    projectName: 'Robot Keren',
    onRun: vi.fn(),
    onStop: vi.fn(),
    onReset: vi.fn(),
    onUndo: vi.fn(),
    onRedo: vi.fn(),
    onExport: vi.fn(),
    onImport: vi.fn(),
    onProjectNameChange: vi.fn(),
    onOpenGuide: vi.fn(),
    onOpenExamplesModal: vi.fn(),
  };

  it('harus merender menu File, Edit, Panduan/Belajar, dan nama proyek', () => {
    render(<ProgramToolbar {...defaultProps} />);
    expect(screen.getByText('File')).toBeInTheDocument();
    expect(screen.getByText('Edit')).toBeInTheDocument();
    expect(screen.getByText('Panduan/Belajar')).toBeInTheDocument();
    expect(screen.getByText('Robot Keren')).toBeInTheDocument();
  });

  it('harus membuka dropdown Edit dan memanggil onUndo dan onRedo', () => {
    const onUndo = vi.fn();
    const onRedo = vi.fn();
    render(
      <ProgramToolbar
        {...defaultProps}
        canUndo={true}
        canRedo={true}
        onUndo={onUndo}
        onRedo={onRedo}
      />
    );
    // Buka menu Edit
    fireEvent.click(screen.getByText('Edit'));
    expect(screen.getByText('Urungkan')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Urungkan'));
    expect(onUndo).toHaveBeenCalledTimes(1);

    // Buka menu Edit lagi untuk Ulangi
    fireEvent.click(screen.getByText('Edit'));
    expect(screen.getByText('Ulangi')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Ulangi'));
    expect(onRedo).toHaveBeenCalledTimes(1);
  });

  it('harus membuka dropdown File dan memanggil onImport dan onExport', () => {
    const onImport = vi.fn();
    const onExport = vi.fn();
    render(
      <ProgramToolbar
        {...defaultProps}
        onImport={onImport}
        onExport={onExport}
      />
    );
    // Buka menu File
    fireEvent.click(screen.getByText('File'));
    expect(screen.getByText('Buka proyek')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Buka proyek'));
    expect(onImport).toHaveBeenCalledTimes(1);

    // Buka menu File lagi untuk Simpan proyek
    fireEvent.click(screen.getByText('File'));
    expect(screen.getByText('Simpan proyek')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Simpan proyek'));
    expect(onExport).toHaveBeenCalledTimes(1);
  });

  it('harus membuka dropdown Panduan/Belajar dan memanggil modal terkait', () => {
    const onOpenExamples = vi.fn();
    const onOpenGuide = vi.fn();
    render(
      <ProgramToolbar
        {...defaultProps}
        onOpenExamplesModal={onOpenExamples}
        onOpenGuide={onOpenGuide}
      />
    );
    // Buka menu Panduan/Belajar
    fireEvent.click(screen.getByText('Panduan/Belajar'));
    expect(screen.getByText('Contoh Proyek')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Contoh Proyek'));
    expect(onOpenExamples).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByText('Panduan/Belajar'));
    expect(screen.getByText('Panduan')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Panduan'));
    expect(onOpenGuide).toHaveBeenCalledTimes(1);
  });

  it('harus menampilkan pesan error jika ada', () => {
    render(<ProgramToolbar {...defaultProps} errorMessage="Ada tabrakan!" />);
    expect(screen.getByText('Ada tabrakan!')).toBeInTheDocument();
  });
});

describe('ExampleProjectsPanel', () => {
  const dummyProjects: ExampleProject[] = [
    {
      id: 1,
      name: 'Robot Penjelajah',
      slug: 'robot-penjelajah',
      description: 'Robot menjelajahi arena tanpa menabrak rintangan.',
      difficulty: 'mudah',
      thumbnail: null,
      workspace_json: { blocks: { languageVersion: 0, blocks: [] } },
      sort_order: 1,
    },
    {
      id: 2,
      name: 'Pengikut Garis',
      slug: 'pengikut-garis',
      description: 'Robot mengikuti garis hitam di lantai.',
      difficulty: 'sedang',
      thumbnail: null,
      workspace_json: { blocks: { languageVersion: 0, blocks: [] } },
      sort_order: 2,
    },
  ];

  it('harus merender daftar proyek contoh', () => {
    render(
      <ExampleProjectsPanel projects={dummyProjects} onLoadProject={vi.fn()} />
    );
    expect(screen.getByText('Robot Penjelajah')).toBeInTheDocument();
    expect(screen.getByText('Pengikut Garis')).toBeInTheDocument();
    expect(screen.getByText(/Mudah/)).toBeInTheDocument();
    expect(screen.getByText(/Sedang/)).toBeInTheDocument();
  });

  it('harus memanggil onLoadProject saat tombol diklik', () => {
    const onLoad = vi.fn();
    render(
      <ExampleProjectsPanel projects={dummyProjects} onLoadProject={onLoad} />
    );
    const buttons = screen.getAllByText('➕ Buka Proyek Ini');
    fireEvent.click(buttons[0]);
    expect(onLoad).toHaveBeenCalledWith(dummyProjects[0]);
  });
});

describe('SimulatorCanvas', () => {
  const dummyState: SimulatorState = {
    robot: {
      x: 250,
      y: 200,
      angle: 90,
      speed: 6,
      isMoving: false,
    },
    arena: createDefaultArena(500, 400),
    displayText: 'Robot Siap!',
    programStatus: 'idle',
    errorMessage: null,
    logs: [{ timestamp: Date.now(), message: 'Tes log 1', level: 'info' }],
  };

  it('harus merender SVG arena dan elemen simulator', () => {
    render(
      <SimulatorCanvas state={dummyState} programStatus="idle" width={500} height={400} />
    );
    expect(screen.getByLabelText('Panggung Robot')).toBeInTheDocument();
    expect(screen.getByText('Siap')).toBeInTheDocument();
    expect(screen.getByText('Robot Siap!')).toBeInTheDocument();
    expect(screen.getByText('Tes log 1')).toBeInTheDocument();
  });

  it('harus memanggil onRun saat bendera hijau diklik', () => {
    const onRun = vi.fn();
    render(
      <SimulatorCanvas
        state={dummyState}
        programStatus="idle"
        width={500}
        height={400}
        onRun={onRun}
      />
    );
    const flagBtn = screen.getByRole('button', { name: /bendera hijau/i });
    fireEvent.click(flagBtn);
    expect(onRun).toHaveBeenCalledTimes(1);
  });

  it('harus memanggil onStop saat tombol hentikan diklik ketika status running', () => {
    const onStop = vi.fn();
    render(
      <SimulatorCanvas
        state={dummyState}
        programStatus="running"
        width={500}
        height={400}
        onStop={onStop}
      />
    );
    const stopBtn = screen.getByRole('button', { name: /hentikan program/i });
    fireEvent.click(stopBtn);
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it('harus memanggil onReset saat tombol atur ulang diklik', () => {
    const onReset = vi.fn();
    render(
      <SimulatorCanvas
        state={dummyState}
        programStatus="idle"
        width={500}
        height={400}
        onReset={onReset}
      />
    );
    const resetBtn = screen.getByRole('button', { name: /atur ulang/i });
    fireEvent.click(resetBtn);
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it('harus menampilkan pilihan karakter Robo dan Bambang dan memanggil onCharacterChange', () => {
    const onCharacterChange = vi.fn();
    render(
      <SimulatorCanvas
        state={dummyState}
        programStatus="idle"
        width={500}
        height={400}
        onCharacterChange={onCharacterChange}
      />
    );

    const roboBtn = screen.getByRole('button', { name: 'Pilih karakter Robo' });
    const bambangBtn = screen.getByRole('button', { name: 'Pilih karakter Bambang' });
    expect(roboBtn).toBeInTheDocument();
    expect(bambangBtn).toBeInTheDocument();
    expect(roboBtn).toHaveAttribute('aria-pressed', 'true');
    expect(bambangBtn).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(bambangBtn);
    expect(onCharacterChange).toHaveBeenCalledWith('bambang');
  });

  it('harus merender sprite dan pose Bambang saat karakter bambang aktif', () => {
    const bambangState: SimulatorState = {
      ...dummyState,
      robot: {
        ...dummyState.robot,
        character: 'bambang',
        costume: 'walk_right',
      },
    };
    const { container } = render(
      <SimulatorCanvas
        state={bambangState}
        programStatus="idle"
        width={500}
        height={400}
      />
    );

    expect(screen.getByRole('button', { name: 'Pilih karakter Bambang' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Karakter Bambang' })).toBeInTheDocument();
    const stageImage = container.querySelector('svg image');
    expect(stageImage?.getAttribute('href')).toBe('/images/bambang/pose_walk_right.png');
    expect(screen.getByAltText('Bambang - Kaget')).toHaveAttribute(
      'src',
      '/images/bambang/pose_mouth_open.png'
    );
  });

  it('harus mendukung pemilihan karakter Mobil EV3 dan toggle aksesoris', () => {
    const onCharacterChange = vi.fn();
    const onToggleAccessory = vi.fn();
    const ev3State: SimulatorState = {
      ...dummyState,
      robot: {
        ...dummyState.robot,
        character: 'ev3',
        accessories: ['peci', 'selendang_batik'],
      },
    };
    const { container } = render(
      <SimulatorCanvas
        state={ev3State}
        programStatus="idle"
        width={500}
        height={400}
        onCharacterChange={onCharacterChange}
        onToggleAccessory={onToggleAccessory}
      />
    );

    const ev3Btn = screen.getByRole('button', { name: 'Pilih karakter Mobil EV3' });
    expect(ev3Btn).toHaveAttribute('aria-pressed', 'true');
    const stageImage = container.querySelector('svg image');
    expect(stageImage?.getAttribute('href')).toBe('/images/ev3/car_default.png');

    const peciBtn = screen.getByRole('button', { name: 'Aksesoris Peci' });
    const topiBtn = screen.getByRole('button', { name: 'Aksesoris Topi' });
    const selendangBtn = screen.getByRole('button', { name: 'Aksesoris Selendang Batik' });
    expect(peciBtn).toHaveAttribute('aria-pressed', 'true');
    expect(selendangBtn).toHaveAttribute('aria-pressed', 'true');
    expect(topiBtn).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(topiBtn);
    expect(onToggleAccessory).toHaveBeenCalledWith('topi');
  });
});

describe('InteractiveTourModal (Panduan)', () => {
  it('harus membuka panduan 4 langkah, navigasi Lanjut/Kembali, dan menutup dengan Selesai atau Escape', () => {
    const onClose = vi.fn();
    render(<InteractiveTourModal isOpen={true} onClose={onClose} />);

    // Langkah 1
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Langkah 1 dari 4')).toBeInTheDocument();
    expect(screen.getByText('Susun blok perintah')).toBeInTheDocument();

    // Klik Lanjut ke langkah 2
    fireEvent.click(screen.getByText('Lanjut →'));
    expect(screen.getByText('Langkah 2 dari 4')).toBeInTheDocument();

    // Klik Kembali ke langkah 1
    fireEvent.click(screen.getByText('← Kembali'));
    expect(screen.getByText('Langkah 1 dari 4')).toBeInTheDocument();

    // Lompat ke langkah 4 lalu klik Selesai
    fireEvent.click(screen.getByRole('button', { name: 'Langkah 4' }));
    expect(screen.getByText('Langkah 4 dari 4')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Selesai'));
    expect(onClose).toHaveBeenCalledTimes(1);

    // Tutup via Escape
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});

describe('CodeViewerPanel (Python, Java, JavaScript)', () => {
  const sampleGeneratedCode = `
"use strict";
const __tasks__ = [];
{
  const __program__ = async () => {
    while (true) {
      if (__robot__.cekGaris()) {
        await __robot__.maju(2);
      } else {
        await __robot__.mundur(2);
        await __robot__.belokKanan(90);
      }
      await __robot__.tidur(20);
    }
  };
  __tasks__.push(__program__());
}
await Promise.all(__tasks__);
`;

  it('harus menerjemahkan blok program dengan akurat ke Python, Java, dan JavaScript', () => {
    const py = translateProgramCode(sampleGeneratedCode, 'python');
    expect(py).toContain('while True:');
    expect(py).toContain('if robot.di_atas_garis():');
    expect(py).toContain('robot.maju(2)');
    expect(py).toContain('robot.mundur(2)');
    expect(py).toContain('robot.belok_kanan(90)');

    const java = translateProgramCode(sampleGeneratedCode, 'java');
    expect(java).toContain('public class ProgramRobot');
    expect(java).toContain('while (true) {');
    expect(java).toContain('if (robot.diAtasGaris()) {');
    expect(java).toContain('robot.maju(2);');
    expect(java).toContain('robot.belokKanan(90);');

    const js = translateProgramCode(sampleGeneratedCode, 'javascript');
    expect(js).toContain('async function ketikaBenderaHijauDiklik()');
    expect(js).toContain('await robot.maju(2);');
  });

  it('harus berpindah tab antara Python, Java, dan JavaScript saat diklik', () => {
    render(<CodeViewerPanel code={sampleGeneratedCode} onClose={vi.fn()} />);

    // Default Python
    expect(screen.getByRole('tab', { name: 'Python' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText(/while True:/)).toBeInTheDocument();

    // Klik Java
    fireEvent.click(screen.getByRole('tab', { name: 'Java' }));
    expect(screen.getByRole('tab', { name: 'Java' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText(/public class ProgramRobot/)).toBeInTheDocument();

    // Klik JavaScript
    fireEvent.click(screen.getByRole('tab', { name: 'JavaScript' }));
    expect(screen.getByRole('tab', { name: 'JavaScript' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText(/async function ketikaBenderaHijauDiklik/)).toBeInTheDocument();
  });
});
