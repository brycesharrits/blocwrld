import { describe, expect, it } from 'vitest';
import { parsePuzzle } from '../lib/puzzle';
import { solve } from '../lib/solver';
import { referencePuzzles } from './index';

describe('reference puzzles', () => {
	for (const json of referencePuzzles) {
		it(`${json.id} parses and is solvable`, () => {
			const puzzle = parsePuzzle(json);
			const result = solve(puzzle);
			expect(result, `${json.id} should be solvable`).not.toBeNull();
			console.log(`${json.id}: par ${result?.moveCount}`);
		});
	}
});
