/**
 * RoboKreasi — Definisi Blok Blockly Bahasa Indonesia
 * Semua blok terdaftar di sini dengan definisi, tooltip, dan koneksi yang benar.
 * Menggunakan Blockly 13.x API.
 */

import * as Blockly from 'blockly';
import { BLOCK_TYPES } from '../../types/robokreasi';

// Warna kategori resmi sesuai Figma Racero Scratch ("media_1793274976879_5060280a.png")
const COLORS = {
  GERAKAN: '#2563EB',   // Figma Racero: Biru (#2563EB)
  KONTROL: '#D97706',   // Figma Racero: Amber / Cokelat Keemasan (#D97706)
  SENSOR: '#7C3AED',    // Figma Racero: Ungu (#7C3AED)
  OPERATOR: '#DB2777',  // Figma Racero: Magenta / Logika (#DB2777)
  VARIABEL: '#EA580C',  // Figma Racero: Oranye Kemerahan (#EA580C)
  KEJADIAN: '#0D9488',  // Figma Racero: Hijau Toska / Teal (#0D9488)
  TAMPILAN: '#8B5CF6',  // Figma Racero: Violet (#8B5CF6)
  SUARA: '#6366F1',     // Figma Racero: Indigo (#6366F1)
  LEGO_EV: '#65A30D',   // Hijau LEGO EV3 Action (#65A30D)
} as const;

// ─── KEJADIAN ─────────────────────────────────────────────────────────────────

Blockly.Blocks[BLOCK_TYPES.EVENT_START] = {
  init(this: Blockly.Block) {
    this.appendDummyInput()
      .appendField('🚩')
      .appendField('ketika bendera hijau diklik');
    this.setNextStatement(true, null);
    this.setColour(COLORS.KEJADIAN);
    this.setTooltip('Blok ini dijalankan saat bendera hijau diklik.');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.EVENT_KEY_PRESSED] = {
  init(this: Blockly.Block) {
    this.appendDummyInput()
      .appendField('⌨️')
      .appendField('Saat tombol')
      .appendField(
        new Blockly.FieldDropdown([
          ['Spasi', 'space'],
          ['Panah Atas', 'ArrowUp'],
          ['Panah Bawah', 'ArrowDown'],
          ['Panah Kiri', 'ArrowLeft'],
          ['Panah Kanan', 'ArrowRight'],
          ['A', 'a'],
          ['B', 'b'],
          ['C', 'c'],
          ['D', 'd'],
        ]),
        'KEY'
      )
      .appendField('ditekan');
    this.setNextStatement(true, null);
    this.setColour(COLORS.KEJADIAN);
    this.setTooltip('Blok ini dijalankan saat tombol keyboard tertentu ditekan.');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.EVENT_CLICK_ROBOT] = {
  init(this: Blockly.Block) {
    this.appendDummyInput()
      .appendField('Saat karakter diklik');
    this.setNextStatement(true, null);
    this.setColour(COLORS.KEJADIAN);
    this.setTooltip('Menjalankan perintah ketika karakter robot pada kanvas panggung diklik.');
    this.setHelpUrl('');
  },
};

// ─── GERAKAN ──────────────────────────────────────────────────────────────────

Blockly.Blocks[BLOCK_TYPES.MOTION_FORWARD] = {
  init(this: Blockly.Block) {
    this.appendValueInput('STEPS')
      .setCheck('Number')
      .appendField('Maju sejauh');
    this.appendDummyInput().appendField('cm');
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.GERAKAN);
    this.setTooltip('Robot bergerak maju sejauh nilai yang ditentukan.');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.MOTION_BACKWARD] = {
  init(this: Blockly.Block) {
    this.appendValueInput('STEPS')
      .setCheck('Number')
      .appendField('Mundur sejauh');
    this.appendDummyInput().appendField('cm');
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.GERAKAN);
    this.setTooltip('Robot bergerak mundur sejauh nilai yang ditentukan.');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.MOTION_TURN_LEFT] = {
  init(this: Blockly.Block) {
    this.appendDummyInput()
      .appendField('↰')
      .appendField('Putar ke kiri');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.GERAKAN);
    this.setTooltip('Robot berputar ke kiri.');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.MOTION_TURN_RIGHT] = {
  init(this: Blockly.Block) {
    this.appendDummyInput()
      .appendField('↱')
      .appendField('Putar ke kanan');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.GERAKAN);
    this.setTooltip('Robot berputar ke kanan.');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.MOTION_STEP_RIGHT] = {
  init(this: Blockly.Block) {
    this.appendValueInput('STEPS')
      .setCheck('Number')
      .appendField('Gerak ke kanan');
    this.appendDummyInput().appendField('langkah');
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.GERAKAN);
    this.setTooltip('Menggerakkan karakter robot langsung ke arah kanan.');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.MOTION_STEP_LEFT] = {
  init(this: Blockly.Block) {
    this.appendValueInput('STEPS')
      .setCheck('Number')
      .appendField('Gerak ke kiri');
    this.appendDummyInput().appendField('langkah');
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.GERAKAN);
    this.setTooltip('Menggerakkan karakter robot langsung ke arah kiri.');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.MOTION_STOP] = {
  init(this: Blockly.Block) {
    this.appendDummyInput()
      .appendField('○')
      .appendField('Berhenti');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.GERAKAN);
    this.setTooltip('Robot berhenti bergerak.');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.MOTION_FORWARD_UNTIL_LINE] = {
  init(this: Blockly.Block) {
    this.appendDummyInput()
      .appendField('Maju sampai bertemu garis');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.GERAKAN);
    this.setTooltip('Robot terus maju sampai sensor menyentuh garis lintasan (atau tepi panggung).');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.MOTION_SET_SPEED] = {
  init(this: Blockly.Block) {
    this.appendValueInput('SPEED')
      .setCheck('Number')
      .appendField('⚡')
      .appendField('Atur Kecepatan');
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.GERAKAN);
    this.setTooltip('Atur kecepatan robot (1-10). Kecepatan default adalah 5.');
    this.setHelpUrl('');
  },
};

// ─── KONTROL ──────────────────────────────────────────────────────────────────

Blockly.Blocks[BLOCK_TYPES.CONTROL_REPEAT] = {
  init(this: Blockly.Block) {
    this.appendValueInput('TIMES')
      .setCheck('Number')
      .appendField('🔁')
      .appendField('Ulangi');
    this.appendDummyInput().appendField('kali');
    this.appendStatementInput('DO').appendField('lakukan');
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.KONTROL);
    this.setTooltip('Menjalankan blok di dalamnya sebanyak N kali.');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.CONTROL_FOREVER] = {
  init(this: Blockly.Block) {
    this.appendDummyInput()
      .appendField('♾️')
      .appendField('Selamanya');
    this.appendStatementInput('DO').appendField('lakukan');
    this.setPreviousStatement(true, null);
    this.setNextStatement(false, null);  // tidak ada blok setelah "selamanya"
    this.setColour(COLORS.KONTROL);
    this.setTooltip('Menjalankan blok di dalamnya terus menerus (dibatasi sistem).');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.CONTROL_REPEAT_UNTIL] = {
  init(this: Blockly.Block) {
    this.appendValueInput('CONDITION')
      .setCheck('Boolean')
      .appendField('Ulangi sampai');
    this.appendStatementInput('DO').appendField('lakukan');
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.KONTROL);
    this.setTooltip('Mengulang blok di dalamnya terus menerus sampai kondisi terpenuhi (benar).');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.CONTROL_IF] = {
  init(this: Blockly.Block) {
    this.appendValueInput('CONDITION')
      .setCheck('Boolean')
      .appendField('❓')
      .appendField('Jika');
    this.appendDummyInput().appendField('maka');
    this.appendStatementInput('DO').appendField('lakukan');
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.KONTROL);
    this.setTooltip('Menjalankan blok di dalamnya jika kondisi benar.');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.CONTROL_IF_ELSE] = {
  init(this: Blockly.Block) {
    this.appendValueInput('CONDITION')
      .setCheck('Boolean')
      .appendField('❓')
      .appendField('Jika');
    this.appendDummyInput().appendField('maka');
    this.appendStatementInput('DO').appendField('lakukan');
    this.appendDummyInput().appendField('jika tidak');
    this.appendStatementInput('ELSE').appendField('lakukan');
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.KONTROL);
    this.setTooltip('Menjalankan blok pertama jika kondisi benar, blok kedua jika tidak.');
    this.setHelpUrl('');
  },
};

// ─── OPERATOR ─────────────────────────────────────────────────────────────────

Blockly.Blocks[BLOCK_TYPES.OPERATOR_NUMBER] = {
  init(this: Blockly.Block) {
    this.appendDummyInput()
      .appendField(new Blockly.FieldNumber(10, -1000, 1000), 'NUM');
    this.setOutput(true, 'Number');
    this.setColour(COLORS.OPERATOR);
    this.setTooltip('Nilai angka.');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.OPERATOR_ADD] = {
  init(this: Blockly.Block) {
    this.appendValueInput('A').setCheck('Number');
    this.appendValueInput('B').setCheck('Number').appendField('+');
    this.setInputsInline(true);
    this.setOutput(true, 'Number');
    this.setColour(COLORS.OPERATOR);
    this.setTooltip('Menjumlahkan dua angka.');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.OPERATOR_SUBTRACT] = {
  init(this: Blockly.Block) {
    this.appendValueInput('A').setCheck('Number');
    this.appendValueInput('B').setCheck('Number').appendField('−');
    this.setInputsInline(true);
    this.setOutput(true, 'Number');
    this.setColour(COLORS.OPERATOR);
    this.setTooltip('Mengurangkan dua angka.');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.OPERATOR_COMPARE] = {
  init(this: Blockly.Block) {
    this.appendValueInput('A').setCheck('Number');
    this.appendValueInput('B')
      .setCheck('Number')
      .appendField(
        new Blockly.FieldDropdown([
          ['=', '==='],
          ['≠', '!=='],
          ['<', '<'],
          ['≤', '<='],
          ['>', '>'],
          ['≥', '>='],
        ]),
        'OP'
      );
    this.setInputsInline(true);
    this.setOutput(true, 'Boolean');
    this.setColour(COLORS.OPERATOR);
    this.setTooltip('Membandingkan dua nilai dan menghasilkan benar atau salah.');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.OPERATOR_AND] = {
  init(this: Blockly.Block) {
    this.appendValueInput('A').setCheck('Boolean');
    this.appendValueInput('B').setCheck('Boolean').appendField('DAN');
    this.setInputsInline(true);
    this.setOutput(true, 'Boolean');
    this.setColour(COLORS.OPERATOR);
    this.setTooltip('Benar jika kedua kondisi benar.');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.OPERATOR_OR] = {
  init(this: Blockly.Block) {
    this.appendValueInput('A').setCheck('Boolean');
    this.appendValueInput('B').setCheck('Boolean').appendField('ATAU');
    this.setInputsInline(true);
    this.setOutput(true, 'Boolean');
    this.setColour(COLORS.OPERATOR);
    this.setTooltip('Benar jika salah satu kondisi benar.');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.OPERATOR_NOT] = {
  init(this: Blockly.Block) {
    this.appendValueInput('VALUE')
      .setCheck('Boolean')
      .appendField('TIDAK');
    this.setInputsInline(true);
    this.setOutput(true, 'Boolean');
    this.setColour(COLORS.OPERATOR);
    this.setTooltip('Membalik nilai kondisi (benar menjadi salah, salah menjadi benar).');
    this.setHelpUrl('');
  },
};

// ─── VARIABEL ─────────────────────────────────────────────────────────────────

Blockly.Blocks[BLOCK_TYPES.VARIABLE_SET] = {
  init(this: Blockly.Block) {
    this.appendValueInput('VALUE')
      .appendField('📦')
      .appendField('Atur variabel')
      .appendField(new Blockly.FieldTextInput('x'), 'VAR')
      .appendField('=');
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.VARIABEL);
    this.setTooltip('Mengatur nilai variabel.');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.VARIABLE_CHANGE] = {
  init(this: Blockly.Block) {
    this.appendValueInput('VALUE')
      .appendField('📦')
      .appendField('Ubah variabel')
      .appendField(new Blockly.FieldTextInput('x'), 'VAR')
      .appendField('tambah');
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.VARIABEL);
    this.setTooltip('Menambah atau mengurangi nilai variabel.');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.VARIABLE_GET] = {
  init(this: Blockly.Block) {
    this.appendDummyInput()
      .appendField('📦')
      .appendField('Ambil')
      .appendField(new Blockly.FieldTextInput('x'), 'VAR');
    this.setOutput(true, null);  // bisa Number atau String
    this.setColour(COLORS.VARIABEL);
    this.setTooltip('Mengambil nilai variabel.');
    this.setHelpUrl('');
  },
};

// ─── SENSOR ───────────────────────────────────────────────────────────────────

Blockly.Blocks[BLOCK_TYPES.SENSOR_OBSTACLE] = {
  init(this: Blockly.Block) {
    this.appendDummyInput()
      .appendField('🚧')
      .appendField('Ada rintangan?');
    this.setOutput(true, 'Boolean');
    this.setColour(COLORS.SENSOR);
    this.setTooltip('Mengembalikan BENAR jika ada rintangan di depan robot.');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.SENSOR_LINE] = {
  init(this: Blockly.Block) {
    this.appendDummyInput()
      .appendField('〰️')
      .appendField('Di atas garis?');
    this.setOutput(true, 'Boolean');
    this.setColour(COLORS.SENSOR);
    this.setTooltip('Mengembalikan BENAR jika robot berada di atas garis.');
    this.setHelpUrl('');
  },
};

// ─── TAMPILAN ─────────────────────────────────────────────────────────────────

Blockly.Blocks[BLOCK_TYPES.DISPLAY_TEXT] = {
  init(this: Blockly.Block) {
    this.appendValueInput('TEXT')
      .appendField('💬')
      .appendField('Tampilkan');
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.TAMPILAN);
    this.setTooltip('Menampilkan teks pada layar simulator.');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.LOOK_SET_COSTUME] = {
  init(this: Blockly.Block) {
    this.appendDummyInput()
      .appendField('Ganti pose ke')
      .appendField(
        new Blockly.FieldDropdown([
          ['Normal (Berdiri)', 'default'],
          ['Jalan ke Kanan', 'walk_right'],
          ['Jalan ke Kiri', 'walk_left'],
          ['Buka Mulut', 'mouth_open'],
          ['Aktif Melompat', 'active'],
        ]),
        'COSTUME'
      );
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.TAMPILAN);
    this.setTooltip('Mengubah pose tampilan karakter robot.');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.LOOK_NEXT_COSTUME] = {
  init(this: Blockly.Block) {
    this.appendDummyInput()
      .appendField('Pose berikutnya');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.TAMPILAN);
    this.setTooltip('Berganti ke pose berikutnya secara berurutan.');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.LOOK_SHRINK] = {
  init(this: Blockly.Block) {
    this.appendValueInput('AMOUNT')
      .setCheck('Number')
      .appendField('Perkecil karakter sebesar');
    this.appendDummyInput().appendField('%');
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.TAMPILAN);
    this.setTooltip('Mengecilkan ukuran karakter robot sesuai persentase (misal: 20).');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.LOOK_GROW] = {
  init(this: Blockly.Block) {
    this.appendValueInput('AMOUNT')
      .setCheck('Number')
      .appendField('Perbesar karakter sebesar');
    this.appendDummyInput().appendField('%');
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.TAMPILAN);
    this.setTooltip('Membesarkan ukuran karakter robot sesuai persentase (misal: 20).');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.LOOK_RESET_SIZE] = {
  init(this: Blockly.Block) {
    this.appendDummyInput()
      .appendField('Atur ukuran ke 100%');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.TAMPILAN);
    this.setTooltip('Mengembalikan ukuran robot ke ukuran normal 100%.');
    this.setHelpUrl('');
  },
};

// ─── SUARA ────────────────────────────────────────────────────────────────────

Blockly.Blocks[BLOCK_TYPES.SOUND_PLAY_TONE] = {
  init(this: Blockly.Block) {
    this.appendDummyInput()
      .appendField('🔔')
      .appendField('Mainkan nada')
      .appendField(
        new Blockly.FieldDropdown([
          ['Do', 'C4'],
          ['Re', 'D4'],
          ['Mi', 'E4'],
          ['Fa', 'F4'],
          ['Sol', 'G4'],
          ['La', 'A4'],
          ['Si', 'B4'],
          ['Do Tinggi', 'C5'],
        ]),
        'NOTE'
      )
      .appendField('selama')
      .appendField(new Blockly.FieldNumber(500, 100, 5000, 100), 'DURATION')
      .appendField('ms');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.SUARA);
    this.setTooltip('Memainkan nada selama durasi yang ditentukan.');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.SOUND_STOP] = {
  init(this: Blockly.Block) {
    this.appendDummyInput()
      .appendField('🔇')
      .appendField('Hentikan Suara');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.SUARA);
    this.setTooltip('Menghentikan suara yang sedang diputar.');
    this.setHelpUrl('');
  },
};

// ─── LEGO EV3 ─────────────────────────────────────────────────────────────────

const EV_PORT_OPTIONS: [string, string][] = [
  ['Port A', 'A'],
  ['Port B', 'B'],
  ['Port C', 'C'],
  ['Port D', 'D'],
];

const EV_LEFT_PORT_OPTIONS: [string, string][] = [
  ['Port B', 'B'],
  ['Port A', 'A'],
  ['Port C', 'C'],
  ['Port D', 'D'],
];

const EV_RIGHT_PORT_OPTIONS: [string, string][] = [
  ['Port C', 'C'],
  ['Port B', 'B'],
  ['Port A', 'A'],
  ['Port D', 'D'],
];

function makeEvArrowIcon(direction: 'forward' | 'backward' | 'right' | 'left'): string {
  const paths: Record<typeof direction, string> = {
    forward: '<path d="M12 18V6M7 11l5-5 5 5"/>',
    backward: '<path d="M12 6v12M7 13l5 5 5-5"/>',
    right: '<path d="M7 18v-5a4 4 0 0 1 4-4h7M14 5l4 4-4 4"/>',
    left: '<path d="M17 18v-5a4 4 0 0 0-4-4H6M10 5L6 9l4 4"/>',
  };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="6" fill="rgba(255,255,255,0.22)"/>${paths[direction].replace('<path', '<path stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"')}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

Blockly.Blocks[BLOCK_TYPES.EV_MOVE_FORWARD] = {
  init(this: Blockly.Block) {
    this.appendDummyInput()
      .appendField(new Blockly.FieldImage(makeEvArrowIcon('forward'), 22, 22, 'Panah Maju'))
      .appendField('EV3 Maju')
      .appendField('Kiri')
      .appendField(new Blockly.FieldDropdown(EV_LEFT_PORT_OPTIONS), 'LEFT_PORT')
      .appendField('Kanan')
      .appendField(new Blockly.FieldDropdown(EV_RIGHT_PORT_OPTIONS), 'RIGHT_PORT');
    this.appendValueInput('SPEED')
      .setCheck('Number')
      .appendField('kecepatan');
    this.appendValueInput('SECONDS')
      .setCheck('Number')
      .appendField('selama (detik)');
    this.setInputsInline(false);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.LEGO_EV);
    this.setTooltip('Menggerakkan robot LEGO EV3 maju lurus dengan kecepatan dan waktu tertentu.');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.EV_MOVE_BACKWARD] = {
  init(this: Blockly.Block) {
    this.appendDummyInput()
      .appendField(new Blockly.FieldImage(makeEvArrowIcon('backward'), 22, 22, 'Panah Mundur'))
      .appendField('EV3 Mundur')
      .appendField('Kiri')
      .appendField(new Blockly.FieldDropdown(EV_LEFT_PORT_OPTIONS), 'LEFT_PORT')
      .appendField('Kanan')
      .appendField(new Blockly.FieldDropdown(EV_RIGHT_PORT_OPTIONS), 'RIGHT_PORT');
    this.appendValueInput('SPEED')
      .setCheck('Number')
      .appendField('kecepatan');
    this.appendValueInput('SECONDS')
      .setCheck('Number')
      .appendField('selama (detik)');
    this.setInputsInline(false);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.LEGO_EV);
    this.setTooltip('Menggerakkan robot LEGO EV3 mundur lurus dengan kecepatan dan waktu tertentu.');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.EV_TURN_RIGHT] = {
  init(this: Blockly.Block) {
    this.appendDummyInput()
      .appendField(new Blockly.FieldImage(makeEvArrowIcon('right'), 22, 22, 'Panah Belok Kanan'))
      .appendField('EV3 Belok Kanan')
      .appendField('Kiri')
      .appendField(new Blockly.FieldDropdown(EV_LEFT_PORT_OPTIONS), 'LEFT_PORT')
      .appendField('Kanan')
      .appendField(new Blockly.FieldDropdown(EV_RIGHT_PORT_OPTIONS), 'RIGHT_PORT');
    this.appendValueInput('DEGREES')
      .setCheck('Number')
      .appendField('sudut');
    this.appendDummyInput()
      .appendField('derajat');
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.LEGO_EV);
    this.setTooltip('Membelokkan robot LEGO EV3 ke kanan sesuai sudut derajat (misal 50, 60, atau 90).');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.EV_TURN_LEFT] = {
  init(this: Blockly.Block) {
    this.appendDummyInput()
      .appendField(new Blockly.FieldImage(makeEvArrowIcon('left'), 22, 22, 'Panah Belok Kiri'))
      .appendField('EV3 Belok Kiri')
      .appendField('Kiri')
      .appendField(new Blockly.FieldDropdown(EV_LEFT_PORT_OPTIONS), 'LEFT_PORT')
      .appendField('Kanan')
      .appendField(new Blockly.FieldDropdown(EV_RIGHT_PORT_OPTIONS), 'RIGHT_PORT');
    this.appendValueInput('DEGREES')
      .setCheck('Number')
      .appendField('sudut');
    this.appendDummyInput()
      .appendField('derajat');
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.LEGO_EV);
    this.setTooltip('Membelokkan robot LEGO EV3 ke kiri sesuai sudut derajat (misal 50, 60, atau 90).');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.EV_MOTOR_STEERING] = {
  init(this: Blockly.Block) {
    this.appendDummyInput()
      .appendField('🛞 EV3 Kemudi')
      .appendField('Kiri')
      .appendField(new Blockly.FieldDropdown(EV_PORT_OPTIONS), 'LEFT_PORT')
      .appendField('Kanan')
      .appendField(new Blockly.FieldDropdown([
        ['Port C', 'C'],
        ['Port B', 'B'],
        ['Port A', 'A'],
        ['Port D', 'D'],
      ]), 'RIGHT_PORT');
    this.appendValueInput('STEERING')
      .setCheck('Number')
      .appendField('arah (-100..100)');
    this.appendValueInput('SPEED')
      .setCheck('Number')
      .appendField('kecepatan (-100..100)');
    this.appendValueInput('SECONDS')
      .setCheck('Number')
      .appendField('selama (detik)');
    this.setInputsInline(false);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.LEGO_EV);
    this.setTooltip('Menggerakkan dua motor roda LEGO EV3 secara bersamaan dengan arah kemudi (-100 kiri, 0 lurus, 100 kanan).');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.EV_MOTOR_TANK] = {
  init(this: Blockly.Block) {
    this.appendDummyInput()
      .appendField('🚜 EV3 Tank')
      .appendField('Kiri')
      .appendField(new Blockly.FieldDropdown([
        ['Port B', 'B'],
        ['Port A', 'A'],
        ['Port C', 'C'],
        ['Port D', 'D'],
      ]), 'LEFT_PORT')
      .appendField('Kanan')
      .appendField(new Blockly.FieldDropdown([
        ['Port C', 'C'],
        ['Port B', 'B'],
        ['Port A', 'A'],
        ['Port D', 'D'],
      ]), 'RIGHT_PORT');
    this.appendValueInput('LEFT_SPEED')
      .setCheck('Number')
      .appendField('kecepatan kiri');
    this.appendValueInput('RIGHT_SPEED')
      .setCheck('Number')
      .appendField('kecepatan kanan');
    this.appendValueInput('SECONDS')
      .setCheck('Number')
      .appendField('selama (detik)');
    this.setInputsInline(false);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.LEGO_EV);
    this.setTooltip('Mengatur kecepatan motor kiri dan kanan LEGO EV3 secara terpisah.');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.EV_MOTOR_SINGLE] = {
  init(this: Blockly.Block) {
    this.appendDummyInput()
      .appendField('⚙️ EV3 Motor')
      .appendField(new Blockly.FieldDropdown(EV_PORT_OPTIONS), 'PORT');
    this.appendValueInput('SPEED')
      .setCheck('Number')
      .appendField('kecepatan (-100..100)');
    this.appendValueInput('SECONDS')
      .setCheck('Number')
      .appendField('selama (detik)');
    this.setInputsInline(false);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.LEGO_EV);
    this.setTooltip('Menggerakkan satu motor LEGO EV3 (Large atau Medium) pada port tertentu.');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.EV_MOTOR_STOP] = {
  init(this: Blockly.Block) {
    this.appendDummyInput()
      .appendField('🛑 EV3 Stop Motor')
      .appendField(new Blockly.FieldDropdown([
        ['Semua Port (A-D)', 'ALL'],
        ['Roda (B+C)', 'B+C'],
        ['Port A', 'A'],
        ['Port B', 'B'],
        ['Port C', 'C'],
        ['Port D', 'D'],
      ]), 'PORT')
      .appendField('mode')
      .appendField(new Blockly.FieldDropdown([
        ['Rem (Brake)', 'BRAKE'],
        ['Lepas (Coast)', 'COAST'],
      ]), 'MODE');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.LEGO_EV);
    this.setTooltip('Menghentikan motor LEGO EV3 pada port yang dipilih.');
    this.setHelpUrl('');
  },
};

Blockly.Blocks[BLOCK_TYPES.EV_WAIT] = {
  init(this: Blockly.Block) {
    this.appendValueInput('SECONDS')
      .setCheck('Number')
      .appendField('⏳ Tunggu');
    this.appendDummyInput()
      .appendField('detik');
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(COLORS.KONTROL);
    this.setTooltip('Menunggu selama beberapa detik sebelum menjalankan blok berikutnya.');
    this.setHelpUrl('');
  },
};

// ─── Blok teks sederhana (untuk DISPLAY_TEXT) ────────────────────────────────

Blockly.Blocks['rk_text'] = {
  init(this: Blockly.Block) {
    this.appendDummyInput()
      .appendField('"')
      .appendField(new Blockly.FieldTextInput('Halo Robot!'), 'TEXT')
      .appendField('"');
    this.setOutput(true, 'String');
    this.setColour(COLORS.TAMPILAN);
    this.setTooltip('Teks yang akan ditampilkan.');
    this.setHelpUrl('');
  },
};

export { COLORS };

