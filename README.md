# Rememora

Rememora is a mobile-first memorization app for passages such as Bible verses, quotes, and speeches. Users save passages, open the Recall Room, and move through a progressive hint ladder from blank recall to a full answer reveal.

<img width="2670" height="1876" alt="remora-b95f2 web app_" src="https://github.com/user-attachments/assets/b271c55d-f740-4ae7-98d2-388e963daf99" />

## Current MVP

- Combined auth screen with email/password and Google sign-in when Firebase is configured
- Google sign-in uses redirect automatically on mobile/PWA installs
- Local demo mode with seeded passages for fast testing
- Recall Room library with add, edit, and delete flows
- Practice view with swipe gestures and explicit `Answer` reveal
- Five stages: blank, word masks, first-letter masks, keywords, full text
- Passage formatting preserved, including line breaks
- Installable PWA shell with manifest, icons, and a basic service worker

## Stack

- React 19
- Vite 7
- Tailwind CSS 4
- React Router 7
- Motion for React
- Firebase Auth, Firestore, and Firebase Hosting

## Run locally

Install dependencies and start the dev server:

```bash
npm install
npm run dev
```

If Firebase is not configured, the app runs in local demo mode automatically.

## Firebase setup

Firebase web config goes in `.env.local`. A full setup guide lives in [docs/FIREBASE_SETUP.md](./docs/FIREBASE_SETUP.md).

High-level steps:

1. Create a Firebase project
2. Enable Email/Password and Google in Firebase Authentication
3. Create Firestore and apply [firestore.rules](./firestore.rules)
4. Copy [.env.example](./.env.example) to `.env.local` and fill in the Firebase web config
5. Run `npm run dev` for local Firebase-backed testing

If you are deploying on Firebase Hosting at `your-project-id.web.app`, set `VITE_FIREBASE_AUTH_DOMAIN` to that same `web.app` domain so redirect-based Google sign-in works correctly on mobile/PWA installs.

## Deploy

Build and deploy to Firebase Hosting:

```bash
npm run build
firebase deploy
```

`firebase.json` is configured to serve the Vite build output from `dist` as a single-page app.

## Icon regeneration

If you replace the root `icon.png`, regenerate the PWA icon assets with:

```bash
npm run icons
```

## Scripts

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

## Project docs

- [docs/PRD.md](./docs/PRD.md)
- [docs/FIREBASE_SETUP.md](./docs/FIREBASE_SETUP.md)
- [docs/progress.md](./docs/progress.md)
