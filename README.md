# AI CV Builder

**English** · [Polski](./README.pl.md)

AI CV Builder is a local-first web application for creating ATS-friendly resumes and tailoring them to specific job offers using the Google Gemini API. It separates a user's master profile (**My Base**) from job-specific drafts, calculates offer match scores with keyword gap analysis, and renders a live, auto-paginated A4 preview ready for PDF export — all without an external database.

## Key Features

- **3-step workflow:** Master Base profile → Job-offer tailoring with match score & AI refinement → Visual customization (accent colors, header styles, tech tags, text alignment, fonts).
- **AI-assisted editing:** Import existing PDF resumes, extract structured skills/experience from plain notes, and iteratively refine tailored drafts without modifying the base profile.
- **Live A4 pagination & mobile UX:** Real-time multi-page A4 layout powered by `ResizeObserver`, drag-and-drop section reordering, automatic A4 scaling on mobile with an Editor/Preview toggle, and native PDF export.
- **Privacy by design:** Profile data, tailored drafts, and the Gemini API key are stored exclusively in browser `localStorage` with JSON backup export/import.

## Tech Stack

- **Frontend:** Nuxt 4, Vue 3 (Composition API, `<script setup>`), Tailwind CSS 4 (pure JavaScript)
- **Server / AI:** Nitro server routes (`server/api/`) + Google Gemini API (structured JSON output)
- **Data:** Browser `localStorage` + JSON backup export/import

## Project Structure

```text
ai-cv-builder/
├── app/
│   ├── components/
│   │   └── editor/        # Modular form sections (Header, Standard, Custom)
│   ├── composables/       # Workspace state (useCvWorkspace) & AI actions (useCvAiActions)
│   ├── utils/             # Theme presets, editor helpers, ATS filename utilities
│   └── app.vue
└── server/
    └── api/               # Nitro endpoints handling Gemini API requests & PDF parsing
```

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Production build and preview:
   ```bash
   npm run build
   npm run preview
   ```
4. Open **Settings** in the top bar and paste your Google AI Studio (Gemini) API key to enable AI features.
