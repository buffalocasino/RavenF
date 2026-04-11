/**
 * ForgeRaven — game_config.py Patcher
 *
 * Patches `games/0_0_lines/game_config.py` in the Stake math-sdk.
 *
 * Updates two attributes inside GameConfig.__init__():
 *   1. self.paytable     — bet-multiplier table per (kind, symbol_id)
 *   2. self.special_symbols — wild / scatter / multiplier declarations
 *
 * The real Stake SDK paytable schema (from 0_0_lines reference game):
 *   self.paytable = {
 *       (5, "H1"): 50.0, (4, "H1"): 20.0, (3, "H1"): 10.0,
 *       ...
 *   }
 *   self.special_symbols = {"wild": ["W"], "scatter": ["S"], "multiplier": ["W"]}
 *
 * Sentinel markers (8-space indent = inside __init__ body):
 *   # [FORGERAVEN:SYMBOLS:START]
 *   # [FORGERAVEN:SYMBOLS:END]
 */

import { readFileSync, existsSync } from 'fs';

// 8-space indent — matches the GameConfig.__init__ body convention in the SDK
const INDENT = '        ';
const SENTINEL_START = `${INDENT}# [FORGERAVEN:SYMBOLS:START]`;
const SENTINEL_END   = `${INDENT}# [FORGERAVEN:SYMBOLS:END]`;

/**
 * Formats a paytable value for Python:
 *   integers → no decimal point   (e.g. 50)
 *   floats   → one decimal place  (e.g. 0.5)
 */
function fmtPyNum(n) {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

/**
 * Builds the paytable dict entries for all symbols that have a paytable.
 * This includes wild (W) and scatter (S) — both appear in self.paytable in
 * the Stake 0_0_lines reference game alongside H1–H4 and L1–L5.
 *
 * Produces one line per symbol, all three match counts in a row:
 *   (5, "W"):  50, (4, "W"):  20, (3, "W"):  10,
 *   (5, "H1"): 50, (4, "H1"): 20, (3, "H1"): 10,
 */
function buildPaytableEntries(symbols) {
  const lines = [];
  for (const sym of symbols) {
    if (!sym.paytable) continue;
    const { 3: three, 4: four, 5: five } = sym.paytable;
    lines.push(
      `${INDENT}    (5, "${sym.id}"): ${fmtPyNum(five)},` +
      ` (4, "${sym.id}"): ${fmtPyNum(four)},` +
      ` (3, "${sym.id}"): ${fmtPyNum(three)},`
    );
  }
  return lines.join('\n');
}

/**
 * Builds the special_symbols dict literal.
 * Includes multiplier only if a wild symbol is present.
 */
function buildSpecialSymbols(symbols) {
  const wilds    = symbols.filter(s => s.type === 'wild').map(s => `"${s.id}"`);
  const scatters = symbols.filter(s => s.type === 'scatter').map(s => `"${s.id}"`);

  const parts = [];
  if (wilds.length)    parts.push(`"wild": [${wilds.join(', ')}]`);
  if (scatters.length) parts.push(`"scatter": [${scatters.join(', ')}]`);
  if (wilds.length)    parts.push(`"multiplier": [${wilds.join(', ')}]`);

  return `{${parts.join(', ')}}`;
}

/**
 * Builds the full sentinel block to inject into game_config.py.
 */
function buildSymbolBlock(symbols) {
  const paytableEntries = buildPaytableEntries(symbols);
  const specialSymbols  = buildSpecialSymbols(symbols);

  return [
    SENTINEL_START,
    `${INDENT}self.paytable = {`,
    paytableEntries,
    `${INDENT}}`,
    `${INDENT}self.special_symbols = ${specialSymbols}`,
    SENTINEL_END,
  ].join('\n');
}

/**
 * Returns the index immediately after the closing `}` of a Python dict
 * literal that opens at `openIdx`. Handles nested braces.
 *
 * @param {string} content
 * @param {number} openIdx - Index of the opening `{`
 * @returns {number} Index after the closing `}`, or -1 on parse failure
 */
function findDictEnd(content, openIdx) {
  let depth = 0;
  for (let i = openIdx; i < content.length; i++) {
    if (content[i] === '{') depth++;
    if (content[i] === '}') {
      depth--;
      if (depth === 0) return i + 1;
    }
  }
  return -1;
}

/**
 * Patches game_config.py — updates self.paytable and self.special_symbols.
 * Returns the patched file content string (does NOT write to disk).
 *
 * @param {string} filePath - Absolute path to game_config.py
 * @param {Array}  symbols  - Symbol manifest from scanner.scanSymbols()
 * @returns {string} Patched file content
 */
export function patchGameConfigPy(filePath, symbols) {
  if (!existsSync(filePath)) {
    throw new Error(
      `game_config.py not found: ${filePath}\n` +
      'Create the file first from the Stake math-sdk template (games/0_0_lines/game_config.py).'
    );
  }

  let content = readFileSync(filePath, 'utf8');
  const block = buildSymbolBlock(symbols);

  // ── Case 1: Sentinels present → replace between them ────────────────────
  if (content.includes(SENTINEL_START)) {
    const startIdx = content.indexOf(SENTINEL_START);
    const endIdx   = content.indexOf(SENTINEL_END) + SENTINEL_END.length;
    if (endIdx < SENTINEL_END.length) {
      throw new Error('game_config.py has FORGERAVEN:SYMBOLS:START but is missing the END sentinel.');
    }
    return content.slice(0, startIdx) + block + content.slice(endIdx);
  }

  // ── Case 2: Patch existing self.paytable & self.special_symbols ──────────
  // We handle each independently so partial configs work too.
  let patched = content;

  // 2a — Replace self.special_symbols (one-liner, safe single-pass replace)
  const specialRe = /^(\s*)self\.special_symbols\s*=\s*\{[^}]*\}/m;
  const specialMatch = specialRe.exec(patched);
  if (specialMatch) {
    const indentStr = specialMatch[1];
    const replacement = `${indentStr}self.special_symbols = ${buildSpecialSymbols(symbols)}`;
    patched = patched.slice(0, specialMatch.index) +
              replacement +
              patched.slice(specialMatch.index + specialMatch[0].length);
  }

  // 2b — Replace self.paytable = { ... } (multi-line, brace-balanced)
  const paytableRe = /(\s*)self\.paytable\s*=\s*\{/;
  const paytableMatch = paytableRe.exec(patched);
  if (paytableMatch) {
    const matchStart = paytableMatch.index;
    const openBrace  = matchStart + paytableMatch[0].lastIndexOf('{');
    const closeIdx   = findDictEnd(patched, openBrace);

    if (closeIdx === -1) {
      throw new Error('game_config.py: could not find the closing brace of self.paytable.');
    }

    const indentStr   = paytableMatch[1];
    const newPaytable = [
      `${indentStr}self.paytable = {`,
      buildPaytableEntries(symbols),
      `${indentStr}}`,
    ].join('\n');

    patched = patched.slice(0, matchStart) + newPaytable + patched.slice(closeIdx);
  }

  // ── Case 3: Neither found — append sentinel block inside __init__ ────────
  if (!paytableMatch && !specialMatch) {
    const initRe = /def __init__\(self\):\s*\n/;
    const initMatch = initRe.exec(patched);
    if (initMatch) {
      const insertIdx = initMatch.index + initMatch[0].length;
      patched = patched.slice(0, insertIdx) + block + '\n' + patched.slice(insertIdx);
    } else {
      // Ultimate fallback — shouldn't happen with a valid game_config.py
      patched = patched.trimEnd() + '\n\n' + block + '\n';
    }
  }

  return patched;
}
