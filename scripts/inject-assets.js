#!/usr/bin/env node
/**
 * ForgeRaven — Stake Engine Asset Injector
 * =========================================
 * One-command bridge between ComfyUI-generated WebP symbols and the
 * Stake Engine SDK. Surgically patches four SDK files so the game is
 * "ready to bake" without touching any hand-written SDK logic.
 *
 * Target files (all relative to --sdk-root):
 *   apps/lines/src/game/assets.ts      ← PixiJS asset-loader manifest
 *   apps/lines/src/game/constants.ts   ← SYMBOL_INFO_MAP (per-state visuals)
 *   games/0_0_lines/game_config.py     ← Math SDK paytable + special_symbols
 *   library/configs/config_fe.json     ← Frontend layout / hitbox config
 *
 * Usage:
 *   node scripts/inject-assets.js \
 *     --symbols-dir ./output/symbols \
 *     --sdk-root    /path/to/stake-sdk \
 *     [--asset-base-path ../../assets/sprites/symbols] \
 *     [--rows 3] [--cols 5] [--symbol-size 200] \
 *     [--paytable-json ./custom-paytable.json] \
 *     [--dry-run]
 *
 * Naming convention for WebP files (Stake standard):
 *   wild.webp scatter.webp high1.webp high2.webp high3.webp high4.webp
 *   low1.webp low2.webp low3.webp low4.webp low5.webp
 *
 * Re-running is safe (idempotent) — existing backups are kept, only the
 * sentinel blocks are updated.
 */

import { Command } from 'commander';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { resolve, dirname, join } from 'path';

import { scanSymbols }       from './lib/scanner.js';
import { backupFile }        from './lib/backup.js';
import { patchAssetsTs }     from './lib/patch-assets-ts.js';
import { patchConstantsTs }  from './lib/patch-constants-ts.js';
import { patchGameConfigPy } from './lib/patch-game-config-py.js';
import { patchConfigFeJson } from './lib/patch-config-fe-json.js';

// ─── CLI definition ──────────────────────────────────────────────────────────

const program = new Command();

program
  .name('inject-assets')
  .description('ForgeRaven — inject AI-generated WebP symbols into the Stake Engine SDK')
  .version('1.0.0')

  // Required
  .requiredOption(
    '--symbols-dir <path>',
    'Directory containing AI-generated WebP symbol files (output of ComfyUI pipeline)'
  )
  .requiredOption(
    '--sdk-root <path>',
    'Root directory of the Stake Engine SDK (contains apps/ and games/ directories)'
  )

  // Asset path config
  .option(
    '--asset-base-path <path>',
    'URL base path for WebP assets in assets.ts (relative to the assets.ts file location)',
    '../../assets/sprites/symbols'
  )

  // Layout config
  .option('--rows <n>',        'Number of visible reel rows',       '3')
  .option('--cols <n>',        'Number of reels (columns)',          '5')
  .option('--symbol-size <px>','Symbol hitbox size in pixels',       '200')

  // Optional overrides
  .option(
    '--paytable-json <path>',
    'Path to a JSON file overriding default paytable values. ' +
    'Format: { "H1": { "3": 12, "4": 25, "5": 60 }, ... }'
  )

  // File path overrides (advanced — use if your SDK layout differs from standard)
  .option('--assets-ts   <path>', 'Path to assets.ts relative to --sdk-root',    'apps/lines/src/game/assets.ts')
  .option('--constants-ts <path>','Path to constants.ts relative to --sdk-root',  'apps/lines/src/game/constants.ts')
  .option('--game-config  <path>','Path to game_config.py relative to --sdk-root','games/0_0_lines/game_config.py')
  .option('--config-fe    <path>','Path to config_fe.json relative to --sdk-root','library/configs/config_fe.json')

  // Dry-run
  .option('--dry-run', 'Print diffs to stdout without writing any files')

  .parse(process.argv);

const opts = program.opts();

// ─── Resolve paths ───────────────────────────────────────────────────────────

const sdkRoot      = resolve(opts.sdkRoot);
const symbolsDir   = resolve(opts.symbolsDir);
const assetsTsPath    = join(sdkRoot, opts.assetsTs);
const constantsTsPath = join(sdkRoot, opts.constantsTs);
const gameConfigPath  = join(sdkRoot, opts.gameConfig);
const configFePath    = join(sdkRoot, opts.configFe);

const rows       = parseInt(opts.rows, 10);
const cols       = parseInt(opts.cols, 10);
const symbolSize = parseInt(opts.symbolSize, 10);

// ─── Validate numeric args ───────────────────────────────────────────────────

if ([rows, cols, symbolSize].some(n => isNaN(n) || n <= 0)) {
  console.error('[ERROR] --rows, --cols, and --symbol-size must be positive integers.');
  process.exit(1);
}

// ─── Load optional paytable override ─────────────────────────────────────────

let paytableOverride = {};
if (opts.paytableJson) {
  const ptPath = resolve(opts.paytableJson);
  if (!existsSync(ptPath)) {
    console.error(`[ERROR] --paytable-json file not found: ${ptPath}`);
    process.exit(1);
  }
  try {
    paytableOverride = JSON.parse(readFileSync(ptPath, 'utf8'));
  } catch (err) {
    console.error(`[ERROR] Could not parse --paytable-json: ${err.message}`);
    process.exit(1);
  }
}

// ─── Header ──────────────────────────────────────────────────────────────────

console.log('\nForgeRaven Asset Injector');
console.log('═'.repeat(50));
console.log(`SDK Root:     ${sdkRoot}`);
console.log(`Symbols Dir:  ${symbolsDir}`);
console.log(`Grid:         ${cols} reels × ${rows} rows  (${symbolSize}px symbols)`);
console.log(`Dry Run:      ${opts.dryRun ? 'YES — nothing will be written' : 'NO'}`);
console.log('');

// ─── Step 1: Scan symbol assets ──────────────────────────────────────────────

console.log('[1/5] Scanning symbol assets...');
let symbols;
try {
  symbols = scanSymbols(symbolsDir, paytableOverride);
} catch (err) {
  console.error(`[ERROR] ${err.message}`);
  process.exit(1);
}
console.log(`  Found ${symbols.length} symbols: ${symbols.map(s => s.id).join(', ')}`);

// ─── Helper: write or print for dry-run ──────────────────────────────────────

function applyPatch(label, filePath, patchedContent) {
  if (opts.dryRun) {
    const border = '─'.repeat(50);
    console.log(`\n┌ [DRY RUN] ${label}`);
    console.log(`│ File: ${filePath}`);
    console.log(`└${border}`);
    console.log(patchedContent);
    console.log(border);
  } else {
    // Ensure parent directory exists (e.g. library/configs/ on first run)
    const dir = dirname(filePath);
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

    backupFile(filePath);
    writeFileSync(filePath, patchedContent, 'utf8');
    console.log(`  [WRITTEN] ${filePath}`);
  }
}

// ─── Step 2: Patch assets.ts ─────────────────────────────────────────────────

console.log('\n[2/5] Patching assets.ts (PixiJS asset-loader manifest)...');
try {
  const patched = patchAssetsTs(assetsTsPath, symbols, opts.assetBasePath);
  applyPatch('assets.ts', assetsTsPath, patched);
} catch (err) {
  console.error(`[ERROR] assets.ts patch failed: ${err.message}`);
  process.exit(1);
}

// ─── Step 3: Patch constants.ts ──────────────────────────────────────────────

console.log('\n[3/5] Patching constants.ts (SYMBOL_INFO_MAP)...');
try {
  const patched = patchConstantsTs(constantsTsPath, symbols);
  applyPatch('constants.ts', constantsTsPath, patched);
} catch (err) {
  console.error(`[ERROR] constants.ts patch failed: ${err.message}`);
  process.exit(1);
}

// ─── Step 4: Patch game_config.py ────────────────────────────────────────────

console.log('\n[4/5] Patching game_config.py (paytable + special_symbols)...');
try {
  const patched = patchGameConfigPy(gameConfigPath, symbols);
  applyPatch('game_config.py', gameConfigPath, patched);
} catch (err) {
  console.error(`[ERROR] game_config.py patch failed: ${err.message}`);
  process.exit(1);
}

// ─── Step 5: Patch config_fe.json ────────────────────────────────────────────

console.log('\n[5/5] Patching config_fe.json (layout + hitboxes)...');
try {
  const patched = patchConfigFeJson(configFePath, symbols, { rows, cols, symbolSize });
  applyPatch('config_fe.json', configFePath, patched);
} catch (err) {
  console.error(`[ERROR] config_fe.json patch failed: ${err.message}`);
  process.exit(1);
}

// ─── Write injection manifest ─────────────────────────────────────────────────

if (!opts.dryRun) {
  const manifestPath = join(sdkRoot, 'injection-manifest.json');
  const manifest = {
    _note: 'Auto-generated by ForgeRaven inject-assets. Do not edit by hand.',
    injectedAt: new Date().toISOString(),
    symbolsDir,
    grid: { rows, cols, symbolSize },
    symbols: symbols.map(({ id, file, type, stakeId, paytable }) => ({
      id, file, type, stakeId, paytable,
    })),
    patchedFiles: {
      assetsTs:    assetsTsPath,
      constantsTs: constantsTsPath,
      gameConfigPy: gameConfigPath,
      configFeJson: configFePath,
    },
  };
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
  console.log(`\n[MANIFEST] ${manifestPath}`);
}

// ─── Done ─────────────────────────────────────────────────────────────────────

const verb = opts.dryRun ? 'Dry run complete.' : 'Injection complete. Your game is ready to bake.';
console.log(`\n${verb}\n`);

if (!opts.dryRun) {
  console.log('Next steps:');
  console.log('  1. Copy your WebP files to: <sdk-root>/apps/lines/src/assets/sprites/symbols/');
  console.log('  2. Run the math-sdk simulation: make run GAME=0_0_lines');
  console.log('  3. Run the Rust optimizer:      make optimize GAME=0_0_lines');
  console.log('  4. Build the frontend:          npm run build (in apps/lines/)');
  console.log('');
}
