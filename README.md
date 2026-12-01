# sv

Everything you need to build a Svelte project, powered by [`sv`](https://github.com/sveltejs/cli).

## Libraries used

- [D3.js](https://d3js.org/) (v7): data loading (CSV/JSON), scales, axes, map projections and the charts
- [Svelte](https://svelte.dev/) (v5): UI components, plus its built-in `svelte/transition` and `svelte/animate` helpers for animations
- [SvelteKit](https://svelte.dev/docs/kit) (v3) with [`@sveltejs/adapter-static`](https://svelte.dev/docs/kit/adapter-static): app framework and static site build for GitHub Pages
- [Vite](https://vite.dev/) (v8): dev server and bundler

Fonts: [Public Sans](https://public-sans.digital.gov/) and [Source Serif 4](https://github.com/adobe-fonts/source-serif), embedded in `src/lib/fonts.css`.

## Creating a project

If you're seeing this, you've probably already done this step. Congrats!

```sh
# create a new project
npx sv create my-app
```

To recreate this project with the same configuration:

```sh
# recreate this project
npx sv@1.7.1 create --template minimal --no-types --install npm .
```

## Adding features

Add features to your project with `sv add`:

```sh
npx sv add
```

For example, to add Tailwind CSS:

```sh
npx sv add tailwindcss
```

## Developing

Once you've created a project and installed dependencies with `npm install` (or `pnpm install` or `yarn`), start a development server:

```sh
npm run dev

# or start the server and open the app in a new browser tab
npm run dev -- --open
```

## Building

To create a production version of your app:

```sh
npm run build
```

You can preview the production build with `npm run preview`.

> To deploy your app, you may need to install an [adapter](https://svelte.dev/docs/kit/adapters) for your target environment.
