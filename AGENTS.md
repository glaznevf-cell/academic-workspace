# Development conventions

- Use npm and Node.js 24 LTS. Install with `npm ci` and commit package-lock.json alongside dependency changes.
- Use strict TypeScript, named function components, PascalCase component files and single quotes.
- Keep navigation metadata in src/app/sections.ts. Register routes in src/app/App.tsx and render pages inside AppLayout. Replace placeholders individually as features are requested.
- Keep feature-specific code near its page. Extract shared components when multiple pages need them.
- Prefer Tailwind utilities and shared theme tokens. Use semantic links, visible keyboard focus and accessible labels.
- Keep credentials and student data out of source, fixtures and logs. Vite client variables are public.
- Run `npm run lint` and `npm run build` before review. Check changed routes at desktop and mobile sizes, including direct reloads.
- Work on a topic branch and submit changes for review. Never merge directly into main.
