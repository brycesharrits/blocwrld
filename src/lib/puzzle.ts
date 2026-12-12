export type Facing = 'left' | 'right';

export type Cell = 'empty' | 'wall' | 'block' | 'door';

export interface PuzzleJson {
	id: string;
	grid: string[];
	par?: number;
	author?: 'human' | 'generator';
	notes?: string;
}

export interface Puzzle {
	id: string;
	width: number;
	height: number;
	cells: Cell[][];
	playerStart: { x: number; y: number; facing: Facing };
	par?: number;
	author?: 'human' | 'generator';
	notes?: string;
}

export class PuzzleParseError extends Error {}

const CELL_CHARS: Record<string, Cell> = {
	'.': 'empty',
	'#': 'wall',
	'b': 'block',
	'D': 'door',
};

const PLAYER_CHARS: Record<string, Facing> = {
	'<': 'left',
	'>': 'right',
};

export function parsePuzzle(json: PuzzleJson): Puzzle {
	if (!json.id) throw new PuzzleParseError('puzzle id is required');
	if (!Array.isArray(json.grid) || json.grid.length === 0) {
		throw new PuzzleParseError(`puzzle ${json.id}: grid must be a non-empty array`);
	}

	const height = json.grid.length;
	const width = json.grid[0].length;
	if (width === 0) throw new PuzzleParseError(`puzzle ${json.id}: grid rows must be non-empty`);

	const cells: Cell[][] = [];
	let playerStart: Puzzle['playerStart'] | null = null;
	let doorCount = 0;

	for (let y = 0; y < height; y++) {
		const row = json.grid[y];
		if (row.length !== width) {
			throw new PuzzleParseError(
				`puzzle ${json.id}: row ${y} has width ${row.length}, expected ${width}`,
			);
		}
		const cellRow: Cell[] = [];
		for (let x = 0; x < width; x++) {
			const ch = row[x];
			if (ch in PLAYER_CHARS) {
				if (playerStart) {
					throw new PuzzleParseError(`puzzle ${json.id}: multiple player cells found`);
				}
				playerStart = { x, y, facing: PLAYER_CHARS[ch] };
				cellRow.push('empty');
			} else if (ch in CELL_CHARS) {
				const cell = CELL_CHARS[ch];
				if (cell === 'door') doorCount++;
				cellRow.push(cell);
			} else {
				throw new PuzzleParseError(
					`puzzle ${json.id}: unknown character '${ch}' at (${x}, ${y})`,
				);
			}
		}
		cells.push(cellRow);
	}

	if (!playerStart) throw new PuzzleParseError(`puzzle ${json.id}: no player cell found`);
	if (doorCount !== 1) {
		throw new PuzzleParseError(
			`puzzle ${json.id}: expected exactly 1 door, found ${doorCount}`,
		);
	}

	return {
		id: json.id,
		width,
		height,
		cells,
		playerStart,
		par: json.par,
		author: json.author,
		notes: json.notes,
	};
}
