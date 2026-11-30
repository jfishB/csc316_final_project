<script>
  import { onMount } from "svelte";

  const CHAPTERS = [
    { id: "what-people-think", label: "What we asked" },
    { id: "risks", label: "1. Know the risks" },
    { id: "your-risks", label: "2. Your climate exposure" },
    { id: "your-rates", label: "3. Your cancer rates" },
    { id: "bigger-picture", label: "4. Why not yet?" },
    { id: "message", label: "The message" },
    { id: "methods", label: "Methods" }
  ];

  let active = $state("");
  let progress = $state(0);

  onMount(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      progress = max > 0 ? Math.min(100, (scrollY / max) * 100) : 0;
    };
    addEventListener("scroll", onScroll, { passive: true });
    const observer = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) active = e.target.id; });
    }, { rootMargin: "-40% 0px -55% 0px" });
    document.querySelectorAll("section.chapter").forEach(s => observer.observe(s));
    return () => { removeEventListener("scroll", onScroll); observer.disconnect(); };
  });
</script>

<header class="site-header">
  <div class="inner">
    <a class="site-title" href="#top">Climate and cancer in Canada</a>
    <nav aria-label="Chapters">
      <ol>
        {#each CHAPTERS as c}
          <li><a href="#{c.id}" aria-label={c.label} title={c.label} class:active={active === c.id}>{c.label}</a></li>
        {/each}
      </ol>
    </nav>
  </div>
</header>
<div id="progress" aria-hidden="true" style:width="{progress}%"></div>
