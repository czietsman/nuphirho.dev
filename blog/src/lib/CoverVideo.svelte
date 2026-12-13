<script lang="ts">
	import { youtubeEmbedUrl, youtubeWatchUrl } from './video.js';

	let { id, title, poster }: { id: string; title: string; poster?: string } = $props();

	// The prerendered page, and any browser without JavaScript, gets a plain
	// link to YouTube. Once the page is interactive the link becomes a button
	// that swaps in the player. Nothing from YouTube loads before the click.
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
{:else if poster}
	<div class="video-cover">
		{#if interactive}
			<button type="button" class="video-poster" aria-label="Play the video" onclick={() => (playing = true)}>
				<img src={poster} alt="" />
				<span class="video-play" aria-hidden="true"></span>
			</button>
		{:else}
			<a class="video-poster" href={youtubeWatchUrl(id)} target="_blank" rel="noopener noreferrer" aria-label="Play the video">
				<img src={poster} alt="" />
				<span class="video-play" aria-hidden="true"></span>
			</a>
		{/if}
	</div>
{:else}
	<p class="video-link">
		<a href={youtubeWatchUrl(id)} target="_blank" rel="noopener noreferrer">Watch the video: {title}</a>
	</p>
{/if}
