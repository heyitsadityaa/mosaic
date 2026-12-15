  <p align="center">
    <img width="1920" height="1080" alt="mosaic" src="https://github.com/user-attachments/assets/051ee680-470f-40da-bf77-51fdbed58cda" />
  </p>
  
# MOSAIC

**A habit tracker built from cells.**
Track focus, build streaks, see your year in cells.

<!--
  MEDIA
  Add a hero image, screenshot gallery, or short demo video here.

  Example:
  <p align="center">
    <img src="docs/media/hero.png" alt="Mosaic app screens" width="900" />
  </p>

  Or:
  <video src="docs/media/demo.mp4" controls></video>
-->

## The Idea

Mosaic is a mobile-first habit tracker for habits measured in time. Instead of ticking a box, you start a focus session; the minutes you put in accumulate into a per-habit heatmap — a quiet grid that shows your year at a glance.

Mosaic is an attempt to make habit tracking feel like a record of attention rather than a game. It is deliberately monochrome and editorial: Inter for the interface, JetBrains Mono for time, hard edges, hairlines, no shadows, and one green heat ramp.

Colour is data. Outside the heatmap, the only colour in the product is the Google mark and the profile avatar ring. Habit colours exist in the database but are intentionally not rendered.

The longer-term goal is a calm, fast habit system across surfaces: a phone app first, then home-screen widgets, then a local-first and desktop version.

## What works today — Phase 1

- Google-only sign-in with a persistent session.
- Habits dashboard with per-habit cards: streak, today's focus time, a 90-day mini heatmap, and a start/stop control.
- Habit detail with a flip-clock timer, a three-month heatmap, today's sessions, and edit/delete actions.
- A draggable floating focus timer (picture-in-picture) plus a landscape fullscreen timer.
- Create, rename, and archive habits.
- Analytics per habit: year/month/week total focus, current streak, and daily average.
- Profile with light/dark/system appearance, account details, and sign out.
- Loading, empty, and offline states, with Sentry monitoring wired into the app.

## Architecture

Mosaic is a pnpm + Turborepo monorepo:

| Path            | What it is                                                                              |
| --------------- | --------------------------------------------------------------------------------------- |
| `apps/mobile`   | Expo Router / React Native app with NativeWind, TanStack Query, Zustand, and Reanimated |
| `apps/api`      | NestJS REST API with Better Auth, Drizzle, and OpenAPI docs                             |
| `packages/auth` | Shared Better Auth configuration and Expo client                                        |
| `packages/db`   | Drizzle schema, relations, and migrations                                               |
| `docs/`         | Decision records and the product roadmap                                                |
| `DESIGN.md`     | Design system and screen-by-screen specifications                                       |

The API uses a Better Auth session for identity, scopes every resource query to the signed-in user, and enforces a server-side day-lock so only today's entries can be written.

## Design and decisions

- `DESIGN.md` — the monochrome design system, components, and screen specs. The current Penpot file is `mosaic-habit-ui-02-main`.
- `docs/overview.canvas` — the product roadmap and feature phases.
- `docs/decisions/` — the database, authentication, and API decision records.
- `todo.md` — the current open work.

## Android releases

Preview and production APKs are built locally with Gradle and signed with the
same release key. Production APKs are published as GitHub Releases. See
`docs/release-android.md` for setup, versioning, and the release checklist.

## Roadmap

- **Phase 1 (current):** timer habits, per-habit heatmaps, analytics, profile, light/dark parity.
- **Phase 2:** home-screen heatmap widgets and number tracking.
- **Phase 3:** local-first mobile and a desktop app.
- Also explored in the design: Pomodoro/stopwatch modes and multi-session playback.

Mosaic is in active development. The core Phase 1 flows are implemented; backend hardening, tests, and later-phase features are still open.
