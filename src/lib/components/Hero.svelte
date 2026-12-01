<script>
  import * as d3 from "d3";
  let { rows } = $props();

  const color = $derived.by(() => {
    if (!rows) return null;
    const maxAbs = Math.ceil(d3.max(rows, d => Math.abs(d.temp_anomaly)));
    return d3.scaleDiverging(t => d3.interpolateRdBu(1 - t)).domain([-maxAbs, 0, maxAbs]);
  });
</script>

<section class="cover">
  <div class="stripe-wrap">
    <div class="hero-stripes" role="img"
      aria-label="Canada’s yearly average temperature from 1950 to 2025, shown as coloured stripes from blue (colder) to red (warmer). Recent years are mostly red.">
      {#if rows}
        <svg viewBox="0 0 {rows.length} 1" preserveAspectRatio="none">
          {#each rows as d, i}
            <rect x={i} width="1.02" height="1" fill={color(d.temp_anomaly)} />
          {/each}
        </svg>
      {/if}
    </div>
    <div class="hero">
      <h1>Is a warming Canada making us sick?</h1>
      <p class="standfirst">Every province and territory has warmed since 1950. Four of the seven cancer-related factors we looked at are tied to that change.</p>
      <p class="byline">By Polyna German, Amal Nouman Irshad, and Jeevesh Balendra · CSC316, fall 2026</p>
    </div>
  </div>
  <div class="stripe-caption"><span>1950</span><span>2025</span></div>
  <p class="stripe-key">Each stripe represents Canada’s average temperature for one year, from 1950 on the left to 2025 on the right. <span class="sw sw-blue"></span>Blue years were colder than the 1961–1990 average and <span class="sw sw-red"></span>red years were warmer. The darker the colour, the bigger the difference.</p>
</section>
