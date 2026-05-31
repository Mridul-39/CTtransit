use vite only if you have use vite till now.

---

## 1. The feature in one line

The agency composes an alert **once**; the platform fans it out automatically to multiple channels (website, transit-app feed, email/SMS subscribers, and — later — social/push), with per-channel delivery status.

**Why it matters (carry into the deck):**
- **Riders:** receive alerts where they already are (push, not pull) — right channel, right moment.
- **Agency:** one composer instead of manually re-posting to Twitter/email/etc. during a disruption → faster, consistent, less work.
- **Exemplifi:** a **channel-adapter framework** built once, inherited by every tenant → reusable infra, premium tier, deeper lock-in.

---

## 2. Scope (MVP vs phased — keep MVP tight)

| Phase | Channels / capability | In prototype? |
|---|---|---|
| **MVP** | Channel-adapter framework + **Website** (existing, locked on) + **GTFS-Realtime feed** (already produced via API/Web Module) + **Email/SMS subscribers** | ✅ Build fully |
| Phase 2 | X/Twitter, Push notifications | ⬜ Show as "Coming soon" disabled cards |
| Phase 3 | Per-channel reach analytics + smart targeting refinement | ⬜ Seed the Delivery Status view; mark analytics as Phase 3 |

Showing Phase 2/3 as visibly-disabled tells the reviewer you scoped deliberately.

---

## 3. Data model additions

```ts
// New entity: Channel (configured per agency — this IS the adapter framework, made visible)
type ChannelType = "website" | "gtfs_rt" | "email_sms" | "twitter" | "push";
type ChannelStatus = "connected" | "not_configured" | "coming_soon";

interface Channel {
  id: string;
  type: ChannelType;
  name: string;              // "Agency Website", "Transit App Feed (GTFS-RT)", "Email & SMS Subscribers"
  status: ChannelStatus;
  enabled: boolean;          // toggled on the Channels page
  locked?: boolean;          // website = true (cannot disable)
  reach: number;             // subscribers or est. audience (for display)
  lastDeliveryAt?: string;   // ISO date
  config: Record<string, unknown>;
}

// Change to existing Alert: which channels it was published to + optional per-channel override
interface AlertChannelSelection {
  channelId: string;
  enabled: boolean;
  overrideMessage?: string;  // e.g. 160-char SMS variant
}
// Alert gains:  channels: AlertChannelSelection[]

// New entity: per-alert, per-channel delivery record (powers Delivery Status + future analytics)
type DeliveryStatus = "pending" | "sent" | "failed";
interface AlertDelivery {
  id: string;
  alertId: string;
  channelId: string;
  status: DeliveryStatus;
  sentAt?: string;
  reach?: number;            // recipients/impressions
  error?: string;
}
```

Seed `data/channels.json`, extend `data/alerts.json` with `channels[]`, add `data/deliveries.json`.

**Seed channels:**
| id | type | name | status | enabled | locked | reach |
|---|---|---|---|---|---|---|
| ch_web | website | Agency Website | connected | true | true | — |
| ch_feed | gtfs_rt | Transit App Feed (GTFS-RT) | connected | true | false | 1.2M app users |
| ch_subs | email_sms | Email & SMS Subscribers | connected | true | false | 8,430 subscribers |
| ch_x | twitter | X / Twitter | coming_soon | false | false | — |
| ch_push | push | Push Notifications | coming_soon | false | false | — |

---

## 4. New & changed screens

### 4.1 CHANGED — Create New Alert (`/alerts/new`)

Add **one new section** between "Affected Services" and "Active Period" (or after Active Period — your call):

**Section "Publish to Channels"** — subtitle: *"Choose where this alert is broadcast. The website is always included."*

- Render each **enabled** channel as a toggle row:
  - Left: channel icon + name + reach (e.g. "Email & SMS Subscribers · 8,430 subscribers")
  - Right: toggle switch. **Website row is locked ON** (toggle disabled, shows a small lock).
  - GTFS-RT and Email/SMS default ON; user can toggle off.
- Below the email/SMS row, when enabled, show an **optional override field**: `SMS message (optional, 160 chars)` with a live character counter — because long descriptions don't fit SMS. Placeholder: `Defaults to the alert title if left empty.`
- **Coming-soon channels** (X, Push) render as disabled rows with a muted `Coming soon` pill.
- Small helper line at the bottom: *"Estimated reach: ~1.2M"* (sum of enabled channel reach) — updates as toggles change.

Everything else on this screen stays per `build-spec.md §3.2`.

---

### 4.2 NEW — Channels (settings) (`/settings/channels`)

Add **"Channels"** to the Settings nav group (under API Keys).

- **Title:** "Channels" · **Subtitle:** "Manage where your alerts are published."
- **Top-right:** `Add Channel ⊕` (opens config; for prototype can be a stub)
- **Grid of channel cards** (one per channel). Each card:
  - Icon + channel name
  - Status pill: `Connected` (green) / `Not configured` (gray) / `Coming soon` (muted)
  - Reach line (e.g. "8,430 subscribers" / "1.2M app users")
  - "Last delivery: Mar 25, 2026, 10:16 AM" (from `lastDeliveryAt`)
  - Enable/disable toggle (disabled+locked for Website; disabled for coming-soon)
  - `Configure →` link (opens 4.3)
- Reuse card styling + status badges from the design system.

This page is the visible form of the **adapter framework** — make it look extensible (the "Add Channel" affordance signals "more channels plug in here").

---

### 4.3 NEW — Configure Channel (`/settings/channels/:id`)

Per-channel config form (fields vary by type). `← Back` + Title "Configure [Channel Name]".

- **Email & SMS** (`ch_subs`):
  - Sender Name (text) · Reply-to Email (text) · SMS Sender ID (text)
  - "Subscriber management" note: riders subscribe by route on the public site `[Phase 2]`
  - Toggle: "Allow riders to subscribe to specific routes" (on)
- **GTFS-RT Feed** (`ch_feed`):
  - **Feed URL** (read-only, auto-generated): `https://cttransit.alerts.exemplifi.io/api/gtfs-rt/alerts.pb` + copy button
  - Note (green box): *"This feed is generated automatically from your active alerts and consumed by transit apps (Google Maps, Transit, etc.). No setup required."*
  - Auth: "Uses your existing API key" → links to API Keys page
- **Website** (`ch_web`): read-only — "Alerts publish to your website automatically via the embedded Web Module."
- **X / Twitter** & **Push**: show `Coming soon` state + a "Notify me" stub.
- Footer: `Save Changes 💾`

---

### 4.4 NEW — Alert Delivery Status (`/alerts/:id/delivery`)

Opened from an alert card's **⋮ kebab → "Delivery status"** (add this menu item).

- `← Back` · Title: "Delivery Status" · subtitle = the alert title.
- **Summary strip:** total reach, channels delivered, sent timestamp.
- **Table.** Columns: **Channel | Status | Sent At | Reach | Actions**
  - Status pill: `Sent` (green) / `Pending` (amber) / `Failed` (red).
  - Actions: `Resend` (for failed/sent).
- **Note (Phase 3 hook):** a muted callout — *"Open/click analytics per channel coming soon"* — so the reviewer sees the reach-loop roadmap.

**Seed deliveries** for one alert (e.g. "Service delays due to severe weather on Route 101"):
| Channel | Status | Sent At | Reach |
|---|---|---|---|
| Agency Website | Sent | Mar 11, 2026, 7:02 AM | — |
| Transit App Feed (GTFS-RT) | Sent | Mar 11, 2026, 7:02 AM | 1.2M |
| Email & SMS Subscribers | Sent | Mar 11, 2026, 7:03 AM | 8,430 |

---

## 5. New shared components

Built on top of the `build-spec.md §4` inventory:

1. **ChannelToggleRow** — icon + name + reach + switch (+ locked state). Used in the composer.
2. **ChannelCard** — used on the Channels page.
3. **DeliveryStatusBadge** — Sent / Pending / Failed pill.
4. **ReachEstimate** — sums enabled channel reach, live-updates.
5. **CharCounter** — for the 160-char SMS override.

---

## 6. Navigation changes summary

- Settings nav group gains **Channels** (between API Keys and the rest, or right after API Keys).
- Alert card kebab menu gains **Delivery status**.
- Create Alert screen gains the **Publish to Channels** section.

---

## 7. Tech / deployment notes (Vercel)

- **Stack:** Next.js 14 App Router + TypeScript + Tailwind. No backend — read from `/data/*.json` via simple server components or a tiny in-memory store. Mutations can be optimistic/local (it's a prototype).
- **Styling:** encode the design tokens from `build-spec.md §1.1–1.2` in `tailwind.config.ts` (`theme.extend.colors`) + a few CSS variables. Inter font via `next/font`.
- **Icons:** `lucide-react` (bell, tag, file, database, route, building, key, radio/broadcast for channels, mail, smartphone, check, etc.).
- **Routing:** mirror `build-spec.md §4` + the new routes above.
- **Deploy:** push to GitHub → import in Vercel → deploy. Zero config. Or `npx vercel` from the project root.
- **Keep it demo-grade:** toggles, navigation, and the publish→delivery flow should *work* (state updates); persistence is not required.

---

## 8. Claude Code kickoff prompt (paste this)

```
I'm building an interactive prototype of a transit alerts admin dashboard,
deployable to Vercel. Stack: Next.js 14 (App Router) + TypeScript + Tailwind,
mock JSON data, no backend.

I'm attaching two specs:
1. build-spec.md — the existing product (design system, app shell, 12 screens, enums, CRUD scaffold).
2. feature-spec-multichannel.md — a NEW feature ("Multi-Channel Alert Publishing")
   that layers on top, with new/changed screens.

Please:
1. Scaffold the Next.js app with the design system from build-spec.md §1
   (deep forest green #1B4332 primary, sage table headers #E8F0E9, light-gray app bg,
   Inter font) encoded in tailwind.config.ts.
2. Build the app shell (sidebar nav + Settings group) and these screens, using
   mock JSON seed data from the spec's seed tables:
   - Service Alerts list, Create Alert (WITH the new "Publish to Channels" section),
     Alert Delivery Status
   - Channels (settings) + Configure Channel
   - (stub the other screens — Alert Types, Templates, Routes, Agency, API Keys —
     as simple list pages so nav works)
3. Make the multi-channel flow interactive: toggling channels updates the live
   reach estimate; "Delivery status" opens from an alert's kebab menu and shows
   per-channel Sent/Pending/Failed.
4. Show Phase 2 channels (X/Twitter, Push) as disabled "Coming soon" cards.

Prioritize the multi-channel screens (that's the feature being demoed); the rest
just needs to look consistent and let navigation work. Keep it deploy-ready for Vercel.
```
---

