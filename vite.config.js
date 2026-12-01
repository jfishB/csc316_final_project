import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

// SvelteKit 3 reads its config from the sveltekit() plugin here (svelte.config.js is no longer supported).
export default defineConfig(({ command, isPreview }) => ({
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			// Static output for GitHub Pages. 404.html serves as the SPA fallback for unknown routes.
			adapter: adapter({
				fallback: '404.html'

			}),
			alias: {
				'$lib': 'src/lib' 
			},

			paths: {
				// '' in dev; in builds, BASE_PATH is set by CI to '/<repo-name>'.
				base: command === 'serve' && !isPreview ? '' : (process.env.BASE_PATH ?? '')
			}
		})
	]
}));
