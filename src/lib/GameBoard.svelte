<script lang="ts">
	import type { GameState } from './engine';

	let { state }: { state: GameState } = $props();

	let canvas: HTMLCanvasElement | undefined;
	const cellSize = 48;

	function draw() {
		if (!canvas) return;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		const w = state.cells[0].length;
		const h = state.cells.length;
		const dpr = window.devicePixelRatio || 1;

		canvas.width = w * cellSize * dpr;
		canvas.height = h * cellSize * dpr;
		canvas.style.width = `${w * cellSize}px`;
		canvas.style.height = `${h * cellSize}px`;

		ctx.scale(dpr, dpr);

		ctx.fillStyle = '#f8fafc';
		ctx.fillRect(0, 0, w * cellSize, h * cellSize);

		ctx.strokeStyle = '#e2e8f0';
		ctx.lineWidth = 1;
		for (let x = 0; x <= w; x++) {
			ctx.beginPath();
			ctx.moveTo(x * cellSize + 0.5, 0);
			ctx.lineTo(x * cellSize + 0.5, h * cellSize);
			ctx.stroke();
		}
		for (let y = 0; y <= h; y++) {
			ctx.beginPath();
			ctx.moveTo(0, y * cellSize + 0.5);
			ctx.lineTo(w * cellSize, y * cellSize + 0.5);
			ctx.stroke();
		}

		for (let y = 0; y < h; y++) {
			for (let x = 0; x < w; x++) {
				drawCell(ctx, x, y, state.cells[y][x]);
			}
		}

		drawPlayer(ctx, state.player.x, state.player.y, state.player.facing);

		if (state.player.carrying) {
			drawBlock(ctx, state.player.x, state.player.y - 1);
		}
	}

	function drawCell(ctx: CanvasRenderingContext2D, x: number, y: number, cell: GameState['cells'][number][number]) {
		if (cell === 'wall') {
			ctx.fillStyle = '#334155';
			ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
		} else if (cell === 'block') {
			drawBlock(ctx, x, y);
		} else if (cell === 'door') {
			const px = x * cellSize;
			const py = y * cellSize;
			ctx.fillStyle = '#065f46';
			ctx.fillRect(px + 8, py + 4, cellSize - 16, cellSize - 4);
			ctx.fillStyle = '#10b981';
			ctx.fillRect(px + 10, py + 6, cellSize - 20, cellSize - 6);
			ctx.fillStyle = '#065f46';
			ctx.beginPath();
			ctx.arc(px + cellSize - 14, py + cellSize / 2, 2, 0, Math.PI * 2);
			ctx.fill();
		}
	}

	function drawBlock(ctx: CanvasRenderingContext2D, x: number, y: number) {
		const px = x * cellSize;
		const py = y * cellSize;
		ctx.fillStyle = '#f59e0b';
		ctx.fillRect(px + 4, py + 4, cellSize - 8, cellSize - 8);
		ctx.strokeStyle = '#b45309';
		ctx.lineWidth = 2;
		ctx.strokeRect(px + 5, py + 5, cellSize - 10, cellSize - 10);
	}

	function drawPlayer(ctx: CanvasRenderingContext2D, x: number, y: number, facing: 'left' | 'right') {
		const px = x * cellSize;
		const py = y * cellSize;
		const cx = px + cellSize / 2;

		ctx.fillStyle = '#1e40af';
		ctx.fillRect(px + cellSize * 0.28, py + cellSize * 0.4, cellSize * 0.44, cellSize * 0.55);

		ctx.beginPath();
		ctx.arc(cx, py + cellSize * 0.3, cellSize * 0.18, 0, Math.PI * 2);
		ctx.fill();

		const eyeOffset = facing === 'right' ? cellSize * 0.07 : -cellSize * 0.07;
		ctx.fillStyle = 'white';
		ctx.beginPath();
		ctx.arc(cx + eyeOffset, py + cellSize * 0.27, cellSize * 0.04, 0, Math.PI * 2);
		ctx.fill();
	}

	$effect(() => {
		state;
		draw();
	});
</script>

<canvas bind:this={canvas}></canvas>

<style>
	canvas {
		display: block;
		margin: 0 auto;
		border: 2px solid #334155;
		border-radius: 6px;
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
		max-width: 100%;
		height: auto;
	}
</style>
