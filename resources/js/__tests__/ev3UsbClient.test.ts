/**
 * Tests — Driver USB WebHID LEGO Mindstorms EV3
 */

import { describe, it, expect } from 'vitest';
import {
  getEv3PortMask,
  clampSpeed,
  computeSteeringSpeeds,
  computeEv3TurnMotorSteps,
  computeEv3TurnSyncValue,
  buildEv3DirectCommandPacket,
} from '../lib/ev3UsbClient';

describe('ev3UsbClient helpers', () => {
  it('harus mengonversi nama port ke bitmask EV3 yang benar', () => {
    expect(getEv3PortMask('A')).toBe(0x01);
    expect(getEv3PortMask('B')).toBe(0x02);
    expect(getEv3PortMask('C')).toBe(0x04);
    expect(getEv3PortMask('D')).toBe(0x08);
    expect(getEv3PortMask('B+C')).toBe(0x06);
    expect(getEv3PortMask('ALL')).toBe(0x0f);
  });

  it('harus membatasi kecepatan dalam rentang -100..100', () => {
    expect(clampSpeed(150)).toBe(100);
    expect(clampSpeed(-150)).toBe(-100);
    expect(clampSpeed(42.6)).toBe(43);
    expect(clampSpeed(NaN)).toBe(0);
  });

  it('harus menghitung kecepatan kiri & kanan dari Move Steering dengan benar', () => {
    // Lurus
    expect(computeSteeringSpeeds(0, 60)).toEqual({ left: 60, right: 60 });
    // Belok kanan 1 roda (steering 50)
    expect(computeSteeringSpeeds(50, 60)).toEqual({ left: 60, right: 0 });
    // Putar di tempat kanan (steering 100)
    expect(computeSteeringSpeeds(100, 60)).toEqual({ left: 60, right: -60 });
    // Putar di tempat kiri (steering -100)
    expect(computeSteeringSpeeds(-100, 60)).toEqual({ left: -60, right: 60 });
  });

  it('harus membentuk paket Direct Command 64-byte yang valid', () => {
    const bytecode = [0xa3, 0x00, 0x0f, 0x01]; // opOutput_Stop ALL brake
    const packet = buildEv3DirectCommandPacket(1, bytecode);

    expect(packet).toBeInstanceOf(Uint8Array);
    expect(packet.length).toBe(64);
    // Panjang payload = 2 (counter) + 1 (type) + 2 (alloc) + 4 (bytecode) = 9
    expect(packet[0]).toBe(9);
    expect(packet[1]).toBe(0);
    // Counter = 1
    expect(packet[2]).toBe(1);
    expect(packet[3]).toBe(0);
    // DIRECT_COMMAND_NO_REPLY = 0x80
    expect(packet[4]).toBe(0x80);
    // Bytecode dimulai di index 7
    expect(Array.from(packet.slice(7, 11))).toEqual(bytecode);
  });

  it('harus menghitung langkah motor belok EV3 dengan rasio terkalibrasi (90° -> 333 steps, 180° -> 666 steps)', () => {
    expect(computeEv3TurnMotorSteps(90)).toBe(333);
    expect(computeEv3TurnMotorSteps(180)).toBe(666);
    expect(computeEv3TurnMotorSteps(-90)).toBe(333);
    expect(computeEv3TurnMotorSteps(1)).toBe(10);
    expect(computeEv3TurnMotorSteps(2000)).toBe(Math.round(1080 * 3.7));
  });

  it('harus membalik nilai turn StepSync jika port kiri > port kanan (mis. Kiri=D, Kanan=C)', () => {
    expect(computeEv3TurnSyncValue('B', 'C', 'right')).toBe(200);
    expect(computeEv3TurnSyncValue('B', 'C', 'left')).toBe(-200);
    expect(computeEv3TurnSyncValue('D', 'C', 'right')).toBe(-200);
    expect(computeEv3TurnSyncValue('D', 'C', 'left')).toBe(200);
  });
});
