<script lang="ts">
	import { youtubeEmbedUrl, youtubeWatchUrl } from './video.js';

	let { id, title, poster }: { id: string; title: string; poster?: string } = $props();

	// The prerendered page, and any browser without JavaScript, gets a plain
	// link to YouTube. Once the page is interactive the link becomes a button
	// that swaps in the player. Nothing from YouTube loads before the click.
	// Without a cover image the poster is a plain panel showing the title.
	let interactive = $state(false);
	let playing = $state(false);
	let frame = $state<HTMLIFrameElement>();

	$effect(() => {
		interactive = true;
	});

	$effect(() => {
		if (playing) frame?.focus();
	});
</script>

{#if playing}
	<div class="video-cover">
		<iframe
			bind:this={frame}
			class="video-frame"
			src={youtubeEmbedUrl(id)}
			{title}
			allow="autoplay; encrypted-media; picture-in-picture"
			referrerpolicy="strict-origin-when-cross-origin"
			loading="lazy"
			allowfullscreen
		></iframe>
	</div>
{:else}
	<div class="video-cover">
		{#if interactive}
			<button
				type="button"
				class="video-poster"
				class:video-panel={!poster}
				aria-label="Play the video"
				onclick={() => (playing = true)}
			>
				{#if poster}
					<img src={poster} alt="" />
				{:else}
					<span class="video-panel-title">{title}</span>
				{/if}
				<span class="video-play" aria-hidden="true"></span>
			</button>
		{:else}
			<a
				class="video-poster"
				class:video-panel={!poster}
				href={youtubeWatchUrl(id)}
				target="_blank"
				rel="noopener noreferrer"
				aria-label="Play the video"
			>
				{#if poster}
					<img src={poster} alt="" />
				{:else}
					<span class="video-panel-title">{title}</span>
				{/if}
				<span class="video-play" aria-hidden="true"></span>
			</a>
		{/if}
	</div>
{/if}
