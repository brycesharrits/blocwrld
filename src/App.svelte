<script lang="ts">
	import { parsePuzzle } from './lib/puzzle';
	import { applyMove, initialState, type GameState, type Move } from './lib/engine';
	import GameBoard from './lib/GameBoard.svelte';

	const puzzle = parsePuzzle({
		id: 'demo-1',
		grid: ['.....D', '.....#', '.>.b.#', '######'],
		notes: 'warm-up: climb a block and step up to the door',
	});

	let state = $state<GameState>(initialState(puzzle));

	function doMove(move: Move) {
		const next = applyMove(state, move);
		if (next) state = next;
	}

	function reset() {
		state = initialState(puzzle);
	}

	function onKeyDown(event: KeyboardEvent) {
		if (event.metaKey || event.ctrlKey || event.altKey) return;
		switch (event.key) {
			case 'ArrowLeft':
			case 'a':
			case 'A':
				event.preventDefault();
				doMove('left');
				break;
			case 'ArrowRight':
			case 'd':
			case 'D':
				event.preventDefault();
				doMove('right');
				break;
			case ' ':
			case 'ArrowUp':
			case 'w':
			case 'W':
				event.preventDefault();
				doMove('action');
				break;
			case 'r':
			case 'R':
				event.preventDefault();
				reset();
				break;
		}
	}

	$effect(() => {
		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	});
</script>

<main>
	<header>
		<h1>blocwrld</h1>
		<div class="stats">
			<span class="moves">moves: {state.moveCount}</span>
			{#if state.won}
				<span class="won">solved!</span>
			{/if}
		</div>
	</header>

	<GameBoard {state} />

	<div class="controls">
		<button type="button" aria-label="left" onclick={() => doMove('left')}>◀</button>
		<button type="button" aria-label="action" onclick={() => doMove('action')}>●</button>
		<button type="button" aria-label="right" onclick={() => doMove('right')}>▶</button>
	</div>

	<div class="footer">
		<button type="button" class="reset" onclick={reset}>reset</button>
		<p class="hint">← → to move · space to pick up / put down · R to reset</p>
	</div>
</main>

<style>
	main {
		max-width: 640px;
		margin: 0 auto;
		padding: 1.5rem 1rem;
		text-align: center;
	}

	header {
		margin-bottom: 1.25rem;
	}

	h1 {
		margin: 0;
		font-size: 2.25rem;
		font-weight: 600;
		letter-spacing: -0.03em;
		color: var(--text-h);
	}

	.stats {
		display: flex;
		gap: 1rem;
		justify-content: center;
		align-items: baseline;
		margin-top: 0.5rem;
		font-family: var(--mono);
		font-size: 0.95rem;
	}

	.moves {
		color: var(--text);
	}

	.won {
		color: #10b981;
		font-weight: 600;
	}

	.controls {
		display: flex;
		gap: 0.5rem;
		justify-content: center;
		margin-top: 1.25rem;
	}

	.controls button {
		width: 72px;
		height: 72px;
		font-size: 1.5rem;
		border: 1px solid var(--border);
		border-radius: 10px;
		background: var(--bg);
		color: var(--text-h);
		cursor: pointer;
		touch-action: manipulation;
		transition: background-color 0.1s;
	}

	.controls button:hover {
		background: var(--code-bg);
	}

	.controls button:active {
		background: var(--border);
	}

	.footer {
		margin-top: 1.25rem;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
	}

	.reset {
		padding: 0.5rem 1.25rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--bg);
		color: var(--text-h);
		cursor: pointer;
		font-size: 0.875rem;
	}

	.hint {
		font-size: 0.8rem;
		color: var(--text);
		font-family: var(--mono);
	}

	@media (max-width: 600px) {
		.hint {
			display: none;
		}
	}
</style>
