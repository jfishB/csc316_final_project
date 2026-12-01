<script>
	import { onMount } from 'svelte';
	import { loadAll } from '#lib/data.js';
	import Header from '#lib/components/Header.svelte';
	import Hero from '#lib/components/Hero.svelte';
	import Survey from '#lib/components/Survey.svelte';
	import RiskReveal from '#lib/components/RiskReveal.svelte';
	import ClimateCheck from '#lib/components/ClimateCheck.svelte';
	import ClimateRates from '#lib/components/ClimateRates.svelte';
	import BiggerPicture from '#lib/components/BiggerPicture.svelte';
	import Message from '#lib/components/Message.svelte';
	import Methods from '#lib/components/Methods.svelte';

	// $state.raw: the data is large and never mutated, so skip deep proxies
	let data = $state.raw(null);
	let error = $state(null);
	// One province shared by Parts 2 and 3
	let province = $state('Ontario');

	onMount(async () => {
		try {
			data = await loadAll();
		} catch (err) {
			console.error(err);
			error = err;
		}
	});
</script>

<svelte:head>
	<title>Is a warming Canada making us sick?</title>
</svelte:head>

<Header />

<main id="top">
	<Hero rows={data?.canada} />
	{#if error}
		<p class="map-error data-error">The data couldn’t be loaded. Run <code>npm run dev</code> and open the address it prints.</p>
	{/if}
	<Survey />
	<RiskReveal />
	{#if data}
		<ClimateCheck {data} pmRegion={data.pmRegion} burned={data.burned} bind:province />
	{/if}
	<ClimateRates {data} bind:province />
	<BiggerPicture {data} {province} />
	<Message {data} {province} />
	<Methods />
</main>

<footer>
	<p>Polyna German, Amal Nouman Irshad, and Jeevesh Balendra. Made for CSC316, fall 2026. Built with Svelte and D3.</p>
</footer>
