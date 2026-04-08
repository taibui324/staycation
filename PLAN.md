# Plan: Centralized Social & Booking Channel Analytics Dashboard

## Context

**What:** A unified analytics dashboard MVP for short-term rental hosts that aggregates metrics from multiple channels into one real-time view, and includes a Kanban board + weekly calendar for managing both manual operational tasks and incoming bookings from Airbnb and Booking.com.

**Why:** Hosts currently juggle 5+ separate platforms (Airbnb, Booking.com, Facebook, Instagram, TikTok) with no single view of performance. GoHost solves operations but not analytics. No dominant SEA-focused analytics + task management product exists.

**Intended outcome:** Hosts connect their channels once, see reach/engagement/conversions in one dashboard, manage bookings on a calendar, and track operational/content tasks on a Kanban board — all in one app.

---

## Scope

### MVP (v1) — What We're Building

**Channels (Official APIs only):**
| Channel | API | Status |
|---|---|---|
| Instagram | Meta Graph API | ✅ Available |
| Facebook Pages | Meta Graph API | ✅ Available (same API) |
| TikTok | TikTok Marketing API | ✅ Available (business account required) |
| Booking.com | Booking.com Connectivity API | ⚠️ Requires partner approval |
| Airbnb | Airbnb Partner API | 🔴 RESTRICTED — no public access |

> **Airbnb limitation:** Airbnb's Partner API requires a formal 4–8 week partnership approval process. For MVP, we'll use **iCal sync** for calendar/availability only, and **manual revenue entry** as a workaround. Note this gap clearly to users.

**Metrics tracked:**
- Reach & impressions
- Engagement (messages, comments, inquiries, DMs)
- Conversions & bookings (revenue, booking count)

### Tenant & Booking Management (Calendar-First)

**Core idea:** Incoming bookings from Airbnb and Booking.com flow into the app via their APIs and appear as events on the **weekly calendar view**. The Kanban board handles manual tasks separately. Both share the same calendar — one unified timeline.

**How it works:**
1. Host connects their Airbnb and Booking.com accounts (via OAuth/API)
2. When a guest books on either platform, the API pushes the booking info
3. The booking appears on the calendar as a **blocked date range** (check-in → check-out)
4. The event is **collapsed by default** — shows a count badge when multiple bookings overlap
5. Click/expand the event → full guest profile panel slides in
6. Host manages **operational tasks** (cleaning, check-in prep) manually on the Kanban board
7. New booking arrival triggers **in-app badge** on the sidebar + **toast notification**

**Guest profile panel (on click):**
- Guest full name
- Contact (phone, email)
- Number of guests (adults, children, infants)
- Check-in type (self-checkin / meet-and-greet)
- Special requests / notes
- Source platform (Airbnb or Booking.com) + booking reference ID
- Check-in / check-out dates
- Total revenue for this booking

**Booking display logic:**
- Single booking: full-width colored event block on calendar (check-in date to check-out date)
- Overlapping/back-to-back bookings: collapsed to a badge showing count (e.g., "3 bookings"), expand on click to see individual bookings stacked
- Color-coded by source platform: Airbnb = one color, Booking.com = another color

**Notifications:**
- In-app badge on sidebar nav (booking count badge)
- Toast notification popup on new booking arrival (auto-dismiss after 5s)

**Important constraints:**
- Airbnb API is restricted — MVP uses **iCal sync** for availability + **manual entry** for booking details until partner API is approved
- Booking.com API requires partner approval — manual entry fallback for MVP
- Auto-generated operational tasks from bookings are **not in scope** for MVP — host creates Kanban tasks manually

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        React Frontend                        │
│  (Dashboard, Channel Connect, Metric Cards, Charts)           │
└──────────────────────┬──────────────────────────────────────┘
                       │ Supabase Auth (JWT)
                       ▼
┌──────────────────────────────────────────────────────────────┐
│                     Supabase Backend                          │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────────┐  │
│  │  PostgreSQL  │  │ Edge Funcs   │  │   Realtime        │  │
│  │  (metrics,   │  │ (API fetch   │  │   (live updates)  │  │
│  │   channels,  │  │  + refresh)  │  │                   │  │
│  │   users)     │  │              │  │                   │  │
│  └──────────────┘  └──────────────┘  └───────────────────┘  │
└──────────────────────────────────────────────────────────────┘
                       │
        ┌──────────────┼──────────────┐
        ▼              ▼              ▼
   Meta Graph      TikTok API    Booking.com
     API           (OAuth2)       API
```

---

## Database Schema (Supabase PostgreSQL)

### Tables

**`profiles`** — extends auth.users
```
id              uuid (FK auth.users)
full_name       text
avatar_url      text
timezone        text default 'Asia/Ho_Chi_Minh'
created_at      timestamptz
```

**`channels`** — connected platforms per user
```
id              uuid PK
user_id         uuid FK profiles
platform        text ('instagram'|'facebook'|'tiktok'|'booking'|'airbnb')
account_name     text
account_id      text (platform's account ID)
access_token    text (encrypted)
refresh_token   text (encrypted)
token_expires_at timestamptz
is_active       boolean default true
connected_at    timestamptz
```

**`metrics`** — aggregated metrics per channel per day
```
id              uuid PK
user_id         uuid FK profiles
channel_id      uuid FK channels
date            date
impressions     integer
reach           integer
engagement      integer  (comments + messages + inquiries)
bookings        integer
revenue         numeric
created_at      timestamptz
UNIQUE(channel_id, date)
```

**`refresh_jobs`** — tracks last sync per channel
```
id              uuid PK
channel_id      uuid FK channels
last_synced_at  timestamptz
status          text ('success'|'failed'|'pending')
error_message   text
next_retry_at   timestamptz
```

**`manual_entries`** — Airbnb/manual revenue entries
```
id              uuid PK
user_id         uuid FK profiles
date            date
revenue         numeric
bookings        integer
notes           text
```

**`bookings`** — incoming bookings from Airbnb/Booking.com
```
id              uuid PK
user_id         uuid FK profiles
channel_id      uuid FK channels (nullable — manual entries have no channel)
source          text ('airbnb'|'booking'|'manual')
external_id     text (booking ID from the platform)
guest_name      text
guest_email     text
guest_phone     text
guest_count     integer
check_in        date
check_out       date
check_in_type   text ('self'|'meet'|null)
special_requests text
revenue         numeric
status          text ('upcoming'|'active'|'completed'|'cancelled')
created_at      timestamptz
synced_at       timestamptz (last time this was updated from platform)
```

**`properties`** — host's rental units/listings
```
id              uuid PK
user_id         uuid FK profiles
name            text
platform_refs   jsonb ({airbnb_id, booking_id, etc.})
address         text
created_at      timestamptz
```

---

## API Integration Layer

### Meta Graph API (Instagram + Facebook)
- **Auth:** OAuth2 → Page/IG account token
- **Endpoints:**
  - `GET /{ig-user-id}/insights?metric=impressions,reach,follower_count`
  - `GET /{ig-user-id}/media?fields=id,caption,media_type,timestamp`
  - `GET /{page-id}/insights?metric=page_impressions,page_engagements`
- **Refresh:** Access tokens are long-lived (60 days), auto-refresh via Edge Function
- **Rate limits:** 200 calls/hour per app — cache aggressively

### TikTok Marketing API
- **Auth:** OAuth2 → Advertiser account
- **Scopes needed:** `campaign.read`, `analytics`
- **Endpoints:**
  - `GET /open_api/v1.3/data/basic/stats/` (video-level stats)
  - `GET /open_api/v1.3/user/info/` (account info)
- **Rate limits:** 100 calls/minute — schedule refresh jobs

### Booking.com Connectivity API
- **Auth:** API key + hotel ID
- **Provides:** Reservations with full guest details, availability, rates
- **Webhook:** Booking.com can push new reservations via webhook — ideal for real-time toast notifications
- **Note:** Requires partner approval + property registration
- **Fallback (MVP):** Manual entry form for booking details

### Airbnb iCal + Manual Booking Entry
- **Calendar:** iCal URL sync (Edge Function cron) — availability only
- **Bookings:** Manual entry form in dashboard (host enters guest details manually)
- **Future:** Apply for Airbnb Partner API once product has traction → enables auto booking pull

---

## Booking Integration

### Flow
```
Airbnb / Booking.com
        │
        ▼ (Webhook or polling)
Supabase Edge Function (fetch-bookings)
        │
        ▼ (write to bookings table + trigger Realtime)
React Frontend
        │ (Realtime subscription)
        ▼
Booking event appears on calendar
        + in-app badge updates
        + toast notification fires
```

### Webhook Handler (Preferred — Booking.com)
- Booking.com sends POST webhook on new reservation
- Edge Function `webhook-booking-com` receives, validates signature, writes to `bookings` table
- Supabase Realtime fires → frontend calendar updates + badge + toast

### Polling Fallback (Airbnb)
- No public webhook available
- Supabase cron job runs every 2 hours on `fetch-bookings` Edge Function
- Reads iCal for availability, manual entries for booking details
- Marks bookings with `synced_at` timestamp

---

## Data Refresh Strategy

| Channel | Refresh Frequency | Method |
|---|---|---|
| Instagram | Every 4 hours | Supabase Edge Function cron |
| Facebook | Every 4 hours | Supabase Edge Function cron |
| TikTok | Every 6 hours | Supabase Edge Function cron |
| Booking.com | Every 2 hours | Supabase Edge Function cron + webhook for new bookings |
| Airbnb | Every 2 hours | Supabase Edge Function (iCal + manual entry) |

**Real-time feel:**
- Supabase **Realtime** subscriptions on `metrics` table → dashboard updates
- Supabase **Realtime** on `bookings` table → calendar + badge + toast

**Notifications (new booking):**
- In-app badge on sidebar nav (booking count)
- Toast notification (auto-dismiss 5s) via React toast library (e.g., `react-hot-toast`)

---

## Frontend Pages

### 1. Onboarding / Channel Connect
- OAuth2 flow per platform
- "Connect Instagram" → Meta OAuth → store token
- Display connected accounts with disconnect option

### 2. Dashboard (Home)
- **Metric cards** per channel: Impressions, Reach, Engagement, Bookings
- **Comparison bar:** This week vs last week (% change)
- **Chart:** 30-day trend line (impressions + engagement overlay)
- **Chart:** Channel mix (pie/donut — which platform drives most)
- **Recent bookings feed:** Live log of bookings from all OTAs

### 3. Board (Kanban + Calendar)
- **View toggle:** Kanban board | Weekly calendar — one button switch
- **Kanban view:**
  - User-created columns (drag to reorder)
  - Cards with title, category tag, priority dot, due date
  - Drag-and-drop cards between columns
  - Ideas quick-capture bar at top
  - Filter bar (category, priority, due date)
  - Template wizard on first load
- **Calendar view (shared — bookings + tasks):**
  - Weekly/agenda format — day-by-day view
  - **Bookings** from Airbnb/Booking.com appear as colored event blocks (check-in → check-out date range)
  - **Tasks** with due dates appear as smaller event blocks
  - Airbnb bookings = blue, Booking.com = green, Tasks = neutral
  - Multiple overlapping bookings → collapsed badge (e.g. "3 bookings"), expand on click
  - Click any event → detail panel (guest profile for bookings, task card for tasks)
- **Card detail panel:** Title, description (markdown), category, priority, due date, created date
- **Booking detail panel:** Guest name, email, phone, guest count, check-in type, special requests, dates, revenue, source platform

### 4. Channel Detail
- Deep dive per platform
- Individual post/video performance
- Best performing content

### 5. Revenue Summary
- Total revenue across all channels
- Revenue by channel (bar chart)
- Manual Airbnb entry form

### 6. Settings
- Connect/disconnect channels
- Notification preferences
- User profile

---

## Tech Stack

### Backend
- **Supabase** (auth, PostgreSQL, Realtime, Edge Functions, Storage)
- **Supabase Edge Functions** — API fetching, token refresh, scheduled cron
- **pg (node-postgres)** for direct DB access in Edge Functions

### Frontend
- **React 18** + **Vite** (fast dev + build)
- **TypeScript**
- **Recharts** — charts (lightweight, React-native)
- **Tailwind CSS** — styling
- **@supabase/supabase-js** — client + Realtime
- **React Query (TanStack Query)** — server state, caching, background refetch
- **React Router v6** — routing
- **Lucide React** — icons
- **@dnd-kit/core + @dnd-kit/sortable** — drag-and-drop for Kanban
- **react-big-calendar** — weekly calendar view (or FullCalendar community)

### Infrastructure
- **Supabase** hosted tier (free tier covers MVP)
- **Vercel** — frontend deployment
- **GitHub** — repo + Actions CI

---

## MVP Implementation Phases

### Phase 1 — Foundation (Day 1–2)
- [ ] Supabase project setup (auth, DB, RLS policies)
- [ ] Run DB migrations (schema above — includes boards, columns, tasks tables)
- [ ] Vite + React + TypeScript + Tailwind scaffold
- [ ] Supabase client setup + auth flow (login/signup)
- [ ] App shell with sidebar navigation (Dashboard, Board, Settings)

### Phase 2 — Analytics Dashboard (Day 3–5)
- [ ] Dashboard page shell with metric cards
- [ ] Meta OAuth2 flow (Instagram + Facebook connect)
- [ ] Store tokens in `channels` table (encrypted)
- [ ] Edge Function to fetch IG/FB insights daily
- [ ] Render real data in dashboard with Recharts
- [ ] 30-day trend line chart

### Phase 3 — TikTok + OTA Integration (Day 6–7)
- [ ] TikTok OAuth2 flow
- [ ] Edge Function to fetch TikTok stats
- [ ] Booking.com API integration (if partner approved)
- [ ] Manual Airbnb revenue entry form
- [ ] Channel comparison charts (pie/donut)

### Phase 4 — Kanban Board (Day 8–10)
- [ ] Board page with column builder (add/rename/delete/reorder columns)
- [ ] Card CRUD: create, edit, delete, drag between columns
- [ ] Category tags (content/operations/review) + priority + due date
- [ ] Drag-and-drop via @dnd-kit
- [ ] Card detail slide-out panel
- [ ] Filter bar (by category, priority, due date)
- [ ] Ideas quick-capture bar
- [ ] Template wizard on first board load

### Phase 5 — Weekly Calendar View (Day 11–12)
- [ ] Calendar toggle button on Board page
- [ ] Weekly/agenda calendar view via react-big-calendar
- [ ] Tasks with due dates render as events
- [ ] Click event → card detail panel
- [ ] Category color coding matches Kanban cards
- [ ] Smooth toggle animation between views

### Phase 6 — Polish & Realtime (Day 13–14)
- [ ] Supabase Realtime subscriptions on dashboard
- [ ] Mobile-responsive layout
- [ ] Error handling + empty states
- [ ] Onboarding wizard (connect first channel + create first column)

---

## Key Risks & Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Airbnb API not accessible | Core metric missing | Manual entry form + iCal availability sync; apply for partner API in parallel |
| Meta token expires | Data stops flowing | Edge Function auto-refresh on schedule |
| Rate limit hits | Data gaps | Exponential backoff, cache aggressively, stagger requests |
| Booking.com partner approval | Delay on OTA channel | Start approval process early; use manual import for MVP |
| Multi-account complexity | User connects 5+ channels | Store `channel_id` + `user_id` clearly, filter all queries by user |

---

## Supabase Setup Steps

1. Create project at supabase.com
2. Enable **Email Auth** + optional **Google OAuth**
3. Run SQL in SQL Editor to create schema (profiles, channels, metrics, bookings, properties, boards, columns, tasks, manual_entries, refresh_jobs)
4. Enable **Row Level Security** — all tables: `user_id = auth.uid()` filter
5. Create Edge Functions: `fetch-instagram-metrics`, `fetch-tiktok-metrics`, `fetch-booking-com`, `webhook-booking-com`, `refresh-tokens`
6. Set up **cron** on Edge Functions via Supabase cron extension
7. Enable **Realtime** on `metrics` + `bookings` + `tasks` tables
8. Create webhook endpoint for Booking.com (`/webhooks/booking-com`)

---

## Verification

### Analytics Dashboard
- [ ] Sign up + login flow works
- [ ] Connect Instagram account via OAuth — token stored in DB
- [ ] Edge Function runs on schedule, metrics written to DB
- [ ] Dashboard shows live data (not placeholder)
- [ ] 30-day trend chart renders correctly
- [ ] Channel comparison pie chart renders
- [ ] Realtime updates appear within 5s of new data
- [ ] Mobile view renders correctly
- [ ] No console errors on any page
- [ ] RLS enforced — users can only see their own data

### Kanban Board
- [ ] Board page loads with template wizard on first visit
- [ ] Can create a new column (name + emoji + color)
- [ ] Can add a card to any column
- [ ] Cards display title, category tag, priority dot, due date
- [ ] Can drag card from one column to another
- [ ] Can drag to reorder cards within a column
- [ ] Can edit card in detail panel (all fields)
- [ ] Can delete a card
- [ ] Can delete/rename/reorder columns
- [ ] Filter by category works
- [ ] Filter by priority works
- [ ] Ideas quick-capture adds card to rightmost column
- [ ] Empty state renders when board has no columns

### Weekly Calendar View
- [ ] Toggle button switches from Kanban to Calendar view
- [ ] Weekly view renders with correct days
- [ ] Tasks with due dates show as colored event blocks
- [ ] Events are color-coded by category
- [ ] Clicking event opens card detail panel
- [ ] Previous/next week navigation works
- [ ] Empty days show no events gracefully

---

## Kanban Board Feature Design

### What It Is
A user-facing Kanban board inside the analytics app — letting hosts create, organize, and track both rental operations tasks and social media content tasks in one place.

### Key Decisions (already confirmed)
- **Location:** Feature in the app (not a dev tool)
- **Task types:** Hybrid — operational + content tasks together
- **Board structure:** Single board per user (all tasks in one view)
- **Columns:** Custom flexible columns — users create their own (Kanban-style)
- **Sharing:** Individual only, no team features in v1

---

### Option A — "Board Builder" (Recommended ⭐)

Users start with **zero default columns**. A first-time experience wizard prompts them to add their first columns. Default templates are offered (e.g., "Content Flow", "Ops Flow") but they can ignore and build from scratch.

**Columns:** User-created. A "New Column" button at the right edge creates a column inline. Each column has a name + optional emoji icon + color stripe. Drag to reorder columns.

**Cards:** Tasks live in columns. Each card has:
- Title (required)
- Description (markdown, optional)
- Category tag: `content` | `operations` | `review`
- Due date (optional)
- Priority: low / medium / high (color-coded)
- Created date (auto)

**Board Features:**
- Drag cards between columns (update status)
- Drag to reorder cards within a column
- Filter bar: filter by category, priority, due date
- Search cards by title
- Card quick-add button per column (+ at bottom)
- Click card → slide-out detail panel (full edit)
- "Ideas" quick capture bar at top (adds to rightmost column or a dedicated "Ideas" column)

**Why Recommended:**
- Lowest initial complexity — no opinionated defaults forcing a workflow
- Maximum flexibility — works for both task types without bias
- Users who want structure can apply templates; those who don't can start blank
- Funnel for v2: the "Ideas" column naturally becomes a content pipeline

---

### Option B — "Pre-built Hybrid Board"

Board launches with **4 default category lanes** across the top, with status sub-columns within each:

```
Ideas → To Do → In Progress → Review → Done
─────────────────────────────────────────────
📱 Content lane  (sub-filtered cards)
🏠 Operations lane (sub-filtered cards)
🔬 Review lane (sub-filtered cards)
✅ Done lane (sub-filtered cards)
```

Users can drag cards between lanes and statuses. Lanes are fixed (can't add new lanes), but columns within lanes are customizable.

**Why:**
- More opinionated — good for users who want guidance out of the box
- Cards tagged by category and grouped visually
- Cleaner for mobile (lanes collapse to tabs)

**Trade-offs:**
- Rigid — users can't rename or remove lanes
- More complex UI to start
- May be overkill for solo users

---

### Option C — "Kanban + Calendar Toggle"

Same as Option A (freeform Kanban) but with a **toggle view** — users can switch between Kanban board view and a calendar view (tasks grouped by due date). Both views share the same underlying task data.

**Why:**
- Content tasks especially benefit from calendar view ("post on Friday 3pm")
- Operations tasks benefit from Kanban ("cleaning queue")
- Both views reinforce the same data model

**Trade-offs:**
- Higher build cost (two full UI views instead of one)
- Calendar view adds significant complexity for MVP

---

### Final Design — Kanban Board + Weekly Calendar Toggle

We combine the best of Option A (Board Builder) with Option C (Calendar toggle):
- **Kanban view:** Users create their own flexible columns. No fixed lanes. Cards drag freely between columns.
- **Calendar view:** Weekly/agenda view — day-by-day, hour-by-hour. Good for scheduling specific posting times.
- **Toggle:** One button switches between Kanban and Calendar. Both share the same task data.
- **Category tags** on cards: `content` | `operations` | `review` — visible on both views
- **Templates:** First-time experience offers "Content Flow" and "Ops Flow" templates, but users can start blank
- **Ideas bar:** Quick capture bar at top — adds tasks to rightmost column, seeds the content pipeline

---

### Kanban Database Schema Additions

**`boards`**
```
id              uuid PK
user_id         uuid FK profiles
name            text default 'My Board'
created_at      timestamptz
updated_at      timestamptz
```

**`columns`**
```
id              uuid PK
board_id        uuid FK boards
name            text
emoji           text
color           text (hex, for column header stripe)
position        integer (for drag reorder)
created_at      timestamptz
```

**`tasks`**
```
id              uuid PK
column_id       uuid FK columns
title           text
description     text (markdown)
category        text ('content'|'operations'|'review'|null)
priority        text ('low'|'medium'|'high'|null)
due_date        date
position        integer (for drag reorder within column)
created_at      timestamptz
updated_at      timestamptz
```

---

### UI Component Sketch

**Page:** `/board` — full-screen board experience
- Top bar: Board name (editable) | Filter bar | + New Column button
- Board canvas: horizontally scrollable, columns as vertical lanes
- Column: colored header stripe, column name, card count, card list
- Card: title, category chip (colored), priority dot, due date badge
- Card detail panel: slides in from right on click

---

### Implementation Notes
- Use **@dnd-kit/core** for drag-and-drop (React-native, accessible, mobile-friendly)
- Persist position updates to DB on drag end (optimistic UI first)
- Supabase Realtime on `tasks` table for cross-device sync (future phase)
- Board state stored in React context; no global state library needed for MVP

---

## UI Design Prompt

Design system source: Airbnb Design System (VoltAgent/awesome-design-md)
Reference: https://github.com/VoltAgent/awesome-design-md/tree/main/design-md/airbnb/

---

### Design Language

**Aesthetic:** Airbnb Signature — warm white canvas, generous whitespace, warm near-black text, coral red brand accent. Travel-magazine editorial feel. Photography is the hero. Light, approachable, premium.

**Color Palette:**
| Token | Hex | Use |
|---|---|---|
| `--airbnb-bg` | `#ffffff` | Page canvas, card backgrounds |
| `--airbnb-text` | `#222222` | Primary text — warm near-black, never pure black |
| `--airbnb-text-secondary` | `#6a6a6a` | Captions, metadata, muted text |
| `--airbnb-text-disabled` | `rgba(0,0,0,0.24)` | Disabled states |
| `--airbnb-brand` | `#ff385c` | CTAs, active states, brand moments (Rausch Red) |
| `--airbnb-brand-hover` | `#e00b41` | Pressed/hover on brand elements (Deep Rausch) |
| `--airbnb-surface` | `#f2f2f2` | Secondary surfaces, nav buttons |
| `--airbnb-border` | `#c1c1c1` | Borders, dividers |
| `--airbnb-booking` | `#003580` | Booking.com booking blocks (deep navy) |
| `--airbnb-content-tag` | `#10B981` | Content category tag |
| `--airbnb-ops-tag` | `#F59E0B` | Operations category tag |
| `--airbnb-review-tag` | `#8B5CF6` | Review category tag |
| `--airbnb-dark-bg` | `#1a1a1a` | Dark surfaces (sidebar, modal overlays) |
| `--airbnb-dark-text` | `#f0f0f0` | Text on dark surfaces |

**Typography:**
- **Font:** Airbnb Cereal VF (variable) — fallback: `Circular, -apple-system, system-ui, Roboto, Helvetica Neue`
- **Weights:** 500–700 only. Never use thin weights.
- **Scale:**
  - Section Heading: 28px / 700 / line-height 1.43
  - Card Heading: 22px / 600 / line-height 1.18 / letter-spacing -0.44px
  - Feature Title: 20px / 600 / line-height 1.20 / letter-spacing -0.18px
  - UI Medium: 16px / 500 / line-height 1.25
  - Button: 16px / 500 / line-height 1.25
  - Body: 14px / 400 / line-height 1.43
  - Caption: 14px / 600 (salt feature)
  - Tag: 12px / 400–700 / line-height 1.33
  - Badge: 11px / 600 (salt feature)

**Spacing:** Base unit 8px. Scale: 4, 8, 12, 16, 24, 32, 48px

**Border Radius:**
| Value | Use |
|---|---|
| 4px | Subtle elements, dividers |
| 8px | Buttons, inputs |
| 14px | Badges, chips |
| 20px | Cards, listing cards |
| 32px | Large containers, search bar |
| 50% | Circular controls, nav buttons, avatars |

**Card Shadow (3-layer stack):**
```
rgba(0,0,0,0.02) 0px 0px 0px 1px,
rgba(0,0,0,0.04) 0px 2px 6px,
rgba(0,0,0,0.1) 0px 4px 8px
```

**Interactive Hover Shadow:**
```
rgba(0,0,0,0.08) 0px 4px 12px
```

**Focus Ring:**
```
0 0 0 2px ring (inherits element color)
scale(0.92) on circular controls
```

**Responsive Breakpoints (simplified):**
- Mobile: <550px
- Tablet: 550–950px
- Desktop: 950–1440px
- Large: 1440px+

---

### Screen 1 — Dashboard (Analytics Home)

**Layout:** Sidebar (collapsible on mobile) + main scrollable content area

**Sticky Header (Airbnb-style):**
- Logo left ("Stays" wordmark, Rausch Red `#ff385c`)
- Nav tabs center: Dashboard | Board | Settings
- Avatar right

**Below header — Hero row:**
- Welcome text: "Your listings at a glance" (Section Heading, 28px, weight 700)
- Date range picker (pill buttons: 7d / 30d / 90d)

**Metric Card Row:**
- 5 cards in a horizontal scroll row (mobile) / 5-column grid (desktop)
- Each card: white background, 20px border-radius, 3-layer shadow
  - Platform icon (top-left, 24px)
  - Platform name (Feature Title, 20px)
  - Large metric number (28px, weight 700)
  - % change badge (green/red arrow + %)
  - Mini sparkline (bottom)
- Cards: Instagram (brand coral), Facebook (brand coral), TikTok (brand coral), Booking.com (navy `#003580`), Airbnb (Rausch Red)

**Chart Row (2 columns desktop / stacked mobile):**
- Left: Line chart — 30-day trend, two lines (impressions = coral, engagement = purple). Airbnb-style: white card, 20px radius, generous padding.
- Right: Donut chart — channel mix. Same card style. Legend below.

**Recent Bookings Feed:**
- Heading: "Recent Bookings" (Card Heading, 22px)
- List of last 5 bookings: platform badge (colored pill) + guest name + date range + revenue. White card, 20px radius.

**Interactions:**
- Click metric card → Channel Detail page
- Date range picker updates all charts
- "Connect Channel" CTA (Rausch Red, 8px radius) if no channels connected

---

### Screen 2 — Board (Kanban View)

**Top bar:** "My Board" (editable inline, Section Heading) | Kanban/Calendar toggle pill | Filter icon | Avatar
**Toggle pill:** Airbnb style — `#f2f2f2` background pill with rounded buttons, active state uses Rausch Red

**Filter bar (below header):**
- Horizontal chip row: "All" | "Content" (emerald) | "Operations" (amber) | "Review" (purple)
- Priority filter chips: Low / Medium / High
- Search icon button
- Airbnb style: chips use 14px radius, 12px font, 8px padding

**Ideas bar:**
- Full-width input, 32px border-radius, 3-layer shadow (Airbnb search bar style)
- Placeholder: "Add an idea..." (Body, 14px, `#6a6a6a`)
- On submit → card added to rightmost column

**Board canvas (horizontal scroll):**
- Default template columns (first load): "Ideas" | "To Do" | "In Progress" | "Review" | "Done"
- Each column: white card surface, 20px radius, 3-layer shadow, vertical card stack
  - Column header: colored left stripe (4px wide, user-chosen color) + column name + card count badge
  - Column name editable inline (Feature Title, 20px)
  - "+ Add card" ghost button at bottom of each column
- Cards:
  - White surface, 14px radius, subtle shadow
  - Left border stripe: 4px, color = category (emerald=content, amber=ops, purple=review, gray=untagged)
  - Title: 2-line max, Body Medium (14px/500)
  - Category chip: 14px radius badge, 11px font, colored background
  - Priority dot: 8px circle (green/amber/red)
  - Due date badge: Tag style (12px, surface gray bg)
  - Drag handle: 6-dot grid icon, `#c1c1c1`, top-right
- Drag-and-drop: card lifts with `rgba(0,0,0,0.08) 0px 4px 12px` shadow on drag

**Card detail panel (slide-out from right):**
- 400px wide (desktop), full-screen (mobile)
- Airbnb-style: white panel, header with close X, form inputs with 8px radius, focus ring 2px coral
- Fields: Title (editable), Description (textarea, 8px radius), Category (dropdown, 8px radius), Priority (radio buttons with color dots), Due date (date input, 8px radius), Created at (read-only caption)
- Footer buttons: "Delete card" (text button, error red) | "Cancel" (outlined) | "Save" (Rausch Red filled, 8px radius)

---

### Screen 3 — Board (Calendar View / Weekly)

**Same top bar as Kanban.** Toggle shows "Calendar" active state (Rausch Red pill).

**Calendar header row:**
- Airbnb-style navigation: circular buttons (`50%` radius, `#f2f2f2` bg), left/right arrows
- Center: "Week of Apr 6, 2026" (Card Heading, 22px)
- "Today" pill button (8px radius, surface gray)
- "+ New Task" ghost button

**Week grid (Airbnb listing grid spacing):**
- 7 columns (Mon–Sun), rows from 8am–11pm
- Current day column: subtle `#f2f2f2` tint
- Airbnb card treatment: white cells, 4px radius, subtle dividers `#c1c1c1`
- Hour labels: 13px, `#6a6a6a`, left rail

**Events:**
- **Booking blocks** (Airbnb listing card feel):
  - Full-width colored block (check-in date to check-out date)
  - 14px radius, solid fill: Airbnb `#ff385c`, Booking.com `#003580`
  - Shows guest name + check-in date (white text, 12px badge)
  - Overlapping bookings: collapsed badge ("3 bookings", white pill, coral text), tap to expand stack
- **Task events:**
  - Smaller block, `#f2f2f2` surface, purple left border, 14px radius
  - Task title (12px, Body)

**Click event → Booking/Task detail panel** (same panel pattern as Kanban, slide-out from right)

---

### Screen 4 — Booking Detail Panel

**Trigger:** Click any booking block on calendar
**Layout:** Right slide-out panel, 400px (desktop) / full-screen (mobile)
**Header:** Source platform badge (Airbnb=coral pill, Booking.com=navy pill) + external booking ID (Caption) + close X
**Guest name:** Card Heading, 22px, `#222222`
**Status badge:** Pill chip (upcoming=emerald, active=coral, completed=gray, cancelled=error red)

**Info grid (Airbnb listing detail style):**
- 2-column layout for key info
- Date range: icon + "Mar 15 → Mar 18, 2026 (3 nights)"
- Revenue: "2,400,000 VND" (Card Heading, weight 700)
- Divider: `#c1c1c1` 1px line with 16px vertical margin

**Guest Profile section:**
- Section label: "Guest" (Feature Title, 20px, weight 600)
- Guest name, Email, Phone — Body style, 14px
- Guest count: "2 adults, 1 child" — Caption
- Check-in type badge: "Self check-in" / "Meet & greet" — 14px radius pill, surface gray
- Special Requests box (if any): amber warning style, rounded 8px, icon + text

**Notes:** Editable textarea, 8px radius, full width
**"Add to Kanban" button:** Outlined style, coral text, icon + text

**Footer:** "Edit Booking" (outlined) | "Delete" (text, error red) — 8px radius button style

---

### Screen 5 — Task Detail Panel

Same slide-out panel pattern as Screen 4.
**Header:** Task title (editable, Card Heading 22px) + Category chip + Priority dot
**Fields:** Description textarea (8px radius), Category dropdown, Priority radio (3 colored dots), Due date input, Created at caption
**Footer:** "Delete card" (error text) | "Cancel" (outlined) | "Save" (Rausch Red, 8px radius)

---

### Screen 6 — Channel Connect (Onboarding)

**Centered card layout, Airbnb hero feel:**
- App logo + "Connect your channels" (Section Heading, 28px, center)
- Subtext: "Link your accounts to see all your metrics in one place" (Body, 14px, `#6a6a6a`, center)

**Channel cards (vertical stack):**
- Each card: white, 20px radius, 3-layer shadow, horizontal layout
- Platform icon (32px) + platform name (Feature Title 20px) + "Connect" button
- Connected state: Rausch Red checkmark badge, "Connected" text, "Disconnect" text link
- Pending state: "Partner approval required — add manually" (Caption, gray)
- Buttons: Primary dark (`#222222` bg, white text, 8px radius) for Connect; outlined for Disconnect

**CTA footer:** "Go to Dashboard →" (Rausch Red filled, 8px radius, 48px tall — Airbnb CTA button feel)

---

### Global UI Patterns (Airbnb System)

- **Page background:** `#ffffff`
- **Text:** `#222222` warm near-black (never pure black)
- **Brand accent usage:** Only on CTAs, active states, selected tabs, badges
- **Card treatment:** White bg, 20px radius, 3-layer shadow stack
- **Button primary:** `#222222` bg, white text, 8px radius, hover lift shadow
- **Button brand:** `#ff385c` bg, white text, 8px radius
- **Button outlined:** `#c1c1c1` border, transparent bg, `#222222` text, 8px radius
- **Input focus:** `0 0 0 2px` ring, Rausch Red
- **Error focus ring:** `0 0 0 2px #c13515`
- **Avatar:** `50%` radius, `#f2f2f2` bg if no photo
- **Sidebar (dark mode):** `#1a1a1a` bg, `#f0f0f0` text, `#3a3a3a` borders
- **Pills/chips:** 14px radius, `#f2f2f2` bg, 12px font
- **Badges:** 14px radius, weight 600, salt feature
- **Micro label:** 8px, uppercase, `+0.32px` letter-spacing, weight 700

1. Supabase project + auth
2. DB schema + RLS
3. React app shell + routing
4. Instagram OAuth + metrics fetch
5. Dashboard with real IG data
6. Add TikTok
7. Add Booking.com + manual Airbnb entry
8. Charts + polish
