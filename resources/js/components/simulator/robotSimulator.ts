/**
 * RoboKreasi — Logika Simulasi Robot
 * Menghitung posisi, gerakan, dan pembacaan sensor secara fisik.
 * Terpisah dari rendering UI agar tetap responsif.
 *
 * Satuan: pixel (1 langkah = PIXELS_PER_STEP pixel)
 */

import type { RobotState, ArenaState, Obstacle, Line, SimulatorLog, ArenaMode, CharacterId, CostumeId } from '../../types/robokreasi';
import { CHARACTERS, VALID_CHARACTERS, VALID_COSTUMES } from './characters';
import { ev3UsbClient, computeSteeringSpeeds, clampSpeed } from '../../lib/ev3UsbClient';

// ─── Konstanta Fisika ─────────────────────────────────────────────────────────

const PIXELS_PER_STEP = 20;        // 1 langkah = 20px
const ROBOT_RADIUS = 20;           // radius robot dalam pixel
const OBSTACLE_DETECTION_DIST = 50; // jarak deteksi rintangan (px)
const LINE_DETECTION_RADIUS = 8;   // radius sensor garis (px)
const BASE_ANIMATION_MS = 300;     // durasi animasi dasar per langkah pada speed=5

// ─── Tipe ─────────────────────────────────────────────────────────────────────

export interface SimulationState {
  robot: RobotState;
  arena: ArenaState;
  displayText: string;
  logs: SimulatorLog[];
  errorMessage: string | null;
}

export type StateUpdateCallback = (state: SimulationState) => void;

// ─── Arah Robot ──────────────────────────────────────────────────────────────

/** Mengkonversi sudut (0=atas, searah jarum jam) ke vektor unit */
function angleToVector(angleDeg: number): { dx: number; dy: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    dx: Math.sin(rad),
    dy: -Math.cos(rad),  // Y-axis terbalik di canvas
  };
}

// ─── Deteksi Rintangan ───────────────────────────────────────────────────────

function isPointInObstacle(x: number, y: number, obstacle: Obstacle): boolean {
  return (
    x >= obstacle.x &&
    x <= obstacle.x + obstacle.width &&
    y >= obstacle.y &&
    y <= obstacle.y + obstacle.height
  );
}

function isRobotCollidingWithObstacle(
  robotX: number,
  robotY: number,
  obstacle: Obstacle
): boolean {
  // Cek apakah lingkaran robot bersinggungan dengan persegi rintangan
  const closestX = Math.max(obstacle.x, Math.min(robotX, obstacle.x + obstacle.width));
  const closestY = Math.max(obstacle.y, Math.min(robotY, obstacle.y + obstacle.height));
  const distX = robotX - closestX;
  const distY = robotY - closestY;
  return Math.sqrt(distX * distX + distY * distY) < ROBOT_RADIUS;
}

function hasObstacleAhead(robot: RobotState, arena: ArenaState): boolean {
  const { dx, dy } = angleToVector(robot.angle);

  // 1. Jika robot saat ini sedang menyentuh / menabrak rintangan, sensor langsung aktif
  for (const obstacle of arena.obstacles) {
    if (isRobotCollidingWithObstacle(robot.x, robot.y, obstacle)) {
      return true;
    }
  }

  // 2. Cek dinding arena di depan robot (sepanjang jarak deteksi)
  const maxCheckDist = ROBOT_RADIUS + OBSTACLE_DETECTION_DIST;
  const wallCheckX = robot.x + dx * maxCheckDist;
  const wallCheckY = robot.y + dy * maxCheckDist;
  if (
    wallCheckX < ROBOT_RADIUS ||
    wallCheckX > arena.width - ROBOT_RADIUS ||
    wallCheckY < ROBOT_RADIUS ||
    wallCheckY > arena.height - ROBOT_RADIUS
  ) {
    return true;
  }

  // 3. Cek rintangan di depan robot sepanjang jarak deteksi (sweep test)
  // Memeriksa lintasan pergerakan robot dengan memperhitungkan radius fisik robot
  const samples = 8;
  const stepDist = OBSTACLE_DETECTION_DIST / samples;

  for (let i = 1; i <= samples; i++) {
    const dist = ROBOT_RADIUS + i * stepDist;
    const testX = robot.x + dx * dist;
    const testY = robot.y + dy * dist;

    for (const obstacle of arena.obstacles) {
      if (isRobotCollidingWithObstacle(testX, testY, obstacle)) {
        return true;
      }
    }
  }

  return false;
}

// ─── Deteksi Garis ───────────────────────────────────────────────────────────

function distancePointToSegment(
  px: number, py: number,
  ax: number, ay: number,
  bx: number, by: number
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;

  if (lenSq === 0) {
    return Math.sqrt((px - ax) ** 2 + (py - ay) ** 2);
  }

  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
  const projX = ax + t * dx;
  const projY = ay + t * dy;
  return Math.sqrt((px - projX) ** 2 + (py - projY) ** 2);
}

function isRobotOnLine(robot: RobotState, arena: ArenaState): boolean {
  for (const line of arena.lines) {
    const dist = distancePointToSegment(robot.x, robot.y, line.x1, line.y1, line.x2, line.y2);
    if (dist <= LINE_DETECTION_RADIUS + line.width / 2) {
      return true;
    }
  }
  return false;
}

// ─── Kelas Simulator ─────────────────────────────────────────────────────────

export class RobotSimulator {
  private state: SimulationState;
  private onUpdate: StateUpdateCallback;
  private audioContext: AudioContext | null = null;

  constructor(
    initialArena: ArenaState,
    onUpdate: StateUpdateCallback
  ) {
    this.onUpdate = onUpdate;
    this.state = {
      robot: {
        x: initialArena.width / 2,
        y: initialArena.height / 2,
        angle: 0,
        speed: 5,
        isMoving: false,
        character: 'robo',
        costume: 'default',
        size: 100,
      },
      arena: initialArena,
      displayText: '',
      logs: [],
      errorMessage: null,
    };
  }

  /** Mendapatkan state saat ini (readonly) */
  getState(): Readonly<SimulationState> {
    return this.state;
  }

  /** Reset posisi robot dan state simulator (tetap mempertahankan karakter aktif) */
  reset() {
    this.state = {
      ...this.state,
      robot: {
        x: this.state.arena.width / 2,
        y: this.state.arena.height / 2,
        angle: 0,
        speed: 5,
        isMoving: false,
        character: this.state.robot.character ?? 'robo',
        costume: 'default',
        size: 100,
      },
      displayText: '',
      logs: [],
      errorMessage: null,
    };
    this.emitUpdate();
  }

  /** Memperbarui arena (dari props backend) */
  setArena(arena: ArenaState) {
    this.state = { ...this.state, arena };
    this.emitUpdate();
  }

  // ─── Implementasi SimulatorAPI ──────────────────────────────────────────

  async maju(langkah: number): Promise<void> {
    const steps = Math.max(0, Math.min(langkah, 100)); // Batasi 0-100
    const { dx, dy } = angleToVector(this.state.robot.angle);
    const totalDist = steps * PIXELS_PER_STEP;

    // Cek dinding dan rintangan
    const newX = this.state.robot.x + dx * totalDist;
    const newY = this.state.robot.y + dy * totalDist;

    const clampedX = Math.max(ROBOT_RADIUS, Math.min(this.state.arena.width - ROBOT_RADIUS, newX));
    const clampedY = Math.max(ROBOT_RADIUS, Math.min(this.state.arena.height - ROBOT_RADIUS, newY));

    // Cek tabrakan dengan rintangan
    let finalX = clampedX;
    let finalY = clampedY;

    for (const obstacle of this.state.arena.obstacles) {
      if (isRobotCollidingWithObstacle(clampedX, clampedY, obstacle)) {
        // Kembali ke posisi sebelum tabrakan
        finalX = this.state.robot.x;
        finalY = this.state.robot.y;
        this.addLog('⚠️ Robot menabrak rintangan!', 'warn');
        break;
      }
    }

    this.state = {
      ...this.state,
      robot: { ...this.state.robot, x: finalX, y: finalY, isMoving: true },
    };
    this.emitUpdate();

    // Animasi — tunggu sesuai kecepatan
    await this.sleep(this.getStepDuration(steps));

    this.state = { ...this.state, robot: { ...this.state.robot, isMoving: false } };
    this.emitUpdate();
  }

  async mundur(langkah: number): Promise<void> {
    const steps = Math.max(0, Math.min(langkah, 100));
    const { dx, dy } = angleToVector(this.state.robot.angle);
    const totalDist = steps * PIXELS_PER_STEP;

    const newX = this.state.robot.x - dx * totalDist;
    const newY = this.state.robot.y - dy * totalDist;

    const clampedX = Math.max(ROBOT_RADIUS, Math.min(this.state.arena.width - ROBOT_RADIUS, newX));
    const clampedY = Math.max(ROBOT_RADIUS, Math.min(this.state.arena.height - ROBOT_RADIUS, newY));

    let finalX = clampedX;
    let finalY = clampedY;

    for (const obstacle of this.state.arena.obstacles) {
      if (isRobotCollidingWithObstacle(clampedX, clampedY, obstacle)) {
        finalX = this.state.robot.x;
        finalY = this.state.robot.y;
        this.addLog('⚠️ Robot menabrak rintangan!', 'warn');
        break;
      }
    }

    this.state = {
      ...this.state,
      robot: { ...this.state.robot, x: finalX, y: finalY, isMoving: true },
    };
    this.emitUpdate();

    await this.sleep(this.getStepDuration(steps));

    this.state = { ...this.state, robot: { ...this.state.robot, isMoving: false } };
    this.emitUpdate();
  }

  async belokKiri(derajat: number): Promise<void> {
    const deg = Math.max(0, Math.min(derajat, 360));
    const newAngle = ((this.state.robot.angle - deg) + 360) % 360;
    this.state = {
      ...this.state,
      robot: { ...this.state.robot, angle: newAngle },
    };
    this.emitUpdate();
    await this.sleep(150);
  }

  async belokKanan(derajat: number): Promise<void> {
    const deg = Math.max(0, Math.min(derajat, 360));
    const newAngle = (this.state.robot.angle + deg) % 360;
    this.state = {
      ...this.state,
      robot: { ...this.state.robot, angle: newAngle },
    };
    this.emitUpdate();
    await this.sleep(150);
  }

  /** Geser robot ke kanan (ScratchJr / PictoBlox style) */
  async geserKanan(langkah: number): Promise<void> {
    const steps = Math.max(0, Math.min(langkah, 100));
    const dist = steps * PIXELS_PER_STEP;
    const newX = this.state.robot.x + dist;
    const clampedX = Math.max(ROBOT_RADIUS, Math.min(this.state.arena.width - ROBOT_RADIUS, newX));

    this.state = {
      ...this.state,
      robot: {
        ...this.state.robot,
        x: clampedX,
        costume: 'walk_right',
        isMoving: true,
      },
    };
    this.addLog(`👉 Robot bergeser ke kanan sejauh ${steps} langkah`, 'info');
    this.emitUpdate();

    if (process.env.NODE_ENV !== 'test') {
      await this.sleep(150);
    }

    this.state = {
      ...this.state,
      robot: { ...this.state.robot, isMoving: false },
    };
    this.emitUpdate();
  }

  /** Geser robot ke kiri (ScratchJr / PictoBlox style) */
  async geserKiri(langkah: number): Promise<void> {
    const steps = Math.max(0, Math.min(langkah, 100));
    const dist = steps * PIXELS_PER_STEP;
    const newX = this.state.robot.x - dist;
    const clampedX = Math.max(ROBOT_RADIUS, Math.min(this.state.arena.width - ROBOT_RADIUS, newX));

    this.state = {
      ...this.state,
      robot: {
        ...this.state.robot,
        x: clampedX,
        costume: 'walk_left',
        isMoving: true,
      },
    };
    this.addLog(`👈 Robot bergeser ke kiri sejauh ${steps} langkah`, 'info');
    this.emitUpdate();

    if (process.env.NODE_ENV !== 'test') {
      await this.sleep(150);
    }

    this.state = {
      ...this.state,
      robot: { ...this.state.robot, isMoving: false },
    };
    this.emitUpdate();
  }

  /** Mengubah karakter aktif di panggung simulator (misal: 'robo' atau 'bambang') */
  aturKarakter(karakter: string): void {
    const selected: CharacterId = VALID_CHARACTERS.includes(karakter as CharacterId)
      ? (karakter as CharacterId)
      : 'robo';
    const charName = CHARACTERS[selected].name;
    this.state = {
      ...this.state,
      robot: { ...this.state.robot, character: selected },
    };
    this.addLog(`✨ Karakter diganti ke: ${charName}`, 'info');
    this.emitUpdate();
  }

  /** Ganti pose / kostum karakter robot */
  aturKostum(kostum: string): void {
    const selected: CostumeId = VALID_COSTUMES.includes(kostum as CostumeId)
      ? (kostum as CostumeId)
      : 'default';
    this.state = {
      ...this.state,
      robot: { ...this.state.robot, costume: selected },
    };
    this.addLog(`🎭 Ganti pose karakter ke: ${selected}`, 'info');
    this.emitUpdate();
  }

  /** Berganti ke pose karakter robot berikutnya secara siklus */
  gantiKostumBerikutnya(): void {
    const current = this.state.robot.costume || 'default';
    const nextIdx = (VALID_COSTUMES.indexOf(current) + 1) % VALID_COSTUMES.length;
    const nextPose = VALID_COSTUMES[nextIdx];
    this.state = {
      ...this.state,
      robot: { ...this.state.robot, costume: nextPose },
    };
    this.addLog(`🔄 Pose berikutnya: ${nextPose}`, 'info');
    this.emitUpdate();
  }

  /** Mengubah ukuran robot (perkecil / perbesar sebesar angka) */
  ubahUkuran(perubahan: number): void {
    const current = this.state.robot.size ?? 100;
    const newSize = Math.max(20, Math.min(300, current + perubahan));
    this.state = {
      ...this.state,
      robot: { ...this.state.robot, size: newSize },
    };
    this.addLog(`📏 Ukuran karakter diubah menjadi ${newSize}%`, 'info');
    this.emitUpdate();
  }

  /** Mengatur ukuran robot ke persen tertentu */
  aturUkuran(persen: number): void {
    const newSize = Math.max(20, Math.min(300, persen));
    this.state = {
      ...this.state,
      robot: { ...this.state.robot, size: newSize },
    };
    this.addLog(`📏 Ukuran karakter diatur ke ${newSize}%`, 'info');
    this.emitUpdate();
  }

  async berhenti(): Promise<void> {
    this.state = {
      ...this.state,
      robot: { ...this.state.robot, isMoving: false },
    };
    this.emitUpdate();
    await this.sleep(50);
  }

  aturKecepatan(kecepatan: number): void {
    const speed = Math.max(1, Math.min(10, Math.round(kecepatan)));
    this.state = {
      ...this.state,
      robot: { ...this.state.robot, speed },
    };
    this.emitUpdate();
  }

  /** Membaca sensor rintangan berdasarkan kondisi arena nyata */
  cekRintangan(): boolean {
    return hasObstacleAhead(this.state.robot, this.state.arena);
  }

  /** Membaca sensor garis berdasarkan kondisi arena nyata */
  cekGaris(): boolean {
    return isRobotOnLine(this.state.robot, this.state.arena);
  }

  tampilkanTeks(teks: string): void {
    const maxLen = 200;
    const safe = String(teks).slice(0, maxLen);
    this.state = { ...this.state, displayText: safe };
    this.addLog(`💬 ${safe}`, 'info');
    this.emitUpdate();
  }

  async mainkanNada(nada: string, durasi: number): Promise<void> {
    const freq = NOTE_FREQUENCIES[nada] ?? 440;
    const clampedDuration = Math.max(100, Math.min(durasi, 5000));

    try {
      if (!this.audioContext) {
        this.audioContext = new AudioContext();
      }
      const ctx = this.audioContext;
      if (ctx.state === 'suspended') {
        await ctx.resume().catch(() => null);
      }
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(freq, ctx.currentTime);
      gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + clampedDuration / 1000);
      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + clampedDuration / 1000);
      this.addLog(`🔔 Memainkan nada ${nada} (${freq}Hz, ${clampedDuration}ms)`, 'info');
    } catch {
      this.addLog('⚠️ Tidak dapat memutar suara', 'warn');
    }

    await this.sleep(clampedDuration);
  }

  hentikanSuara(): void {
    if (this.audioContext) {
      this.audioContext.close().catch(() => null);
      this.audioContext = null;
    }
    this.addLog('🔇 Suara dihentikan', 'info');
  }

  // ─── LEGO EV3 (Simulasi + USB WebHID) ───────────────────────────────────

  async evMotorSteering(
    leftPort: string,
    rightPort: string,
    steering: number,
    speed: number,
    seconds: number
  ): Promise<void> {
    const { left, right } = computeSteeringSpeeds(steering, speed);
    await this.evMotorTank(leftPort, rightPort, left, right, seconds);
  }

  async evMotorTank(
    leftPort: string,
    rightPort: string,
    leftSpeed: number,
    rightSpeed: number,
    seconds: number
  ): Promise<void> {
    const durationSec = Math.max(0, Math.min(30, Number.isFinite(seconds) ? seconds : 1));
    const lSpeed = clampSpeed(leftSpeed);
    const rSpeed = clampSpeed(rightSpeed);

    this.addLog(
      `🛞 EV3 Motor (${leftPort}:${lSpeed}%, ${rightPort}:${rSpeed}%) selama ${durationSec} dtk`,
      'info'
    );

    if (ev3UsbClient.isConnected()) {
      await ev3UsbClient.startTankMotors(leftPort, rightPort, lSpeed, rSpeed);
    }

    // Animasi diferensial di simulator selama durationSec
    const avgSpeed = (lSpeed + rSpeed) / 2;
    const diffSpeed = lSpeed - rSpeed;
    const totalMs = durationSec * 1000;
    const frames = Math.max(1, Math.min(60, Math.round(totalMs / 50)));
    const dtSec = durationSec / frames;

    this.state = {
      ...this.state,
      robot: { ...this.state.robot, isMoving: true },
    };
    this.emitUpdate();

    for (let i = 0; i < frames; i++) {
      const turnDelta = (diffSpeed / 100) * 180 * dtSec;
      const newAngle = (this.state.robot.angle + turnDelta + 360) % 360;
      const { dx, dy } = angleToVector(newAngle);
      const distPx = (avgSpeed / 100) * 120 * dtSec;
      const nextX = Math.max(
        ROBOT_RADIUS,
        Math.min(this.state.arena.width - ROBOT_RADIUS, this.state.robot.x + dx * distPx)
      );
      const nextY = Math.max(
        ROBOT_RADIUS,
        Math.min(this.state.arena.height - ROBOT_RADIUS, this.state.robot.y + dy * distPx)
      );

      this.state = {
        ...this.state,
        robot: { ...this.state.robot, x: nextX, y: nextY, angle: newAngle },
      };
      this.emitUpdate();
      await this.sleep(totalMs / frames);
    }

    this.state = {
      ...this.state,
      robot: { ...this.state.robot, isMoving: false },
    };
    this.emitUpdate();

    if (ev3UsbClient.isConnected()) {
      await ev3UsbClient.stopMotors(leftPort, true);
      if (rightPort !== leftPort) {
        await ev3UsbClient.stopMotors(rightPort, true);
      }
    }
  }

  async evMotorSingle(port: string, speed: number, seconds: number): Promise<void> {
    const durationSec = Math.max(0, Math.min(30, Number.isFinite(seconds) ? seconds : 1));
    const s = clampSpeed(speed);
    this.addLog(`⚙️ EV3 Motor ${port} kecepatan ${s}% selama ${durationSec} dtk`, 'info');

    if (ev3UsbClient.isConnected()) {
      await ev3UsbClient.startMotor(port, s);
    }

    await this.sleep(durationSec * 1000);

    if (ev3UsbClient.isConnected()) {
      await ev3UsbClient.stopMotors(port, true);
    }
  }

  async evMotorStop(port: string, brake: boolean): Promise<void> {
    this.state = {
      ...this.state,
      robot: { ...this.state.robot, isMoving: false },
    };
    this.addLog(`🛑 EV3 Stop Motor (${port})`, 'info');
    this.emitUpdate();

    if (ev3UsbClient.isConnected()) {
      await ev3UsbClient.stopMotors(port, brake);
    }
  }

  async evTurn(
    leftPort: string,
    rightPort: string,
    direction: 'right' | 'left',
    degrees: number
  ): Promise<void> {
    const clampedDeg = Math.max(1, Math.min(1080, Math.round(Math.abs(Number.isFinite(degrees) ? degrees : 60))));
    const sign = direction === 'right' ? 1 : -1;
    const label = direction === 'right' ? 'Belok Kanan' : 'Belok Kiri';
    this.addLog(`${direction === 'right' ? '↪️' : '↩️'} EV3 ${label} ${clampedDeg}° (${leftPort}+${rightPort})`, 'info');

    if (ev3UsbClient.isConnected()) {
      await ev3UsbClient.turnSyncDegrees(leftPort, rightPort, direction, clampedDeg);
    }

    // Animasi rotasi di simulator sekaligus memberi jeda agar StepSync di EV3 selesai
    const totalMs = Math.max(250, Math.round(clampedDeg * 7));
    const frames = Math.max(4, Math.min(30, Math.round(totalMs / 40)));
    const deltaPerFrame = (sign * clampedDeg) / frames;

    this.state = {
      ...this.state,
      robot: { ...this.state.robot, isMoving: true },
    };
    this.emitUpdate();

    for (let i = 0; i < frames; i++) {
      const nextAngle = (this.state.robot.angle + deltaPerFrame + 360) % 360;
      this.state = {
        ...this.state,
        robot: { ...this.state.robot, angle: nextAngle },
      };
      this.emitUpdate();
      await this.sleep(totalMs / frames);
    }

    this.state = {
      ...this.state,
      robot: { ...this.state.robot, isMoving: false },
    };
    this.emitUpdate();
  }

  async evWait(seconds: number): Promise<void> {
    const durationSec = Math.max(0, Math.min(30, Number.isFinite(seconds) ? seconds : 1));
    await this.sleep(durationSec * 1000);
  }

  /** Digunakan oleh runtime — bukan bagian dari SimulatorAPI */
  async tidur(ms: number): Promise<void> {
    return this.sleep(ms);
  }

  cekDibatalkan(): void {
    // Implementasi di runtime level, bukan di simulator
    // Dilempar oleh Worker — simulator hanya perlu ada metode ini
  }

  // ─── Utilitas Internal ───────────────────────────────────────────────────

  private emitUpdate() {
    // Kirim snapshot state yang immutable
    this.onUpdate({ ...this.state });
  }

  private addLog(message: string, level: 'info' | 'warn' | 'error') {
    const log = { timestamp: Date.now(), message, level };
    this.state = {
      ...this.state,
      logs: [...this.state.logs.slice(-99), log], // Simpan max 100 log
    };
  }

  private sleep(ms: number): Promise<void> {
    if (typeof process !== 'undefined' && process.env.NODE_ENV === 'test') {
      return Promise.resolve();
    }
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private getStepDuration(steps: number): number {
    // Kecepatan 1 = lambat (600ms/step), 10 = cepat (60ms/step)
    const msPerStep = BASE_ANIMATION_MS * (6 / this.state.robot.speed);
    return steps * msPerStep;
  }
}

// ─── Frekuensi Not Musik ──────────────────────────────────────────────────────

const NOTE_FREQUENCIES: Record<string, number> = {
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
};

// ─── Pembuatan Arena ──────────────────────────────────────────────────────────

/**
 * Membuat arena kosong tanpa rintangan atau garis.
 * Standar kanvas bersih agar murid bebas berkreasi (seperti di PictoBlox).
 */
export function createEmptyArena(width = 500, height = 400): ArenaState {
  return {
    width,
    height,
    obstacles: [],
    lines: [],
  };
}

/**
 * Membuat arena tantangan dengan rintangan dan/atau garis
 * untuk melatih logika berpikir komputasi murid saat latihan.
 */
export function createChallengeArena(
  mode: 'obstacles' | 'lines' | 'both' = 'both',
  width = 500,
  height = 400
): ArenaState {
  const obstacles: Obstacle[] =
    mode === 'obstacles' || mode === 'both'
      ? [
          { id: 'obs1', x: 210, y: 50, width: 80, height: 50 },
          { id: 'obs2', x: 390, y: 165, width: 50, height: 70 },
          { id: 'obs3', x: 100, y: 280, width: 60, height: 60 },
        ]
      : [];

  const lines: Line[] =
    mode === 'lines' || mode === 'both'
      ? [
          // Garis tengah horizontal
          { id: 'line1', x1: 50, y1: 200, x2: 450, y2: 200, color: '#000000', width: 6 },
          // Garis vertikal kecil
          { id: 'line2', x1: 250, y1: 200, x2: 250, y2: 350, color: '#000000', width: 6 },
        ]
      : [];

  return {
    width,
    height,
    obstacles,
    lines,
  };
}

/**
 * Arena default RoboKreasi: kanvas kosong untuk kebebasan berkreasi murid.
 */
export function createDefaultArena(width = 500, height = 400): ArenaState {
  return createEmptyArena(width, height);
}

