<script lang="ts">
	/**
	 * Playlist player for the studio's sample tracks.
	 *
	 * One `<audio>` element is shared by the whole list rather than one per
	 * track: it makes "starting a track stops the last one" free, and it means
	 * the browser only ever has a single file open no matter how many samples
	 * get added here.
	 *
	 * The native controls are hidden because they drag their own chrome into a
	 * page that doesn't look anything like them — but the element is still a
	 * real `<audio>`, so OS media keys and the lock-screen transport work.
	 */
	import { tick } from 'svelte';
	import type { SampleTrack } from '$lib/data/studio';

	interface Props {
		tracks: SampleTrack[];
	}

	let { tracks }: Props = $props();

	let audio = $state<HTMLAudioElement | null>(null);

	/** Which track is loaded into the element. Starts on the first one, paused. */
	let index = $state(0);
	let paused = $state(true);
	let currentTime = $state(0);
	let duration = $state(0);
	/** Set while the file is being fetched, so the button can say so. */
	let loading = $state(false);

	const track = $derived(tracks[index]);

	const clock = (seconds: number) => {
		if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
		const whole = Math.floor(seconds);
		return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
	};

	/**
	 * Plays `next`, or toggles if it's already the loaded track.
	 *
	 * Changing `index` swaps the element's `src`, which the browser only picks
	 * up once Svelte has flushed the DOM — hence the `tick()` before `play()`.
	 * `play()` rejects if the browser blocks it or the fetch fails, and an
	 * unhandled rejection there would surface as a console error, so it's
	 * caught and folded back into the paused state.
	 */
	const playTrack = async (next: number) => {
		if (next === index) {
			togglePlay();
			return;
		}
		index = next;
		currentTime = 0;
		duration = 0;
		loading = true;
		await tick();
		try {
			await audio?.play();
		} catch {
			paused = true;
			loading = false;
		}
	};

	const togglePlay = async () => {
		if (!audio) return;
		if (audio.paused) {
			loading = audio.readyState < 3;
			try {
				await audio.play();
			} catch {
				paused = true;
				loading = false;
			}
		} else {
			audio.pause();
		}
	};

	/** Walks to the next track at the end of one, and stops after the last. */
	const onEnded = () => {
		if (index < tracks.length - 1) playTrack(index + 1);
		else currentTime = 0;
	};

	const onSeek = (event: Event) => {
		if (!audio) return;
		audio.currentTime = Number((event.currentTarget as HTMLInputElement).value);
	};

	// Progress fill for the scrubber, which is drawn as a gradient because a
	// range input's "played" side can't be styled directly in every browser.
	const progress = $derived(duration > 0 ? (currentTime / duration) * 100 : 0);
</script>

<div class="player">
	<audio
		bind:this={audio}
		bind:paused
		bind:currentTime
		bind:duration
		src={track.src}
		preload="metadata"
		onended={onEnded}
		onplaying={() => (loading = false)}
		onwaiting={() => (loading = true)}
		oncanplay={() => (loading = false)}
	></audio>

	<!-- Now playing / transport -->
	<div class="now-playing">
		<button
			class="transport"
			onclick={togglePlay}
			aria-label={paused ? `Play ${track.title}` : `Pause ${track.title}`}
		>
			{#if loading && !paused}
				<span class="transport-glyph">&hellip;</span>
			{:else if paused}
				<span class="transport-glyph">&#9654;</span>
			{:else}
				<span class="transport-glyph pause">&#10073;&#10073;</span>
			{/if}
		</button>

		<div class="now-playing-body">
			<div class="now-playing-label">{paused ? 'Cued up' : 'Now playing'}</div>
			<div class="now-playing-title">{track.title}</div>
			<p class="now-playing-blurb">{track.blurb}</p>

			<div class="scrubber-row">
				<span class="time">{clock(currentTime)}</span>
				<input
					class="scrubber"
					type="range"
					min="0"
					max={duration || 1}
					step="0.1"
					value={currentTime}
					oninput={onSeek}
					style={`--progress: ${progress}%`}
					aria-label={`Seek within ${track.title}`}
				/>
				<span class="time">{duration ? clock(duration) : track.duration}</span>
			</div>
		</div>
	</div>

	<!-- Track list -->
	<ol class="tracklist">
		{#each tracks as item, i (item.src)}
			<li>
				<button
					class="track"
					class:active={i === index}
					onclick={() => playTrack(i)}
					aria-current={i === index ? 'true' : undefined}
				>
					<span class="track-number">{String(i + 1).padStart(2, '0')}</span>
					<span class="track-state" aria-hidden="true">
						{#if i === index && !paused}
							<span class="bars"><i></i><i></i><i></i></span>
						{:else}
							&#9654;
						{/if}
					</span>
					<span class="track-title">{item.title}</span>
					<span class="track-duration">{item.duration}</span>
				</button>
			</li>
		{/each}
	</ol>
</div>

<style>
	.player {
		max-width: 900px;
		margin: 0 auto;
	}

	/* Now playing */
	.now-playing {
		display: flex;
		align-items: stretch;
		gap: 1.5rem;
		background: var(--studio-gray, #2a2a2a);
		border: 4px solid var(--studio-yellow, #ffed00);
		box-shadow: 10px 10px 0 var(--studio-black, #0a0a0a);
		padding: 2rem;
	}

	.transport {
		flex-shrink: 0;
		align-self: center;
		width: 5.5rem;
		height: 5.5rem;
		display: flex;
		align-items: center;
		justify-content: center;
		background: var(--studio-red, #ff0040);
		color: var(--studio-white, #fff);
		border: 4px solid var(--studio-white, #fff);
		box-shadow: 5px 5px 0 var(--studio-black, #0a0a0a);
		cursor: pointer;
		transition:
			transform 0.15s ease,
			box-shadow 0.15s ease;
	}

	.transport:hover,
	.transport:focus-visible {
		transform: translate(-2px, -2px);
		box-shadow: 7px 7px 0 var(--studio-black, #0a0a0a);
		outline: none;
	}

	.transport-glyph {
		font-size: 2rem;
		line-height: 1;
		/* The play triangle sits visually left of center inside a square. */
		margin-left: 0.2rem;
	}

	.transport-glyph.pause {
		font-size: 1.6rem;
		letter-spacing: 0.1rem;
		margin-left: 0;
	}

	.now-playing-body {
		min-width: 0;
		flex: 1;
	}

	.now-playing-label {
		font-family: var(--font-condensed, sans-serif);
		font-size: 1rem;
		font-weight: 700;
		letter-spacing: 3px;
		text-transform: uppercase;
		color: var(--studio-yellow, #ffed00);
	}

	.now-playing-title {
		font-family: var(--font-display, sans-serif);
		font-size: clamp(2rem, 5vw, 3rem);
		line-height: 1.05;
		color: var(--studio-white, #fff);
		text-shadow: 3px 3px 0 var(--studio-red, #ff0040);
	}

	.now-playing-blurb {
		margin: 0.5rem 0 1.25rem;
		color: var(--studio-white, #fff);
		line-height: 1.5;
	}

	/* Scrubber */
	.scrubber-row {
		display: flex;
		align-items: center;
		gap: 0.85rem;
	}

	.time {
		font-family: var(--font-condensed, sans-serif);
		font-size: 1.05rem;
		font-weight: 700;
		letter-spacing: 1px;
		color: var(--studio-yellow, #ffed00);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	/*
	 * Hand-built track so it matches the rest of the page. The played portion is
	 * a hard-stop gradient driven by the --progress custom property, since the
	 * "lower fill" pseudo-element only exists in some engines.
	 */
	.scrubber {
		flex: 1;
		min-width: 0;
		appearance: none;
		-webkit-appearance: none;
		height: 1.25rem;
		padding: 0;
		background: linear-gradient(
			to right,
			var(--studio-red, #ff0040) var(--progress, 0%),
			var(--studio-dark-gray, #1a1a1a) var(--progress, 0%)
		);
		border: 3px solid var(--studio-white, #fff);
		cursor: pointer;
	}

	.scrubber::-webkit-slider-thumb {
		appearance: none;
		-webkit-appearance: none;
		width: 1rem;
		height: 1.6rem;
		margin-top: -0.2rem;
		background: var(--studio-yellow, #ffed00);
		border: 3px solid var(--studio-black, #0a0a0a);
		cursor: grab;
	}

	.scrubber::-moz-range-thumb {
		width: 1rem;
		height: 1.6rem;
		border-radius: 0;
		background: var(--studio-yellow, #ffed00);
		border: 3px solid var(--studio-black, #0a0a0a);
		cursor: grab;
	}

	.scrubber:focus-visible {
		outline: 3px solid var(--studio-yellow, #ffed00);
		outline-offset: 3px;
	}

	/* Track list */
	.tracklist {
		list-style: none;
		margin: 2.5rem 0 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.track {
		width: 100%;
		display: grid;
		grid-template-columns: auto 1.5rem 1fr auto;
		align-items: center;
		gap: 1rem;
		padding: 1rem 1.25rem;
		background: var(--studio-dark-gray, #1a1a1a);
		border: 3px solid var(--studio-white, #fff);
		box-shadow: 5px 5px 0 var(--studio-black, #0a0a0a);
		color: var(--studio-white, #fff);
		text-align: left;
		cursor: pointer;
		transition:
			transform 0.15s ease,
			box-shadow 0.15s ease,
			background 0.15s ease;
	}

	.track:hover,
	.track:focus-visible {
		transform: translate(-3px, -3px);
		box-shadow: 8px 8px 0 var(--studio-red, #ff0040);
		outline: none;
	}

	.track.active {
		background: var(--studio-gray, #2a2a2a);
		border-color: var(--studio-yellow, #ffed00);
		box-shadow: 5px 5px 0 var(--studio-red, #ff0040);
	}

	.track-number {
		font-family: var(--font-display, sans-serif);
		font-size: 1.5rem;
		line-height: 1;
		color: var(--studio-light-gray, #666);
	}

	.track.active .track-number {
		color: var(--studio-yellow, #ffed00);
	}

	.track-state {
		color: var(--studio-red, #ff0040);
		font-size: 0.9rem;
		line-height: 1;
	}

	.track-title {
		font-family: var(--font-condensed, sans-serif);
		font-size: 1.4rem;
		font-weight: 700;
		letter-spacing: 1px;
		text-transform: uppercase;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.track-duration {
		font-family: var(--font-condensed, sans-serif);
		font-weight: 700;
		letter-spacing: 1px;
		color: var(--studio-light-gray, #666);
		font-variant-numeric: tabular-nums;
	}

	.track.active .track-duration {
		color: var(--studio-white, #fff);
	}

	/* Three dancing bars on whatever is currently playing. */
	.bars {
		display: flex;
		align-items: flex-end;
		gap: 2px;
		height: 1rem;
	}

	.bars i {
		display: block;
		width: 3px;
		height: 100%;
		background: var(--studio-yellow, #ffed00);
		transform-origin: bottom;
		animation: bar 0.9s ease-in-out infinite;
	}

	.bars i:nth-child(2) {
		animation-delay: 0.15s;
	}

	.bars i:nth-child(3) {
		animation-delay: 0.3s;
	}

	@keyframes bar {
		0%,
		100% {
			transform: scaleY(0.35);
		}
		50% {
			transform: scaleY(1);
		}
	}

	@media (max-width: 640px) {
		.now-playing {
			flex-direction: column;
			gap: 1.25rem;
			padding: 1.5rem;
		}

		.transport {
			align-self: flex-start;
			width: 4.5rem;
			height: 4.5rem;
		}

		.track {
			/* The blurb column is the one that can go; the times stay. */
			grid-template-columns: auto 1.25rem 1fr auto;
			gap: 0.75rem;
			padding: 0.85rem 1rem;
		}

		.track-title {
			font-size: 1.15rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.track,
		.transport {
			transition: none;
		}

		.track:hover,
		.track:focus-visible,
		.transport:hover,
		.transport:focus-visible {
			transform: none;
		}

		.bars i {
			animation: none;
			transform: scaleY(0.7);
		}
	}
</style>
