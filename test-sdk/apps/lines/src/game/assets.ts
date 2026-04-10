/**
 * Stake web-sdk — Asset Loader Manifest
 * Test stub for ForgeRaven injection testing.
 *
 * Mirrors the structure of the real apps/lines/src/game/assets.ts from
 * StakeEngine/web-sdk. Contains existing non-symbol assets.
 *
 * Run `npm run inject:test` to inject symbol entries into this file.
 * The injector will insert a [FORGERAVEN:ASSETS:START/END] sentinel block
 * before the closing `} as const;`.
 */
export default {
	loader: {
		type: 'spine',
		src: {
			atlas: new URL('../../assets/spines/loader/loader.atlas', import.meta.url).href,
			skeleton: new URL('../../assets/spines/loader/loader.json', import.meta.url).href,
			scale: 2,
		},
		preload: true,
	},
	bigwin: {
		type: 'spine',
		src: {
			atlas: new URL('../../assets/spines/bigwin/big_wins.atlas', import.meta.url).href,
			skeleton: new URL('../../assets/spines/bigwin/mm_bigwin.json', import.meta.url).href,
			scale: 2,
		},
	},
	reelsFrame: {
		type: 'sprites',
		src: new URL('../../assets/sprites/reelsFrame/reels_frame.json', import.meta.url).href,
	},
	sound: {
		type: 'audio',
		src: new URL('../../assets/audio/sounds.json', import.meta.url).href,
		preload: true,
	},
} as const;
