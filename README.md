# MicrobeMap AI — Bacterial Identification Guide

This repository contains a small React + Vite web application that implements an interactive microbiology decision tree (MicrobeMap AI). The UI guides users through Gram stain and biochemical test results to produce a likely bacterial identification and a short pathway report.

Quick overview
- Tech: React 19, TypeScript, Vite
- UI: Tailwind (via CDN in `index.html`) and local React components in `components/`
- Decision logic: `constants/knowledgeBase.ts`
- Hook: `hooks/useMicrobeMap.ts` drives the conversation state and transitions
- Vision: Gemini-powered image analysis for Gram stains, cultures, biochemical galleries, and antibiograms (disks/CMI)

Getting started (Windows PowerShell)

1. Install dependencies

```powershell
cd C:\Users\PCPRODZ\Desktop\microbemap
npm install
```

2. Run the dev server

```powershell
npm run dev
```

Open the printed Local URL (usually http://localhost:5173 or http://localhost:3000) in your browser.

3. Build for production

```powershell
npm run build
```

4. Preview a production build

```powershell
npm run preview
```

Files of interest
- `index.html` — Vite entry HTML, loads `index.tsx` and Tailwind CDN
- `index.tsx` — React entry that mounts `App`
- `App.tsx` — Top-level layout that composes header, chat window, and input area
- `components/` — Presentational components (Header, ChatWindow, InputArea, Message, QuickReplies, TypingIndicator, icons)
- `hooks/useMicrobeMap.ts` — App state/decision engine wiring to `constants/knowledgeBase.ts`
- `constants/knowledgeBase.ts` — The full decision tree/knowledge base. Edit here to change or extend test logic and reports
- `types.ts` — Shared TypeScript types used across components and logic

Notes & small tips
- The knowledge base functions expect answers in lowercase when checking conditions; quick-reply buttons supply exact strings that the knowledge base expects. If you add new replies, ensure the `next` lambdas in `knowledgeBase` handle their lowercase forms.
- The UI uses some `dangerouslySetInnerHTML` for formatted question text (it contains small HTML snippets). Keep that in mind when editing questions.
- Accessibility: buttons and inputs have basic attributes; consider adding ARIA roles and more semantic HTML for greater accessibility coverage.

Contributing
- Edit `constants/knowledgeBase.ts` to update the decision tree. When adding new nodes, follow the existing pattern: question nodes with `replies: string[]` and `next: (answer, history) => string`, report nodes with `isReport: true`, `id`, and `confirmation`.
- Run the dev server and test common flows manually (e.g., start -> Gram-positive cocci in clusters -> Catalase Positive -> Coagulase Positive -> Latex Positive should report Staphylococcus aureus).

License
- No license specified. Add one if you plan to publish or share this repository publicly.

If you'd like, I can also:
- Add a small test suite for `useMicrobeMap` (happy path + 1-2 edge cases)
- Improve accessibility (ARIA labels, focus management) across components
- Add a GitHub Actions workflow to run build and tests on push
<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1c0O0CSabZ6J62UjWrWyQ677pqcyf_hTs

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `VITE_GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
