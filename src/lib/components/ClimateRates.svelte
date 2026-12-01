<script>
  import { flip } from "svelte/animate";
  import { fade } from "svelte/transition";
  import { siteBars, siteRate, fmt1, fmtInt } from "$lib/data.js";
  import { reducedMotion } from "$lib/scrolly.js";
  import ProvincePicker from "./ProvincePicker.svelte";
  import Tooltip from "./Tooltip.svelte";
  import Viz from "./Viz.svelte";

  let { data, province = $bindable() } = $props();
  const dur = reducedMotion() ? 0 : 450;

  let showAll = $state(false);
  const bars = $derived(data ? siteBars(data.profile, province) : []);
  const shown = $derived(showAll ? bars : bars.filter(b => b.climate));
  const others = $derived(bars.filter(b => !b.climate).length);
  const max = $derived(Math.max(1, ...shown.map(d => Math.max(d.row.rate_per_100k, d.ca.rate_per_100k))) * 1.12);
  const pct = v => `${(v / max) * 100}%`;

  const total = $derived(data ? siteRate(data.profile, province, "all") : null);
  const caTotal = $derived(data ? siteRate(data.profile, "Canada", "all") : null);
  const lung = $derived(bars.find(b => b.site === "lung"));
  const melanoma = $derived(bars.find(b => b.site === "melanoma"));
  const compare = b => {
    const r = b.row.rate_per_100k / b.ca.rate_per_100k;
    return r > 1.05 ? "higher than" : r < 0.95 ? "lower than" : "about the same as";
  };

  let tip = $state({ show: false, x: 0, y: 0, html: "" });
  const show = (e, d) => (tip = { show: true, x: e.clientX, y: e.clientY,
    html: `<strong>${d.label}</strong><br>${province}: ${fmt1(d.row.rate_per_100k)} per 100,000<br>Canada: ${fmt1(d.ca.rate_per_100k)}<br>${fmtInt(d.row.cases_per_year)} cases a year` });
  const hide = () => (tip = { ...tip, show: false });
</script>

<section class="chapter" id="your-rates">
  <div class="chapter-head"><span class="chapter-num">3</span><h2>Which cancers are linked to these exposures?</h2></div>
  <p>We focus on two cancers linked to these exposures: lung cancer (wildfire smoke and air pollution) and melanoma (sun and UV). Here are their rates in your selected province, measured in new cases per 100,000 people a year.</p>

  <figure class="wide">
    <ProvincePicker id="prov-b" label="Province or territory" bind:value={province} />

    {#if data && lung && melanoma}
      <p class="risk-summary" aria-live="polite">
        In <strong>{province}</strong>, the lung cancer rate is <strong class="climate-text">{compare(lung)}</strong> the Canadian rate
        ({fmtInt(lung.row.rate_per_100k)} vs {fmtInt(lung.ca.rate_per_100k)}), and the melanoma rate is <strong class="climate-text">{compare(melanoma)}</strong> the national rate
        ({fmt1(melanoma.row.rate_per_100k)} vs {fmt1(melanoma.ca.rate_per_100k)}).
      </p>

      <ul class="key">
        <li><span class="k-bar k-bar--climate"></span>Cancers linked to climate-related exposures</li>
        {#if showAll}<li><span class="k-bar k-bar--other"></span>Other cancers</li>{/if}
        <li><span class="k-line"></span>Canada’s rate for that cancer</li>
        <li><span class="k-bar k-bar--hatch"></span>Based on very few cases, so less reliable</li>
      </ul>
      <p class="key-note">If a bar reaches past its black line, that cancer is more common in this province than in Canada overall. Hover over a bar for exact numbers.</p>

      <div class="hbars" role="list" aria-label="Cancer rates by type in {province}">
        {#each shown as d (d.site)}
          <div class="hbar" class:climate={d.climate} role="listitem"
            animate:flip={{ duration: dur }} in:fade={{ duration: dur }}
            onpointermove={e => show(e, d)} onpointerleave={hide}>
            <span class="hbar-label">{d.label}</span>
            <span class="hbar-track">
              <span class="hbar-fill" class:hatch={d.row.incomplete} style:width={pct(d.row.rate_per_100k)}></span>
              <span class="hbar-tick" style:left={pct(d.ca.rate_per_100k)}></span>
            </span>
            <span class="hbar-value">{fmt1(d.row.rate_per_100k)}</span>
          </div>
        {/each}
      </div>

      <button class="toggle" onclick={() => (showAll = !showAll)} aria-expanded={showAll}>
        {showAll ? "Show only the climate-linked cancers" : `Compare with the other ${others} cancer types`}
      </button>

      <figcaption>New cases per 100,000 people, both sexes, all ages, average of {total?.years ?? "2019–2023"}{province === "Nova Scotia" ? " (Nova Scotia has no data after 2019)" : ""}. All cancers combined: {fmtInt(total.rate_per_100k)} (Canada {fmtInt(caTotal.rate_per_100k)}). Rates are not adjusted for age. Source: Statistics Canada, Table 13-10-0111-01.</figcaption>
    {:else}
      <p class="loading">Loading data…</p>
    {/if}
  </figure>

  <p><strong>Melanoma rates are higher in warmer regions.</strong> Its rates are highest in Prince Edward Island and Nova Scotia, the two warmest provinces, and lowest in the cold North (where there are very few cases). That fits with the idea that warmer weather may mean more time in the sun, but it is a pattern, not proof: skin type, age and habits like tanning matter too.</p>
  <p><strong>Lung cancer rates don’t follow the pattern of recent smoke exposure.</strong> They are highest in Quebec and Atlantic Canada, where more people smoke, and lower in the Prairies and the North, which had the highest fine particle levels in 2023. That isn’t surprising. Lung cancer can take decades to develop, so past smoking still matters. The Canadian wildfire study found about a 5% higher rate of lung cancer near fires: smaller than smoking’s effect, but smoke exposure is a growing concern as large fire seasons become more likely.</p>

  <p>Want to see it for someone like you? Pick your sex and age group below. The body shows where cancer is most often diagnosed in that group.</p>
  <figure class="wide">
    <Viz src="viz/body.html" fit
      title="Interactive: cancer rates by body part for a chosen province, sex and age group, shown on a body figure over the province’s warming stripes" />
    <figcaption>Rates are annual new cases per 100,000 people in the chosen group, averaged over the last five years of data. Hover over a body part or use the Tab key for details. Drag the year slider under the map to see how warm or cold each year was.</figcaption>
  </figure>
  <p class="pull">Age shapes where cancer shows up. Climate is changing what we are exposed to along the way.</p>
  <p class="bridge">That leaves a puzzle. Smoke and heat are rising, but some of the lowest lung cancer rates are in regions with the worst smoke in 2023. If climate matters, why don’t the rates show it? <a href="#bigger-picture">Part 4 zooms out to find out →</a></p>
</section>

<Tooltip {tip} />
