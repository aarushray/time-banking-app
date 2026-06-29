# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install        # Install dependencies
npm run dev        # Start dev server at http://localhost:3000
npm run build      # Production build
npm run lint       # Type-check with tsc --noEmit (no separate lint tool)
npm run preview    # Preview production build
```

Requires a `.env.local` file with `GEMINI_API_KEY` set (see `.env.example`).

## Architecture

This is a **React + TypeScript + Vite** app styled with **Tailwind CSS v4** and animated with **Motion (Framer Motion)**. It is a timebanking/credit-exchange sandbox — a neighborhood help marketplace where users exchange time credits.

### State management
All application state lives in `App.tsx` via `useState`. There is no external state library. Key state:
- `profiles` / `currentProfileId` — multi-user sandbox; profiles are switched to simulate different users
- `requests` — the list of `HelpRequest` objects; status transitions are: `open → accepted → completed` (or `cancelled`)
- `toasts` — ephemeral notification messages

### Credit / escrow logic (in `App.tsx`)
- `creditCost = duration * 2` (2 credits per hour)
- `reservedCredits` = sum of creditCost for the current user's `open` and `accepted` requests (simulated escrow)
- `availableCredits = currentProfile.credits - reservedCredits`
- Credit transfer happens only in `handleConfirmSuccess`: deducts from asker, adds to helper

### Types (`src/types.ts`)
Two core types: `HelpRequest` (with `RequestStatus` union) and `UserProfile`.

### Data (`src/data.ts`)
Static seed data: `INITIAL_PROFILES`, `INITIAL_REQUESTS`, `CATEGORIES`. This is the only data source — no backend or persistence.

### Components
- `RequestCard` — renders a single help request with context-aware action buttons (accept / cancel / confirm success / confirm failure) based on `currentProfile` and request status
- `RequestFormModal` — modal form to create a new help request; validates against available credits
- `CreditStats` — displays credit summary (appears to be available but not rendered in current `App.tsx`)
- `NotificationToast` — stacked toast notification system; each toast auto-dismissed by the consumer via `handleDismissToast`
- `Header` — standalone header component (not currently used in `App.tsx`)

### UI layout
The app renders as a **phone mockup chassis** on desktop (`max-w-[440px]`, `sm:rounded-[46px]`) that fills the full viewport on real mobile. Bottom nav has 4 tabs (Discover, My Tasks, Wallet, Members) with a floating action button (FAB) for new requests.
