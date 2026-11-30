<script>
  // tip = { show, x, y, html } in viewport coordinates
  let { tip } = $props();
  let w = $state(0);
  let h = $state(0);
  const left = $derived(Math.max(8, Math.min(tip.x + 14, (typeof innerWidth === "number" ? innerWidth : 1200) - w - 8)));
  const top = $derived(tip.y - h - 12 < 0 ? tip.y + 16 : tip.y - h - 12);
</script>

<div class="viz-tip" role="tooltip" bind:clientWidth={w} bind:clientHeight={h}
  style:opacity={tip.show ? 1 : 0} style:left="{left}px" style:top="{top}px">{@html tip.html}</div>
