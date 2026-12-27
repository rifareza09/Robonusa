/**
 * RoboKreasi — Driver USB WebHID untuk LEGO Mindstorms EV3
 * Mengirimkan Direct Command bytecode ke Brick EV3 melalui kabel USB (WebHID).
 *
 * Referensi protokol: LEGO MINDSTORMS EV3 Firmware Developer Kit (Direct Commands)
 * - Vendor ID: 0x0694 (LEGO Group)
 * - Product ID: 0x0005 (EV3 Brick)
 */

// Tipe minimal WebHID agar kompatibel tanpa bergantung pada @types eksternal
interface WebHIDInputReportEvent {
  data: DataView;
  device: WebHIDDevice;
  reportId: number;
}

interface WebHIDDevice {
  opened: boolean;
  productName?: string;
  vendorId: number;
  productId: number;
  open(): Promise<void>;
  close(): Promise<void>;
  sendReport(reportId: number, data: Uint8Array): Promise<void>;
  addEventListener(type: 'inputreport', listener: (event: WebHIDInputReportEvent) => void): void;
  removeEventListener(type: 'inputreport', listener: (event: WebHIDInputReportEvent) => void): void;
}

interface WebHIDNavigator {
  hid?: {
    requestDevice(options: {
      filters: Array<{ vendorId: number; productId?: number }>;
    }): Promise<WebHIDDevice[]>;
    addEventListener(
      type: 'disconnect',
      listener: (event: { device: WebHIDDevice }) => void
    ): void;
    removeEventListener(
      type: 'disconnect',
      listener: (event: { device: WebHIDDevice }) => void
    ): void;
  };
}

export const EV3_VENDOR_ID = 0x0694;
export const EV3_PRODUCT_ID = 0x0005;

/**
 * Rasio langkah encoder motor per 1 derajat belok bodi robot EV3 (spin-in-place).
 * Dikalibrasi dari pengujian robot EV3 fisik: 2 -> ~45°, 4 -> sedikit lewat 90°, 3.7 -> pas ~90°.
 */
export const EV3_TURN_STEPS_PER_DEGREE = 3.7;

/** Menghitung jumlah langkah encoder motor EV3 untuk sudut belok (derajat) */
export function computeEv3TurnMotorSteps(degrees: number): number {
  const clampedDeg = Math.max(1, Math.min(1080, Math.round(Math.abs(degrees))));
  return Math.max(10, Math.round(clampedDeg * EV3_TURN_STEPS_PER_DEGREE));
}

/**
 * Menghitung nilai turn untuk opOutput_Step_Sync (-200..200) dengan memperhitungkan
 * urutan bit port di firmware EV3 (A < B < C < D selalu dipetakan sebagai motor1, motor2).
 */
export function computeEv3TurnSyncValue(
  leftPort: string,
  rightPort: string,
  direction: 'right' | 'left'
): number {
  const base = direction === 'right' ? 200 : -200;
  const leftMask = getEv3PortMask(leftPort);
  const rightMask = getEv3PortMask(rightPort);
  return leftMask > rightMask ? -base : base;
}

export type Ev3Port = 'A' | 'B' | 'C' | 'D';
export type Ev3PortGroup = Ev3Port | 'B+C' | 'ALL';

const PORT_MASK: Record<Ev3PortGroup, number> = {
  A: 0x01,
  B: 0x02,
  C: 0x04,
  D: 0x08,
  'B+C': 0x06,
  ALL: 0x0f,
};

// Opcode EV3 Direct Command & System Command
const DIRECT_COMMAND_NO_REPLY = 0x80;
const SYSTEM_COMMAND_REPLY = 0x01;
const SYS_BEGIN_DOWNLOAD = 0x92;
const SYS_CONTINUE_DOWNLOAD = 0x93;
const OP_OUTPUT_STOP = 0xa3;
const OP_OUTPUT_SPEED = 0xa5;
const OP_OUTPUT_START = 0xa6;
const OP_OUTPUT_STEP_SPEED = 0xae;

/** Mengubah nama port ('A', 'B', 'B+C', 'ALL') menjadi bitmask EV3 */
export function getEv3PortMask(port: string): number {
  const upper = port.toUpperCase() as Ev3PortGroup;
  return PORT_MASK[upper] ?? 0x00;
}

/** Membatasi angka dalam rentang [min, max] */
export function clampSpeed(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(-100, Math.min(100, Math.round(value)));
}

/**
 * Menghitung kecepatan motor kiri & kanan dari parameter Move Steering EV3.
 * steering: -100 (belok tajam kiri) .. 0 (lurus) .. +100 (belok tajam kanan)
 * speed: -100 .. +100
 */
export function computeSteeringSpeeds(
  steering: number,
  speed: number
): { left: number; right: number } {
  const s = clampSpeed(speed);
  const steer = Math.max(-100, Math.min(100, Number.isFinite(steering) ? steering : 0));

  if (steer >= 0) {
    return {
      left: s,
      right: clampSpeed(s * (1 - steer / 50)),
    };
  }
  return {
    left: clampSpeed(s * (1 + steer / 50)),
    right: s,
  };
}

/** Encode parameter pendek 0..31 (LC0) */
function lc0(value: number): number {
  return value & 0x3f;
}

/** Encode parameter signed 8-bit -127..127 (LC1) */
function lc1(value: number): number[] {
  return [0x81, value & 0xff];
}

/** Encode parameter signed 16-bit (LC2) */
function lc2(value: number): number[] {
  return [0x82, value & 0xff, (value >> 8) & 0xff];
}

/** Encode parameter signed 32-bit (LC4) */
function lc4(value: number): number[] {
  return [
    0x83,
    value & 0xff,
    (value >> 8) & 0xff,
    (value >> 16) & 0xff,
    (value >> 24) & 0xff,
  ];
}

/**
 * Membungkus bytecode EV3 ke dalam paket HID 64-byte.
 * Format: [lenLo, lenHi, cntLo, cntHi, cmdType, allocLo, allocHi, ...bytecode]
 */
export function buildEv3DirectCommandPacket(
  messageCounter: number,
  bytecode: number[]
): Uint8Array {
  const packet = new Uint8Array(64);
  const payloadLength = 2 + 1 + 2 + bytecode.length; // counter(2) + type(1) + alloc(2) + bytecode

  packet[0] = payloadLength & 0xff;
  packet[1] = (payloadLength >> 8) & 0xff;
  packet[2] = messageCounter & 0xff;
  packet[3] = (messageCounter >> 8) & 0xff;
  packet[4] = DIRECT_COMMAND_NO_REPLY;
  packet[5] = 0x00; // global & local variable allocation
  packet[6] = 0x00;

  for (let i = 0; i < bytecode.length && 7 + i < 64; i++) {
    packet[7 + i] = bytecode[i] & 0xff;
  }

  return packet;
}

export type Ev3ConnectionListener = (connected: boolean, deviceName: string | null) => void;

class Ev3UsbClient {
  private device: WebHIDDevice | null = null;
  private messageCounter = 1;
  private listeners = new Set<Ev3ConnectionListener>();
  private disconnectHandler: ((event: { device: WebHIDDevice }) => void) | null = null;

  /** Mengecek apakah browser mendukung WebHID */
  isSupported(): boolean {
    if (typeof navigator === 'undefined') return false;
    return Boolean((navigator as unknown as WebHIDNavigator).hid);
  }

  /** Apakah saat ini berjalan di Secure Context (HTTPS atau localhost) */
  isSecureContext(): boolean {
    if (typeof window === 'undefined') return false;
    return window.isSecureContext;
  }

  /** Apakah saat ini terhubung ke Brick EV3 */
  isConnected(): boolean {
    return Boolean(this.device && this.device.opened);
  }

  /** Nama perangkat EV3 yang terhubung */
  getDeviceName(): string | null {
    return this.isConnected() ? (this.device?.productName || 'LEGO EV3 Brick') : null;
  }

  /** Berlangganan perubahan status koneksi */
  subscribe(listener: Ev3ConnectionListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners() {
    const connected = this.isConnected();
    const name = this.getDeviceName();
    this.listeners.forEach((cb) => cb(connected, name));
  }

  /** Membuka dialog pemilihan perangkat USB EV3 */
  async connect(): Promise<{ ok: boolean; error?: string; deviceName?: string }> {
    const nav = typeof navigator !== 'undefined' ? (navigator as unknown as WebHIDNavigator) : null;
    if (!this.isSecureContext()) {
      return {
        ok: false,
        error:
          'Koneksi USB EV3 membutuhkan HTTPS atau localhost. Aktifkan HTTPS di Laravel Herd (https://robonusa.test) atau jalankan lewat http://localhost:8000.',
      };
    }
    if (!nav?.hid) {
      return {
        ok: false,
        error: 'Browser ini belum mendukung WebHID. Gunakan Google Chrome atau Microsoft Edge.',
      };
    }

    try {
      const devices = await nav.hid.requestDevice({
        filters: [{ vendorId: EV3_VENDOR_ID, productId: EV3_PRODUCT_ID }],
      });

      if (!devices || devices.length === 0) {
        return { ok: false, error: 'Pemilihan perangkat EV3 dibatalkan.' };
      }

      const selected = devices[0];
      if (!selected.opened) {
        await selected.open();
      }

      this.device = selected;

      // Dengarkan event jika kabel USB dicabut
      if (this.disconnectHandler) {
        nav.hid.removeEventListener('disconnect', this.disconnectHandler);
      }
      this.disconnectHandler = (event) => {
        if (event.device === this.device) {
          this.device = null;
          this.notifyListeners();
        }
      };
      nav.hid.addEventListener('disconnect', this.disconnectHandler);

      this.notifyListeners();
      return { ok: true, deviceName: this.getDeviceName() ?? 'LEGO EV3 Brick' };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menghubungkan ke EV3 via USB.';
      return { ok: false, error: msg };
    }
  }

  /** Menghentikan semua motor lalu memutus koneksi USB EV3 */
  async disconnect(): Promise<void> {
    if (this.device) {
      try {
        await this.stopAllMotors();
      } catch {
        // Abaikan error saat menutup perangkat
      }
      try {
        if (this.device.opened) {
          await this.device.close();
        }
      } catch {
        // Abaikan error close
      }
      this.device = null;
      this.notifyListeners();
    }
  }

  /** Mengirim bytecode Direct Command ke EV3 */
  private async sendBytecode(bytecode: number[]): Promise<void> {
    if (!this.device || !this.device.opened) return;
    const counter = this.messageCounter;
    this.messageCounter = (this.messageCounter + 1) & 0xffff;
    const packet = buildEv3DirectCommandPacket(counter, bytecode);
    await this.device.sendReport(0, packet);
  }

  /** Menjalankan satu atau beberapa port motor dengan kecepatan tertentu (-100..100) */
  async startMotor(port: string, speed: number): Promise<void> {
    const mask = getEv3PortMask(port);
    if (!mask || !this.isConnected()) return;
    const s = clampSpeed(speed);
    if (s === 0) {
      await this.stopMotors(port, true);
      return;
    }

    const bytecode = [
      OP_OUTPUT_SPEED,
      lc0(0),
      lc0(mask),
      ...lc1(s),
      OP_OUTPUT_START,
      lc0(0),
      lc0(mask),
    ];
    await this.sendBytecode(bytecode);
  }

  /** Menjalankan dua port motor (kiri & kanan) secara bersamaan dengan kecepatan masing-masing */
  async startTankMotors(
    leftPort: string,
    rightPort: string,
    leftSpeed: number,
    rightSpeed: number
  ): Promise<void> {
    if (!this.isConnected()) return;
    const leftMask = getEv3PortMask(leftPort);
    const rightMask = getEv3PortMask(rightPort);
    const combinedMask = leftMask | rightMask;
    if (!combinedMask) return;

    const lSpeed = clampSpeed(leftSpeed);
    const rSpeed = clampSpeed(rightSpeed);

    const bytecode: number[] = [];
    if (leftMask) {
      bytecode.push(OP_OUTPUT_SPEED, lc0(0), lc0(leftMask), ...lc1(lSpeed));
    }
    if (rightMask && rightMask !== leftMask) {
      bytecode.push(OP_OUTPUT_SPEED, lc0(0), lc0(rightMask), ...lc1(rSpeed));
    }
    bytecode.push(OP_OUTPUT_START, lc0(0), lc0(combinedMask));

    await this.sendBytecode(bytecode);
  }

  /** Menghentikan motor pada port tertentu */
  async stopMotors(port: string, brake = true): Promise<void> {
    const mask = getEv3PortMask(port);
    if (!mask || !this.isConnected()) return;

    const bytecode = [
      OP_OUTPUT_STOP,
      lc0(0),
      lc0(mask),
      lc0(brake ? 1 : 0),
    ];
    await this.sendBytecode(bytecode);
  }

  /** Menghentikan semua motor (Port A, B, C, D) dengan rem aktif */
  async stopAllMotors(): Promise<void> {
    await this.stopMotors('ALL', true);
  }

  /**
   * Memutar robot EV3 menggunakan encoder bawaan motor (opOutput_Step_Speed)
   * pada masing-masing port kiri dan kanan secara eksplisit.
   */
  async turnSyncDegrees(
    leftPort: string,
    rightPort: string,
    direction: 'right' | 'left',
    degrees: number
  ): Promise<void> {
    if (!this.isConnected()) return;
    const leftMask = getEv3PortMask(leftPort);
    const rightMask = getEv3PortMask(rightPort);
    if (!leftMask || !rightMask || leftMask === rightMask) return;

    const motorSteps = computeEv3TurnMotorSteps(degrees);
    const leftSpeed = direction === 'right' ? 40 : -40;
    const rightSpeed = direction === 'right' ? -40 : 40;

    const bytecode = [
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
      lc0(1),
    ];
    await this.sendBytecode(bytecode);
  }

  /** Mengirim System Command dan menunggu balasan inputreport berdasarkan messageCounter */
  private sendSystemCommandWithReply(
    sysCmd: number,
    payload: number[]
  ): Promise<{ status: number; data: Uint8Array }> {
    return new Promise((resolve, reject) => {
      if (!this.device || !this.device.opened) {
        reject(new Error('EV3 tidak terhubung.'));
        return;
      }

      const device = this.device;
      const counter = this.messageCounter;
      this.messageCounter = (this.messageCounter + 1) & 0xffff;

      const packet = new Uint8Array(64);
      const totalPayloadLen = 2 + 1 + 1 + payload.length; // counter(2) + type(1) + sysCmd(1) + payload
      packet[0] = totalPayloadLen & 0xff;
      packet[1] = (totalPayloadLen >> 8) & 0xff;
      packet[2] = counter & 0xff;
      packet[3] = (counter >> 8) & 0xff;
      packet[4] = SYSTEM_COMMAND_REPLY;
      packet[5] = sysCmd;

      for (let i = 0; i < payload.length && 6 + i < 64; i++) {
        packet[6 + i] = payload[i] & 0xff;
      }

      const timeout = setTimeout(() => {
        device.removeEventListener('inputreport', onReport);
        reject(new Error('Waktu tunggu balasan USB EV3 habis.'));
      }, 3000);

      const onReport = (event: WebHIDInputReportEvent) => {
        const view = event.data;
        if (view.byteLength < 7) return;
        const replyCounter = view.getUint16(2, true);
        if (replyCounter !== counter) return;

        clearTimeout(timeout);
        device.removeEventListener('inputreport', onReport);

        const bytes = new Uint8Array(view.buffer, view.byteOffset, view.byteLength);
        const status = bytes[6];
        resolve({ status, data: bytes });
      };

      device.addEventListener('inputreport', onReport);
      device.sendReport(0, packet).catch((err) => {
        clearTimeout(timeout);
        device.removeEventListener('inputreport', onReport);
        reject(err);
      });
    });
  }

  /**
   * Mengunggah file .rbf ke memori Brick EV3 (/home/root/lms2012/prjs/<projectName>/program.rbf)
   * agar program tersimpan dan bisa dijalankan langsung dari layar EV3 tanpa kabel.
   */
  async uploadRbfProgram(
    projectName: string,
    rbfBytes: Uint8Array
  ): Promise<{ ok: boolean; ev3Path?: string; error?: string }> {
    if (!this.isConnected()) {
      return { ok: false, error: 'EV3 belum terhubung lewat USB.' };
    }

    const safeName = projectName.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20) || 'RoboNusa';
    const ev3Path = `../prjs/${safeName}/${safeName}.rbf`;

    try {
      // 1. BEGIN_DOWNLOAD: [fileSize(4 LE), ...asciiPath, 0x00]
      const beginPayload: number[] = [
        rbfBytes.length & 0xff,
        (rbfBytes.length >> 8) & 0xff,
        (rbfBytes.length >> 16) & 0xff,
        (rbfBytes.length >> 24) & 0xff,
      ];
      for (let i = 0; i < ev3Path.length; i++) {
        beginPayload.push(ev3Path.charCodeAt(i) & 0x7f);
      }
      beginPayload.push(0x00);

      const beginReply = await this.sendSystemCommandWithReply(SYS_BEGIN_DOWNLOAD, beginPayload);
      if (beginReply.status !== 0x00) {
        return { ok: false, error: `EV3 menolak pembuatan file (kode: 0x${beginReply.status.toString(16)}).` };
      }

      const fileHandle = beginReply.data[7];

      // 2. CONTINUE_DOWNLOAD: kirim potongan maksimal 56 byte per paket HID
      const CHUNK_SIZE = 56;
      for (let offset = 0; offset < rbfBytes.length; offset += CHUNK_SIZE) {
        const slice = rbfBytes.subarray(offset, offset + CHUNK_SIZE);
        const contPayload: number[] = [fileHandle, ...Array.from(slice)];
        const contReply = await this.sendSystemCommandWithReply(SYS_CONTINUE_DOWNLOAD, contPayload);
        // Status 0x00 = SUCCESS, 0x08 = END_OF_FILE
        if (contReply.status !== 0x00 && contReply.status !== 0x08) {
          return {
            ok: false,
            error: `Gagal mengirim data program ke EV3 (kode: 0x${contReply.status.toString(16)}).`,
          };
        }
      }

      return { ok: true, ev3Path };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal mengunggah program ke EV3.';
      return { ok: false, error: msg };
    }
  }
}

export const ev3UsbClient = new Ev3UsbClient();
