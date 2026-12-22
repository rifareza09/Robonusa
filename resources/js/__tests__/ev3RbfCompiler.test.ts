/**
 * Tests — Kompilator Bytecode .rbf LEGO Mindstorms EV3
 */

import { describe, it, expect } from 'vitest';
import * as Blockly from 'blockly/core';
import '../components/blockly/blockDefinitions';
import { BLOCK_TYPES } from '../types/robokreasi';
import {
  buildRbfFromBytecode,
  compileWorkspaceToEv3Rbf,
  sanitizeEv3ProjectName,
} from '../lib/ev3RbfCompiler';

describe('ev3RbfCompiler', () => {
  it('harus membersihkan nama proyek untuk folder EV3', () => {
    expect(sanitizeEv3ProjectName('Proyek Saya!')).toBe('ProyekSaya');
    expect(sanitizeEv3ProjectName('   ')).toBe('RoboNusa');
    expect(sanitizeEv3ProjectName('Robot_EV3-1')).toBe('Robot_EV3-1');
  });

  it('harus membentuk header .rbf LEGO yang valid dan diakhiri OP_OBJECT_END (0x0A)', () => {
    const bytecode = [0xa5, 0x00, 0x06, 0x81, 50];
    const rbf = buildRbfFromBytecode(bytecode);

    // Magic "LEGO"
    expect(String.fromCharCode(rbf[0], rbf[1], rbf[2], rbf[3])).toBe('LEGO');
    // Total size (header 28 + 5 bytecode + 1 end = 34)
    const view = new DataView(rbf.buffer);
    expect(view.getUint32(4, true)).toBe(34);
    expect(view.getUint16(8, true)).toBe(104); // versi bytecode
    expect(view.getUint16(10, true)).toBe(1);  // 1 objek
    expect(view.getUint32(16, true)).toBe(28); // offset instruksi objek
    expect(rbf[rbf.length - 1]).toBe(0x0a);    // OP_OBJECT_END
  });

  it('harus mengompilasi workspace Blockly dengan blok EV3 menjadi file .rbf', () => {
    const workspace = new Blockly.Workspace();
    const start = workspace.newBlock(BLOCK_TYPES.EVENT_START);
    const motor = workspace.newBlock(BLOCK_TYPES.EV_MOTOR_STEERING);
    start.nextConnection!.connect(motor.previousConnection!);

    const result = compileWorkspaceToEv3Rbf(workspace);
    expect(result.ok).toBe(true);
    expect(result.rbf).toBeInstanceOf(Uint8Array);
    expect(result.rbf!.length).toBeGreaterThan(28);
    expect(String.fromCharCode(result.rbf![0], result.rbf![1], result.rbf![2], result.rbf![3])).toBe('LEGO');
    expect(result.rbf![result.rbf!.length - 1]).toBe(0x0a);
  });

  it('harus mengompilasi blok ramah anak EV3 (Maju, Belok Kanan, Belok Kiri) menjadi .rbf', () => {
    const workspace = new Blockly.Workspace();
    const start = workspace.newBlock(BLOCK_TYPES.EVENT_START);
    const forward = workspace.newBlock(BLOCK_TYPES.EV_MOVE_FORWARD);
    const turnRight = workspace.newBlock(BLOCK_TYPES.EV_TURN_RIGHT);
    const turnLeft = workspace.newBlock(BLOCK_TYPES.EV_TURN_LEFT);

    start.nextConnection!.connect(forward.previousConnection!);
    forward.nextConnection!.connect(turnRight.previousConnection!);
    turnRight.nextConnection!.connect(turnLeft.previousConnection!);

    const result = compileWorkspaceToEv3Rbf(workspace);
    expect(result.ok).toBe(true);
    expect(result.rbf).toBeInstanceOf(Uint8Array);
    expect(result.rbf!.length).toBeGreaterThan(28);
    expect(result.rbf![result.rbf!.length - 1]).toBe(0x0a);
  });

  it('harus mengompilasi belok kanan 90° (Kiri=D, Kanan=C) dengan OP_OUTPUT_STEP_SPEED (+40 di D, -40 di C, 333 steps)', () => {
    const workspace = new Blockly.Workspace();
    const start = workspace.newBlock(BLOCK_TYPES.EVENT_START);
    const turnRight = workspace.newBlock(BLOCK_TYPES.EV_TURN_RIGHT);
    turnRight.setFieldValue('D', 'LEFT_PORT');
    turnRight.setFieldValue('C', 'RIGHT_PORT');
    const numBlock = workspace.newBlock('math_number');
    numBlock.setFieldValue('90', 'NUM');
    turnRight.getInput('DEGREES')!.connection!.connect(numBlock.outputConnection!);
    start.nextConnection!.connect(turnRight.previousConnection!);

    const result = compileWorkspaceToEv3Rbf(workspace);
    expect(result.ok).toBe(true);
    const bytes = Array.from(result.rbf!);
    const stepSpeedIdx = bytes.indexOf(0xae);
    expect(stepSpeedIdx).toBeGreaterThanOrEqual(28);
    // Motor kiri D (0x08) kecepatan +40 (0x28), 333 steps
    expect(bytes[stepSpeedIdx + 2]).toBe(0x08);
    expect(bytes[stepSpeedIdx + 4]).toBe(40);
    const lc4Idx = stepSpeedIdx + 6;
    expect(bytes[lc4Idx]).toBe(0x83);
    const steps =
      bytes[lc4Idx + 1] |
      (bytes[lc4Idx + 2] << 8) |
      (bytes[lc4Idx + 3] << 16) |
      (bytes[lc4Idx + 4] << 24);
    expect(steps).toBe(333);
    // Motor kanan C (0x04) kecepatan -40 (0xd8)
    const secondIdx = stepSpeedIdx + 13;
    expect(bytes[secondIdx]).toBe(0xae);
    expect(bytes[secondIdx + 2]).toBe(0x04);
    expect(bytes[secondIdx + 4]).toBe(0xd8);
  });

  it('harus menolak kompilasi jika tidak ada blok bendera hijau', () => {
    const workspace = new Blockly.Workspace();
    workspace.newBlock(BLOCK_TYPES.EV_MOTOR_STOP);

    const result = compileWorkspaceToEv3Rbf(workspace);
    expect(result.ok).toBe(false);
    expect(result.error).toContain('bendera hijau');
  });
});
