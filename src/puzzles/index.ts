import type { PuzzleJson } from '../lib/puzzle';

const modules = import.meta.glob<{ default: PuzzleJson }>('./reference/*.json', { eager: true });

export const referencePuzzles: PuzzleJson[] = Object.values(modules)
	.map((m) => m.default)
	.sort((a, b) => a.id.localeCompare(b.id));
