/**
 * Stake web-sdk — Game Constants
 * Test stub for ForgeRaven injection testing.
 *
 * Mirrors the structure of the real apps/lines/src/game/constants.ts from
 * StakeEngine/web-sdk. Contains board layout and spin config constants.
 *
 * Run `npm run inject:test` to generate and inject SYMBOL_INFO_MAP into
 * this file. The injector will append a [FORGERAVEN:SYMBOL_INFO_MAP:START/END]
 * sentinel block at the end of the file.
 */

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
