<script lang="ts">
	import { parsePuzzle } from './lib/puzzle';
	import { applyMove, initialState, type GameState, type Move } from './lib/engine';
	import { solve } from './lib/solver';
	import { referencePuzzles } from './puzzles';
	import GameBoard from './lib/GameBoard.svelte';

	let selectedId = $state(referencePuzzles[0].id);
	const selectedJson = $derived(
		referencePuzzles.find((p) => p.id === selectedId) ?? referencePuzzles[0],
	);
	const puzzle = $derived(parsePuzzle(selectedJson));
	const par = $derived(solve(puzzle)?.moveCount ?? null);

	let game: GameState = $state(initialState(parsePuzzle(referencePuzzles[0])));

	$effect(() => {
		selectedId;
		game = initialState(puzzle);
	});

	function doMove(move: Move) {
		const next = applyMove(game, move);
		if (next) game = next;
	}

	function reset() {
		game = initialState(puzzle);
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
		<label class="picker">
			<span class="picker-label">puzzle</span>
			<select bind:value={selectedId}>
				{#each referencePuzzles as p (p.id)}
					<option value={p.id}>
						{p.id}{p.notes ? ` — ${p.notes}` : ''}
					</option>
				{/each}
			</select>
		</label>
		<div class="stats">
			<span class="moves">moves: {game.moveCount}</span>
			<span class="par">par: {par ?? '?'}</span>
			{#if game.won}
				<span class="won">solved!</span>
			{/if}
		</div>
	</header>

	<GameBoard state={game} />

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
		max-width: 720px;
		margin: 0 auto;
		padding: 1.5rem 1rem;
		text-align: center;
	}

	header {
		margin-bottom: 1.25rem;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		align-items: center;
	}

	h1 {
		margin: 0;
		font-size: 2.25rem;
		font-weight: 600;
		letter-spacing: -0.03em;
		color: var(--text-h);
	}

	.picker {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-family: var(--mono);
		font-size: 0.85rem;
	}

	.picker-label {
		color: var(--text);
	}

	.picker select {
		font-family: var(--mono);
		font-size: 0.85rem;
		padding: 0.25rem 0.5rem;
		border: 1px solid var(--border);
		border-radius: 4px;
		background: var(--bg);
		color: var(--text-h);
		max-width: 480px;
	}

	.stats {
		display: flex;
		gap: 1rem;
		justify-content: center;
		align-items: baseline;
		font-family: var(--mono);
		font-size: 0.95rem;
	}

	.moves,
	.par {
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
