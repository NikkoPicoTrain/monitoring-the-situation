# Mobile Compatibility Assessment

## TL;DR

**Yes — mobile browser viewing is absolutely achievable without an overhaul.**
The current stack (React + Vite + MapLibre GL + Firebase Hosting) is already
web-standard and runs on mobile WebGL browsers. The main work is CSS/layout
adaptation, not a rewrite. A native app is also possible later via a thin
wrapper, and both paths share the same codebase.

---

## Current State

| Area | Status | Notes |
|------|--------|-------|
| Viewport meta tag | Present | `<meta name="viewport" content="width=device-width, initial-scale=1.0">` already in `index.html` |
| Touch events | Partial | MapLibre touch handlers exist (`touchstart`, `touchend`, `touchPitch`). `-webkit-overflow-scrolling: touch` on panels |
| Responsive CSS | Minimal | A handful of `@media (max-width)` breakpoints exist but only for small sections (navbar hides links at 900px, some panel tweaks at 480-768px) |
| WebGL / Three.js | Works on mobile | MapLibre GL and Three.js starfield use WebGL 2 — supported on all modern iOS (15+) and Android (Chrome 80+) devices |
| PWA support | None | No `manifest.json`, no service worker |
| Layout model | Desktop-first | Sidebar + map + floating panel windows assume wide screens. `overflow: hidden` on root locks the viewport |

### Key Challenges for Mobile

1. **Panel window system** — `PanelWindow` uses drag/resize/dock/float paradigms
   designed for mouse + wide screen. On a phone these panels would overflow or be
   unreachable.
2. **Sidebar width** — The sidebar is a fixed column. On <768px it would consume
   the entire screen or need to become a drawer/sheet.
3. **Information density** — The control-room aesthetic packs a lot of data.
   Mobile needs a curated subset, not everything at once.
4. **WebGL memory** — The starfield (5,000 Three.js points) + MapLibre +
   conflict overlays can strain older/low-end phones. Needs a performance budget.

---

## Recommended Path: Phased Approach

### Phase 1 — Mobile-Friendly Browser (View-Only, No Overhaul)

**Goal:** Let users open the existing URL on iPhone/Android and view the map,
read news feeds, and tap countries — without rewriting the app.

**Work involved:**

1. **Responsive layout shell** — Add CSS media queries and a `useIsMobile()`
   hook. When `max-width ≤ 768px`:
   - Collapse sidebar into a bottom sheet / drawer (slide up on tap).
   - Hide the floating panel windows; replace with a full-screen modal pattern.
   - Stack navbar vertically or convert to a hamburger menu.

2. **Touch-friendly panels** — When a panel opens on mobile, render it as a
   full-width bottom sheet instead of a draggable window. Swipe down to dismiss.

3. **Performance guard** — Detect mobile via `navigator.userAgent` or screen
   width and:
   - Reduce starfield star count (5,000 → 1,000).
   - Skip heavy overlays (conflict heatmaps, troop icons) until the user opts in.
   - Lazy-load feature panels.

4. **Map interaction polish** — MapLibre already supports pinch-zoom and touch
   drag. Minor fixes:
   - Ensure `touchPitch` and `dragRotate` are off for mercator on mobile
     (prevents accidental tilts).
   - Increase tap target size for country fills.

**Estimated scope:** ~2-3 weeks of CSS/layout work + a mobile hook. No backend
changes. No new dependencies.

### Phase 2 — PWA (Installable "App" from Browser)

**Goal:** Users can "Add to Home Screen" on iOS/Android and get an app-like
experience — full-screen, offline splash, push notifications.

**Work involved:**

1. **Web App Manifest** — Add `manifest.json` with app name, icons, theme color,
   `"display": "standalone"`.
2. **Service Worker** — Use Vite's `vite-plugin-pwa` to cache the shell and
   static assets. The map tiles and API data remain online-only (monitoring app
   needs live data).
3. **Push notifications** — Already have `useNotifications.js` hook. Wire it to
   Firebase Cloud Messaging for mobile push.

**Estimated scope:** ~1 week on top of Phase 1. Still zero native code.

### Phase 3 — Native Wrapper (Optional, If App Store Presence Is Needed)

**Goal:** Ship to the Apple App Store and Google Play without maintaining a
separate codebase.

**Options (all wrap the existing React app):**

| Approach | Pros | Cons |
|----------|------|------|
| **Capacitor** (Ionic) | Wraps the Vite build in a native WebView. Access to native APIs (camera, GPS, push). One codebase. | Still a WebView under the hood — same perf as mobile browser. Apple may reject if it's "just a website." |
| **React Native (new screens)** | True native UI for key screens (feed, map via `react-native-maplibre-gl`). Shared business logic/hooks. | Significant new code for native views. Two render targets to maintain. |
| **Expo** | Managed React Native workflow. Easy App Store deploys. | Same trade-offs as React Native but faster iteration. |

**Recommendation:** Capacitor is the lowest-effort path if App Store presence is
the goal — it literally wraps your existing `frontend/dist` output. React Native
only makes sense if you need performance beyond what the WebView can deliver
(unlikely for a monitoring dashboard).

---

## What Works Today Without Any Changes

Even right now, if you open the site on a phone:
- The map renders and is interactive (pinch zoom, tap countries).
- News feeds scroll (thanks to `-webkit-overflow-scrolling: touch`).
- The navbar links hide at <900px (existing media query).
- Firebase auth works on mobile browsers.

The experience is *usable* but cramped — panels overlap, text is small, and the
sidebar fights the map for space. Phase 1 fixes that.

---

## Summary

| Question | Answer |
|----------|--------|
| Can we make the browser version work on iPhone/Android? | **Yes.** The tech stack is already mobile-compatible. It needs responsive CSS and touch-friendly panel behavior. |
| Can we make a native app? | **Yes.** Capacitor can wrap the web app with minimal effort. React Native is an option for a more native feel. |
| Can we do both without an overhaul? | **Yes.** Phase 1 (responsive web) feeds directly into Phase 2 (PWA) and Phase 3 (Capacitor wrapper). Same codebase throughout. |
| Can users at least view on mobile? | **They already can**, partially. Phase 1 just makes it *good*. |
