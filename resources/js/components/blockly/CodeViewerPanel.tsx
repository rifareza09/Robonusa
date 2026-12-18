/**
 * RoboNusa — Panel Kode Teks Multi-Bahasa (Python, Java, JavaScript)
 * Menerjemahkan kode internal generator Blockly (__robot__ / __vars__)
 * menjadi padanan kode yang bersih dan akurat dalam Python, Java, atau JavaScript.
 */

import React, { useState } from 'react';

export type CodeLanguage = 'python' | 'java' | 'javascript';

interface CodeViewerPanelProps {
  code: string;
  onClose: () => void;
  isDarkMode?: boolean;
}

const LANGUAGE_TABS: Array<{ id: CodeLanguage; label: string; desc: string }> = [
  { id: 'python', label: 'Python', desc: 'Sintaks Python yang ringkas dan mudah dibaca' },
  { id: 'java', label: 'Java', desc: 'Struktur kelas dan metode standar Java' },
  { id: 'javascript', label: 'JavaScript', desc: 'Kode async JavaScript modern' },
];

/** Merapikan ekspresi kondisi/nilai sesuai bahasa target */
function formatExpression(expr: string, lang: CodeLanguage): string {
  let out = expr.trim();

  // Ganti variabel __vars__['nama'] -> nama
  out = out.replace(/__vars__\[['"]([^'"]+)['"]\]/g, '$1');

  if (lang === 'python') {
    out = out
      .replace(/__robot__\.cekGaris\(\)/g, 'robot.di_atas_garis()')
      .replace(/__robot__\.cekRintangan\(\)/g, 'robot.ada_rintangan()')
      .replace(/&&/g, 'and')
      .replace(/\|\|/g, 'or')
      .replace(/!(?!=)/g, 'not ')
      .replace(/===/g, '==')
      .replace(/!==/g, '!=')
      .replace(/\btrue\b/g, 'True')
      .replace(/\bfalse\b/g, 'False');
  } else if (lang === 'java') {
    out = out
      .replace(/__robot__\.cekGaris\(\)/g, 'robot.diAtasGaris()')
      .replace(/__robot__\.cekRintangan\(\)/g, 'robot.adaRintangan()')
      .replace(/===/g, '==')
      .replace(/!==/g, '!=');
  } else {
    out = out
      .replace(/__robot__\.cekGaris\(\)/g, 'robot.diAtasGaris()')
      .replace(/__robot__\.cekRintangan\(\)/g, 'robot.adaRintangan()');
  }

  return out;
}

/**
 * Menerjemahkan kode JavaScript internal Blockly menjadi kode Python, Java, atau JavaScript
 * yang bersih, akurat, dan relevan dengan blok yang sedang disusun siswa.
 */
export function translateProgramCode(jsCode: string, lang: CodeLanguage): string {
  if (!jsCode || !jsCode.trim()) {
    if (lang === 'python') return '# Belum ada blok program di area kerja.';
    return '// Belum ada blok program di area kerja.';
  }

  const rawLines = jsCode.split('\n');
  const bodyLines: string[] = [];
  const declaredVars = new Set<string>();
  const blockStack: Array<'loop' | 'if' | 'wrapper'> = [];
  let indentLevel = lang === 'java' ? 2 : 1;

  const pad = () => '  '.repeat(indentLevel);

  const pushStatement = (py: string, java: string, js: string) => {
    if (lang === 'python') bodyLines.push(`${pad()}${py}`);
    else if (lang === 'java') bodyLines.push(`${pad()}${java}`);
    else bodyLines.push(`${pad()}${js}`);
  };

  for (const raw of rawLines) {
    const line = raw.trim();

    // Lewati boilerplate keamanan & runtime internal
    if (
      !line ||
      line.startsWith('//') ||
      line.startsWith('"use strict"') ||
      line.startsWith('const __tasks__') ||
      line.startsWith('await Promise.all(__tasks__)') ||
      line.startsWith('__tasks__.push') ||
      line.startsWith('try {') ||
      line.startsWith('} catch') ||
      line.includes('__PROGRAM_CANCELLED__') ||
      line.includes('__iterasi__') ||
      line.includes('__maxIterasi__') ||
      line.includes('cekDibatalkan()') ||
      line.includes('__robot__.tidur(') ||
      line === 'throw e;' ||
      line === '{'
    ) {
      continue;
    }

    // Wrapper fungsi event
    if (line.startsWith('const __program__') || line.startsWith('const __on')) {
      blockStack.push('wrapper');
      continue;
    }

    if (line === '};') {
      if (blockStack[blockStack.length - 1] === 'wrapper') {
        blockStack.pop();
      }
      continue;
    }

    // Loop selamanya
    if (/^while\s*\(\s*true\s*\)\s*\{?$/.test(line)) {
      blockStack.push('loop');
      if (lang === 'python') bodyLines.push(`${pad()}while True:`);
      else bodyLines.push(`${pad()}while (true) {`);
      indentLevel++;
      continue;
    }

    // Loop ulangi sampai <kondisi> -> while (!(COND)) {
    const whileUntilMatch = line.match(/^while\s*\(\s*!\((.+)\)\s*\)\s*\{$/);
    if (whileUntilMatch) {
      const cond = formatExpression(whileUntilMatch[1], lang);
      blockStack.push('loop');
      if (lang === 'python') bodyLines.push(`${pad()}while not ${cond}:`);
      else bodyLines.push(`${pad()}while (!(${cond})) {`);
      indentLevel++;
      continue;
    }

    // Loop ulangi N kali
    const forMatch = line.match(/^for\s*\(\s*let\s+\w+\s*=\s*0;\s*\w+\s*<\s*(.+?);\s*\w+\+\+\s*\)\s*\{?$/);
    if (forMatch) {
      const count = formatExpression(forMatch[1], lang);
      blockStack.push('loop');
      if (lang === 'python') {
        bodyLines.push(`${pad()}for _ in range(${count}):`);
      } else if (lang === 'java') {
        bodyLines.push(`${pad()}for (int i = 0; i < ${count}; i++) {`);
      } else {
        bodyLines.push(`${pad()}for (let i = 0; i < ${count}; i++) {`);
      }
      indentLevel++;
      continue;
    }

    // Percabangan if
    const ifMatch = line.match(/^if\s*\((.+)\)\s*\{$/);
    if (ifMatch) {
      const cond = formatExpression(ifMatch[1], lang);
      blockStack.push('if');
      if (lang === 'python') bodyLines.push(`${pad()}if ${cond}:`);
      else bodyLines.push(`${pad()}if (${cond}) {`);
      indentLevel++;
      continue;
    }

    // Percabangan else
    if (/^\}\s*else\s*\{$/.test(line)) {
      indentLevel = Math.max(lang === 'java' ? 2 : 1, indentLevel - 1);
      if (lang === 'python') bodyLines.push(`${pad()}else:`);
      else bodyLines.push(`${pad()}} else {`);
      indentLevel++;
      continue;
    }

    // Tutup blok }
    if (line === '}') {
      const top = blockStack.pop();
      if (top === 'loop' || top === 'if') {
        indentLevel = Math.max(lang === 'java' ? 2 : 1, indentLevel - 1);
        if (lang !== 'python') {
          bodyLines.push(`${pad()}}`);
        }
      }
      continue;
    }

    // Variabel: ubah variabel
    const varChangeMatch = line.match(
      /^__vars__\[['"]([^'"]+)['"]\]\s*=\s*\(Number\(__vars__\[['"][^'"]+['"]\]\)\s*\|\|\s*0\)\s*\+\s*\((.+)\);?$/
    );
    if (varChangeMatch) {
      const name = varChangeMatch[1];
      const delta = formatExpression(varChangeMatch[2], lang);
      pushStatement(
        `${name} += ${delta}`,
        `${name} += ${delta};`,
        `${name} += ${delta};`
      );
      continue;
    }

    // Variabel: atur variabel
    const varSetMatch = line.match(/^__vars__\[['"]([^'"]+)['"]\]\s*=\s*(.+?);?$/);
    if (varSetMatch) {
      const name = varSetMatch[1];
      const val = formatExpression(varSetMatch[2], lang);
      const isNew = !declaredVars.has(name);
      declaredVars.add(name);
      pushStatement(
        `${name} = ${val}`,
        `${isNew ? 'double ' : ''}${name} = ${val};`,
        `${isNew ? 'let ' : ''}${name} = ${val};`
      );
      continue;
    }

    // ─── Perintah Robot & LEGO EV3 ────────────────────────────────────────

    let m: RegExpMatchArray | null;

    if ((m = line.match(/__robot__\.maju\((.+)\)/))) {
      const v = formatExpression(m[1], lang);
      pushStatement(`robot.maju(${v})`, `robot.maju(${v});`, `await robot.maju(${v});`);
    } else if ((m = line.match(/__robot__\.mundur\((.+)\)/))) {
      const v = formatExpression(m[1], lang);
      pushStatement(`robot.mundur(${v})`, `robot.mundur(${v});`, `await robot.mundur(${v});`);
    } else if ((m = line.match(/__robot__\.belokKanan\((.+)\)/))) {
      const v = formatExpression(m[1], lang);
      pushStatement(`robot.belok_kanan(${v})`, `robot.belokKanan(${v});`, `await robot.belokKanan(${v});`);
    } else if ((m = line.match(/__robot__\.belokKiri\((.+)\)/))) {
      const v = formatExpression(m[1], lang);
      pushStatement(`robot.belok_kiri(${v})`, `robot.belokKiri(${v});`, `await robot.belokKiri(${v});`);
    } else if ((m = line.match(/__robot__\.geserKanan\((.+)\)/))) {
      const v = formatExpression(m[1], lang);
      pushStatement(`robot.geser_kanan(${v})`, `robot.geserKanan(${v});`, `await robot.geserKanan(${v});`);
    } else if ((m = line.match(/__robot__\.geserKiri\((.+)\)/))) {
      const v = formatExpression(m[1], lang);
      pushStatement(`robot.geser_kiri(${v})`, `robot.geserKiri(${v});`, `await robot.geserKiri(${v});`);
    } else if (line.includes('__robot__.majuSampaiGaris()')) {
      pushStatement(
        `robot.maju_sampai_garis()`,
        `robot.majuSampaiGaris();`,
        `await robot.majuSampaiGaris();`
      );
    } else if (line.includes('__robot__.berhenti()')) {
      pushStatement(`robot.berhenti()`, `robot.berhenti();`, `await robot.berhenti();`);
    } else if ((m = line.match(/__robot__\.aturKecepatan\((.+)\)/))) {
      const v = formatExpression(m[1], lang);
      pushStatement(`robot.atur_kecepatan(${v})`, `robot.aturKecepatan(${v});`, `robot.aturKecepatan(${v});`);
    } else if ((m = line.match(/__robot__\.tampilkanTeks\((.+)\)/))) {
      const v = formatExpression(m[1], lang);
      pushStatement(`print(${v})`, `System.out.println(${v});`, `robot.tampilkanTeks(${v});`);
    } else if ((m = line.match(/__robot__\.aturKostum\((.+)\)/))) {
      const v = formatExpression(m[1], lang).replace(/'/g, '"');
      pushStatement(`robot.ganti_pose(${v})`, `robot.gantiPose(${v});`, `robot.gantiPose(${v});`);
    } else if (line.includes('__robot__.gantiKostumBerikutnya()')) {
      pushStatement(`robot.pose_berikutnya()`, `robot.poseBerikutnya();`, `robot.poseBerikutnya();`);
    } else if ((m = line.match(/__robot__\.ubahUkuran\((.+)\)/))) {
      const v = formatExpression(m[1], lang);
      pushStatement(`robot.ubah_ukuran(${v})`, `robot.ubahUkuran(${v});`, `robot.ubahUkuran(${v});`);
    } else if ((m = line.match(/__robot__\.aturUkuran\((.+)\)/))) {
      const v = formatExpression(m[1], lang);
      pushStatement(`robot.atur_ukuran(${v})`, `robot.aturUkuran(${v});`, `robot.aturUkuran(${v});`);
    } else if ((m = line.match(/__robot__\.mainkanNada\(['"]([^'"]+)['"],\s*(.+)\)/))) {
      const note = m[1];
      const dur = formatExpression(m[2], lang);
      pushStatement(
        `robot.mainkan_nada("${note}", ${dur})`,
        `robot.mainkanNada("${note}", ${dur});`,
        `await robot.mainkanNada("${note}", ${dur});`
      );
    } else if (line.includes('__robot__.hentikanSuara()')) {
      pushStatement(`robot.hentikan_suara()`, `robot.hentikanSuara();`, `robot.hentikanSuara();`);
    } else if ((m = line.match(/__robot__\.evTurn\(['"]([^'"]+)['"],\s*['"]([^'"]+)['"],\s*['"](right|left)['"],\s*(.+)\)/))) {
      const deg = formatExpression(m[4], lang);
      const isRight = m[3] === 'right';
      pushStatement(
        isRight ? `ev3.belok_kanan(${deg})` : `ev3.belok_kiri(${deg})`,
        isRight ? `ev3.belokKanan(${deg});` : `ev3.belokKiri(${deg});`,
        isRight ? `await ev3.belokKanan(${deg});` : `await ev3.belokKiri(${deg});`
      );
    } else if ((m = line.match(/__robot__\.evMotorTank\(['"]([^'"]+)['"],\s*['"]([^'"]+)['"],\s*(.+?),\s*(.+?),\s*(.+)\)/))) {
      const lp = m[1];
      const rp = m[2];
      const ls = formatExpression(m[3], lang);
      const rs = formatExpression(m[4], lang);
      const sec = formatExpression(m[5], lang);
      pushStatement(
        `ev3.motor_tank("${lp}", "${rp}", ${ls}, ${rs}, ${sec})`,
        `ev3.motorTank("${lp}", "${rp}", ${ls}, ${rs}, ${sec});`,
        `await ev3.motorTank("${lp}", "${rp}", ${ls}, ${rs}, ${sec});`
      );
    } else if ((m = line.match(/__robot__\.evMotorSteering\(['"]([^'"]+)['"],\s*['"]([^'"]+)['"],\s*(.+?),\s*(.+?),\s*(.+)\)/))) {
      const lp = m[1];
      const rp = m[2];
      const steer = formatExpression(m[3], lang);
      const speed = formatExpression(m[4], lang);
      const sec = formatExpression(m[5], lang);
      pushStatement(
        `ev3.kemudi("${lp}", "${rp}", ${steer}, ${speed}, ${sec})`,
        `ev3.kemudi("${lp}", "${rp}", ${steer}, ${speed}, ${sec});`,
        `await ev3.kemudi("${lp}", "${rp}", ${steer}, ${speed}, ${sec});`
      );
    } else if ((m = line.match(/__robot__\.evMotorSingle\(['"]([^'"]+)['"],\s*(.+?),\s*(.+)\)/))) {
      const port = m[1];
      const speed = formatExpression(m[2], lang);
      const sec = formatExpression(m[3], lang);
      pushStatement(
        `ev3.motor("${port}", ${speed}, ${sec})`,
        `ev3.motor("${port}", ${speed}, ${sec});`,
        `await ev3.motor("${port}", ${speed}, ${sec});`
      );
    } else if ((m = line.match(/__robot__\.evMotorStop\(['"]([^'"]+)['"],\s*(.+)\)/))) {
      const port = m[1];
      const brake = m[2].trim() === 'true';
      pushStatement(
        `ev3.stop_motor("${port}", rem=${brake ? 'True' : 'False'})`,
        `ev3.stopMotor("${port}", ${brake});`,
        `await ev3.stopMotor("${port}", ${brake});`
      );
    } else if ((m = line.match(/__robot__\.evWait\((.+)\)/))) {
      const sec = formatExpression(m[1], lang);
      pushStatement(
        `time.sleep(${sec})`,
        `Thread.sleep((long) (${sec} * 1000));`,
        `await tunggu(${sec});`
      );
    }
  }

  if (bodyLines.length === 0) {
    if (lang === 'python') {
      return 'def ketika_bendera_hijau_diklik():\n  pass  # Sambungkan blok di bawah bendera hijau';
    }
    if (lang === 'java') {
      return 'public class ProgramRobot {\n  public static void main(String[] args) {\n    // Sambungkan blok di bawah bendera hijau\n  }\n}';
    }
    return 'async function ketikaBenderaHijauDiklik() {\n  // Sambungkan blok di bawah bendera hijau\n}';
  }

  if (lang === 'python') {
    const usesEv3 = bodyLines.some((l) => l.includes('ev3.'));
    const usesSleep = bodyLines.some((l) => l.includes('time.sleep'));
    const imports: string[] = [];
    if (usesSleep) imports.push('import time');
    imports.push(usesEv3 ? 'from robonusa import robot, ev3' : 'from robonusa import robot');
    return `${imports.join('\n')}\n\ndef ketika_bendera_hijau_diklik():\n${bodyLines.join('\n')}\n\nketika_bendera_hijau_diklik()`;
  }

  if (lang === 'java') {
    const usesEv3 = bodyLines.some((l) => l.includes('ev3.'));
    const initLines = usesEv3
      ? '    Robot robot = new Robot();\n    LegoEV3 ev3 = new LegoEV3();\n\n'
      : '    Robot robot = new Robot();\n\n';
    return `public class ProgramRobot {\n  public static void main(String[] args) throws Exception {\n${initLines}${bodyLines.join('\n')}\n  }\n}`;
  }

  return `async function ketikaBenderaHijauDiklik() {\n${bodyLines.join('\n')}\n}\n\nketikaBenderaHijauDiklik();`;
}

export const CodeViewerPanel: React.FC<CodeViewerPanelProps> = ({
  code,
  onClose,
  isDarkMode = false,
}) => {
  const [language, setLanguage] = useState<CodeLanguage>('python');
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  const translatedCode = translateProgramCode(code, language);
  const activeTab = LANGUAGE_TABS.find((t) => t.id === language) ?? LANGUAGE_TABS[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(translatedCode);
      setCopied(true);
      setCopyError(false);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      try {
        const textArea = document.createElement('textarea');
        textArea.value = translatedCode;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        setCopied(true);
        setCopyError(false);
        setTimeout(() => setCopied(false), 3000);
      } catch {
        setCopyError(true);
      }
    }
  };

  return (
    <div
      className={`flex flex-col h-full rounded-2xl shadow-sm border overflow-hidden text-left transition-colors ${
        isDarkMode
          ? 'bg-[#182235] border-slate-700/80 text-slate-100'
          : 'bg-white border-slate-200 text-slate-900'
      }`}
    >
      {/* Header */}
      <div
        className={`flex items-center justify-between px-5 py-3.5 border-b ${
          isDarkMode ? 'border-slate-700/80' : 'border-slate-200'
        }`}
      >
        <div>
          <h3 className={`font-extrabold text-sm tracking-tight ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
            Kode Teks
          </h3>
          <p className={`text-[11px] mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            {activeTab.desc}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
            isDarkMode
              ? 'border-slate-600 text-slate-200 hover:bg-slate-700'
              : 'border-slate-300 text-slate-700 hover:bg-slate-50'
          }`}
        >
          Tutup ✕
        </button>
      </div>

      <div className="p-4 flex-1 flex flex-col gap-3 overflow-hidden">
        {/* Pilihan Bahasa (Python / Java / JavaScript) & Tombol Salin */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div
            role="tablist"
            aria-label="Pilih bahasa pemrograman"
            className={`inline-flex p-1 rounded-xl border ${
              isDarkMode ? 'bg-[#111827] border-slate-700' : 'bg-slate-100 border-slate-200'
            }`}
          >
            {LANGUAGE_TABS.map((tab) => {
              const isSelected = language === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setLanguage(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-600 text-white shadow-2xs'
                      : isDarkMode
                        ? 'text-slate-400 hover:text-slate-100'
                        : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className={`px-3.5 py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
              isDarkMode
                ? 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-100'
                : 'bg-white hover:bg-slate-50 border-slate-300 text-slate-700'
            }`}
          >
            Salin kode
          </button>
        </div>

        {/* Area Kode */}
        <div
          className={`flex-1 rounded-xl p-4 border overflow-auto font-mono text-xs leading-relaxed ${
            isDarkMode
              ? 'bg-[#0F172A] border-slate-700 text-emerald-300'
              : 'bg-slate-950 border-slate-800 text-emerald-300'
          }`}
        >
          <pre className="whitespace-pre font-mono">{translatedCode}</pre>
        </div>

        {copied && (
          <div
            className={`px-3.5 py-2.5 border rounded-xl text-xs font-semibold ${
              isDarkMode
                ? 'bg-emerald-950/70 border-emerald-700 text-emerald-200'
                : 'bg-emerald-50 border-emerald-200 text-emerald-800'
            }`}
          >
            Kode {activeTab.label} tersalin ke clipboard.
          </div>
        )}

        {copyError && (
          <div
            className={`px-3.5 py-2.5 border rounded-xl text-xs font-semibold ${
              isDarkMode
                ? 'bg-rose-950/70 border-rose-700 text-rose-200'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            Belum bisa menyalin otomatis. Pilih teks kode secara manual.
          </div>
        )}
      </div>
    </div>
  );
};
