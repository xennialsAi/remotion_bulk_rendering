# AGENTS.md - Coding Agent Instructions

This document provides technical instructions for coding agents to build, maintain, and extend the Opal Multi-Modal Engine.

## Tech Stack
- **Backend**: Node.js with Express.js (`server.ts`).
- **Frontend**: React 18+ with Vite.
- **Styling**: Tailwind CSS 4.0.
- **Animations**: Framer Motion (`motion/react`).
- **AI**: Google Gemini SDK (`@google/genai`).
- **Media**: FFmpeg (`fluent-ffmpeg`).

## Build Instructions
1. **Install Dependencies**: `npm install`
2. **Development Mode**: `npm run dev` (starts `tsx server.ts`).
3. **Production Build**: `npm run build` (builds Vite assets to `dist/`).
4. **Linting**: `npm run lint` (runs `tsc --noEmit`).

## Core Architecture
- **API-First**: All engine logic is exposed via `/api/*` endpoints in `server.ts`.
- **Modular Processing**: 
  - `Input Processing`: `/api/process/youtube`, `/api/process/github`.
  - `Analysis`: `/api/analyze/code`.
  - `Rendering`: `/api/render`.
- **Vite Integration**: `server.ts` uses Vite middleware in development to serve the React app on the same port (3000).

## Extension Guidelines
- **Adding New Input Types**: Add a new endpoint in `server.ts` and update the `inputs` state in `App.tsx`.
- **Enhancing AI Analysis**: Update the prompt in `/api/analyze/code` to include more specific auditing rules.
- **Real-Time Updates**: Implement WebSockets (e.g., `socket.io`) to provide live rendering progress to the frontend.
