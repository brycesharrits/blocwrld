import { describe, expect, it } from 'vitest';
import { parsePuzzle } from './puzzle';
import { applyMove, initialState } from './engine';
import { solve } from './solver';

function p(grid: string[]) {
	return parsePuzzle({ id: 'test', grid });
}

describe('solver', () => {
	it('solves the demo puzzle in 6 moves', () => {
		const result = solve(p(['.....D', '.....#', '.>.b.#', '######']));
		expect(result?.moveCount).toBe(6);
	});

	it('solves the pickup-place-climb puzzle in 5 moves', () => {
		const result = solve(p(['...D', '...#', '>b.#', '####']));
		expect(result?.moveCount).toBe(5);
	});

	it('returns null for a boxed-in unsolvable puzzle', () => {
		const result = solve(p(['D#', '>#', '##']));
		expect(result).toBeNull();
	});

	it('returned move sequence actually wins when applied', () => {
		const puzzle = p(['...D', '...#', '>b.#', '####']);
		const result = solve(puzzle);
		expect(result).not.toBeNull();
		let s = initialState(puzzle);
		for (const move of result!.moves) {
			const next = applyMove(s, move);
			expect(next).not.toBeNull();
			s = next!;
		}
		expect(s.won).toBe(true);
		expect(s.moveCount).toBe(result!.moveCount);
	});

	it('respects maxStates and returns null if search exceeds it', () => {
		const result = solve(p(['.....D', '.....#', '.>.b.#', '######']), { maxStates: 1 });
		expect(result).toBeNull();
	});
});
