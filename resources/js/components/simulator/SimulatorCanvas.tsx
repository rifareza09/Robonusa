/**
 * RoboKreasi — Komponen Panggung & Simulator Robot
 * Desain bersih, sederhana, dan alami (tanpa shelf yang tidak berguna / AI slop).
 */

import React, { useRef, useState } from 'react';
import type { SimulatorState, ProgramStatus, ArenaMode, CharacterId, CostumeId, AccessoryId } from '../../types/robokreasi';
import {
  ACCESSORY_LIST,
  CHARACTER_LIST,
  POSE_METADATA,
  getCharacterDefinition,
} from './characters';
import { AccessoryPreviewIcon, CharacterAccessoriesLayer } from './AccessoryOverlay';

// ─── Props ────────────────────────────────────────────────────────────────────

interface SimulatorCanvasProps {
  state: SimulatorState;
  programStatus: ProgramStatus;
  width?: number;
  height?: number;
  arenaMode?: ArenaMode;
  onArenaModeChange?: (mode: ArenaMode) => void;
  onAddObstacle?: (x: number, y: number) => void;
  onRemoveObstacle?: (id: string) => void;
  onAddLine?: (x1: number, y1: number, x2: number, y2: number) => void;
  onRemoveLine?: (id: string) => void;
  onRun?: () => void;
  onStop?: () => void;
  onReset?: () => void;
  onCharacterChange?: (character: CharacterId) => void;
  onCostumeChange?: (costume: CostumeId) => void;
  onToggleAccessory?: (accessory: AccessoryId) => void;
  onSizeChange?: (size: number) => void;
  onToggleCodeViewer?: () => void;
  isDarkMode?: boolean;
}

// ─── Komponen Sprite Karakter ─────────────────────────────────────────────────

const RobotSprite: React.FC<{
  x: number;
  y: number;
  angle: number;
  isMoving: boolean;
  status: ProgramStatus;
  character?: CharacterId;
  costume?: string;
  accessories?: AccessoryId[];
  size?: number;
  onRobotClick?: () => void;
}> = ({ x, y, angle, isMoving, status, character = 'robo', costume = 'default', accessories = [], size = 100, onRobotClick }) => {
  const charDef = getCharacterDefinition(character);
  const currentCostume = (costume in charDef.poses ? costume : 'default') as CostumeId;
  const spriteSrc = charDef.poses[currentCostume] || charDef.poses.default;

  const scaleFactor = Math.max(0.3, Math.min(2.5, size / 100));
  const spriteWidth = charDef.baseWidth * scaleFactor;
  const spriteHeight = charDef.baseHeight * scaleFactor;
  const ringRadius = Math.max(spriteWidth, spriteHeight) / 1.7;
  const shadowRx = spriteWidth / (charDef.id === 'bambang' ? 3.4 : 2.6);

  return (
    <g
      transform={`translate(${x}, ${y})`}
      onClick={onRobotClick}
      className="cursor-pointer select-none"
      role="button"
      tabIndex={0}
      aria-label={`Karakter ${charDef.name}`}
    >
      <title>Karakter {charDef.name}</title>

      {/* Bayangan Karakter di Lantai Panggung */}
      <ellipse
        cx={0}
        cy={spriteHeight / 2 - 2}
        rx={shadowRx}
        ry={Math.max(3, 6 * scaleFactor)}
        fill="rgba(0, 0, 0, 0.12)"
      />

      {/* Badan Karakter (Orientasi rotasi sudut) */}
      <g
        transform={`rotate(${angle})`}
        style={{
          transition: isMoving ? 'transform 0.08s linear' : 'transform 0.2s ease-out',
          transformOrigin: '0px 0px',
        }}
      >
        {status === 'error' && (
          <circle
            cx={0}
            cy={0}
            r={ringRadius}
            fill="none"
            stroke="#EF4444"
            strokeWidth={2.5}
            strokeDasharray="4,3"
          />
        )}

        {isMoving && (
          <circle
            cx={0}
            cy={0}
            r={ringRadius}
            fill="none"
            stroke="#10B981"
            strokeWidth={2}
            opacity={0.6}
          />
        )}

        {/* Gambar Karakter Transparan */}
        <image
          href={spriteSrc}
          x={-spriteWidth / 2}
          y={-spriteHeight / 2}
          width={spriteWidth}
          height={spriteHeight}
          preserveAspectRatio="xMidYMid meet"
        />

        {/* Layer Aksesoris Karakter (Topi, Peci, Mahkota, Kacamata, Selendang Batik) */}
        <CharacterAccessoriesLayer
          accessories={accessories}
          spriteHeight={spriteHeight}
          scaleFactor={scaleFactor}
          anchors={charDef.accessoryAnchors}
        />

        {/* Titik Sensor Halus pada Antena (Khusus karakter Robot) */}
        {charDef.showAntennaIndicator && (
          <circle
            cx={0}
            cy={-spriteHeight / 2 + 2}
            r={Math.max(2, 3 * scaleFactor)}
            fill={isMoving ? '#10B981' : '#6366F1'}
            stroke="#FFFFFF"
            strokeWidth={1.5}
          />
        )}
      </g>
    </g>
  );
};

// ─── Komponen Rintangan Arena ─────────────────────────────────────────────────

const ObstacleBlock: React.FC<{
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  isDarkMode?: boolean;
  onRemove?: (id: string) => void;
}> = ({ id, x, y, width, height, isDarkMode = false, onRemove }) => (
  <g
    onClick={(e) => {
      if (onRemove) {
        e.stopPropagation();
        onRemove(id);
      }
    }}
    className={onRemove ? 'cursor-pointer' : undefined}
  >
    <title>{onRemove ? 'Klik untuk menghapus rintangan' : 'Rintangan'}</title>
    <rect
      x={x}
      y={y}
      width={width}
      height={height}
      rx={8}
      fill={isDarkMode ? '#431407' : '#FFF7ED'}
      stroke={isDarkMode ? '#FB923C' : '#EA580C'}
      strokeWidth={2}
      strokeDasharray="5,4"
    />
    <line
      x1={x + 4}
      y1={y + 4}
      x2={x + width - 4}
      y2={y + height - 4}
      stroke={isDarkMode ? '#C2410C' : '#FDBA74'}
      strokeWidth={1.5}
    />
    <line
      x1={x + width - 4}
      y1={y + 4}
      x2={x + 4}
      y2={y + height - 4}
      stroke={isDarkMode ? '#C2410C' : '#FDBA74'}
      strokeWidth={1.5}
    />
    <text
      x={x + width / 2}
      y={y + height / 2 + 3.5}
      textAnchor="middle"
      fontSize={10}
      fontFamily="sans-serif"
      fontWeight="600"
      fill={isDarkMode ? '#FED7AA' : '#9A3412'}
    >
      Rintangan
    </text>
  </g>
);

const ARENA_MODE_OPTIONS: Array<{ id: ArenaMode; label: string }> = [
  { id: 'empty', label: 'Kosong' },
  { id: 'lines', label: 'Garis' },
  { id: 'obstacles', label: 'Rintangan' },
  { id: 'both', label: 'Lengkap' },
];

// ─── Komponen Utama Simulator ─────────────────────────────────────────────────

export const SimulatorCanvas: React.FC<SimulatorCanvasProps> = ({
  state,
  programStatus,
  width = 500,
  height = 400,
  arenaMode = 'empty',
  onArenaModeChange,
  onAddObstacle,
  onRemoveObstacle,
  onAddLine,
  onRemoveLine,
  onRun,
  onStop,
  onReset,
  onCharacterChange,
  onCostumeChange,
  onToggleAccessory,
  onSizeChange,
  onToggleCodeViewer,
  isDarkMode = false,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [showGrid, setShowGrid] = useState(true);
  const [showTrail, setShowTrail] = useState(true);
  const [drawMode, setDrawMode] = useState<'none' | 'obstacle' | 'line'>('none');
  const [lineStartPoint, setLineStartPoint] = useState<{ x: number; y: number } | null>(null);

  const isPlacingObstacle = drawMode === 'obstacle';
  const isDrawingLine = drawMode === 'line';

  const handleStageClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (drawMode === 'none' || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = ((e.clientX - rect.left) / rect.width) * width;
    const y = ((e.clientY - rect.top) / rect.height) * height;

    if (drawMode === 'obstacle' && onAddObstacle) {
      onAddObstacle(x, y);
    } else if (drawMode === 'line' && onAddLine) {
      if (!lineStartPoint) {
        setLineStartPoint({ x, y });
      } else {
        onAddLine(lineStartPoint.x, lineStartPoint.y, x, y);
        setLineStartPoint(null);
      }
    }
  };

  const isRunning = programStatus === 'running';
  const activeCharacter = getCharacterDefinition(state.robot.character);
  const activeCostume = state.robot.costume || 'default';
  const activeAccessories = state.robot.accessories ?? [];
  const currentSize = state.robot.size ?? 100;

  // Toggle layar penuh
  const handleToggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const statusLabel =
    programStatus === 'running'
      ? 'Berjalan'
      : programStatus === 'stopped'
        ? 'Dihentikan'
        : programStatus === 'finished'
          ? 'Selesai'
          : programStatus === 'error'
            ? 'Kesalahan'
            : 'Siap';

  const gridCols = 20;
  const gridRows = 15;
  const colWidth = width / gridCols;
  const rowHeight = height / gridRows;

  return (
    <div
      ref={containerRef}
      id="robot-simulator"
      className={`flex flex-col h-full rounded-2xl border overflow-hidden text-left select-none shadow-xs transition-colors ${
        isDarkMode
          ? 'bg-[#182235] border-slate-700/80 text-slate-100'
          : 'bg-white border-gray-200 text-gray-800'
      }`}
    >
      {/* Screen-reader status label untuk aksesibilitas */}
      <span className="sr-only" aria-live="polite">{statusLabel}</span>

      <div className="p-3 flex-1 flex flex-col gap-2.5 overflow-y-auto">
        {/* ─── Kanvas Panggung dengan Koordinat Rulers ─────────────────── */}
        <div
          className={`flex flex-col rounded-xl border overflow-hidden shadow-2xs transition-colors ${
            isDarkMode
              ? 'bg-[#131C2E] border-slate-700'
              : 'bg-white border-gray-300'
          }`}
        >
          <div className="flex">
            {/* Penggaris Sumbu Y Vertikal (15..1) */}
            {showGrid && (
              <div
                className={`w-5 flex flex-col justify-between py-1 border-r text-[9px] font-semibold text-center select-none ${
                  isDarkMode
                    ? 'bg-[#111827] border-slate-700/80 text-slate-400'
                    : 'bg-[#FAFAFA] border-gray-200 text-gray-400'
                }`}
                style={{ height: '100%' }}
              >
                {Array.from({ length: 15 }, (_, i) => 15 - i).map((num) => (
                  <span key={num} className="leading-none">
                    {num}
                  </span>
                ))}
              </div>
            )}

            {/* Kanvas SVG Panggung */}
            <div
              className={`relative flex-1 overflow-hidden ${isDarkMode ? 'bg-[#162033]' : 'bg-white'}`}
              style={{ aspectRatio: `${width} / ${height}` }}
            >
              <svg
                ref={svgRef}
                viewBox={`0 0 ${width} ${height}`}
                onClick={handleStageClick}
                className={`w-full h-full block ${isDarkMode ? 'bg-[#162033]' : 'bg-white'} ${
                  drawMode !== 'none' ? 'cursor-crosshair' : ''
                }`}
                aria-label="Panggung Robot"
              >
                {/* Latar Panggung */}
                <rect width={width} height={height} fill={isDarkMode ? '#162033' : '#FFFFFF'} />

                {/* Grid Titik Koordinat Halus */}
                {showGrid && (
                  <g opacity={isDarkMode ? 0.55 : 0.35}>
                    {Array.from({ length: gridCols + 1 }).map((_, col) =>
                      Array.from({ length: gridRows + 1 }).map((__, row) => (
                        <circle
                          key={`dot-${col}-${row}`}
                          cx={col * colWidth}
                          cy={row * rowHeight}
                          r={col === 10 ? 1.5 : 1}
                          fill={
                            col === 10
                              ? (isDarkMode ? '#34D399' : '#7C3AED')
                              : (isDarkMode ? '#475569' : '#94A3B8')
                          }
                        />
                      ))
                    )}
                  </g>
                )}

                {/* Garis lintasan sensor arena */}
                {state.arena.lines.map((line) => (
                  <g
                    key={line.id}
                    onClick={(e) => {
                      if (onRemoveLine && drawMode === 'none') {
                        e.stopPropagation();
                        onRemoveLine(line.id);
                      }
                    }}
                    className={onRemoveLine && drawMode === 'none' ? 'cursor-pointer' : undefined}
                  >
                    <title>{onRemoveLine ? 'Klik untuk menghapus garis' : 'Garis lintasan'}</title>
                    <line
                      x1={line.x1}
                      y1={line.y1}
                      x2={line.x2}
                      y2={line.y2}
                      stroke="transparent"
                      strokeWidth={Math.max(14, line.width + 8)}
                      strokeLinecap="round"
                    />
                    <line
                      x1={line.x1}
                      y1={line.y1}
                      x2={line.x2}
                      y2={line.y2}
                      stroke={isDarkMode && line.color.toLowerCase() === '#000000' ? '#E2E8F0' : line.color}
                      strokeWidth={line.width}
                      strokeLinecap="round"
                    />
                  </g>
                ))}

                {/* Titik awal saat menggambar garis baru */}
                {isDrawingLine && lineStartPoint && (
                  <circle
                    cx={lineStartPoint.x}
                    cy={lineStartPoint.y}
                    r={6}
                    fill="#10B981"
                    stroke="#FFFFFF"
                    strokeWidth={2}
                  />
                )}

                {/* Rintangan arena */}
                {state.arena.obstacles.map((obs) => (
                  <ObstacleBlock
                    key={obs.id}
                    id={obs.id}
                    x={obs.x}
                    y={obs.y}
                    width={obs.width}
                    height={obs.height}
                    isDarkMode={isDarkMode}
                    onRemove={onRemoveObstacle}
                  />
                ))}

                {/* Jejak lintasan gerak robot (Trail / Pena) */}
                {showTrail && state.trail && state.trail.length > 1 && (
                  <g pointerEvents="none">
                    <polyline
                      points={state.trail.map((p) => `${p.x},${p.y}`).join(' ')}
                      fill="none"
                      stroke={isDarkMode ? '#34D399' : '#10B981'}
                      strokeWidth={3}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity={0.85}
                    />
                    <circle
                      cx={state.trail[0].x}
                      cy={state.trail[0].y}
                      r={3.5}
                      fill={isDarkMode ? '#6EE7B7' : '#059669'}
                    />
                  </g>
                )}

                {/* Karakter Aktif (Robo / Bambang / Mobil EV3) */}
                <RobotSprite
                  x={state.robot.x}
                  y={state.robot.y}
                  angle={state.robot.angle}
                  isMoving={state.robot.isMoving}
                  status={programStatus}
                  character={activeCharacter.id}
                  costume={state.robot.costume}
                  accessories={activeAccessories}
                  size={state.robot.size}
                  onRobotClick={isRunning ? onStop : onRun}
                />

                {/* Teks Display Robot */}
                {state.displayText && (
                  <g>
                    <rect
                      x={15}
                      y={height - 38}
                      width={width - 30}
                      height={28}
                      rx={6}
                      fill="rgba(15, 23, 42, 0.85)"
                    />
                    <text
                      x={width / 2}
                      y={height - 20}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={12}
                      fontWeight="bold"
                      fontFamily="sans-serif"
                    >
                      {state.displayText.slice(0, 60)}
                    </text>
                  </g>
                )}
              </svg>
            </div>
          </div>

          {/* Penggaris Sumbu X Horizontal (0..20) */}
          {showGrid && (
            <div
              className={`flex items-center justify-between px-6 py-0.5 border-t text-[9px] font-semibold select-none ${
                isDarkMode
                  ? 'bg-[#111827] border-slate-700/80 text-slate-400'
                  : 'bg-[#FAFAFA] border-gray-200 text-gray-400'
              }`}
            >
              {Array.from({ length: 21 }, (_, i) => i).map((num) => (
                <span
                  key={num}
                  className={
                    num === 10
                      ? (isDarkMode ? 'text-emerald-400 font-bold' : 'text-purple-700 font-bold')
                      : ''
                  }
                >
                  {num}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* ─── Tombol Kontrol Panggung Alami (Bawah Kanvas) ─────────────── */}
        <div className="flex items-center justify-between gap-2 pt-1">
          {/* Tombol Eksekusi: Bendera Hijau (Jalankan), Hentikan & Atur Ulang */}
          <div className="flex items-center gap-1.5">
            <button
              id="btn-run-flag"
              type="button"
              onClick={onRun}
              className={`p-2 rounded-xl transition-all shadow-xs flex items-center justify-center cursor-pointer ${
                isRunning
                  ? 'bg-emerald-600 text-white ring-2 ring-emerald-400 ring-offset-1 scale-105'
                  : 'bg-emerald-500 hover:bg-emerald-600 text-white hover:scale-105 active:scale-95'
              }`}
              title="Jalankan program (Bendera Hijau)"
              aria-label="Bendera hijau"
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M14.4 6L14 4H5v17h2v-7h5.6l.4 2h7V6h-5.6z" />
              </svg>
            </button>

            {isRunning && (
              <button
                id="btn-stop-program"
                type="button"
                onClick={onStop}
                className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-xl shadow-xs transition-all flex items-center justify-center cursor-pointer hover:scale-105 active:scale-95 animate-pulse"
                title="Hentikan program"
                aria-label="Hentikan program"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <rect x="6" y="6" width="12" height="12" rx="2" />
                </svg>
              </button>
            )}

            <button
              id="btn-reset-simulator"
              type="button"
              onClick={onReset}
              className={`p-2 border rounded-xl shadow-2xs transition-colors flex items-center justify-center cursor-pointer hover:scale-105 active:scale-95 ${
                isDarkMode
                  ? 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-200'
                  : 'bg-white hover:bg-gray-50 border-gray-300 text-gray-700'
              }`}
              title="Atur ulang posisi robot"
              aria-label="Atur ulang posisi robot"
            >
              <svg className={`w-5 h-5 ${isDarkMode ? 'text-slate-200' : 'text-gray-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2">
                <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          {/* Tombol Jejak, Grid Toggle & Fullscreen */}
          <div className={`flex items-center gap-1 ${isDarkMode ? 'text-slate-300' : 'text-gray-500'}`}>
            <button
              type="button"
              onClick={() => setShowTrail(!showTrail)}
              aria-pressed={showTrail}
              className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors cursor-pointer shadow-2xs ${
                showTrail
                  ? (isDarkMode
                      ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300 font-bold'
                      : 'bg-emerald-50 border-emerald-300 text-emerald-700 font-bold')
                  : (isDarkMode
                      ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300'
                      : 'bg-white hover:bg-gray-100 border-gray-200 text-gray-600')
              }`}
              title="Tampilkan / Sembunyikan Jejak Lintasan Robot"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 19l7-7 3 3-7 7-3-3z" />
                <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
                <path d="M2 2l7.586 7.586" />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => setShowGrid(!showGrid)}
              className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors cursor-pointer shadow-2xs ${
                showGrid
                  ? (isDarkMode
                      ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300 font-bold'
                      : 'bg-purple-50 border-purple-300 text-purple-700 font-bold')
                  : (isDarkMode
                      ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300'
                      : 'bg-white hover:bg-gray-100 border-gray-200 text-gray-600')
              }`}
              title="Tampilkan / Sembunyikan Grid Koordinat"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <line x1="3" y1="9" x2="21" y2="9" />
                <line x1="3" y1="15" x2="21" y2="15" />
                <line x1="9" y1="3" x2="9" y2="21" />
                <line x1="15" y1="3" x2="15" y2="21" />
              </svg>
            </button>

            <button
              type="button"
              onClick={handleToggleFullscreen}
              className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors cursor-pointer shadow-2xs ${
                isDarkMode
                  ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
                  : 'bg-white hover:bg-gray-100 border-gray-200'
              }`}
              title="Layar Penuh"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
              </svg>
            </button>
          </div>
        </div>

        {/* ─── Pengaturan Karakter, Pose & Skala Karakter ──────────────── */}
        <div
          className={`rounded-xl border divide-y transition-colors ${
            isDarkMode
              ? 'bg-slate-800/60 border-slate-700/80 divide-slate-700/80'
              : 'bg-gray-50/80 border-gray-200 divide-gray-200/80'
          }`}
        >
          {/* Baris 1: Pilihan Karakter (Robo / Bambang) */}
          <div className="flex items-center justify-between px-3 py-2 gap-2">
            <span className={`text-[11px] font-bold flex-shrink-0 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
              Karakter:
            </span>
            <div className="flex items-center gap-1.5 flex-1 flex-wrap">
              {CHARACTER_LIST.map((char) => {
                const isSelected = activeCharacter.id === char.id;
                return (
                  <button
                    key={char.id}
                    id={`btn-character-${char.id}`}
                    type="button"
                    onClick={() => onCharacterChange?.(char.id)}
                    aria-pressed={isSelected}
                    aria-label={`Pilih karakter ${char.name}`}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? (isDarkMode
                            ? 'bg-emerald-950/70 border-emerald-400 text-emerald-200 shadow-2xs ring-1 ring-emerald-500/50'
                            : 'bg-white border-emerald-500 text-emerald-700 shadow-2xs ring-1 ring-emerald-400')
                        : (isDarkMode
                            ? 'bg-slate-800/80 hover:bg-slate-700 border-slate-700 text-slate-200'
                            : 'bg-white/60 hover:bg-white border-gray-200 text-gray-700')
                    }`}
                    title={`Pilih karakter ${char.name} (${char.subtitle})`}
                  >
                    <img
                      src={char.poses.default}
                      alt={char.name}
                      className="w-5 h-5 object-contain"
                    />
                    <span>{char.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Baris 2: Pilihan Pose & Skala Karakter */}
          <div className="flex items-center justify-between px-3 py-2 gap-2">
            <div className="flex items-center gap-1.5">
              <span className={`text-[11px] font-bold mr-1 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>Pose:</span>
              {POSE_METADATA.map((pose) => {
                const isActive = activeCostume === pose.id;
                return (
                  <button
                    key={pose.id}
                    type="button"
                    onClick={() => onCostumeChange?.(pose.id)}
                    className={`w-7 h-7 rounded-lg border flex items-center justify-center p-0.5 transition-all cursor-pointer ${
                      isActive
                        ? (isDarkMode
                            ? 'bg-slate-700 border-emerald-400 shadow-2xs ring-1 ring-emerald-500/50'
                            : 'bg-white border-blue-500 shadow-2xs ring-1 ring-blue-400')
                        : (isDarkMode
                            ? 'bg-slate-800/80 hover:bg-slate-700 border-slate-700'
                            : 'bg-white/60 hover:bg-white border-gray-200')
                    }`}
                    title={`${pose.label} (${pose.desc})`}
                  >
                    <img
                      src={activeCharacter.poses[pose.id]}
                      alt={`${activeCharacter.name} - ${pose.label}`}
                      className="w-5 h-5 object-contain"
                    />
                  </button>
                );
              })}
            </div>

            {/* Stepper Ukuran Karakter */}
            <div className="flex items-center gap-1 text-xs">
              <button
                type="button"
                onClick={() => onSizeChange?.(Math.max(20, currentSize - 10))}
                className={`w-5 h-5 rounded border font-bold flex items-center justify-center cursor-pointer transition-colors ${
                  isDarkMode
                    ? 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-200'
                    : 'bg-white hover:bg-gray-100 border-gray-200 text-gray-700'
                }`}
                title="Perkecil karakter"
              >
                −
              </button>
              <span className={`font-semibold text-[11px] min-w-[32px] text-center ${isDarkMode ? 'text-slate-200' : 'text-gray-800'}`}>
                {currentSize}%
              </span>
              <button
                type="button"
                onClick={() => onSizeChange?.(Math.min(300, currentSize + 10))}
                className={`w-5 h-5 rounded border font-bold flex items-center justify-center cursor-pointer transition-colors ${
                  isDarkMode
                    ? 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-200'
                    : 'bg-white hover:bg-gray-100 border-gray-200 text-gray-700'
                }`}
                title="Perbesar karakter"
              >
                +
              </button>
            </div>
          </div>

          {/* Baris 3: Pilihan Aksesoris Karakter (Topi, Peci, Mahkota, Kacamata, Selendang Batik) */}
          <div className="flex items-center justify-between px-3 py-2 gap-2">
            <span className={`text-[11px] font-bold flex-shrink-0 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
              Aksesoris:
            </span>
            <div className="flex items-center gap-1.5 flex-1 flex-wrap">
              {ACCESSORY_LIST.map((acc) => {
                const isEquipped = activeAccessories.includes(acc.id);
                return (
                  <button
                    key={acc.id}
                    id={`btn-accessory-${acc.id}`}
                    type="button"
                    onClick={() => onToggleAccessory?.(acc.id)}
                    aria-pressed={isEquipped}
                    aria-label={`Aksesoris ${acc.name}`}
                    className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-semibold transition-all cursor-pointer ${
                      isEquipped
                        ? (isDarkMode
                            ? 'bg-amber-950/60 border-amber-400 text-amber-200 shadow-2xs ring-1 ring-amber-400/50'
                            : 'bg-amber-50 border-amber-400 text-amber-900 shadow-2xs ring-1 ring-amber-300')
                        : (isDarkMode
                            ? 'bg-slate-800/80 hover:bg-slate-700 border-slate-700 text-slate-300'
                            : 'bg-white/70 hover:bg-white border-gray-200 text-gray-700')
                    }`}
                    title={`${acc.name} — ${acc.description} (klik untuk pasang/lepas)`}
                  >
                    <AccessoryPreviewIcon id={acc.id} className="w-4 h-4 flex-shrink-0" />
                    <span>{acc.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Baris 4: Pilihan Arena & Taruh Rintangan Interaktif */}
          {(onArenaModeChange || onAddObstacle) && (
            <div className="flex items-center justify-between px-3 py-2 gap-2 flex-wrap">
              <span className={`text-[11px] font-bold flex-shrink-0 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                Arena:
              </span>
              <div className="flex items-center gap-1 flex-1 flex-wrap">
                {onArenaModeChange &&
                  ARENA_MODE_OPTIONS.map((opt) => {
                    const isActive = arenaMode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onArenaModeChange(opt.id)}
                        aria-pressed={isActive}
                        className={`px-2 py-1 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
                          isActive
                            ? (isDarkMode
                                ? 'bg-emerald-950/70 border-emerald-400 text-emerald-200'
                                : 'bg-emerald-50 border-emerald-500 text-emerald-800')
                            : (isDarkMode
                                ? 'bg-slate-800/80 hover:bg-slate-700 border-slate-700 text-slate-300'
                                : 'bg-white/70 hover:bg-white border-gray-200 text-gray-700')
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}

                {(onAddLine || onAddObstacle) && (
                  <div className="flex items-center gap-1 ml-auto">
                    {onAddLine && (
                      <button
                        type="button"
                        id="btn-draw-line"
                        onClick={() => {
                          setLineStartPoint(null);
                          setDrawMode((prev) => (prev === 'line' ? 'none' : 'line'));
                        }}
                        aria-pressed={isDrawingLine}
                        className={`px-2 py-1 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer ${
                          isDrawingLine
                            ? 'bg-sky-500 border-sky-600 text-white'
                            : isDarkMode
                              ? 'bg-slate-800 hover:bg-slate-700 border-sky-500/50 text-sky-300'
                              : 'bg-sky-50 hover:bg-sky-100 border-sky-300 text-sky-800'
                        }`}
                        title="Klik 2 titik di panggung untuk menggambar garis lintasan baru"
                      >
                        {isDrawingLine
                          ? (lineStartPoint ? 'Klik titik akhir' : 'Klik titik awal')
                          : '+ Garis'}
                      </button>
                    )}

                    {onAddObstacle && (
                      <button
                        type="button"
                        id="btn-place-obstacle"
                        onClick={() => {
                          setLineStartPoint(null);
                          setDrawMode((prev) => (prev === 'obstacle' ? 'none' : 'obstacle'));
                        }}
                        aria-pressed={isPlacingObstacle}
                        className={`px-2 py-1 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer ${
                          isPlacingObstacle
                            ? 'bg-orange-500 border-orange-600 text-white'
                            : isDarkMode
                              ? 'bg-slate-800 hover:bg-slate-700 border-orange-500/50 text-orange-300'
                              : 'bg-orange-50 hover:bg-orange-100 border-orange-300 text-orange-800'
                        }`}
                        title="Aktifkan lalu klik di panggung untuk menaruh rintangan (klik rintangan untuk menghapus)"
                      >
                        {isPlacingObstacle ? 'Klik panggung...' : '+ Rintangan'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ─── Area Kosong Bawah Kanan: Tombol Kode Teks ────────────────── */}
        <div className="flex-1 min-h-[40px] flex items-end justify-end">
          {onToggleCodeViewer && (
            <button
              id="btn-toggle-code"
              type="button"
              onClick={onToggleCodeViewer}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border shadow-2xs transition-all cursor-pointer ${
                isDarkMode
                  ? 'border-slate-600 bg-slate-800 hover:bg-slate-700 text-slate-100 hover:border-slate-500'
                  : 'border-gray-300 bg-white hover:bg-gray-50 text-gray-700 hover:text-gray-900 hover:border-gray-400'
              }`}
              title="Buka padanan kode JavaScript / teks"
            >
              <svg className="w-4 h-4 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="16 18 22 12 16 6" />
                <polyline points="8 6 2 12 8 18" />
              </svg>
              <span>Kode teks</span>
            </button>
          )}
        </div>

        {/* Aksesibilitas Log (Tersembunyi secara visual agar UI bersih, tapi tetap ada untuk testing) */}
        <div className="sr-only" aria-live="polite">
          {state.logs.map((log, idx) => (
            <span key={idx}>{log.message}</span>
          ))}
        </div>
      </div>
    </div>
  );
};
