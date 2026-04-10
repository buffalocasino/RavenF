/**
 * Stake web-sdk — Asset Loader Manifest
 * Stub file for ForgeRaven injection testing.
 *
 * This mirrors the real apps/lines/src/game/assets.ts structure from
 * StakeEngine/web-sdk. The [FORGERAVEN:ASSETS:*] sentinel block will be
 * injected by inject-assets.js.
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
	// [FORGERAVEN:ASSETS:START]
	W: {
		type: 'sprite' as const,
		src: new URL('../../assets/sprites/symbols/wild.webp', import.meta.url).href,
	},
	S: {
		type: 'sprite' as const,
		src: new URL('../../assets/sprites/symbols/scatter.webp', import.meta.url).href,
	},
	H1: {
		type: 'sprite' as const,
		src: new URL('../../assets/sprites/symbols/high1.webp', import.meta.url).href,
	},
	H2: {
		type: 'sprite' as const,
		src: new URL('../../assets/sprites/symbols/high2.webp', import.meta.url).href,
	},
	H3: {
		type: 'sprite' as const,
		src: new URL('../../assets/sprites/symbols/high3.webp', import.meta.url).href,
	},
	H4: {
		type: 'sprite' as const,
		src: new URL('../../assets/sprites/symbols/high4.webp', import.meta.url).href,
	},
	L1: {
		type: 'sprite' as const,
		src: new URL('../../assets/sprites/symbols/low1.webp', import.meta.url).href,
	},
	L2: {
		type: 'sprite' as const,
		src: new URL('../../assets/sprites/symbols/low2.webp', import.meta.url).href,
	},
	L3: {
		type: 'sprite' as const,
		src: new URL('../../assets/sprites/symbols/low3.webp', import.meta.url).href,
	},
	L4: {
		type: 'sprite' as const,
		src: new URL('../../assets/sprites/symbols/low4.webp', import.meta.url).href,
	},
	// [FORGERAVEN:ASSETS:END]
} as const;
