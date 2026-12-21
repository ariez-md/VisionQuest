# VisionQuest

Gamified task tracker. Quests replace the to-do list, completing them earns XP and moves an animated runner along a journey trail, and streaks keep the daily habit alive.

## Features 

- **Quests** - daily, weekly, and one-time tasks with XP rewards and a cap on open work.
- **XP and levels** - rewards scale with task type and the active runner's buff, throttled by a daily soft and hard cap.
- **Journey** - every completion pushes the runner forward on a metre-based trail.
- **Streaks** - consecutive active days, shown on a heatmap.
- **Collectibles** - rare drops from completed quests, capped per day.
- **Events** - grouped quests with a checklist, a photo album, and per-item progress.
- **Characters** - six unlockable runners, each with an XP, distance, or shield buff.

## Stack

| Layer | Technology |
| --- | --- |
| Client | React 19, Vite 7, React Router 7, Tailwind CSS 4 |
| Server | Node.js, Express 4 |
| Database | MongoDB |

## Requirements

- Node.js 20 or newer
- MongoDB

## Setup

```bash
cd client && npm install
cd ../server && npm install
```

## Run

```bash
# terminal 1
cd server
npm run dev
```

```bash
# terminal 2
cd client
npm run dev
```

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `4000` | API port |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017` | Mongo connection string |
| `MONGODB_DB` | `visionquest` | Database name |

## API

**Auth**

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/auth/register` | Create an account |
| `POST` | `/auth/login` | Sign in |
| `POST` | `/auth/demo` | Start a throwaway demo account |
| `POST` | `/auth/logout` | Sign out |
| `GET` | `/auth/session` | Current user and all their data |
| `POST` | `/auth/password/forgot` | Request a reset link |
| `POST` | `/auth/password/reset` | Redeem a reset token |

**Quests**

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/tasks` | Create |
| `PATCH` | `/tasks/:id` | Update |
| `DELETE` | `/tasks/:id` | Delete |
| `POST` | `/tasks/:id/toggle` | Complete or reopen |

**Events**

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/events` | Create |
| `PATCH` | `/events/:id` | Update |
| `DELETE` | `/events/:id` | Delete |
| `POST` | `/events/:id/items` | Add a checklist item |
| `PATCH` | `/events/:id/items/:itemId` | Update an item |
| `DELETE` | `/events/:id/items/:itemId` | Delete an item |
| `POST` | `/events/:id/items/:itemId/toggle` | Complete an item |
| `POST` | `/events/:id/photos` | Upload a photo |
| `DELETE` | `/events/:id/photos/:photoId` | Delete a photo |

**Profile** — `PATCH /me`, `/me/preferences`, `/me/avatar`, `/me/journey`.

## Tests

Two suites, both run by CI on every push (`.github/workflows/ci.yml`).

```bash
# API integration tests (needs MongoDB on 127.0.0.1:27017)
cd server
npm test

# Browser end-to-end suite (needs MongoDB; boots the API and Vite itself)
cd e2e
npm install
npx playwright install chromium
npm test
```

The end-to-end suite starts the API on port 4100 against a `visionquest_e2e`
database and Vite on port 5199, then points Vite at that API. Every test signs
in as its own freshly seeded demo account, so tests never share state. To run
against a stack you already have running, set `VQ_BASE`; to reuse a different
Mongo, set `MONGODB_URI`.

| Spec | Covers |
| --- | --- |
| `journey.spec.js` | Landing to login to demo, completing a quest, filtering and creating quests, creating an event, badge and command palette, 404 |
| `dashboard.spec.js` | Dashboard hierarchy: one heading, one highlighted quest, streak chip and its dialog, phone layout and tap sizes |
| `notifications.spec.js` | Notification and "Coming up" deep links, route titles |
| `focus-timer.spec.js` | Focus session survives its dialog closing and announces completion |
| `onboarding.spec.js` | A brand new account's empty dashboard and empty-events entry point |
| `responsive.spec.js` | No horizontal overflow on every route from 320px up, including a raised root font size |
| `a11y.spec.js` | axe-core WCAG 2.2 A/AA and best-practice pass on every route at three widths |

## Layout

```
client/
  src/components/   shared UI, including the canvas runner and journey card
  src/context/      app state and task actions
  src/lib/          game rules (gamification, journey, collectibles), API client
  src/pages/        one file per route
e2e/
  tests/            Playwright specs and the demo-account fixture
server/
  src/routes/       HTTP handlers
  src/domain.js     business rules, independent of Express
  src/db.js         Mongo connection, indexes, one-time backfills
  test/             integration suite
```

