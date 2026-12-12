import { describe, expect, it } from 'vitest';
import { parsePuzzle, type PuzzleJson } from './puzzle';
import { applyMove, initialState, type GameState, type Move } from './engine';

function makePuzzle(grid: string[], id = 'test'): ReturnType<typeof parsePuzzle> {
	return parsePuzzle({ id, grid } satisfies PuzzleJson);
}

function run(state: GameState, moves: Move[]): GameState | null {
	let s: GameState | null = state;
	for (const m of moves) {
		if (!s) return null;
		s = applyMove(s, m);
	}
	return s;
}

describe('engine', () => {
	it('settles a floating block on init', () => {
		const puzzle = makePuzzle(['..D', '.b.', '>..', '###']);
		const state = initialState(puzzle);
		expect(state.cells[1][1]).toBe('empty');
		expect(state.cells[2][1]).toBe('block');
		expect(state.player).toEqual({ x: 0, y: 2, facing: 'right', carrying: false });
		expect(state.won).toBe(false);
	});

	it('solves a simple step-up-and-walk puzzle in 3 moves', () => {
		const puzzle = makePuzzle(['...D', '>.##', '####']);
		const state = initialState(puzzle);
		const final = run(state, ['right', 'right', 'right']);
		expect(final?.won).toBe(true);
		expect(final?.moveCount).toBe(3);
		expect(final?.player).toMatchObject({ x: 3, y: 0 });
	});

	it('solves a pick-up + place + climb puzzle in 5 moves', () => {
		const puzzle = makePuzzle(['...D', '...#', '>b.#', '####']);
		const state = initialState(puzzle);
		const final = run(state, ['action', 'right', 'action', 'right', 'right']);
		expect(final?.won).toBe(true);
		expect(final?.moveCount).toBe(5);
		expect(final?.player).toMatchObject({ x: 3, y: 0, carrying: false });
	});

	it('turning counts as a move', () => {
		const puzzle = makePuzzle(['...D', '>.##', '####']);
		const state = initialState(puzzle);
		const next = applyMove(state, 'left');
		expect(next?.player.facing).toBe('left');
		expect(next?.player.x).toBe(0);
		expect(next?.moveCount).toBe(1);
	});

	it('returns null for an impossible walk (wall with blocked ceiling)', () => {
		const puzzle = makePuzzle(['#.D', '>##', '###']);
		const state = initialState(puzzle);
		const next = applyMove(state, 'right');
		expect(next).toBeNull();
	});

	it('returns null when picking up a block that has another block on top', () => {
		const puzzle = makePuzzle(['..D', '.b.', '>b.', '###']);
		const state = initialState(puzzle);
		const next = applyMove(state, 'action');
		expect(next).toBeNull();
	});

	it('placed block falls under gravity into a pit', () => {
		const puzzle = makePuzzle(['...D', '....', '>b..', '##.#', '####']);
		const start = initialState(puzzle);
		const s1 = applyMove(start, 'action');
		const s2 = applyMove(s1!, 'right');
		const s3 = applyMove(s2!, 'action');
		expect(s3?.cells[2][2]).toBe('empty');
		expect(s3?.cells[3][2]).toBe('block');
		expect(s3?.player.carrying).toBe(false);
	});
});
