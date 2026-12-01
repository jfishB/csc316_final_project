<script>
  import * as d3 from "d3";
  import { mapRegions, rewind, signed } from "$lib/data.js";
  import { scrollySteps } from "$lib/scrolly.js";
  import Viz from "./Viz.svelte";
  import Tooltip from "./Tooltip.svelte";

  let { data, province } = $props();

  const W = 800, H = 700;
  const METRICS = {
    warming: { title: "Warming: 1996–2025 average vs 1950–1979 (°C)", format: v => `${signed(v)}°`,
      scale: d3.scaleSequential(d3.interpolateOrRd).domain([0.5, 2.1]) },
    temp: { title: "Average temperature, 2019–2023 (°C)", format: v => `${d3.format(".1f")(v)}°`,
      scale: d3.scaleDiverging(t => d3.interpolateRdBu(1 - t)).domain([-12, 0, 8]) },
    rate: { title: "New cancer cases per 100,000 people, 2019–2023 average", format: v => d3.format(".0f")(v),
      scale: d3.scaleSequential(d3.interpolateYlGnBu).domain([200, 750]) }
  };
  const TERRITORIES = ["Yukon", "Northwest Territories", "Nunavut"];
  const EAST = ["Quebec", "Newfoundland and Labrador", "New Brunswick", "Nova Scotia", "Prince Edward Island"];
  const STEPS = [
    { metric: null },
    { metric: "warming" },
    { metric: "temp" },
    { metric: "rate" },
    { metric: "rate", second: "warming", highlight: TERRITORIES },
    { metric: "rate", second: "temp", highlight: EAST },
    { metric: "warming" }
  ];

  let stepIndex = $state(0);
  const step = $derived(STEPS[stepIndex] ?? STEPS[0]);
  const metric = $derived(step.metric ? METRICS[step.metric] : null);

  // Geometry is computed once, when the data arrives
  const map = $derived.by(() => {
    if (!data) return null;
    const geo = structuredClone(data.geo);
    geo.features.forEach(rewind);
    const shapes = new Map(geo.features.map(f => [f.properties.region, f]));
    const projection = d3.geoConicConformal().parallels([49, 77]).rotate([96, 0]).fitExtent([[10, 10], [W - 10, H - 10]], geo);
    const path = d3.geoPath(projection);
    const regions = mapRegions(data.py).map(d => {
      const [lx, ly] = projection([d.lon, d.lat]);
      const [cx, cy] = path.centroid(shapes.get(d.name));
      return { ...d, d: path(shapes.get(d.name)), lx, ly, cx, cy };
    });
    return { regions };
  });

  const pick = $derived(map?.regions.find(d => d.name === province));

  const textOn = fill => (fill && d3.hsl(fill).l < 0.55 ? "#ffffff" : "#16201a");
  const fillOf = d => (metric ? metric.scale(d[step.metric]) : null);
  const lit = d => !step.highlight || step.highlight.includes(d.name);

  // Legend
  const LW = 260;
  const legend = $derived.by(() => {
    if (!metric) return null;
    const [lo, hi] = d3.extent(metric.scale.domain());
    const axis = d3.scaleLinear().domain([lo, hi]).range([10, 10 + LW]);
    return {
      stops: d3.range(0, 1.01, 0.1).map(t => ({ offset: `${t * 100}%`, color: metric.scale(lo + t * (hi - lo)) })),
      ticks: axis.ticks(5).map(t => ({ x: axis(t), label: axis.tickFormat(5)(t) }))
    };
  });

  let tip = $state({ show: false, x: 0, y: 0, html: "" });
  const showTip = (e, d) => {
    const note = d.rateYears.length < 5 ? ` (${d.rateYears.join(", ")} only)` : "";
    tip = { show: true, x: e.clientX, y: e.clientY,
      html: `<strong>${d.name}</strong><br>Warmed ${signed(d.warming)} °C compared to 1950–1979<br>Average ${d3.format(".1f")(d.temp)} °C, 2019–2023<br>Cancer rate ${d3.format(".0f")(d.rate)} per 100,000${note}` };
  };
  const hide = () => (tip = { ...tip, show: false });
</script>

<section class="chapter" id="bigger-picture">
  <div class="chapter-head"><span class="chapter-num">4</span><h2>Why the rates don’t show it yet</h2></div>
  <p>Parts 2 and 3 left a puzzle: exposure to smoke and heat is rising, but cancer rates don’t follow the same pattern. To see why, we zoom out from one province to all of Canada, and from today back to 1950.</p>

  <h3 class="sub">The exposure: Canada is warming everywhere</h3>
  <p>Every province and territory has warmed since 1950. Nationally, warming has picked up to about 0.5 °C per decade since 1992. 2010, 2023 and 2024 were the three warmest years on record.</p>
  <figure class="wide">
    <Viz src="viz/stripes.html" title="Warming stripes for Canada’s 13 provinces and territories, 1950 to 2025" />
    <figcaption>Each stripe is one year, coloured by how much warmer or colder it was than that region’s 1961–1990 average. Sort the rows or hover for exact values.</figcaption>
  </figure>

  <h3 class="sub">The rates: rising too, but for other reasons</h3>
  <p>From 1992 to 2023, new cancer diagnoses nearly doubled, from about 114,000 in 1992 to 226,500 in 2023, while Canada’s population grew and got older. Changes in how cases were recorded added jumps in Newfoundland and Labrador in 2006 and Ontario from 2010. In 2020, when screening was disrupted during the pandemic, about 15,000 fewer cancers were diagnosed than in 2019. By 2021, diagnoses reached a new high.</p>

  <h3 class="sub">The map: they don’t match yet</h3>
  <p>Do the fastest-warming places also have the highest cancer rates? Scroll to compare them. {province} is outlined.</p>

  <div class="scrolly wide" id="map-scrolly">
    <div class="scrolly-graphic">
      <div class="map">
        {#if map}
          <svg viewBox="0 0 {W} {H}" role="img"
            aria-label={metric ? `Map of Canada’s provinces and territories coloured by ${metric.title.toLowerCase()}.` : "Map of Canada’s 13 provinces and territories."}>
            {#each [...map.regions].sort((a, b) => (a.name === province) - (b.name === province)) as d (d.name)}
              {@const fill = fillOf(d)}
              {@const labelFill = d.offshore || !metric ? "var(--ink)" : textOn(fill)}
              <g class="tile" class:picked={d.name === province} style:opacity={lit(d) ? 1 : 0.22} role="presentation"
                onpointerenter={e => showTip(e, d)} onpointermove={e => showTip(e, d)} onpointerleave={hide}>
                <path class="shape" d={d.d} style:fill={fill || "var(--placeholder)"} stroke="var(--paper)" stroke-width="1.2" stroke-linejoin="round" />
                {#if d.offshore}
                  <line class="leader" x1={d.cx} y1={d.cy} x2={d.lx} y2={d.ly - 14} stroke="var(--muted)" stroke-width="0.8" />
                {/if}
                <g class="label" transform="translate({d.lx},{d.ly})" style:fill={labelFill}>
                  <text class="abbr" y="0">{d.abbr}</text>
                  <text class="value" y="18">{metric ? metric.format(d[step.metric]) : ""}</text>
                  <text class="second" y="33">{step.second && lit(d) ? `${step.second === "warming" ? "warmed" : "avg"} ${METRICS[step.second].format(d[step.second])}` : ""}</text>
                </g>
              </g>
            {/each}
          </svg>
        {/if}
      </div>
      <div class="map-legend">
        {#if legend}
          <svg width={LW + 20} height="46">
            <defs>
              <linearGradient id="map-grad">
                {#each legend.stops as s}<stop offset={s.offset} stop-color={s.color} />{/each}
              </linearGradient>
            </defs>
            <text x="10" y="12">{metric.title}</text>
            <rect x="10" y="18" width={LW} height="10" fill="url(#map-grad)" />
            <g class="tick-row" transform="translate(0,28)">
              {#each legend.ticks as t}
                <g class="tick" transform="translate({t.x},0)">
                  <line y2="3" stroke="var(--rule)" />
                  <text y="14" text-anchor="middle">{t.label}</text>
                </g>
              {/each}
            </g>
          </svg>
        {/if}
      </div>
    </div>

    <div class="scrolly-steps" use:scrollySteps={i => (stepIndex = i)}>
      <div class="step" data-step="1" class:is-active={stepIndex === 1}><div class="card card--warming">
        <p class="kicker">01 / 06 · Warming</p>
        <p class="figure">+1.9 °C in Yukon</p>
        <p>Every region has warmed since the 1950s, but not equally. Yukon warmed the most. New Brunswick warmed the least, by 0.9 °C.</p>
      </div></div>
      <div class="step" data-step="2" class:is-active={stepIndex === 2}><div class="card card--temp">
        <p class="kicker">02 / 06 · Temperature</p>
        <p class="figure">7.6 °C vs −11.7 °C</p>
        <p>Today the warmest places are the Maritimes. Nova Scotia averaged 7.6 °C from 2019 to 2023, while Nunavut averaged −11.7 °C.</p>
      </div></div>
      <div class="step" data-step="3" class:is-active={stepIndex === 3}><div class="card card--rate">
        <p class="kicker">03 / 06 · Cancer rate</p>
        <p class="figure">712 vs 228</p>
        <p>Now colour the map by cancer rate. Newfoundland and Labrador has the highest rate, about 712 new cases per 100,000 people a year. Nunavut has the lowest.</p>
      </div></div>
      <div class="step" data-step="4" class:is-active={stepIndex === 4}><div class="card card--rate">
        <p class="kicker">04 / 06 · Cancer rate vs warming</p>
        <p class="figure">Fastest warming, lowest rates</p>
        <p>The three territories warmed fastest, yet they have the lowest cancer rates in the country. Warming and today’s cancer rates don’t line up on the map.</p>
      </div></div>
      <div class="step" data-step="5" class:is-active={stepIndex === 5}><div class="card card--rate">
        <p class="kicker">05 / 06 · Cancer rate vs temperature</p>
        <p class="figure">Age matters too</p>
        <p>The highest rates are all in the East, which has some of Canada’s oldest populations. The territories have the youngest. Older populations tend to have higher cancer rates, which may help explain the pattern.</p>
      </div></div>
      <div class="step" data-step="6" class:is-active={stepIndex === 6}><div class="card card--warming">
        <p class="kicker">06 / 06 · The time lag</p>
        <p class="figure">Decades behind</p>
        <p>Many cancers take years or decades to develop, so today’s rates can reflect past exposures. If this decade’s heavier smoke and hotter summers raise cancer risk, their effects may only show up in future rates. The places warming fastest today are the ones to watch{pick ? `, and ${province} has warmed ${signed(pick.warming)} °C` : ""}.</p>
      </div></div>
    </div>
  </div>
</section>

<Tooltip {tip} />
