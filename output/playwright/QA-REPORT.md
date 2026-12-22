# Qadirin redesign verification

## Run locally

```sh
npm ci
npm run dev
```

Open the Vite address printed by the server. For a production-mode preview, run `npm run build` followed by `npm run preview`. Run the repository’s existing unit suite with `bun test`. The repository has no lint script.

## Baseline and reference review

The original site and local checkout were opened in Chromium. The baseline galleries cover public pages, account selection, the candidate dashboard and onboarding, offers and competition archives, passport and CV, directory, rights, assistant, and the employer, association, ministry and data workspaces. [Original desktop](before-home.png) · [Original mobile](before-mobile.png) · [Live capture](live-home.png)

The references informed editorial employment photography, direct job search by keyword and location, regional assistance, practical accommodations, audience-specific entry points and visible read-aloud controls. [Welcome to the Jungle](https://www.welcometothejungle.com/fr) · [Agefiph](https://www.agefiph.fr/) · [Handicap-Job](https://www.handicap-job.com/) · [DisabledPerson](https://www.disabledperson.com/) · [JobAccess](https://www.jobaccess.gov.au/) · [Inclusively](https://www.inclusively.com/) · [Handiwork](https://www.handiwork.fr/)

The application uses React, TypeScript, Vite and hash routing. The audit found browser storage for settings and demo data, separate Hiba session selection, Supabase account flows and consent, bundled Moroccan open data, a Leaflet map with a list alternative, voice and text entry, and print-based PDF export. The redesign preserves the account and data contracts for the candidate, employer, association and ministry roles.

## Implementation

| Area | Changes |
|---|---|
| Brand and shared layout | Emerald, ivory, yellow, mint and peach tokens, bilingual wordmark and vector mark, compact header, keyboard-operable menu and access controls, shared focus and workspace styles. |
| Homepage | Search with persistent hash filters, four service paths, demo job details, directory preview, direct Hiba journey, employer entry, and privacy and source links. |
| Marketplace | Public browsing with clear demo provenance, search and location filters, candidate handoff, archived public competitions and an official listing link, separate skills matching and workplace accessibility. |
| Workspaces | Candidate next action and profile checklist, CV and accommodation shortcuts, direct demo access, onboarding progress bar, employer task controls, association verification queue, and narrower ministry layouts. |
| Media and performance | Responsive local WebP assets, local OFL fonts, lazy workspace modules, loading status and recovery screen. The two editorial photographs are generated illustrations of workplace scenes. |
| Files | `src/App.tsx`, `src/index.css`, `src/talent.css`, `src/main.tsx`, `index.html`, `src/utils/discovery.ts`, homepage and project views, candidate and login views, marketplace and workplace-accessibility views, directory, verification, employer, onboarding, assistant and analytics components, `public/fonts/`, `public/media/`. |

## Functional regression

The Chromium checks used a fresh browser profile with synthetic local data from the application. They exercised homepage filter transfer, accessibility detail expansion and an empty filtered result, archive grade filtering, direct Hiba entry and demo application, CV print invocation and resulting PDF, profile validation and save on the device, the public map and list toggle, local employer publishing and discoverability, association moderation, ministry regional filtering, directory and rights routes, and remaining workspace entry points. [Browser results](functional-results.txt) · [Hiba CV sample](hiba-cv.pdf)

The TypeScript/Vite build completed. Six existing Bun tests passed, including legacy passport support, CV disclosure choices, and QR transfer. [Build output](build-results.txt) · [Unit results](unit-results.txt)

During the redesign, concurrent workspace edits replaced the standalone Open Data demo with a public Sources page. The legacy `#/opendata` and `#/data` links now open Sources. The former demo’s manual sync and separate CSV/JSON exports are absent from the updated checkout. The ministry portfolio export remains in the ministry workspace. The production URL changed from the baseline homepage to the redesigned homepage during the session. A concurrent repository commit was observed, and no push or deployment command was run as part of this redesign work.

## Accessibility and responsive verification

The target was WCAG 2.2 AA. The browser matrix exercised French, Arabic and English homepages at 320, 360, 390, 430, 768, 1024, 1280, 1440 and 1920 CSS pixels. Workspace screenshots cover French at 390 and 1440, with additional narrow Arabic and English checks. The two review passes addressed reflow, table keyboard focus, language direction, mobile hero crop, portrait caption placement, support provenance and heading hierarchy. [WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [Viewport log](visual-results.txt)

Axe reported zero automated violations in the 12 recorded scans. The log includes contrast checks that axe marked incomplete, particularly in wider tabular content. Keyboard checks covered skip-to-content, opening navigation, dismissing with Escape, and focus return. The extended browser checks cover Arabic search, the largest text setting, high contrast, reduced motion, and 200% homepage text at 768 CSS pixels. [Axe results](axe-results.jsonl) · [Extended results](extended-results.txt)

Lighthouse ran against the local production build under mobile emulation. Scores reflect that single run and the public homepage. [Lighthouse report](lighthouse-mobile.json)

### Screenshots

- [French desktop](after-home-fr-1440.png) and [French mobile](after-home-fr-390.png)
- [Arabic desktop](after-home-ar-1440.png) and [Arabic mobile](after-home-ar-390.png)
- [English desktop](after-home-en-1440.png) and [English mobile](after-home-en-390.png)
- [High contrast with largest text](after-contrast-large-320.png)
- [Candidate workspace](after-candidate-1440.png), [jobs mobile](after-jobs-390.png), [employer](after-employer-1440.png), [association](after-association-1440.png), [ministry](after-ministry-1440.png)

## Remaining limits

- Live Supabase account creation, recovery, organisation approval and contact requests require appropriate test accounts. Those authenticated flows were not exercised with real accounts.
- Speech output quality, microphone permissions, geolocation and live route directions depend on the device and external services. Automated checks covered UI entry points and the map/list switch. A screen-reader audit and testing on a physical low-cost Android device remain open.
- Source records retain original-language text where translations are unavailable. The private job scenarios are simulated. The public directory uses official source records and keeps local demo moderation results in the candidate area. Competition entries shown in the archive are historical.
- Route modules are downloaded on first use. First-time access to an uncached workspace requires connectivity. The production build reports a large initial bundle, which includes the bundled open data.
