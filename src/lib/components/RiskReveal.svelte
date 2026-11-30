<script>
  import { flip } from "svelte/animate";
  import { fade } from "svelte/transition";
  import { RISKS, CLIMATE_COUNT, DIRECT_COUNT } from "#lib/risks.js";
  import { scrollySteps, reducedMotion } from "#lib/scrolly.js";

  const dur = reducedMotion() ? 0 : 650;
  const rank = r => (r.climate === "direct" ? 2 : r.climate === "indirect" ? 1 : 0);

  // 0: familiar risks only · 1: environment joins · 2: colour + sort climate links · 3: "more than half"
  let step = $state(0);

  const visible = $derived(
    step === 0 ? RISKS.filter(r => r.familiar)
      : step >= 2 ? [...RISKS].sort((a, b) => rank(b) - rank(a))
      : RISKS
  );
  const coloured = $derived(step >= 2);
  const share = Math.round((CLIMATE_COUNT / RISKS.length) * 100);
</script>

<section class="chapter" id="risks">
  <div class="chapter-head"><span class="chapter-num">1</span><h2>What raises cancer risk?</h2></div>
  <p>Ask people what causes cancer and most name the same few things: getting older, smoking, drinking, weight. We started there too. Then we added the risks that come from the world around us, and checked which ones research has linked to a changing climate.</p>

  <div class="scrolly wide risk-scrolly">
    <div class="scrolly-graphic">
      <div class="risk-meter" aria-live="polite">
        <div class="meter-cells" aria-hidden="true">
          {#each RISKS as _, i}
            <span class="cell"
              class:on={i < visible.length}
              class:climate={coloured && i < DIRECT_COUNT}
              class:indirect={coloured && i >= DIRECT_COUNT && i < CLIMATE_COUNT}></span>
          {/each}
        </div>
        <p class="meter-label">
          {#if coloured}
            <strong class="climate-text">{CLIMATE_COUNT} of {RISKS.length}</strong> risks are linked to climate
          {:else}
            <strong>{visible.length}</strong> main cancer risks
          {/if}
        </p>
      </div>

      <div class="risk-grid compact">
        {#each visible as r (r.id)}
          <article class="risk-card"
            class:risk-card--climate={coloured && r.climate === "direct"}
            class:risk-card--indirect={coloured && r.climate === "indirect"}
            class:dim={step === 3 && !r.climate}
            animate:flip={{ duration: dur }}
            in:fade={{ duration: dur }}>
            <p class="risk-kind">{r.kind}</p>
            <h3>{r.name}</h3>
            <p class="risk-sites">{r.sites}</p>
            <p class="risk-text">{r.text}</p>
            {#if coloured}
              <p class="tag {r.climate ? 'tag--climate' : 'tag--none'}" in:fade={{ duration: dur }}>{r.climate ? r.tag : "Not climate-linked"}</p>
            {/if}
          </article>
        {/each}
      </div>
    </div>

    <div class="scrolly-steps" use:scrollySteps={i => (step = i)}>
      <div class="step" data-step="0" class:is-active={step === 0}><div class="card card--intro">
        <p class="kicker">01 / 04 · The risks everyone knows</p>
        <p class="figure">Age and habits</p>
        <p>Age, smoking, alcohol, and body weight and activity. These are the cancer risks most people already know about, and the ones public health campaigns usually focus on.</p>
      </div></div>
      <div class="step" data-step="1" class:is-active={step === 1}><div class="card card--intro">
        <p class="kicker">02 / 04 · Add the world around us</p>
        <p class="figure">Smoke, sun and care</p>
        <p>Three more risks come from outside our own choices: the air we breathe, the sun on our skin, and whether we can get to a doctor in time.</p>
      </div></div>
      <div class="step" data-step="2" class:is-active={step === 2}><div class="card card--climate">
        <p class="kicker">03 / 04 · Now colour the climate links</p>
        <p class="figure">{CLIMATE_COUNT} of {RISKS.length}</p>
        <p>Research links {CLIMATE_COUNT} of these {RISKS.length} risks to a changing climate. Wildfire smoke, UV exposure and disrupted care are linked directly. Body weight and activity is linked indirectly, through heat and food supply.</p>
      </div></div>
      <div class="step" data-step="3" class:is-active={step === 3}><div class="card card--climate">
        <p class="kicker">04 / 04 · More than half</p>
        <p class="figure">{share}% of the list</p>
        <p>The familiar risks are habits each of us can change. More than half of the list is shaped by something we all share: the climate. No single person can switch that off.</p>
      </div></div>
    </div>
  </div>

  <p class="pull">More than half of the main cancer risks on our list are tied to a changing climate.</p>
  <p>The rest of this story follows those climate-linked risks: how exposed your province is to them, and the cancers they are linked to.</p>
</section>
