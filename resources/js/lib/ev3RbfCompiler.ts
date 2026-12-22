/**
 * RoboKreasi — Kompilator Blok Blockly ke Bytecode LEGO EV3 (.rbf)
 * Mengubah susunan blok EV3 dari Blockly Workspace menjadi file biner .rbf
 * yang dapat disimpan dan dijalankan langsung di memori Brick EV3.
 */

import * as Blockly from 'blockly';
import { BLOCK_TYPES } from '../types/robokreasi';
import {
  clampSpeed,
  computeEv3TurnMotorSteps,
  computeSteeringSpeeds,
  getEv3PortMask,
} from './ev3UsbClient';

// Opcode VM EV3 (lms2012)
const OP_OBJECT_END = 0x0a;
const OP_JR = 0x40;
const OP_TIMER_WAIT = 0x85;
const OP_TIMER_READY = 0x86;
const OP_OUTPUT_STOP = 0xa3;
const OP_OUTPUT_SPEED = 0xa5;
const OP_OUTPUT_START = 0xa6;
const OP_OUTPUT_READY = 0xaa;
const OP_OUTPUT_STEP_SPEED = 0xae;

function lc0(value: number): number {
  return value & 0x3f;
}

function lc1(value: number): number[] {
  return [0x81, value & 0xff];
}

function lc2(value: number): number[] {
  return [0x82, value & 0xff, (value >> 8) & 0xff];
}

function lc4(value: number): number[] {
  return [
    0x83,
    value & 0xff,
    (value >> 8) & 0xff,
    (value >> 16) & 0xff,
    (value >> 24) & 0xff,
  ];
}

/** Local variable index (LV0) */
function lv0(index: number): number {
  return 0x40 | (index & 0x1f);
}

function pushUint16LE(arr: number[], value: number) {
  arr.push(value & 0xff, (value >> 8) & 0xff);
}

function pushUint32LE(arr: number[], value: number) {
  arr.push(
    value & 0xff,
    (value >> 8) & 0xff,
    (value >> 16) & 0xff,
    (value >> 24) & 0xff
  );
}

/** Membersihkan nama proyek agar valid sebagai nama folder di EV3 */
export function sanitizeEv3ProjectName(name: string): string {
  const cleaned = name.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20);
  return cleaned || 'RoboNusa';
}

/** Membaca nilai angka dari input blok Blockly (mendukung shadow/number block) */
function getNumericInput(block: Blockly.Block, inputName: string, fallback: number): number {
  const target = block.getInputTargetBlock(inputName);
  if (!target) return fallback;
  const raw = target.getFieldValue('NUM');
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

/** Menghasilkan bytecode tunggu dalam milidetik menggunakan timer lokal LV0 */
function emitWaitMs(bytecode: number[], ms: number) {
  const clamped = Math.max(0, Math.min(300_000, Math.round(ms)));
  if (clamped <= 0) return;
  bytecode.push(OP_TIMER_WAIT, ...lc4(clamped), lv0(0));
  bytecode.push(OP_TIMER_READY, lv0(0));
}

function emitTankMotors(
  bytecode: number[],
  leftPort: string,
  rightPort: string,
  leftSpeed: number,
  rightSpeed: number,
  seconds: number
) {
  const leftMask = getEv3PortMask(leftPort);
  const rightMask = getEv3PortMask(rightPort);
  const combinedMask = leftMask | rightMask;
  if (!combinedMask) return;

  const lSpeed = clampSpeed(leftSpeed);
  const rSpeed = clampSpeed(rightSpeed);

  if (leftMask) {
    bytecode.push(OP_OUTPUT_SPEED, lc0(0), lc0(leftMask), ...lc1(lSpeed));
  }
  if (rightMask && rightMask !== leftMask) {
    bytecode.push(OP_OUTPUT_SPEED, lc0(0), lc0(rightMask), ...lc1(rSpeed));
  }
  bytecode.push(OP_OUTPUT_START, lc0(0), lc0(combinedMask));

  emitWaitMs(bytecode, seconds * 1000);

  bytecode.push(OP_OUTPUT_STOP, lc0(0), lc0(combinedMask), lc0(1));
}

function emitTurnSyncDegrees(
  bytecode: number[],
  leftPort: string,
  rightPort: string,
  direction: 'right' | 'left',
  degrees: number
) {
  const leftMask = getEv3PortMask(leftPort);
  const rightMask = getEv3PortMask(rightPort);
  const mask = leftMask | rightMask;
  if (!leftMask || !rightMask || leftMask === rightMask) return;

  const motorSteps = computeEv3TurnMotorSteps(degrees);
  const leftSpeed = direction === 'right' ? 40 : -40;
  const rightSpeed = direction === 'right' ? -40 : 40;

  bytecode.push(
    OP_OUTPUT_STEP_SPEED,
    lc0(0),
    lc0(leftMask),
    ...lc1(leftSpeed),
    lc0(0),
    ...lc4(motorSteps),
    lc0(0),
    lc0(1),
    OP_OUTPUT_STEP_SPEED,
    lc0(0),
    lc0(rightMask),
    ...lc1(rightSpeed),
    lc0(0),
    ...lc4(motorSteps),
    lc0(0),
    lc0(1)
  );
  bytecode.push(OP_OUTPUT_READY, lc0(0), lc0(mask));
}

function compileStatementChain(startBlock: Blockly.Block | null, bytecode: number[]) {
  let current: Blockly.Block | null = startBlock;

  while (current) {
    switch (current.type) {
      case BLOCK_TYPES.EV_MOVE_FORWARD: {
        const leftPort = current.getFieldValue('LEFT_PORT') || 'B';
        const rightPort = current.getFieldValue('RIGHT_PORT') || 'C';
        const speed = getNumericInput(current, 'SPEED', 50);
        const seconds = getNumericInput(current, 'SECONDS', 1);
        emitTankMotors(bytecode, leftPort, rightPort, speed, speed, seconds);
        break;
      }

      case BLOCK_TYPES.EV_MOVE_BACKWARD: {
        const leftPort = current.getFieldValue('LEFT_PORT') || 'B';
        const rightPort = current.getFieldValue('RIGHT_PORT') || 'C';
        const speed = getNumericInput(current, 'SPEED', 50);
        const seconds = getNumericInput(current, 'SECONDS', 1);
        emitTankMotors(bytecode, leftPort, rightPort, -speed, -speed, seconds);
        break;
      }

      case BLOCK_TYPES.EV_TURN_RIGHT: {
        const leftPort = current.getFieldValue('LEFT_PORT') || 'B';
        const rightPort = current.getFieldValue('RIGHT_PORT') || 'C';
        const degrees = getNumericInput(current, 'DEGREES', 60);
        emitTurnSyncDegrees(bytecode, leftPort, rightPort, 'right', degrees);
        break;
      }

      case BLOCK_TYPES.EV_TURN_LEFT: {
        const leftPort = current.getFieldValue('LEFT_PORT') || 'B';
        const rightPort = current.getFieldValue('RIGHT_PORT') || 'C';
        const degrees = getNumericInput(current, 'DEGREES', 60);
        emitTurnSyncDegrees(bytecode, leftPort, rightPort, 'left', degrees);
        break;
      }

      case BLOCK_TYPES.EV_MOTOR_STEERING: {
        const leftPort = current.getFieldValue('LEFT_PORT') || 'B';
        const rightPort = current.getFieldValue('RIGHT_PORT') || 'C';
        const steering = getNumericInput(current, 'STEERING', 0);
        const speed = getNumericInput(current, 'SPEED', 50);
        const seconds = getNumericInput(current, 'SECONDS', 1);
        const { left, right } = computeSteeringSpeeds(steering, speed);
        emitTankMotors(bytecode, leftPort, rightPort, left, right, seconds);
        break;
      }

      case BLOCK_TYPES.EV_MOTOR_TANK: {
        const leftPort = current.getFieldValue('LEFT_PORT') || 'B';
        const rightPort = current.getFieldValue('RIGHT_PORT') || 'C';
        const leftSpeed = getNumericInput(current, 'LEFT_SPEED', 50);
        const rightSpeed = getNumericInput(current, 'RIGHT_SPEED', 50);
        const seconds = getNumericInput(current, 'SECONDS', 1);
        emitTankMotors(bytecode, leftPort, rightPort, leftSpeed, rightSpeed, seconds);
        break;
      }

      case BLOCK_TYPES.EV_MOTOR_SINGLE: {
        const port = current.getFieldValue('PORT') || 'A';
        const speed = getNumericInput(current, 'SPEED', 50);
        const seconds = getNumericInput(current, 'SECONDS', 1);
        const mask = getEv3PortMask(port);
        if (mask) {
          const s = clampSpeed(speed);
          if (s === 0) {
            bytecode.push(OP_OUTPUT_STOP, lc0(0), lc0(mask), lc0(1));
            emitWaitMs(bytecode, seconds * 1000);
          } else {
            bytecode.push(OP_OUTPUT_SPEED, lc0(0), lc0(mask), ...lc1(s));
            bytecode.push(OP_OUTPUT_START, lc0(0), lc0(mask));
            emitWaitMs(bytecode, seconds * 1000);
            bytecode.push(OP_OUTPUT_STOP, lc0(0), lc0(mask), lc0(1));
          }
        }
        break;
      }

      case BLOCK_TYPES.EV_MOTOR_STOP: {
        const port = current.getFieldValue('PORT') || 'ALL';
        const mode = current.getFieldValue('MODE') || 'BRAKE';
        const mask = getEv3PortMask(port);
        if (mask) {
          bytecode.push(OP_OUTPUT_STOP, lc0(0), lc0(mask), lc0(mode === 'BRAKE' ? 1 : 0));
        }
        break;
      }

      case BLOCK_TYPES.EV_WAIT: {
        const seconds = getNumericInput(current, 'SECONDS', 1);
        emitWaitMs(bytecode, seconds * 1000);
        break;
      }

      case BLOCK_TYPES.CONTROL_REPEAT: {
        const times = Math.max(1, Math.min(100, Math.round(getNumericInput(current, 'TIMES', 1))));
        const bodyBlock = current.getInputTargetBlock('DO');
        for (let i = 0; i < times; i++) {
          compileStatementChain(bodyBlock, bytecode);
        }
        break;
      }

      case BLOCK_TYPES.CONTROL_FOREVER: {
        const loopStart = bytecode.length;
        const bodyBlock = current.getInputTargetBlock('DO');
        compileStatementChain(bodyBlock, bytecode);
        // Lompat kembali ke awal loop jika ada isi
        if (bytecode.length > loopStart) {
          const jumpInstructionSize = 1 + 3; // OP_JR + LC2
          const relativeOffset = loopStart - (bytecode.length + jumpInstructionSize);
          bytecode.push(OP_JR, ...lc2(relativeOffset));
        }
        break;
      }

      default:
        break;
    }

    current = current.getNextBlock();
  }
}

/**
 * Mengompilasi bytecode mentah menjadi file biner .rbf EV3 yang lengkap dengan header.
 */
export function buildRbfFromBytecode(bytecode: number[]): Uint8Array {
  const vmBytes = [...bytecode, OP_OBJECT_END];
  const headerSize = 16 + 12; // Program header (16) + 1 Object header (12)
  const totalSize = headerSize + vmBytes.length;

  const out: number[] = [];

  // ── Program Header (16 bytes) ───────────────────────────────────────────
  out.push(0x4c, 0x45, 0x47, 0x4f); // "LEGO"
  pushUint32LE(out, totalSize);     // Total ukuran file
  pushUint16LE(out, 104);           // Versi bytecode (v1.04)
  pushUint16LE(out, 1);             // Jumlah objek (1 VMTHREAD)
  pushUint32LE(out, 0);             // Ukuran global variables (0 bytes)

  // ── Object Header (12 bytes) ────────────────────────────────────────────
  pushUint32LE(out, headerSize);    // Offset instruksi objek
  pushUint16LE(out, 0);             // Owner object ID
  pushUint16LE(out, 0);             // Trigger count (0 = main VMTHREAD)
  pushUint32LE(out, 4);             // Local variables (4 bytes untuk timer LV0)

  // ── VM Bytecodes ────────────────────────────────────────────────────────
  out.push(...vmBytes);

  return new Uint8Array(out);
}

/**
 * Mengompilasi Blockly Workspace menjadi file .rbf siap upload ke Brick EV3.
 */
export function compileWorkspaceToEv3Rbf(workspace: Blockly.Workspace): {
  ok: boolean;
  rbf?: Uint8Array;
  error?: string;
} {
  const topBlocks = workspace.getTopBlocks(true);
  const startBlock = topBlocks.find((b) => b.type === BLOCK_TYPES.EVENT_START);

  if (!startBlock) {
    return {
      ok: false,
      error: 'Program harus dimulai dengan blok "ketika bendera hijau diklik".',
    };
  }

  const bytecode: number[] = [];
  compileStatementChain(startBlock.getNextBlock(), bytecode);

  if (bytecode.length === 0) {
    return {
      ok: false,
      error: 'Belum ada blok motor EV3 yang terpasang di bawah bendera hijau.',
    };
  }

  return {
    ok: true,
    rbf: buildRbfFromBytecode(bytecode),
  };
}
