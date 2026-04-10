/**
 * Stake web-sdk — Game Constants
 * Stub file for ForgeRaven injection testing.
 *
 * This mirrors the real apps/lines/src/game/constants.ts from
 * StakeEngine/web-sdk. The [FORGERAVEN:SYMBOL_INFO_MAP:*] sentinel block
 * will be injected/replaced by inject-assets.js.
 */
import type { RawSymbol } from './types';

export const SYMBOL_SIZE = 120;

export const REEL_PADDING = 0.53;

export const BOARD_DIMENSIONS = { x: 5, y: 3 };

export const BOARD_SIZES = {
	width: SYMBOL_SIZE * BOARD_DIMENSIONS.x,
	height: SYMBOL_SIZE * BOARD_DIMENSIONS.y,
};

export const HIGH_SYMBOLS = ['H1', 'H2', 'H3', 'H4'];

export const SPIN_OPTIONS_DEFAULT = {
	reelBounceBackSpeed: 0.15,
	reelSpinSpeedBeforeBounce: 4,
	reelPaddingMultiplierNormal: 1.2,
	reelPaddingMultiplierAnticipated: 10,
	reelSpinDelay: 145,
	reelPreSpinSpeed: 2,
	reelSpinSpeed: 3,
	reelBounceSizeMulti: 0.3,
};

// SYMBOL_INFO_MAP will be injected here by ForgeRaven inject-assets.js

// [FORGERAVEN:SYMBOL_INFO_MAP:START]
export const SYMBOL_INFO_MAP = {
	W: {
		static:        { type: 'sprite' as const, assetKey: 'W', sizeRatios: { width: 1.1, height: 1.1 } },
		spin:          { type: 'sprite' as const, assetKey: 'W', sizeRatios: { width: 1.1, height: 1.1 } },
		land:          { type: 'sprite' as const, assetKey: 'W', sizeRatios: { width: 1.1, height: 1.1 } },
		win:           { type: 'sprite' as const, assetKey: 'W', sizeRatios: { width: 1.1, height: 1.1 } },
		postWinStatic: { type: 'sprite' as const, assetKey: 'W', sizeRatios: { width: 1.1, height: 1.1 } },
	},
	S: {
		static:        { type: 'sprite' as const, assetKey: 'S', sizeRatios: { width: 1.1, height: 1.1 } },
		spin:          { type: 'sprite' as const, assetKey: 'S', sizeRatios: { width: 1.1, height: 1.1 } },
		land:          { type: 'sprite' as const, assetKey: 'S', sizeRatios: { width: 1.1, height: 1.1 } },
		win:           { type: 'sprite' as const, assetKey: 'S', sizeRatios: { width: 1.1, height: 1.1 } },
		postWinStatic: { type: 'sprite' as const, assetKey: 'S', sizeRatios: { width: 1.1, height: 1.1 } },
	},
	H1: {
		static:        { type: 'sprite' as const, assetKey: 'H1', sizeRatios: { width: 1, height: 1 } },
		spin:          { type: 'sprite' as const, assetKey: 'H1', sizeRatios: { width: 1, height: 1 } },
		land:          { type: 'sprite' as const, assetKey: 'H1', sizeRatios: { width: 1, height: 1 } },
		win:           { type: 'sprite' as const, assetKey: 'H1', sizeRatios: { width: 1, height: 1 } },
		postWinStatic: { type: 'sprite' as const, assetKey: 'H1', sizeRatios: { width: 1, height: 1 } },
	},
	H2: {
		static:        { type: 'sprite' as const, assetKey: 'H2', sizeRatios: { width: 1, height: 1 } },
		spin:          { type: 'sprite' as const, assetKey: 'H2', sizeRatios: { width: 1, height: 1 } },
		land:          { type: 'sprite' as const, assetKey: 'H2', sizeRatios: { width: 1, height: 1 } },
		win:           { type: 'sprite' as const, assetKey: 'H2', sizeRatios: { width: 1, height: 1 } },
		postWinStatic: { type: 'sprite' as const, assetKey: 'H2', sizeRatios: { width: 1, height: 1 } },
	},
	H3: {
		static:        { type: 'sprite' as const, assetKey: 'H3', sizeRatios: { width: 1, height: 1 } },
		spin:          { type: 'sprite' as const, assetKey: 'H3', sizeRatios: { width: 1, height: 1 } },
		land:          { type: 'sprite' as const, assetKey: 'H3', sizeRatios: { width: 1, height: 1 } },
		win:           { type: 'sprite' as const, assetKey: 'H3', sizeRatios: { width: 1, height: 1 } },
		postWinStatic: { type: 'sprite' as const, assetKey: 'H3', sizeRatios: { width: 1, height: 1 } },
	},
	H4: {
		static:        { type: 'sprite' as const, assetKey: 'H4', sizeRatios: { width: 1, height: 1 } },
		spin:          { type: 'sprite' as const, assetKey: 'H4', sizeRatios: { width: 1, height: 1 } },
		land:          { type: 'sprite' as const, assetKey: 'H4', sizeRatios: { width: 1, height: 1 } },
		win:           { type: 'sprite' as const, assetKey: 'H4', sizeRatios: { width: 1, height: 1 } },
		postWinStatic: { type: 'sprite' as const, assetKey: 'H4', sizeRatios: { width: 1, height: 1 } },
	},
	L1: {
		static:        { type: 'sprite' as const, assetKey: 'L1', sizeRatios: { width: 1, height: 1 } },
		spin:          { type: 'sprite' as const, assetKey: 'L1', sizeRatios: { width: 1, height: 1 } },
		land:          { type: 'sprite' as const, assetKey: 'L1', sizeRatios: { width: 1, height: 1 } },
		win:           { type: 'sprite' as const, assetKey: 'L1', sizeRatios: { width: 1, height: 1 } },
		postWinStatic: { type: 'sprite' as const, assetKey: 'L1', sizeRatios: { width: 1, height: 1 } },
	},
	L2: {
		static:        { type: 'sprite' as const, assetKey: 'L2', sizeRatios: { width: 1, height: 1 } },
		spin:          { type: 'sprite' as const, assetKey: 'L2', sizeRatios: { width: 1, height: 1 } },
		land:          { type: 'sprite' as const, assetKey: 'L2', sizeRatios: { width: 1, height: 1 } },
		win:           { type: 'sprite' as const, assetKey: 'L2', sizeRatios: { width: 1, height: 1 } },
		postWinStatic: { type: 'sprite' as const, assetKey: 'L2', sizeRatios: { width: 1, height: 1 } },
	},
	L3: {
		static:        { type: 'sprite' as const, assetKey: 'L3', sizeRatios: { width: 1, height: 1 } },
		spin:          { type: 'sprite' as const, assetKey: 'L3', sizeRatios: { width: 1, height: 1 } },
		land:          { type: 'sprite' as const, assetKey: 'L3', sizeRatios: { width: 1, height: 1 } },
		win:           { type: 'sprite' as const, assetKey: 'L3', sizeRatios: { width: 1, height: 1 } },
		postWinStatic: { type: 'sprite' as const, assetKey: 'L3', sizeRatios: { width: 1, height: 1 } },
	},
	L4: {
		static:        { type: 'sprite' as const, assetKey: 'L4', sizeRatios: { width: 1, height: 1 } },
		spin:          { type: 'sprite' as const, assetKey: 'L4', sizeRatios: { width: 1, height: 1 } },
		land:          { type: 'sprite' as const, assetKey: 'L4', sizeRatios: { width: 1, height: 1 } },
		win:           { type: 'sprite' as const, assetKey: 'L4', sizeRatios: { width: 1, height: 1 } },
		postWinStatic: { type: 'sprite' as const, assetKey: 'L4', sizeRatios: { width: 1, height: 1 } },
	},
} as const;

/** Union of all Stake symbol IDs present in this game. */
export type SymbolId = keyof typeof SYMBOL_INFO_MAP;
// [FORGERAVEN:SYMBOL_INFO_MAP:END]
