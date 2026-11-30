// Svelte action: calls onStep(n) when a child .step[data-step=n] crosses the middle of the screen.
/**
 * @param {HTMLElement} node
 * @param {(step: number) => void} onStep
 */
export function scrollySteps(node, onStep) {
  let cb = onStep;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => { if (entry.isIntersecting) cb(+(/** @type {HTMLElement} */ (entry.target).dataset.step ?? 0)); });
  }, { rootMargin: "-50% 0px -50% 0px" });
  node.querySelectorAll(".step").forEach(s => observer.observe(s));
  return {
    /** @param {(step: number) => void} next */
    update(next) { cb = next; },
    destroy() { observer.disconnect(); }
  };
}

export const reducedMotion = () =>
  typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
