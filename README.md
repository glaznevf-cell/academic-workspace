# Academic Workspace

An AI-powered academic workspace for high school
and college students.

## Grove frontend

A React and TypeScript starter for a student workspace. The dashboard shows active classes and links to the other workspace sections. Everything runs locally in the browser, with no accounts, API keys or backend required.

## Local development

Use Node.js 24 LTS and npm. From the repository root run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Stop the server with Ctrl+C.

## Classes

Use `/classes` to create, search and filter classes. A name and semester are required.
Open a class at `/classes/:id` to view its overview. Materials and activity sections are placeholders.
Archiving hides a class from the dashboard and sidebar. Restore it through the Archived filter.
Confirmed deletion is permanent.

The local repository stores classes under `grove.classes.v1` in this browser on this origin.
Clearing site data removes them. There is no server backup or device sync. If the collection is unreadable,
Grove preserves the original value and blocks changes. Use localhost or HTTPS for UUID generation.

### Class appearance

Choose a subject for an automatic icon, select an icon manually or upload a PNG, JPEG or WebP up to 5 MB.
Grove crops the center square and saves a compressed thumbnail up to 96 × 96 pixels in IndexedDB
(`grove.classImages`). The original file stays on your device. Save the class to apply replacements or removals.
Missing images fall back to the subject icon. Classes without a subject use a book.

## Assignments and calendar

Use `/assignments` or a class workspace to add work. Select a title to edit or delete it.
The list defaults to earliest deadline first. Priority sorts high first and creation date sorts newest first.
Class deletion keeps assignments with a missing-class label. Edit an assignment to link it to another class.

Use `/calendar` to switch between Monday-based weeks and months. Select a day to see its agenda or add an event.
Events are all-day or timed within a single day, with an optional end time. Times use the browser’s local clock.
Untimed assignments remain upcoming through the end of their due date.

The planner stores assignments and independent events in `grove.planner.v1`.
Calendar deadlines and dashboard lists read the same assignment records. Reload to pick up edits from another tab.
Unreadable collections are preserved and writes are blocked until the underlying storage problem is resolved.

## Validation

- `node --test tests/*.test.mjs` checks class and planner persistence, validation and malformed data handling.

- `npm run lint` checks TypeScript and React Hooks rules with zero warnings allowed.
- `npm run typecheck` checks the app and Vite configuration without emitting files.
- `npm run build` runs the type check and generates production assets in `dist/`.
- `npm run preview` serves that build locally for review.

Check the dashboard at `/`, follow each quick access link, reload the destination and return using Dashboard. Verify the active navigation item and try the horizontal navigation on a narrow screen. Unknown paths should return to `/`.

## Structure

- `src/main.tsx` mounts React and BrowserRouter.
- `src/app/` defines routes and shared section metadata.
- `src/layouts/` holds persistent navigation and the route outlet.
- `src/classes/` contains class views, shared state and the asynchronous repository interface.
- `src/planner/` contains the shared editor, calendar, assignment views and typed schedule repository.
- `src/pages/` contains the dashboard and shared placeholder.
- `src/styles.css` defines Tailwind theme values and global styles. Local artwork lives in `src/assets/`.

When deploying static assets, configure the host to serve `index.html` for client routes so direct visits and refreshes work.
