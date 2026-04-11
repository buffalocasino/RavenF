/**
 * ForgeRaven — Symbol Scanner
 *
 * Reads a directory of AI-generated WebP files and maps them to Stake Engine
 * symbol metadata using the Stake standard naming convention:
 *
 *   wild.webp     → W   (wild,     stakeId: 0)
 *   scatter.webp  → S   (scatter,  stakeId: 1)
 *   high1.webp    → H1  (standard, stakeId: 2)
 *   high2.webp    → H2  (standard, stakeId: 3)
 *   high3.webp    → H3  (standard, stakeId: 4)
 *   high4.webp    → H4  (standard, stakeId: 5)
 *   low1.webp     → L1  (standard, stakeId: 6)
 *   low2.webp     → L2  (standard, stakeId: 7)
 *   low3.webp     → L3  (standard, stakeId: 8)
 *   low4.webp     → L4  (standard, stakeId: 9)
 *   low5.webp     → L5  (standard, stakeId: 10)
 */

import { readdirSync } from 'fs';
import { extname, basename } from 'path';

/**
 * Default paytable values sourced from the Stake 0_0_lines reference game.
 * Values are bet-multipliers per match count.
 *
 * Wild (W) appears in self.paytable in the Stake reference game — it pays line
 * wins AND substitutes. Scatter (S) also pays lines when 3+ appear anywhere.
 *
 * @type {Record<string, { id: string, type: string, stakeId: number, defaultPaytable: Record<number,number>|null }>}
 */
const STAKE_SYMBOL_REGISTRY = {
  wild:    { id: 'W',  type: 'wild',     stakeId: 0,  defaultPaytable: { 3: 10,  4: 20,  5: 50  } },
  scatter: { id: 'S',  type: 'scatter',  stakeId: 1,  defaultPaytable: { 3: 2,   4: 10,  5: 50  } },
  high1:   { id: 'H1', type: 'standard', stakeId: 2,  defaultPaytable: { 3: 10,  4: 20,  5: 50  } },
  high2:   { id: 'H2', type: 'standard', stakeId: 3,  defaultPaytable: { 3: 5,   4: 15,  5: 20  } },
  high3:   { id: 'H3', type: 'standard', stakeId: 4,  defaultPaytable: { 3: 3,   4: 10,  5: 15  } },
  high4:   { id: 'H4', type: 'standard', stakeId: 5,  defaultPaytable: { 3: 2,   4: 8,   5: 10  } },
  low1:    { id: 'L1', type: 'standard', stakeId: 6,  defaultPaytable: { 3: 1,   4: 4,   5: 5   } },
  low2:    { id: 'L2', type: 'standard', stakeId: 7,  defaultPaytable: { 3: 0.7, 4: 3,   5: 4   } },
  low3:    { id: 'L3', type: 'standard', stakeId: 8,  defaultPaytable: { 3: 0.5, 4: 2,   5: 3   } },
  low4:    { id: 'L4', type: 'standard', stakeId: 9,  defaultPaytable: { 3: 0.3, 4: 1,   5: 2   } },
  low5:    { id: 'L5', type: 'standard', stakeId: 10, defaultPaytable: { 3: 0.2, 4: 0.7, 5: 1   } },
};

/**
 * Scans a directory for WebP files and returns a sorted symbol manifest.
 *
 * @param {string} dir - Absolute or relative path to the directory of WebP files
 * @param {Record<string, Record<number, number>>} paytableOverride
 *   Optional per-symbol paytable override keyed by Stake symbol ID (e.g. { H1: { 3: 15, 4: 25, 5: 60 } })
 * @returns {Array<{
 *   id: string,
 *   type: 'wild'|'scatter'|'standard',
 *   stakeId: number,
 *   file: string,
 *   stem: string,
 *   assetKey: string,
 *   filename: string,
 *   paytable: Record<number,number>|null
 * }>} Symbols sorted by stakeId ascending
 */
export function scanSymbols(dir, paytableOverride = {}) {
  let files;
  try {
    files = readdirSync(dir);
  } catch {
    throw new Error(`Cannot read symbols directory: ${dir}`);
  }

  const symbols = [];
  const unrecognized = [];

  for (const file of files) {
    const ext = extname(file).toLowerCase();
    if (ext !== '.webp') continue;

    const stem = basename(file, ext).toLowerCase();
    const meta = STAKE_SYMBOL_REGISTRY[stem];

    if (!meta) {
      unrecognized.push(file);
      continue;
    }

    // paytableOverride keys use the Stake ID (e.g. 'H1'), not the filename stem
    const paytable = paytableOverride[meta.id] ?? meta.defaultPaytable;

    symbols.push({
      id: meta.id,          // Stake symbol ID:  'W', 'S', 'H1', 'L1', ...
      type: meta.type,      // 'wild' | 'scatter' | 'standard'
      stakeId: meta.stakeId,
      file,                 // Original filename as found on disk
      stem,                 // Lowercase stem:   'wild', 'high1', ...
      assetKey: meta.id,    // Key used in SYMBOL_INFO_MAP (matches assets.ts key)
      filename: stem + '.webp', // Normalised lowercase filename for asset URLs
      paytable,
    });
  }

  // Sort by Stake ID order (wild first, then high → low)
  symbols.sort((a, b) => a.stakeId - b.stakeId);

  // ── Validation warnings ──────────────────────────────────────────────────
  const ids = new Set(symbols.map(s => s.id));

  if (!ids.has('W')) {
    console.warn('[WARN] No WILD symbol found. Expected file: wild.webp');
  }
  if (!ids.has('S')) {
    console.warn('[WARN] No SCATTER symbol found. Expected file: scatter.webp');
  }
  if (unrecognized.length > 0) {
    console.warn(`[WARN] Skipped unrecognized files: ${unrecognized.join(', ')}`);
    console.warn('       Valid names: wild.webp, scatter.webp, high1-4.webp, low1-5.webp');
  }
  if (symbols.length < 3) {
    throw new Error(
      `Only ${symbols.length} valid symbol(s) found in "${dir}". ` +
      'A game requires at least 3 symbols (wild, scatter + 1 standard).'
    );
  }

  return symbols;
}
