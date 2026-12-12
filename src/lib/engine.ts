import type { Cell, Facing, Puzzle } from './puzzle';

export type Move = 'left' | 'right' | 'action';

export interface Player {
	x: number;
	y: number;
	facing: Facing;
	carrying: boolean;
}

export interface GameState {
	cells: Cell[][];
	player: Player;
	moveCount: number;
	won: boolean;
}

export function initialState(puzzle: Puzzle): GameState {
	const cells = cloneCells(puzzle.cells);
	const player: Player = { ...puzzle.playerStart, carrying: false };
	return settle({ cells, player, moveCount: 0, won: false });
}

export function applyMove(state: GameState, move: Move): GameState | null {
	if (state.won) return null;
	switch (move) {
		case 'left':
		case 'right':
			return tryHorizontal(state, move);
		case 'action':
			return tryAction(state);
	}
}

function tryHorizontal(state: GameState, direction: Facing): GameState | null {
	if (state.player.facing !== direction) {
		return {
			cells: state.cells,
			player: { ...state.player, facing: direction },
			moveCount: state.moveCount + 1,
			won: false,
		};
	}
	return tryWalk(state);
}

function tryWalk(state: GameState): GameState | null {
	const { cells, player } = state;
	const { x, y, carrying } = player;
	const dx = player.facing === 'right' ? 1 : -1;
	const fx = x + dx;

	if (!inBounds(cells, fx, y)) return null;
	const front = cells[y][fx];

	if (isWalkable(front)) {
		if (carrying && (!inBounds(cells, fx, y - 1) || cells[y - 1][fx] !== 'empty')) return null;
		return settle({
			cells,
			player: { ...player, x: fx },
			moveCount: state.moveCount + 1,
			won: false,
		});
	}

	if (front === 'wall' || front === 'block') {
		if (!inBounds(cells, fx, y - 1) || !isWalkable(cells[y - 1][fx])) return null;
		if (!inBounds(cells, x, y - 1) || cells[y - 1][x] !== 'empty') return null;
		if (carrying && (!inBounds(cells, fx, y - 2) || cells[y - 2][fx] !== 'empty')) return null;
		return settle({
			cells,
			player: { ...player, x: fx, y: y - 1 },
			moveCount: state.moveCount + 1,
			won: false,
		});
	}

	return null;
}

function tryAction(state: GameState): GameState | null {
	const { cells, player } = state;
	const { x, y, carrying } = player;
	const dx = player.facing === 'right' ? 1 : -1;
	const fx = x + dx;

	if (!inBounds(cells, fx, y)) return null;

	if (carrying) {
		if (cells[y][fx] !== 'empty') return null;
		const newCells = cloneCells(cells);
		newCells[y][fx] = 'block';
		return settle({
			cells: newCells,
			player: { ...player, carrying: false },
			moveCount: state.moveCount + 1,
			won: false,
		});
	}

	if (cells[y][fx] !== 'block') return null;
	if (!inBounds(cells, fx, y - 1) || cells[y - 1][fx] !== 'empty') return null;
	if (!inBounds(cells, x, y - 1) || cells[y - 1][x] !== 'empty') return null;
	const newCells = cloneCells(cells);
	newCells[y][fx] = 'empty';
	return {
		cells: newCells,
		player: { ...player, carrying: true },
		moveCount: state.moveCount + 1,
		won: false,
	};
}

function settle(state: GameState): GameState {
	const cells = cloneCells(state.cells);
	let player = state.player;
	let changed = true;
	while (changed) {
		changed = false;
		for (let y = cells.length - 2; y >= 0; y--) {
			for (let x = 0; x < cells[y].length; x++) {
				if (cells[y][x] !== 'block') continue;
				if (!isSupportive(cells, x, y + 1, player)) {
					cells[y + 1][x] = 'block';
					cells[y][x] = 'empty';
					changed = true;
				}
			}
		}
		if (
			player.y + 1 < cells.length &&
			!isSupportive(cells, player.x, player.y + 1, player)
		) {
			player = { ...player, y: player.y + 1 };
			changed = true;
		}
	}
	const won = cells[player.y][player.x] === 'door';
	return { cells, player, moveCount: state.moveCount, won };
}

function isSupportive(cells: Cell[][], x: number, y: number, player: Player): boolean {
	if (!inBounds(cells, x, y)) return true;
	if (cells[y][x] !== 'empty') return true;
	if (player.x === x && player.y === y) return true;
	if (player.carrying && player.x === x && player.y - 1 === y) return true;
	return false;
}

function inBounds(cells: Cell[][], x: number, y: number): boolean {
	return y >= 0 && y < cells.length && x >= 0 && x < cells[0].length;
}

function isWalkable(cell: Cell): boolean {
	return cell === 'empty' || cell === 'door';
}

function cloneCells(cells: Cell[][]): Cell[][] {
	return cells.map((row) => row.slice());
}

const CELL_CHARS: Record<Cell, string> = { empty: '.', wall: '#', block: 'b', door: 'D' };

export function stateKey(state: GameState): string {
	const rows = state.cells.map((row) => row.map((c) => CELL_CHARS[c]).join(''));
	const p = state.player;
	return `${rows.join('\n')}|${p.x},${p.y},${p.facing[0]},${p.carrying ? 1 : 0}`;
}
