<script>
  // Embeds one of the self-contained charts in static/viz/.
  // The chart posts { vizHeight } so the frame fits its content; with `fit`, we also tell it
  // how much screen height is free so it can size itself to one screen.
  import { onMount } from "svelte";
  import { asset } from "$app/paths";
  let { src, title, fit = false } = $props();
  let frame = $state();
  let height = $state(fit ? "calc(100vh - 88px)" : "600px");

  function sendFit() {
    const header = document.querySelector(".site-header");
    const h = innerHeight - (header ? header.offsetHeight : 64) - 24;
    frame?.contentWindow?.postMessage({ fitHeight: h }, "*");
  }

  onMount(() => {
    const onMessage = e => {
      if (e.source === frame?.contentWindow && e.data && e.data.vizHeight) height = `${e.data.vizHeight}px`;
    };
    addEventListener("message", onMessage);
    addEventListener("resize", sendFit);
    return () => { removeEventListener("message", onMessage); removeEventListener("resize", sendFit); };
  });
</script>

<iframe bind:this={frame} class="viz" src={asset(`/${src}`)} {title} loading="lazy" style:height onload={sendFit}></iframe>
