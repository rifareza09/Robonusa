/**
 * RoboKreasi — Hook useSimulator
 * Mengelola state simulator, menghubungkan runtime dengan SimulatorAPI.
 */

import { useState, useRef, useCallback, useEffect } from 'react';
import {
  RobotSimulator,
  createDefaultArena,
  createEmptyArena,
  createChallengeArena,
  SimulationState,
} from '../components/simulator/robotSimulator';
import { ProgramRuntime } from '../lib/programRuntime';
import type { ProgramStatus, SimulatorState, ArenaState, ArenaMode, CharacterId, CostumeId, AccessoryId } from '../types/robokreasi';

// ─── State awal ───────────────────────────────────────────────────────────────

function createInitialState(arena: ArenaState): SimulatorState {
  return {
    robot: {
      x: arena.width / 2,
      y: arena.height / 2,
      angle: 0,
      speed: 5,
      isMoving: false,
      character: 'robo',
      costume: 'default',
      accessories: [],
      size: 100,
    },
    arena,
    trail: [{ x: arena.width / 2, y: arena.height / 2 }],
    displayText: '',
    programStatus: 'idle',
    errorMessage: null,
    logs: [],
  };
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export interface UseSimulatorReturn {
  simulatorState: SimulatorState;
  programStatus: ProgramStatus;
  errorMessage: string | null;
  clearError: () => void;
  isRunning: boolean;
  arenaMode: ArenaMode;
  setArenaMode: (mode: ArenaMode) => void;
  addObstacle: (x: number, y: number) => boolean;
  removeObstacle: (id: string) => void;
  addLine: (x1: number, y1: number, x2: number, y2: number) => boolean;
  removeLine: (id: string) => void;
  runProgram: (code: string, topBlocks: string[], allBlockTypes: string[]) => Promise<void>;
  stopProgram: () => void;
  resetSimulator: () => void;
  setCharacter: (character: CharacterId) => void;
  setCostume: (costume: CostumeId) => void;
  toggleAccessory: (accessory: AccessoryId) => void;
  setAccessories: (accessories: AccessoryId[]) => void;
  setSize: (size: number) => void;
}

export function useSimulator(): UseSimulatorReturn {
  const defaultArena = createDefaultArena(500, 400);
  const [simulatorState, setSimulatorState] = useState<SimulatorState>(
    createInitialState(defaultArena)
  );
  const [arenaMode, setArenaModeState] = useState<ArenaMode>('empty');
  const [programStatus, setProgramStatus] = useState<ProgramStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const simulatorRef = useRef<RobotSimulator | null>(null);
  const runtimeRef = useRef<ProgramRuntime | null>(null);

  // Inisialisasi simulator dan runtime
  useEffect(() => {
    const sim = new RobotSimulator(defaultArena, (state: SimulationState) => {
      setSimulatorState((prev) => ({
        ...state,
        programStatus: prev.programStatus,
        errorMessage: prev.errorMessage,
      }));
    });

    const runtime = new ProgramRuntime((status, message) => {
      setProgramStatus(status);
      if (status === 'error') {
        setErrorMessage(message ?? null);
      } else {
        setErrorMessage(null);
      }
      // Update programStatus di simulatorState juga
      setSimulatorState((prev) => ({
        ...prev,
        programStatus: status,
        errorMessage: status === 'error' ? (message ?? null) : null,
      }));
    });

    // Hubungkan simulator dengan runtime
    runtime.connectSimulator({
      maju: (l) => sim.maju(l),
      mundur: (l) => sim.mundur(l),
      belokKiri: (d) => sim.belokKiri(d),
      belokKanan: (d) => sim.belokKanan(d),
      geserKanan: (l) => sim.geserKanan(l),
      geserKiri: (l) => sim.geserKiri(l),
      berhenti: () => sim.berhenti(),
      aturKecepatan: (k) => sim.aturKecepatan(k),
      majuSampaiGaris: () => sim.majuSampaiGaris(),
      aturKarakter: (k) => sim.aturKarakter(k),
      aturKostum: (c) => sim.aturKostum(c),
      gantiKostumBerikutnya: () => sim.gantiKostumBerikutnya(),
      ubahUkuran: (p) => sim.ubahUkuran(p),
      aturUkuran: (p) => sim.aturUkuran(p),
      cekRintangan: () => sim.cekRintangan(),
      cekGaris: () => sim.cekGaris(),
      tampilkanTeks: (t) => sim.tampilkanTeks(t),
      mainkanNada: (n, d) => sim.mainkanNada(n, d),
      hentikanSuara: () => sim.hentikanSuara(),
      evMotorSteering: (lp, rp, st, sp, sec) => sim.evMotorSteering(lp, rp, st, sp, sec),
      evMotorTank: (lp, rp, ls, rs, sec) => sim.evMotorTank(lp, rp, ls, rs, sec),
      evMotorSingle: (p, sp, sec) => sim.evMotorSingle(p, sp, sec),
      evMotorStop: (p, br) => sim.evMotorStop(p, br),
      evTurn: (lp, rp, dir, deg) => sim.evTurn(lp, rp, dir, deg),
      evWait: (sec) => sim.evWait(sec),
      tidur: (ms) => sim.tidur(ms),
      cekDibatalkan: () => sim.cekDibatalkan(),
      daftarkanKeyHandler: (key, handler) => {
        const listener = (e: KeyboardEvent) => {
          if (e.key === key) handler();
        };
        window.addEventListener('keydown', listener);
      },
    });

    simulatorRef.current = sim;
    runtimeRef.current = runtime;

    return () => {
      runtime.stop();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setArenaMode = useCallback((mode: ArenaMode) => {
    setArenaModeState(mode);
    const newArena =
      mode === 'empty'
        ? createEmptyArena(500, 400)
        : createChallengeArena(mode, 500, 400);

    simulatorRef.current?.setArena(newArena);
    runtimeRef.current?.syncSensors();
    setSimulatorState((prev) => ({
      ...prev,
      arena: newArena,
    }));
  }, []);

  const addObstacle = useCallback((x: number, y: number): boolean => {
    const added = simulatorRef.current?.addObstacle(x, y);
    runtimeRef.current?.syncSensors();
    return Boolean(added);
  }, []);

  const removeObstacle = useCallback((id: string) => {
    simulatorRef.current?.removeObstacle(id);
    runtimeRef.current?.syncSensors();
  }, []);

  const addLine = useCallback((x1: number, y1: number, x2: number, y2: number): boolean => {
    const added = simulatorRef.current?.addLine(x1, y1, x2, y2);
    runtimeRef.current?.syncSensors();
    return Boolean(added);
  }, []);

  const removeLine = useCallback((id: string) => {
    simulatorRef.current?.removeLine(id);
    runtimeRef.current?.syncSensors();
  }, []);

  const runProgram = useCallback(async (
    code: string,
    topBlocks: string[],
    allBlockTypes: string[]
  ) => {
    if (!runtimeRef.current) return;
    simulatorRef.current?.reset();
    setErrorMessage(null);
    await runtimeRef.current.run(code, topBlocks, allBlockTypes);
  }, []);

  const stopProgram = useCallback(() => {
    runtimeRef.current?.stop();
  }, []);

  const resetSimulator = useCallback(() => {
    runtimeRef.current?.stop();
    simulatorRef.current?.reset();
    setProgramStatus('idle');
    setErrorMessage(null);
  }, []);

  const clearError = useCallback(() => {
    setErrorMessage(null);
    setSimulatorState((prev) => ({ ...prev, errorMessage: null }));
  }, []);

  const setCharacter = useCallback((character: CharacterId) => {
    simulatorRef.current?.aturKarakter(character);
  }, []);

  const setCostume = useCallback((costume: CostumeId) => {
    simulatorRef.current?.aturKostum(costume);
  }, []);

  const toggleAccessory = useCallback((accessory: AccessoryId) => {
    simulatorRef.current?.toggleAksesoris(accessory);
  }, []);

  const setAccessories = useCallback((accessories: AccessoryId[]) => {
    simulatorRef.current?.aturAksesoris(accessories);
  }, []);

  const setSize = useCallback((size: number) => {
    simulatorRef.current?.aturUkuran(size);
  }, []);

  return {
    simulatorState,
    programStatus,
    errorMessage,
    clearError,
    isRunning: programStatus === 'running',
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
  };
}

