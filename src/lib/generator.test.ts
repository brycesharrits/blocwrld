import { describe, expect, it } from 'vitest';
import { parsePuzzle } from './puzzle';
import { solve } from './solver';
import { generate } from './generator';

describe('generator', () => {
	it('produces a solvable puzzle within the move range', () => {
		const result = generate({
			width: 10,
			height: 5,
			blocks: 1,
			minMoves: 5,
			maxMoves: 40,
			seed: 42,
		});
		expect(result).not.toBeNull();
		expect(result!.par).toBeGreaterThanOrEqual(5);
		expect(result!.par).toBeLessThanOrEqual(40);
		const puzzle = parsePuzzle(result!.json);
		expect(solve(puzzle)?.moveCount).toBe(result!.par);
	});

	it('is deterministic with a seed', () => {
		const a = generate({ width: 10, height: 5, blocks: 1, seed: 123 });
		const b = generate({ width: 10, height: 5, blocks: 1, seed: 123 });
		expect(a?.json.grid).toEqual(b?.json.grid);
		expect(a?.json.id).toEqual(b?.json.id);
	});

	it('populates author and par on the returned puzzle', () => {
		const result = generate({ width: 10, height: 5, blocks: 1, seed: 7 });
		expect(result?.json.author).toBe('generator');
		expect(result?.json.par).toBe(result?.par);
		expect(result?.json.id.startsWith('gen-')).toBe(true);
	});

	it('returns null when maxAttempts exhausted on impossible constraints', () => {
		const result = generate({
			width: 5,
			height: 3,
			blocks: 1,
			minMoves: 200,
			maxMoves: 500,
			maxAttempts: 50,
			seed: 1,
		});
		expect(result).toBeNull();
	});

	it('generates ten candidates without crashing', () => {
		for (let s = 100; s < 110; s++) {
			const result = generate({ width: 12, height: 6, blocks: 2, seed: s });
			if (result) {
				expect(result.par).toBeGreaterThanOrEqual(5);
				expect(result.json.grid.every((row) => row.length === 12)).toBe(true);
			}
		}
	});
});
