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

  it('harus menolak kompilasi jika tidak ada blok bendera hijau', () => {
    const workspace = new Blockly.Workspace();
    workspace.newBlock(BLOCK_TYPES.EV_MOTOR_STOP);

    const result = compileWorkspaceToEv3Rbf(workspace);
    expect(result.ok).toBe(false);
    expect(result.error).toContain('bendera hijau');
  });
});
