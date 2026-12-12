import { applyMove, initialState, stateKey, type GameState, type Move } from './engine';
import type { Puzzle } from './puzzle';

const ALL_MOVES: readonly Move[] = ['left', 'right', 'action'];

export interface SolveResult {
	moves: Move[];
	moveCount: number;
}

export interface SolveOptions {
	maxStates?: number;
}

export function solve(puzzle: Puzzle, options: SolveOptions = {}): SolveResult | null {
	const { maxStates = 500_000 } = options;
	const start = initialState(puzzle);
	const startKey = stateKey(start);
	if (start.won) return { moves: [], moveCount: 0 };

	const visited = new Set<string>([startKey]);
	const parents = new Map<string, { prev: string; move: Move }>();
	const queue: { state: GameState; key: string }[] = [{ state: start, key: startKey }];
	let head = 0;

	while (head < queue.length) {
		const { state, key } = queue[head++];
		for (const move of ALL_MOVES) {
			const next = applyMove(state, move);
			if (!next) continue;
			const nextKey = stateKey(next);
			if (visited.has(nextKey)) continue;
			visited.add(nextKey);
			parents.set(nextKey, { prev: key, move });
			if (next.won) return reconstruct(startKey, nextKey, parents);
			if (visited.size > maxStates) return null;
			queue.push({ state: next, key: nextKey });
		}
	}

	return null;
}

function reconstruct(
	startKey: string,
	endKey: string,
	parents: Map<string, { prev: string; move: Move }>,
): SolveResult {
	const moves: Move[] = [];
	let k = endKey;
	while (k !== startKey) {
		const entry = parents.get(k);
		if (!entry) break;
		moves.unshift(entry.move);
		k = entry.prev;
	}
	return { moves, moveCount: moves.length };
}
