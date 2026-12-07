# Pathway Logbook

A single-page web app for a 22-week, self-directed executive program. No build step, no dependencies.

## Publish on Vercel

1. Put this folder in a GitHub repository (or run `npx vercel` inside it).
2. In Vercel, choose "Add New Project", import the repository, leave Framework Preset as "Other", and deploy.

## Where progress lives

Progress is saved in the browser's local storage, per device. Use Settings > Export backup to move it
between devices or keep a copy. The program content (courses, hours, deliverables) is editable in the app
with the Edit button; the starting content is in the `defaults()` function in `index.html`.

Fonts: Bricolage Grotesque and Instrument Sans, SIL Open Font License, self-hosted in `fonts/`.
