import { parsePuzzle, type PuzzleJson } from './puzzle';
import { solve } from './solver';

export interface GenerateOptions {
	width: number;
	height: number;
	blocks?: number;
	wallDensity?: number;
	minMoves?: number;
	maxMoves?: number;
	maxAttempts?: number;
	solverMaxStates?: number;
	seed?: number;
}

export interface GeneratedPuzzle {
	json: PuzzleJson;
	par: number;
	attempts: number;
}

export function generate(options: GenerateOptions): GeneratedPuzzle | null {
	const {
		width,
		height,
		blocks = 1,
		wallDensity = 0.15,
		minMoves = 5,
		maxMoves = 50,
		maxAttempts = 1000,
		solverMaxStates = 100_000,
		seed,
	} = options;

	const rng = createRng(seed);

	for (let attempt = 1; attempt <= maxAttempts; attempt++) {
		const grid = randomGrid(width, height, blocks, wallDensity, rng);
		if (!grid) continue;

		const candidate: PuzzleJson = {
			id: `gen-${hashGrid(grid)}`,
			grid,
			author: 'generator',
		};

		try {
			const puzzle = parsePuzzle(candidate);
			const result = solve(puzzle, { maxStates: solverMaxStates });
			if (!result) continue;
			if (result.moveCount < minMoves || result.moveCount > maxMoves) continue;
			return {
				json: { ...candidate, par: result.moveCount },
				par: result.moveCount,
				attempts: attempt,
			};
		} catch {
			continue;
		}
	}

	return null;
}

function randomGrid(
	width: number,
	height: number,
	blocks: number,
	wallDensity: number,
	rng: () => number,
): string[] | null {
	const grid: string[][] = Array.from({ length: height }, () => Array(width).fill('.'));

	for (let x = 0; x < width; x++) {
		grid[height - 1][x] = '#';
	}

	for (let y = 0; y < height - 1; y++) {
		for (let x = 0; x < width; x++) {
			if (rng() < wallDensity) grid[y][x] = '#';
		}
	}

	const emptyCells: [number, number][] = [];
	for (let y = 0; y < height - 1; y++) {
		for (let x = 0; x < width; x++) {
			if (grid[y][x] === '.') emptyCells.push([x, y]);
		}
	}

	const required = 2 + blocks;
	if (emptyCells.length < required) return null;

	for (let i = emptyCells.length - 1; i > 0; i--) {
		const j = Math.floor(rng() * (i + 1));
		[emptyCells[i], emptyCells[j]] = [emptyCells[j], emptyCells[i]];
	}

	const [px, py] = emptyCells.pop()!;
	grid[py][px] = rng() < 0.5 ? '<' : '>';

	const [dx, dy] = emptyCells.pop()!;
	grid[dy][dx] = 'D';

	for (let i = 0; i < blocks; i++) {
		const [bx, by] = emptyCells.pop()!;
		grid[by][bx] = 'b';
	}

	return grid.map((row) => row.join(''));
}

function createRng(seed?: number): () => number {
	if (seed === undefined) return Math.random;
	return mulberry32(seed);
}

function mulberry32(seed: number): () => number {
	let state = seed >>> 0;
	return function () {
		state = (state + 0x6d2b79f5) | 0;
		let t = Math.imul(state ^ (state >>> 15), 1 | state);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function hashGrid(grid: string[]): string {
	let hash = 2166136261;
	for (const row of grid) {
		for (let i = 0; i < row.length; i++) {
			hash ^= row.charCodeAt(i);
			hash = Math.imul(hash, 16777619);
		}
	}
	return (hash >>> 0).toString(36);
}
