<script>
  import { RISKS, CLIMATE_COUNT } from "$lib/risks.js";
  import { warmingByRegion, smokeRatio, siteBars, fmt1, signed } from "$lib/data.js";

  let { data, province } = $props();

  const warming = $derived(data ? warmingByRegion(data.py) : null);
  const ratio = $derived(smokeRatio(data?.pmRegion, province));
  const bars = $derived(data ? siteBars(data.profile, province) : []);
  const lung = $derived(bars.find(b => b.site === "lung"));
  const melanoma = $derived(bars.find(b => b.site === "melanoma"));
  const vs = b => {
    const r = b.row.rate_per_100k / b.ca.rate_per_100k;
    return r > 1.05 ? "above" : r < 0.95 ? "below" : "close to";
  };
  const smokeText = $derived(
    ratio >= 1.5 ? `${fmt1(ratio)} times its usual level`
      : ratio >= 1.1 ? `${Math.round((ratio - 1) * 100)}% above its usual level`
      : ratio > 0.9 ? "close to its usual level" : "below its usual level"
  );
</script>

<section class="chapter message" id="message">
  <div class="chapter-head"><h2>The message</h2></div>

  <p class="message-big">A warming Canada is <span class="climate-text">raising our exposure</span> to known cancer risks.</p>

  <h3 class="sub">How we got here, for {province}</h3>
  <ol class="recap">
    <li>
      <a class="rp" href="#risks">Part 1</a>
      <p><strong>{CLIMATE_COUNT} of the {RISKS.length} factors we explored are climate-linked.</strong> Smoke, sun and disrupted care more directly, and body weight and activity indirectly.</p>
    </li>
    <li>
      <a class="rp" href="#your-risks">Part 2</a>
      <p>
        {#if warming}
          <strong>The exposure is already here.</strong> {province} has warmed {signed(warming[province])} °C compared to 1950–1979, and in 2023 its fine particle pollution was {smokeText}. Across the Prairies and the North, fine particle levels more than doubled.
        {:else}
          <strong>The exposure is already here.</strong> In 2023, fine particle levels in the Prairies and the North more than doubled.
        {/if}
      </p>
    </li>
    <li>
      <a class="rp" href="#your-rates">Part 3</a>
      <p>
        {#if lung && melanoma}
          <strong>Cancer rates don’t follow the same pattern.</strong> In {province}, the lung cancer rate is {vs(lung)} the Canadian rate and the melanoma rate is {vs(melanoma)} it. Past smoking still matters for lung cancer. Melanoma is highest in the two warmest provinces.
        {:else}
          <strong>Cancer rates don’t follow the same pattern.</strong> Past smoking still matters for lung cancer. Melanoma is highest in the two warmest provinces.
        {/if}
      </p>
    </li>
    <li>
      <a class="rp" href="#bigger-picture">Part 4</a>
      <p><strong>Cancer takes time to develop.</strong> Today’s rates reflect age and past exposures. The effects of this decade’s smoke and heat may take years to show up, so waiting for them could mean waiting too long.</p>
    </li>
  </ol>

  <h3 class="sub">Back to what students asked about climate</h3>
  <div class="answers">
    <div class="qa">
      <p class="q">Have climate change and cancer rates been rising at the same pace?</p>
      <p class="a">Temperatures have risen, and cancer diagnoses nearly doubled as Canada grew and got older. Counts alone don’t tell us how cancer rates have changed.</p>
    </div>
    <div class="qa">
      <p class="q">Are the fastest-warming provinces seeing the biggest changes in cancer?</p>
      <p class="a">The territories warmed fastest and have the lowest rates today, but that doesn’t tell us how much their rates have changed. Their younger populations may help explain the low rates. Their exposure is rising now, so they are the places to watch.</p>
    </div>
    <div class="qa">
      <p class="q">How does my province compare?</p>
      <p class="a">
        {#if warming && lung}
          {province}: warmed {signed(warming[province])} °C, fine particle pollution in 2023 {smokeText}, lung cancer rate {vs(lung)} the Canadian rate. Change the province in Part 2 and this summary updates.
        {:else}
          Pick your province in Part 2 and this summary updates.
        {/if}
      </p>
    </div>
  </div>

  <h3 class="sub">What you can do</h3>
  <ul class="actions">
    <li><strong>On smoky days,</strong> check the Air Quality Health Index and spend less time outside.</li>
    <li><strong>When spending time outside,</strong> cover up, use sunscreen and seek shade.</li>
    <li><strong>Keep your screening appointments,</strong> and rebook them if extreme weather gets in the way.</li>
  </ul>

  <p class="pull closing">The effects of today’s exposures may take years to show up in cancer rates. By then, the exposure will already have happened.</p>
  <p class="fine">Our data shows what happened, not why. Rates are not age-adjusted, risk factors come from different years, and counts shift with registry changes and screening gaps. See Methods.</p>
</section>
