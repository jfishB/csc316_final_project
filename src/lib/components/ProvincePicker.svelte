<script>
  import { REGIONS } from "#lib/data.js";
  let { value = $bindable(), id, label = "Your province or territory" } = $props();
</script>

<div class="picker">
  <label for={id}>{label}</label>
  <select {id} bind:value>
    {#each REGIONS as r}<option value={r}>{r}</option>{/each}
  </select>
</div>
