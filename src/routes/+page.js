// The story's components use window, matchMedia and IntersectionObserver, so render it in the browser only.
// prerender (set in +layout.js) still writes an index.html shell for GitHub Pages.
export const ssr = false;
