# Academic Workspace

An AI-powered academic workspace for high school
and college students.

## Grove frontend

A React and TypeScript starter for a student workspace. The dashboard links to six placeholder sections. Everything runs locally in the browser, with no accounts, API keys or backend required.

## Local development

Use Node.js 24 LTS and npm. From the repository root run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Stop the server with Ctrl+C.

## Validation

- `npm run lint` checks TypeScript and React Hooks rules with zero warnings allowed.
- `npm run typecheck` checks the app and Vite configuration without emitting files.
- `npm run build` runs the type check and generates production assets in `dist/`.
- `npm run preview` serves that build locally for review.

Check the dashboard at `/`, follow each quick access link, reload the destination and return using Dashboard. Verify the active navigation item and try the horizontal navigation on a narrow screen. Unknown paths should return to `/`.

## Structure

- `src/main.tsx` mounts React and BrowserRouter.
- `src/app/` defines routes and shared section metadata.
- `src/layouts/` holds persistent navigation and the route outlet.
- `src/pages/` contains the dashboard and shared placeholder.
- `src/styles.css` defines Tailwind theme values and global styles. Local artwork lives in `src/assets/`.

When deploying static assets, configure the host to serve `index.html` for client routes so direct visits and refreshes work.
