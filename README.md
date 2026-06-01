# Note AI

Premium AI notes generator built with React, Vite, Tailwind CSS, Framer Motion, Lucide icons, React Router, and an Express dummy backend.

## Features

- Dark dashboard inspired by clean startup productivity tools
- AI notes generator with text input, PDF drop area, loading states, and voice notes UI
- Output cards for summary, key points, important questions, flashcards, exam revision notes, and MCQs
- AI mode selector for Short Notes, Detailed Notes, and Exam Mode
- Local note history with search and localStorage persistence
- Export actions for PDF print, Markdown download, and clipboard copy
- Responsive mobile UI with drawer sidebar, bottom navigation, stacked panels, and floating generate button
- Express backend route plus Vercel serverless API route for dummy generation

## Folder Structure

```txt
noteai/
├── api/
│   └── generate.js
├── backend/
│   └── server.js
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── BottomNav.jsx
│   │   ├── FeatureRail.jsx
│   │   ├── GeneratorPanel.jsx
│   │   ├── LoadingPulse.jsx
│   │   ├── OutputCard.jsx
│   │   ├── OutputSection.jsx
│   │   ├── RightPanel.jsx
│   │   ├── Sidebar.jsx
│   │   ├── ToastProvider.jsx
│   │   └── Topbar.jsx
│   ├── hooks/
│   │   ├── useLocalStorage.js
│   │   └── useToast.js
│   ├── layouts/
│   │   └── AppShell.jsx
│   ├── pages/
│   │   ├── ChatNotes.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Flashcards.jsx
│   │   ├── MyNotes.jsx
│   │   ├── QuizGenerator.jsx
│   │   └── Settings.jsx
│   ├── utils/
│   │   ├── aiGenerator.js
│   │   └── navigation.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── eslint.config.js
├── index.html
├── package.json
├── vercel.json
└── vite.config.js
```

## Local Development

Install dependencies:

```bash
npm install
```

Start the Express backend:

```bash
npm run backend
```

Start the Vite frontend in another terminal:

```bash
npm run dev
```

The frontend runs on `http://localhost:5173`. Vite proxies `/api` requests to the backend at `http://localhost:5174`.

## Build

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Deploy To Vercel

The project includes `vercel.json` and `api/generate.js` for Vercel.

```bash
npm run build
vercel --prod
```

Use the Vercel project name `noteai`. The frontend is served from `dist`, and `/api/generate` returns dummy generated notes in production.
