<script>
	import favicon from '#lib/assets/favicon.svg';
	import '#lib/fonts.css';
	import '#lib/app.css';
	import '#lib/story.css';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{@render children()}
