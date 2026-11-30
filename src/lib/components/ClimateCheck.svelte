<script>
  import * as d3 from "d3";
  import { REGIONS, PM_OF, warmingByRegion, smokeRatio, fmt1, signed, fmtHa } from "#lib/data.js";
  import ProvincePicker from "./ProvincePicker.svelte";
  import Tooltip from "./Tooltip.svelte";

  let { data, province = $bindable() } = $props();

  // Short names so two ranked charts fit side by side
  const NAME = { "Newfoundland and Labrador": "Nfld. & Lab.", "Prince Edward Island": "P.E.I.", "Nova Scotia": "Nova Scotia",
    "New Brunswick": "New Brunswick", "Quebec": "Quebec", "Ontario": "Ontario", "Manitoba": "Manitoba", "Saskatchewan": "Saskatchewan",
    "Alberta": "Alberta", "British Columbia": "B.C.", "Yukon": "Yukon", "Northwest Territories": "N.W.T.", "Nunavut": "Nunavut" };
  const ordinal = n => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
  const pct = (v, max) => `${Math.max(0, (v / max) * 100)}%`;

  const warming = $derived(data ? warmingByRegion(data.py) : null);
  // Loaded from pm25_by_region.csv and area_burned_by_province.csv (null until the data arrives)
  const pmRegion = $derived(data?.pmRegion ?? null);
  const burned = $derived(data?.burned ?? null);

  // Panel 1: smoke, usual (2009–2022 average) vs 2023, one row per air-quality region
  const smoke = $derived(pmRegion ? Object.entries(pmRegion).filter(([k]) => k !== "Canada")
    .map(([name, v]) => ({ name, usual: d3.mean(v.base), y2023: v.y2023 }))
    .map(d => ({ ...d, ratio: d.y2023 / d.usual }))
    .sort((a, b) => b.ratio - a.ratio) : []);
  const smokeCanada = $derived(pmRegion ? { name: "Canada", usual: d3.mean(pmRegion.Canada.base), y2023: pmRegion.Canada.y2023 } : null);
  const smokeMax = $derived(smoke.length ? d3.max(smoke, d => Math.max(d.usual, d.y2023)) * 1.06 : 1);
  const myRegion = $derived(PM_OF[province]);
  const ratio = $derived(smokeRatio(pmRegion, province));
  const smokeRank = $derived(smoke.findIndex(d => d.name === myRegion) + 1);

  // Panel 2: warming, ranked
  const warmRows = $derived(warming ? REGIONS.map(name => ({ name, v: warming[name] })).sort((a, b) => b.v - a.v) : []);
  const warmMax = $derived(warmRows.length ? warmRows[0].v * 1.05 : 1);
  const warmRank = $derived(warmRows.findIndex(d => d.name === province) + 1);

  // Panel 3: forest burned, ranked (Nunavut has no data and goes last)
  const fireRows = $derived(burned ? REGIONS.map(name => ({ name, v: burned[name] })).sort((a, b) => (b.v ?? -1) - (a.v ?? -1)) : []);
  const fireMax = $derived(fireRows.length ? d3.max(fireRows, d => d.v) * 1.05 : 1);
  const fireCount = $derived(fireRows.filter(d => d.v != null).length);
  const fireRank = $derived(burned?.[province] == null ? null : fireRows.findIndex(d => d.name === province) + 1);

  const smokePhrase = $derived(
    ratio >= 1.5 ? `${fmt1(ratio)} times its usual level`
      : ratio >= 1.1 ? `${Math.round((ratio - 1) * 100)}% above its usual level`
      : ratio > 0.9 ? "close to its usual level"
      : "below its usual level"
  );

  let tip = $state({ show: false, x: 0, y: 0, html: "" });
  const show = (e, html) => (tip = { show: true, x: e.clientX, y: e.clientY, html });
  const hide = () => (tip = { ...tip, show: false });
  // Picking an air-quality region selects its first province
  const pickRegion = r => { if (PM_OF[province] !== r) province = REGIONS.find(p => PM_OF[p] === r); };
  const onKey = (e, fn) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(); } };
</script>

<section class="chapter" id="your-risks">
  <div class="chapter-head"><span class="chapter-num">2</span><h2>How exposed is your province?</h2></div>
  <p>Pick a province or territory to see the three climate-linked exposures we could measure: wildfire smoke in the air, forest burned, and how much it has warmed. Your province is in orange. Click any row to switch to it.</p>

  <figure class="wide">
    <ProvincePicker id="prov-a" bind:value={province} />

    {#if data}
      <p class="risk-summary" aria-live="polite">
        In 2023, smoke in the air in <strong>{province}</strong> was <strong class="climate-text">{smokePhrase}</strong>.
        It has warmed {signed(warming[province])} °C, the {ordinal(warmRank)} most of 13{#if fireRank}, and it had the {ordinal(fireRank)} most forest burned{/if}.
      </p>

      <div class="ex-grid">
        <!-- Panel 1: smoke before vs 2023 -->
        <div class="ex-panel ex-panel--smoke">
          <p class="ex-kicker">1 · Wildfire smoke</p>
          <p class="ex-num">{fmt1(ratio)}×</p>
          <p class="ex-sub">usual smoke in 2023 for {myRegion} · {ordinal(smokeRank)} biggest jump of {smoke.length} regions</p>
          <ul class="key">
            <li><span class="k-ring"></span>Usual level, 2009–2022 average</li>
            <li><span class="k-dot k-dot--climate"></span>2023</li>
          </ul>
          <div class="db-rows" role="list" aria-label="Fine particle (PM2.5) levels by region, usual vs 2023">
            {#each [...smoke, smokeCanada] as d (d.name)}
              {@const mine = d.name === myRegion}
              <div class="db-row" class:mine class:canada={d.name === "Canada"} role="listitem"
                tabindex={d.name === "Canada" ? -1 : 0}
                onclick={() => d.name !== "Canada" && pickRegion(d.name)}
                onkeydown={e => d.name !== "Canada" && onKey(e, () => pickRegion(d.name))}
                onpointermove={e => show(e, `<strong>${d.name}</strong><br>Usual (2009–2022): ${fmt1(d.usual)} µg/m³<br>2023: ${fmt1(d.y2023)} µg/m³ (${fmt1(d.y2023 / d.usual)}×)`)}
                onpointerleave={hide}>
                <span class="db-label">{d.name}</span>
                <span class="db-track">
                  <span class="db-link" style:left={pct(Math.min(d.usual, d.y2023), smokeMax)} style:width={pct(Math.abs(d.y2023 - d.usual), smokeMax)}></span>
                  <span class="db-usual" style:left={pct(d.usual, smokeMax)}></span>
                  <span class="db-2023" style:left={pct(d.y2023, smokeMax)}></span>
                </span>
                <span class="db-value">{fmt1(d.y2023 / d.usual)}×</span>
              </div>
            {/each}
          </div>
          <p class="ex-axis">PM2.5, µg/m³ (0 to {Math.round(smokeMax)}) · further right means more smoke</p>
        </div>

        <!-- Panel 2: warming, ranked -->
        <div class="ex-panel">
          <p class="ex-kicker">2 · Warming</p>
          <p class="ex-num">{signed(warming[province])} °C</p>
          <p class="ex-sub">since 1950–1979 · {ordinal(warmRank)} of 13 · Canadian average {signed(warming.Canada)} °C</p>
          <div class="rk-rows" role="list" aria-label="Warming by province and territory, ranked">
            {#each warmRows as d (d.name)}
              <div class="rk-row" class:mine={d.name === province} role="listitem" tabindex="0"
                onclick={() => (province = d.name)} onkeydown={e => onKey(e, () => (province = d.name))}
                onpointermove={e => show(e, `<strong>${d.name}</strong><br>Warmed ${signed(d.v)} °C since 1950–1979`)}
                onpointerleave={hide}>
                <span class="rk-label">{NAME[d.name]}</span>
                <span class="rk-track">
                  <span class="rk-bar" style:width={pct(d.v, warmMax)}></span>
                  <span class="rk-avg" style:left={pct(warming.Canada, warmMax)}></span>
                </span>
                <span class="rk-value">{signed(d.v)}°</span>
              </div>
            {/each}
          </div>
          <ul class="key"><li><span class="k-line"></span>Canadian average</li></ul>
        </div>

        <!-- Panel 3: forest burned, ranked -->
        <div class="ex-panel">
          <p class="ex-kicker">3 · Wildfires</p>
          <p class="ex-num">{burned[province] == null ? "No data" : fmtHa(burned[province])}</p>
          <p class="ex-sub">of forest burned in 2023, Canada’s record fire season{#if fireRank} · {ordinal(fireRank)} of {fireCount}{/if}</p>
          <div class="rk-rows" role="list" aria-label="Hectares burned in 2023 by province and territory, ranked">
            {#each fireRows as d (d.name)}
              <div class="rk-row" class:mine={d.name === province} role="listitem" tabindex="0"
                onclick={() => (province = d.name)} onkeydown={e => onKey(e, () => (province = d.name))}
                onpointermove={e => show(e, `<strong>${d.name}</strong><br>${d.v == null ? "No data" : `${d3.format(",")(d.v)} hectares burned in 2023`}`)}
                onpointerleave={hide}>
                <span class="rk-label">{NAME[d.name]}</span>
                <span class="rk-track">
                  {#if d.v != null}<span class="rk-bar" style:width={pct(d.v, fireMax)}></span>{/if}
                </span>
                <span class="rk-value">{d.v == null ? "n/a" : fmtHa(d.v)}</span>
              </div>
            {/each}
          </div>
        </div>
      </div>

      <figcaption>Smoke: annual average fine particles (PM2.5) for the air-quality region each province sits in; provinces in the same region share a value (ECCC). Warming: 1996–2025 average vs 1950–1979 (World Bank, ERA5). Wildfires: hectares burned in 2023 (CIFFC); Nunavut has no data.</figcaption>
    {:else}
      <p class="loading">Loading data…</p>
    {/if}
  </figure>

  <p>In 2023, Canada’s record fire season, average smoke levels in the Prairies and the North were more than double their usual levels, and a 2024 study found that climate change made a season that large more likely. The territories have also warmed the most. Habits like smoking and obesity differ between provinces too, but they don’t change with the climate, so from here on we follow the climate-linked risks.</p>
</section>

<Tooltip {tip} />
