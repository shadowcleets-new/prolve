### [ag/fix-complaints-duplication] - Parallel Tab Fetch De-duplication (e1ab508)
- Implemented client-side and server-side de-duplication of Google Sheets complaint objects by ID. This prevents identical master sheet records from duplicating when fetched across multiple categories/tabs parallelly.

### [ag/fix-scraped-complaints-mismatch] - Dynamic Column Mapping & Spam Prevention (2ea473a)
- Dynamically parses and maps spreadsheet column indices based on Google Sheets headers to fix the data misalignment bug where the ID column was loaded as original feedback text.
- Added a robust check to filter out empty rows, test entries, and spam rows (such as "test-123") from showing up on the live website.

### [ag/fix-sso-login-flow] - Prevent Domain Re-Routing (e2bdbea)
- Replaced `process.env.NEXT_PUBLIC_SITE_URL` fallback with strict `window.location.origin` in the client-side Google SSO click handler. This ensures that the callback redirect endpoint matches the current active hostname exactly, eliminating cross-domain cookie isolation issues between preview and production URLs.

### [ag/fix-sso-login-flow] - Synchronize and Secure Supabase Cookie Options (83d3397)
- Standardized `cookieOptions` across all Supabase clients (client, server, middleware, and route callback) to use secure host-only cookies in production.
- Enabled `secure: true` in production environment builds dynamically while leaving it disabled in development to support localhost HTTP.
- Omitted the `domain` option entirely to ensure cookies default to host-only, avoiding domain wildcard restrictions on `.vercel.app` subdomains due to the Public Suffix List.

### [ag/fix-sso-login-flow] - Display Raw SSO Auth Errors on Login Page (67cf8af)
- Wrapped the admin login page (`/mira/login`) inside a React `<Suspense>` boundary to safely extract search parameter errors using Next.js `useSearchParams()` client-side hooks without de-optimizing the build.
- Updated the OAuth callback handler (`src/app/auth/callback/route.js`) to append the raw error message (`error.message`) to the redirection failure query parameters when session exchange fails.
- Modified the access control login form (`src/app/mira/login/page.js`) to parse the URL search parameters on mount, showing the specific Google OAuth error dynamically in the visual alert box.

### [ag/login-credential-identifier] - Support Non-Email Username Login (695addd)
- Changed the Credential Identifier input `type` from `email` to `text` to prevent HTML5 browser-level email format validation (which strictly enforces the `@` character) from blocking non-email usernames.
- Updated input element `aria-label` attribute value from `"Clear email"` to `"Clear identifier"` for improved screen-reader accessibility mapping.

### [ag/mobile-responsive-categories] - Category Select Mobile-Responsive Flex Layout (cb2083b)
- Replaced the strict grid-cols-2 layout container for category selection buttons with a flexible wrap layout (`flex flex-wrap gap-2`) to allow auto-sizing on mobile viewports.
- Removed the `truncate` class and applied `whitespace-normal break-words leading-tight` to button labels to prevent clipping of longer category names.
- Replaced the unicode bullet circle character `●` with a CSS circular `span` (`w-1.5 h-1.5 rounded-full shrink-0`) to ensure consistent, perfectly centered cross-browser rendering.

### [ag/login-eye-icon] - Password Visibility Toggle & Email Clear Button (ddb7270)
- Implemented interactive password visibility toggle (eye / eye-off icons) for the security cipher input.
- Implemented email clear button (X icon) inside the credential identifier input that dynamically displays when the input contains text.
- Re-styled inputs with standard padding (`pl-10 pr-10`) to align the icons inside the relative container overlays and prevent text clipping.

### [ag/integrate-sheet-tabs] - Parallel Multi-Tab Sheets Integration (70fba31)
- Implemented parallel loading of all 14 category-specific tabs from the Google Sheet using `/gviz/tq?tqx=out:csv&sheet=TabName`.
- Added dynamic category mapping of sheet tab names back to internal taxonomy IDs (e.g., `Tops` and `Shirts` to `western_tops`) for full filter compatibility.
- Updated `mockProblems` local fallback to load all 400 compiled authentic complaints in developer mode.
- Configured dynamic category mapping for problem creation requests to direct brand-new user submissions to correct spreadsheet tabs.
- Added `.js` extension to native client imports in sheets engine to support ESM execution in Node environments.

 Antigravity Redesign UI Changelog

## [ag/theme-transition] - Premium View Transitions for Theme Toggle (d5524c4 & 677c59b)
- Implemented the native browser **View Transition API** in `ThemeToggle.jsx` to perform a smooth, hardware-accelerated circular clip-path reveal when switching themes.
- Slowed down the circle reveal animation to `850ms` (from `620ms`) to provide a more elegant, premium transition.
- Removed the wildcard `*` CSS transition in `globals.css` that was running color transitions on every element simultaneously, resolving layout jarring, stuttering, and uncoordinated fades.
- Added coordinated layout-specific fallback CSS transitions on key elements (`body`, `header`, `footer`, `main`, `card`, etc.) with a slowed `0.35s` transition to support browsers without native View Transitions.
- Added `html.view-transitioning * { transition: none !important; }` to ensure elements snap instantly during View Transitions, preventing half-transitioned frames in the browser screenshots.
- Cleaned up the legacy solid-color `.theme-ripple-overlay` DOM structure and inline state handlers.

## [ag/fix-hotspots] - Project Lingerie Hotspots Correctly for Square Image Crop (80ab235)
- Adjusted all 4 lingerie coordinates in `InteractiveBlueprint.jsx` to account for the `object-cover` crop of the `1024x1024` square image within the `9:16` aspect ratio container.
- Repositioned `lingerie-straps` to `(30%, 22%)`, `lingerie-sizing` to `(27%, 32%)`, `lingerie-wire` to `(29%, 42%)`, and `lingerie-elastic` to `(50%, 44%)` to align them precisely on the straps, cups, and underband.

## [ag/fix-hotspots] - Move Maternity Fit Sleeve Hotspot to y: 40% (a7731ad)
- Repositioned the maternity dress sleeve fit hotspot (`maternity-fit`) to `(73%, 40%)` to sit directly on the sleeve silhouette (previously mispositioned in empty space below the cuff at `y: 49%`).

## [ag/fix-hotspots] - Realign Hotspots and Resolve Pocket Mismatch (6a962b1)
- Corrected coordinate positions for all 5 newly added categories (**Sarees & Blouses**, **Maternity**, **Lingerie**, **Sleepwear**, **Winterwear**) in `InteractiveBlueprint.jsx` to sit precisely on physical garment features.
- Moved the `winterwear-shape` ("Lost Cuff Elasticity") sleeve cuff hotspot to the actual visual cuff position at `(14%, 70%)`.
- Replaced the unused `winterwear-hardware` ("Stiff Zippers") hotspot with a new `winterwear-pockets` ("Lack of Pockets") hotspot at the torso side `(30%, 52%)` to resolve the pocket-to-sleeve issue mismatch.
- Shifted the `sleepwear-pockets` ("No Pockets") hotspot to `(63%, 48%)` to align it directly over the pajama pants pocket area.

## [ag/update-category-images] - Update Category Images (5d654f6 & 54d6e27)
- Replaced custom sketch illustrations for **Sarees & Blouses** (`sarees.png`), **Maternity** (`maternity.png`), **Sleepwear** (`sleepwear.png`), and **Winterwear** (`winterwear.png`) with new high-fidelity product images provided by the user.
- Generated and replaced the custom sketch illustration for the **Lingerie** category (`lingerie.png`) with a matching high-fidelity black & terracotta product illustration.
- Retained custom blueprint hotspot mapping coordinates and interactive camera pan/zoom capabilities for all updated categories.

## [ag/resolve-gaps] - Resolve All Codebase Gaps & Vulnerabilities (0179877)
- **Exposed Supabase Writes**: Removed public insert/update permissions on `problems` and `votes` tables in `supabase_rls_v2.sql`. Updated `supabaseClient.js` to dynamically load `SUPABASE_SERVICE_ROLE_KEY` on the server and fallback to the anon key on the client to secure direct browser writes.
- **Dynamic html2canvas script injection**: Installed `html2canvas` locally in `package.json` and statically imported it in `SupportWidget.js` to eliminate dynamic script injection at runtime.
- **Feedback API Rate Limiting**: Added IP-based rate limiting to `/api/feedback` to prevent abuse.
- **Insecure Voter Cookie trust**: Updated `/api/vote` to read the `voterCookie` from request cookies rather than the POST JSON body payload to prevent voting spoofing.
- **Missing Security Headers**: Configured HSTS, CSP, X-Frame-Options, X-Content-Type-Options, and Referrer-Policy inside `next.config.js`.
- **Compound Complaint Rate Limit Lockout**: Refactored the `/submit` page to POST all problem classifications in a single batch request to `/api/problems` and increased the API rate limit to 15 per 5 minutes to accommodate large multi-complaint speech submissions.
- **Concurrency Locking & Deletions in Sheets**: Configured `scratch/google_apps_script.js` to acquire a script lock using `LockService` for all writes and group deletions contiguously using `deleteRows` to speed up operations.
- **KV/Redis Rate Limiter**: Added Vercel KV REST pipeline rate limiting inside `rateLimit.js` falling back to local memory.
- **Category List Scrollbar**: Restored horizontal scroll bar styling on feed page category filters by changing `scrollbar-none` to `scrollbar-sleek`.
- **Interactive Blueprint Category Mappings**: Mapped `pants` tab hotspots to the correct `bottomwear` category (instead of `jeans`), mapped tops first hotspot to `fabric`, and generated new blueprint sketches to add support for the `sarees`, `maternity`, `lingerie`, `sleepwear`, and `winterwear` categories.
- **Flickering Visual Transitions**: Rendered all blueprint images absolute in the viewport DOM, toggling their opacities to allow smooth cross-fading and prevent tab-switch loading flickers.
- **Security Guard De-escalation**: Removed the window blur screen blackout overlay and the aggressive CPU-monitoring debugger loop in `SecurityGuard.js` to prevent admin stutters and lockouts.
- **Dynamic Share URLs**: Replaced hardcoded production share domains with `window.location.origin` inside feed sharing templates.
- **Mobile category navigation**: Implemented custom `scrollIntoView` centering to smooth-scroll active category tabs into viewport view on mobile screens, and synchronized coordinate positions on window resize events (c38bafc).
- **Missing Sarees Illustration**: Added the untracked `public/sarees.png` fashion sketch image asset to correct rendering of the sarees tab on production (e21e59a).

## [ag/fix-rls-voting → staging] - Fix RLS Policy Violation on Voting (20950cb)
- Replaced the direct `upsert` of problem metadata during votes with a `select` check followed by a targeted `insert` (using `vote_count = 0` and `status = 'open'`) to successfully pass public/anonymous insert RLS policies on the `problems` table in Supabase.

## [ag/fix-one-click-alignment → staging] - Resolve One-Click Submit Text Alignment (0e0813e)
- Replaced `<strong className="line-clamp-2 inline-block">` with `<strong className="font-semibold text-foreground">` in `/submit` page to allow natural inline flow without vertical baseline offsets.

## [ag/voice-auto-interpretation → staging] - Automatic Bilingual Voice Recognition & Live Translation (082759d)
- Removed manual microphone language toggle button. Locked microphone recognition to `hi-IN` to allow seamless automatic bilingual Hinglish/Hindi/English voice-typing.
- Added a high-fidelity "Real-Time Speech Interpretation" panel in Step 1 of the submit flow.
- The new panel displays the number of complaints detected, dynamically lists the categorized issues for each part of the sentence, and shows the translated English text in real time so the user can verify our interpretation immediately.

## [ag/speech-hinglish-complaints → staging] - Hinglish Voice Input & Multi-Complaint Split (73688da)
- Configured speech recognition language option to toggle between English and Hindi/Hinglish (`hi-IN`) to accurately capture spoken Hinglish phrases without dropping words.
- Defaulted the speech microphone language to `hi-IN` to ensure Hinglish complaints are prioritized and captured correctly.
- Extended the mock classification engine to split multi-complaint compound inputs using Hinglish/Hindi conjunctions (like `aur`, `और`) and resolve categories and issues using Devanagari keyword matching.
- Implemented English translation mappings for Devanagari and Hinglish auxiliary verbs to avoid jumbled translations in the mock classification previews.
- Normalized category-specific issue tags (`utility` vs `pockets`) dynamically to match category taxonomy specifications.

## [ag/hotspot-color-black → staging] - High-Contrast Black/White Hotspot Colors (637352b)
- Switched the hotspot colors from teal to high-contrast monochrome styles. Hotspot dots, ping rings, and outer rotating dashed circles are now rendered in solid **black** in light mode and glowing **white** in dark mode, ensuring high aesthetic style and visibility on both the light cream background and terracotta/rust-colored garments.

## [ag/hotspot-refinements → staging] - Hotspot Replacements, Sleek Scrollbar & Custom Colors (f2b55b3)
- Replaced the pocket-related hotspot on **Dresses** with **"Hard-to-reach Zipper"** ("Invisible side or back zippers are placed in awkward angles, making it nearly impossible to dress or undress without assistance, and they frequently snag on the lining.") to match actual dress design logic since customers typically carry purses.
- Restored the horizontal scrollbar to the apparel category selection tab list. Built a custom scrollbar utility `.scrollbar-sleek` that is thin (3px), rounded, and very close to invisible (subtle transparency) but remains functional and responsive to hover states.
- Implemented a custom horizontal scroll listener translating vertical mouse wheel events to horizontal scroll (`scrollLeft += e.deltaY`) for smooth desktop navigation across tabs.
- Added a transition cross-fade effect when changing apparel categories. The image viewport scale-fades out slightly, blurs by 2px, updates the active clothing, and fades back in smoothly over 200ms to eliminate abrupt image swaps.
- Configured a high-contrast glowing **turquoise-cyan** color palette for the pulsating hotspot core dot, ping animation, and rotating dashed outer cut line circle (`var(--hotspot)`) to ensure high visibility against the rust-colored garments.

## [ag/theme-ripple-transition → staging] - Radial Ripple Theme Transition (e73c667)
- Replaced the instant CSS class toggle with a cinematic **radial clip-path ripple** that expands outward from the exact center of the theme toggle button.
- A full-screen overlay div carrying the destination theme's background colour is mounted and its `clip-path: circle()` is animated from `0px` at the button position to `200vmax`, sweeping across the entire viewport in ~680ms with a `cubic-bezier(0.22, 1, 0.36, 1)` ease.
- At the midpoint (~340ms) the real `.dark` class is toggled on `<html>`, so each element's own 0.25s colour transitions kick in — elements at the circle's leading edge appear half-old, half-new as the wave passes through them, exactly as requested.
- Added a universal 0.25s property transition (`background-color`, `color`, `border-color`, `fill`, `stroke`, `box-shadow`) to all elements in `@layer base` so every piece of UI participates naturally in the sweep.
- The toggle button itself sits above the overlay (`z-[9999]`) so users can see it animate simultaneously.
- Overlay is destroyed after the animation completes with zero layout reflow or jank.

## [ag/stepper-ui-polish → staging] - Unified Timeline Step Indicator (9156752)
- Replaced the awkward "pill + dot separator" step indicator on `/submit` with a clean, professional **connected timeline stepper**.
- Each step now shows a circular numbered node connected by an animated sliding bar that fills left-to-right as the user progresses.
- Completed steps swap their number for a **checkmark icon** and fill with the primary colour.
- The active step's circle glows with a subtle `ring-4 ring-primary/10` and scales up 5%, while inactive steps are visually de-emphasised at `muted-foreground/60`.
- Labels animate their colour: completed → `text-primary`, current → `text-foreground font-semibold`, upcoming → `text-muted-foreground/60`.
- Works cleanly on all screen sizes: short labels (`Frustration`, `Origin`, `Review`) on mobile, full labels on ≥sm.


## [ag/premium-animations-details] - Premium Animations, Mic Visualizer & Success Checkmark (d0766ba)
- Implemented sliding workflow transitions in the submit page for horizontal step slide-in/out effects.
- Replaced static mic pulse with a multi-bar CSS audio wave visualizer bouncing dynamically at different frequencies when voice recording is active.
- Configured a drawing SVG checkmark that draws its path elastically, accompanied by an expanding circular sparkle confetti burst overlay.
- Added sliding active backdrops for category filter pills in the Shared Feed page.
- Implemented a bouncy upvote spring scale popup and circular upvote ripple burst.

## [ag/premium-animations-details] - Sliding Tab Backdrop & Hotspot Glowing Rings (ea8c049)
- Designed an active tab sliding backdrop slider using a react-ref coordinate measurement technique that moves smoothly behind categories in the Interactive Blueprint explorer.
- Applied a slow-rotating outer glow ring element around the active pulsing hotspot.
- Animated the details card overlay to slide up and fade in simultaneously.

## [ag/premium-animations-details] - Theme Toggle 360 Spin & requestAnimationFrame Counter (3952611)
- Added a 360-degree rotation and elastic spring bounce to the theme toggle button's sun/moon icon.
- Enhanced `AnimatedCounter` to use `requestAnimationFrame` and a cubic ease-out calculation for smooth deceleration.
- Implemented hover lifts and icon scaling for the homepage Quick Frustration Tap cards.

## [ag/premium-animations-details] - Global Page Transitions & Header sliding underlines (5c2461c)
- Created a hardware-accelerated, path-keyed navigation route transition wrapper `PageTransition.jsx`.
- Integrated `<PageTransition>` in the root `layout.js` to animate page loads.
- Polished logo `Sparkles` hover rotations and created smooth sliding underlines for header navigation links.

## [ag/mobile-hotspot-optimization → staging] - Optimize Category Tabs Padding for Mobile (330c5f8)
- Increased horizontal and vertical padding of the blueprint category tabs on mobile screens (`px-3.5 py-2`) to ensure larger touch targets and prevent accidental mis-clicks.

## [ag/mobile-hotspot-optimization → staging] - Optimize Hotspots & CTAs for Mobile View (f6c6a4f)
- Increased CTA button heights to `h-11` (44px) on mobile viewports for easy touch target accessibility, scaling back to `h-9` on desktop.
- Expanded touch target areas of left/right arrow navigation, card prev/next controls, and close buttons to >= 44px using pseudo-element overlays (`after:inset-[-6px]` and `after:inset-[-8px]`).
- Verified zero regressions and fully compiled with production Next.js build.

## [ag/realign-hotspots → staging] - Fine-Tune Hotspot Coordinates (bd59e06)
- Fine-tuned coordinate positions for all 9 apparel items (Dresses, Tops, Shirts, Jeans, Pants, Kurtis, Salwar Kameez, Ethnic Fusion, Activewear) in `InteractiveBlueprint.jsx` to sit precisely on the physical features of the garments in the 9:16 photos.
- Verified compilation and output against local Next.js production build.

## [ag/optimize-mobile-blueprint → staging] - Hotspot Coordinate Realignment & Wording Matching (59d51e8)
- Repositioned coordinates for all misplaced hotspots across all 9 categories (Dresses, Tops, Shirts, Jeans, Pants, Kurtis, Salwar Kameez, Ethnic Fusion, Activewear) to align perfectly with the physical features visible in the 9:16 real garment photos.
- Updated Tops tab hotspot descriptions and titles to fit a trench coat (restricted shoulder movement, waist belt slip, shallow coat pockets, dragging coat length) rather than cropped tees.
- Renamed Kurtis side slits to side seams to match the flared button-down A-line design.
- Replaced Salwar Kameez dupatta length and bottom transparency complaints with contrast sleeve tightness and unlined body fabric complaints to match the single contrast-sleeve kameez.
- Aligned Ethnic Fusion complaints to a mandarin collar, sequined sleeve chafing, jacket skirt weight, and front loop closures.
- Repositioned Activewear hotspots precisely on the sports bra flatlock seam, leggings waistband, leggings glute/hip squat sheerness, and leggings side pocket.

## [ag/optimize-mobile-blueprint → staging] - Mobile Overlay Polish & Smooth Easing (743e430)
- Optimized details card overlay position on mobile to sit tightly at `bottom-2.5` (`10px` offset) rather than floating at `76px` high, giving the zoomed hotspot maximum breathing room in the viewport.
- Adjusted zoomed camera center offset `ty` to `0.32` to center the target hotspot perfectly in the visible portion of the viewport above the card overlay.
- Fixed desktop CTA button layout: configured buttons to use `md:flex-initial md:w-auto md:px-6` (instead of stretching full-width via `flex-1`) and centered them horizontally (`md:justify-center`) to look premium and compact on desktop screens.
- Replaced the jarring linear ease-out panning transition with a majestic `0.75s` ease-in-out-cubic curve (`cubic-bezier(0.65, 0, 0.35, 1)`) for cinematic camera movement.
- Added a content-based fade-in transition (`key={selectedSpot.id}`) to the details card text to prevent instant content jumps when switching hotspots.

## [ag/pan-zoom-smooth-ctas → staging] - Smooth Camera Pans & Two-Row CTAs (4863e46)
- Implemented smooth coordinate-based translation and scaling transformations in `zoomStyle` to allow seamless camera pans between hotspots without origin-jumping glitches.
- Redesigned details card layout into two clean rows: navigation controls centered on Row 1, and full-width side-by-side CTA buttons on Row 2 to prevent text wrapping on desktop.
- Clamped translations between `0%` and `-90%` to guarantee the image never slides off-viewport showing the background.

## [ag/hide-idle-overlay → staging] - Hide Idle Details Card (2760f13)
- Removed default idle state overlay container to keep garment fully clean and visible on load.
- Details card overlay is now brought in dynamically only after the user clicks a pulsing hotspot.

## [ag/overlay-hotspot-details → staging] - Viewport Detail Overlay (ce2a762)
- Repositioned the hotspot details card and default idle state inside the aspect-[9/16] viewport as absolute overlays.
- Added dot indicators inside the card for tab navigation.
- Removed the separate bottom details panel container to eliminate layout shifts on click and make problems instantly visible on mobile without scrolling.

## [main] - Production Release (b4dbcd3) — 2026-05-28
Promoted `staging` → `main`. Vercel production deployment triggered.
- **Interactive Blueprint Explorer** — 7 outfit categories, 28 pulsing hotspots, camera zoom-in on click, deep-linked submit/feed CTAs
- **Ethnic Wear Blueprints** — Salwar Kameez Sets & Ethnic Fusion / Indo-Western added with curated pain-point hotspots
- **Mobile UX Overhaul** — Bottom nav padding, FAB clearance, responsive step labels, pill scrolling, admin mobile cards
- **Sleek Scrollbar** — 4px vertical / 3.5px horizontal, transparent track, subtle hover, `.scrollbar-none` utility

---

## [ag/mobile-ux-fixes → staging] - Scrollbar-None Utility Sync (30cd60d)
- Synced `scrollbar-none` CSS utility class and `:hover` thumb opacity enhancement from `staging` back into the `ag/mobile-ux-fixes` working branch.
- Horizontal scrollbar height set to `3.5px` for global consistency; ensures blueprint tab pill strips and filter rows have flush suppression.
- Merged into `staging` and pushed to `origin/staging` — Vercel deployment triggered.

## [ag/fix-scrollbar] - Sleek Custom Scrollbars & Hide Utilities (f5393c3)
- Configured a custom horizontal scrollbar height limit (`3.5px`) in `globals.css` to fix fat, janky desktop scrollbars.
- Defined a robust `.scrollbar-none` utility class with webkit, IE/Edge, and Firefox vendor prefixes to completely hide scrollbars where they clip layouts.
- Applied the new hidden scrollbar utility to the blueprint category tabs to make them native-feeling and sleek.

## [ag/blueprint-zoom-ethnic] - Camera Zoom Focus & Ethnicwear Blueprints (4cb47a5)
- Implemented a smooth, CSS-transitioned camera zoom effect targeting the active hotspot coordinate coordinates (`scale(1.85)`) on click, zooming back out on close.
- Expanded the multi-outfit selection with two additional categories: Salwar Kameez Sets and Ethnic Fusion / Indo-Western.
- Generated and added high-fidelity design sketches representing the new ethnic categories.
- Mapped detailed hotspots representing dupatta length issues, seqin discomfort, pre-stitched drape slippage, and metal hardware needs.

## [ag/multi-blueprint-explorer] - Interactive Multi-Outfit Design Explorer (b522dfeb)
- Upgraded the homepage blueprint illustration card into a multi-outfit interactive explorer.
- Added four additional high-quality generated design blueprint sketches: Jeans, Kurtis, Western Tops, and Activewear.
- Programmed horizontal scrolling tab selection controls enabling users to switch between the 5 blueprints.
- Mapped 18 custom pulsing hotspots representing detailed complaints and design constraints.
- Integrated empowering feedback prompts encouraging users to define exact pocket sizes, fabrics, and measurement bounds.

## [ag/interactive-blueprint] - Interactive Design Explorer Blueprint (3da4e0f)
- Replaced the static placeholder sketch on the homepage with an interactive, responsive CSS-hotspot overlaid `InteractiveBlueprint` component.
- Implemented accessible, pulsing hotspot buttons mapped to clothing regions (shoulders, pockets, sizing, durability, transparency) with >= 44px touch targets.
- Programmed hover and click detail drawers with clean insights and direct deep-links that pre-fill submission parameters (category and issue) to guide users seamlessly.

## [ag/mobile-ux-fixes] - Comprehensive Mobile UX & Accessibility Alignment (2e5d143)
- Redesigned public page bottom layout spacing by moving the bottom nav padding helper to the `Footer` wrapper, resolving footer occlusion under `MobileNav` (**G-2**, **F-3**).
- Scaled up the header subtitle tracking weight and font-size on desktop, while hiding it entirely on mobile viewports for clean, compliant layout legibility (**G-4**).
- Added `line-clamp-2` style constraints to the AI classification card labels to safeguard against text-overflow layout breakages on step 2 (**S2-1**).
- Verified Next.js compiler builds pass completely with zero compile-time lint or type check exceptions.

## [ag/fix-mobile-fab-overlap] - Position FAB above Mobile Bottom Nav (01a8ea4)
- Repositioned the SupportWidget floating action button (FAB) offset on mobile screens (`max-width: 480px`) from `1rem` to `5.25rem` from the bottom.
- Prevents visual and interactive overlap with the fixed mobile navigation bar (`MobileNav`) on public routes.

## [ag/mobile-ux-improvements] - Mobile Spacing & Layout Optimizations (a927f61)
- Redesigned feed card footers to use a clean vertical stacking structure: details (brand and location) on top, and actions below.
- Wrapped brand and location parameters in styled inline badges, and omitted empty labels entirely to prevent clutter.
- Implemented responsive action button text (e.g., "I experience this too" -> "Agree" and "Pressure Brand" -> "Amplify" on mobile screens) to save horizontal space.
- Set responsive card paddings ("p-5 sm:p-6") and added flex wrapping to the sorting filters toolbar.
- Programmed responsive step progress indicator labels on the submit page to prevent label overlaps on mobile viewports.

## [ag/fix-feed-search-exception] - Fix Missing Feed Variable Crash (caa52d4)
- Defined the missing `filteredProblems` variable inside the feed view component to prevent client-side React exceptions.
- Updated JSON-LD schemas to render metadata dynamically using the search results query set.

## [ag/ux-frictionless-v2] - Frictionless Submission & Voice Dictation Enhancements (d78710b)
- Implemented `/api/geo/route.js` endpoint to extract Vercel IP location headers, auto-populating City and State fields on load to minimize user typing.
- Added debounced real-time background classification using the `/api/classify` endpoint when typing pauses (1.2s delay, >= 15 characters), displaying live predicted category feedback badges.
- Integrated Web Speech API voice dictation directly inside the description textarea with active recording visual states.
- Programmed optimistic UI transitions for complaint submissions, rendering success routes instantaneously and rolling back states cleanly on network/API failure.

## [staging] - Staging Environment & Isolated Deployment Pipeline (b96a1bd, be4d00a, 74b13a2)
- Created local and remote `staging` branch and configured automated git trigger deployments to Vercel.
- Integrated [.env.staging.example](file:///c:/Users/acer/.gemini/antigravity/scratch/Prolve/.env.staging.example) template mapping isolated database, Google Apps Script, and Supabase variables.
- Configured `src/lib/sheets.js` to read `GOOGLE_SHEETS_CSV_URL` from the environment for isolated preview data retrieval, mapping the user's staging sheet `1jU8goJe0iuos11cCKc4P7S0suj19F4dW-x1MLPuzOTk` in the docs.
- Authored [STAGING.md](file:///c:/Users/acer/.gemini/antigravity/scratch/Prolve/STAGING.md) detailing step-by-step Vercel environment segments and Google/Supabase isolation procedures.
- Verified staging deployment pipeline compiling and serving Next.js pages successfully.

## [ag/ux-frictionless-audit] - Frictionless Submission & Audit Enhancements (1a4c205)
- Added an infinite scrolling live activity telemetry ticker on the homepage utilizing recent real-time submissions.
- Designed a custom minimalist fashion sketch graphic illustration asset and updated the hero layout on the homepage.
- Introduced brand autocomplete filters and regional location quick-select grids to reduce typing friction.
- Programmed a smart "One-Click Submit" checkbox leveraging high-confidence AI predictions (>=80%) to bypass verification screens.
- Upgraded the public shared feed page with inline brand search, city/state filtering, accordion-expandable quote cards, and bouncy validations.
- Standardized layout-shift bounds, ARIA attributes, and keyboard focus states to enforce WCAG AA accessibility compliance.

## [ag/wave-5-core] - Wave 5 Bulk Moderation, SVG Analytics Drawer, and Support PII Protection (e4fa6df)
- Implemented a PATCH `/api/mira/complaints` route for bulk status updates (`open`, `noted`, `in_progress`, `solved`) restricted to authenticated admin sessions.
- Added a `<select>` status control element to the MIRA selection action bar to perform batch status updates.
- Designed a custom side-panel `<AnalyticsDrawer>` built with pure zero-dependency responsive SVG Donut and Stacked Bar charts to display category defect distribution and severity breakdowns.
- Sanitized technical user feedback messages submitted via the SupportWidget route (`/api/feedback`) by routing them through the PII scrubbing helper.
- Expanded the admin CSV exporter to include all database columns: original text, translated text, city, state, sentiment, and classification confidence.

## [ag/wave-4-core] - Wave 4 API Hardening, GDPR PII Redaction, and Brand Share Campaign (34c04f0)
- Unified API rate-limiting across routes by refactoring `/api/classify` to use the shared helpers from `rateLimit.js`.
- Implemented strict boundary schema validation in `/api/problems` to reject incoming payloads violating product taxonomy limits, severity codes, confidence bounds, or sentiment categories.
- Programmed automated pre-scrubbing for phone numbers and email addresses using regex patterns, combined with Gemini system instruction directives to redact user names and personal details with `[REDACTED]` for GDPR compliance.
- Built a brand pressure social sharing drawer (supporting Twitter/X and WhatsApp templated messages) directly on Signal feed cards to escalate community voices.

## [ag/wave-3-core] - Wave 3 Core Security & Geolocation Auto-Ingestion (313b55d)
- Implemented zero-friction submission using auto-geolocation injection via Vercel IP headers (`x-vercel-ip-city`, `x-vercel-ip-country-region`) with an Indian state-code lookup dictionary fallback in `/api/problems`.
- Integrated secure shared secret API token authorization (`GOOGLE_SHEETS_API_KEY`) sent in request headers (`X-Prolve-Secret`) and JSON payloads for all Apps Script web app interactions in `sheets.js`.
- Configured fallback query params and headers for Google Sheets Apps Script feedback log GET requests.
- Documented Google Sheets configuration variables in `.env.local.example`.

## [ag/perf-caching-optimization] - Performance & Caching Optimization (5b39237)
- Implemented a server-side in-memory cache for parsed problems in `sheets.js` with a 30-second TTL to avoid redundant fetches to Google Sheets.
- Added smart cache invalidation rules to reset the cache instantly on mutations (create, vote, update, clear, delete).
- Configured static route revalidation for `/api/stats` and Cache-Control edge caching headers for `/api/problems` to offload database load.

## [ag/security-guard-refresh] - SecurityGuard Route-Change Cleanup (acdb171)
- Updated `SecurityGuard.js` to explicitly clean up the `anti-screenshot-active` body class during client route transitions and component unmounting.
- Prevents security screenshot overlays from leaking and persisting on public pages after leaving administrative routes.

## [ag/vote-persistence] - Hybrid Server-Side Vote Persistence & Validation (76975b6)
- Decoupled Supabase client initialization into `supabaseClient.js` to eliminate import circular dependency loops.
- Implemented robust `hasVoted` and `voteProblem` verification routines in `sheets.js` that check/save vote mappings to Supabase if the client is active.
- Added UUID regex formats to safeguard PostgreSQL inputs from invalid format strings during checking, upserting, and deleting.
- Synchronized administrative complaint deletions and full clear operations to cascade changes to Supabase tables.

## [ag/prolve-improvements-seo-sync] - Canonical Tags, JSON-LD Structured Data, Premium OG Image, Auto-Refresh Sync, and City/State Filter (0508ad3)
- Embedded alternates canonical URL configurations across root layout and individual subroute metadata layouts.
- Integrated dynamic JSON-LD ItemList schemas directly on the public feed page to enhance Search Engine visibility and enable rich search listings.
- Generated and saved a high-fidelity, customized social share `og-image.png` inside the `public/` directory matching the cream/terracotta product layout aesthetics.
- Added a "Live Sync" auto-refresh button in the admin moderation dashboard header allowing users to toggle background 30-second live polling.
- Implemented a city/state location filter input in the admin control panel to perform instant text queries on user location variables.

## [ag/prolve-improvements] - Robust Export, Complaint Detail Profile, Shared ThemeToggle, SecurityGuard Fix, Feed Timeout & Errors (e3b1be6)
- Made admin CSV exports robust against entries containing commas, quotation marks, or line breaks by properly escaping all cell values.
- Built a high-fidelity, accessible `ComplaintDetailModal` profile view in the administrative dashboard, showing side-by-side translation logs, sentiment parameters, and custom status updates.
- Refactored administrative logins and dashboard headers to use the shared, drop-in `<ThemeToggle />` component, eliminating duplicate state logic.
- Patched a missing dependency bug in `SecurityGuard`'s hook array by adding `pathname` to trigger security updates on client route changes.
- Standardized route-level SEO layout metadata for public `/feed` and `/submit` gateways to avoid client-component restrictions.
- Integrated standard 10-second `AbortController` timeouts and human-readable recovery/retry dialogs inside the public shared voices feed.

## [ag/login-theme-toggle] - Admin Login Theme Toggle (e881aee)
- Added a floating light/dark mode theme toggle button to the top-right corner of the MIRA admin login screen.
- Integrated localStorage state checks to maintain consistent theme state upon loading the login gateway.

## [ag/admin-theme-toggle] - Admin Console Theme Toggle (aaff70f)
- Integrated the light/dark mode toggle button into the header of the MIRA moderation and insights console.
- Synchronized the theme selection state with localStorage to allow seamless theme persistency between public pages and the admin panel.

## [ag/robust-date-parsing] - Robust Date Parsing Fallbacks (c0ff6bc)
- Implemented robust date/time parsing fallback in sheets.js to handle default sheet values like 00:00:00.
- Replaces invalid date strings with today's date, resolving the "NaNmo ago" UI rendering bug in the shared voices feed.

## [ag/robust-google-sheets-parser] - Robust Google Sheets CSV Parser (fa0a0c8)
- Upgraded the Google Sheets CSV parser to support case-insensitive header mapping, synonyms, and dynamic fallback bindings.
- Added native compatibility for the user's legacy 4-column layout (`Date`, `Time`, `Feedback`, `Category`), allowing data in sheets without `ID` or `Votes` columns to be read and counted on the homepage.
- Excluded default template placeholder rows from counts.

## [ag/remove-ip-logged-text] - Remove IP Logged Security Label (12d5a38)
- Removed 'IP Logged' text from the administrative MIRA login panel card footer.
- Enhances operational security by avoiding disclosing any details about our access logging infrastructure to external visitors.

## [ag/fix-auth-redirect-fallback] - Fallback Auth Redirect Handling (38f8a9d)
- Implemented a self-healing middleware check in `middleware.js` that intercepts requests landing on standard routes with a `code` query parameter and redirects them to `/auth/callback`.
- Resolves SSO auth lockouts caused by misconfigured Allowed Redirect URLs in Supabase's Dashboard.

## [ag/telemetry-and-changelog-polish] - Telemetry Integration & MIRA Changelog UI Sync (5369c4c)
- Integrated `@vercel/speed-insights` in root layout to capture real-time performance and page load metrics.
- Synchronized `changelogData.js` to expose version `v1.2.3` within the MIRA admin dashboard's System Changelog timeline.

## [ag/google-sheets-migration] - Google Sheets Database Backend Migration (2cdfe423)
- Created a zero-dependency CSV state-machine parser in sheets.js to support highly efficient CDN-cached GET requests to the public Google Sheet export endpoint.
- Re-engineered the database adapter to route all SELECT queries through the public Google Sheet CSV export to preserve free Apps Script quota limits.
- Designed a Google Apps Script Web App payload system for POST mutations (create, vote, update, delete, clear) supporting problems and feedback logs.
- Replaced Supabase Postgres client with the new Sheets adapter inside supabase.js to redirect all API routes instantly with zero layout/routing breakages.

## [ag/security-guard-refresh] - SecurityGuard Route-Change Cleanup (acdb171)
- Patched the SecurityGuard hook to ensure sensitive administrative listeners are cleanly purged during client-side route transitions, preventing memory leaks and event-listener duplication.

## [ag/reset-counters] - Reset Homepage Counters to Live Values (209099f8)
- Reset all homepage statistics counters (Problems Shared, Validations, Data Clusters) to use pure live database counts, removing all static mock offsets (+5240, +12840, +12).

## [ag/dark-mode] - Dark Mode Theme Support (a08b2a0b)
- Designed and integrated a smooth, high-fidelity light/dark mode toggle button inside the header bar.
- Implemented a pre-hydration inline script inside layout.js to prevent light/dark theme flashing during initial paint.
- Added CSS transitions in globals.css for background, border, and text properties to enable smooth visual theme switching.
- Updated administrative changelogData.js to include v1.2.2 release detailing dark mode theme support.

## [ag/fix-sso-redirect] - Fix Admin SSO Redirect to Homepage
- **Root cause:** `auth/callback/route.js` called `createClient()` (cookie store) to exchange the OAuth code, then created a *separate* `NextResponse.redirect()` — so Supabase's `Set-Cookie` headers were written into the cookie store but never attached to the actual HTTP response the browser received. The browser arrived at `/mira` with no session cookie, the middleware bounced it back to `/mira/login`, which then auto-redirected to `/` as an unauthenticated state.
- **Fix 1 (callback):** Rewrote `auth/callback/route.js` to use `createServerClient` with a `setAll` hook that writes cookies directly onto the `redirectResponse` object (not a separate cookie store). Session cookie is now guaranteed to be in the browser before it follows the 307 to `/mira`.
- **Fix 2 (middleware):** Updated `utils/supabase/middleware.js` to explicitly allow `/auth/*` paths through without session enforcement, and to copy supabase refreshed cookies onto any redirect response rather than discarding them.
- **Fix 3 (login):** Updated `handleGoogleLogin` in `mira/login/page.js` to prefer `NEXT_PUBLIC_SITE_URL` env var for the `redirectTo` base (falling back to `window.location.origin`) so the callback URL always matches the domain registered in the Supabase Redirect URLs allowlist.
- Added `NEXT_PUBLIC_SITE_URL` to `.env.local.example` with clear setup instructions linking to Supabase dashboard.

## [ag/admin-complaint-deletion] - Admin Single & Bulk Complaint Deletion
- Added `db.deleteProblems(ids[])` to the database service in `lib/supabase.js`, supporting both mock dev mode and real Supabase `.delete().in('id', ids)` with cascade vote removal.
- Created `DELETE /api/mira/complaints` route (auth-gated, 200-record limit, sanitized IDs, idempotent) that calls `db.deleteProblems()`.
- Added `ConfirmDeleteModal` component in `mira/page.js` — renders as a fixed overlay with backdrop blur, red destructive CTA, loading spinner during deletion, and accessible ARIA roles.
- Added per-row `Trash2` icon delete button that opens the modal for single complaint deletion.
- Added row checkboxes (`Square`/`SquareCheck` icons) with a select-all header checkbox for bulk selection.
- Added a contextual bulk-action bar (appears when ≥1 row is selected) showing selection count, Deselect All and bulk Delete buttons.
- All deletions are optimistically applied to local state and rolled back with an error alert if the API call fails.
- Destructive state is preserved on the current selection set after a rollback so the admin can retry.

## [ag/reset-mock-stats] - Restore Mock Statistics Offsets (20fbae7c)
- Restored original static offset integers (+5240, +12840, +12) to homepage stats counters to reflect total historical database activity alongside real-time live data counts.

## [ag/typography-refresh] - Typography Refresh (cbcc5781)
- Configured next/font/google in layout.js to load Fraunces and Plus Jakarta Sans and expose them as CSS variables on the html element.
- Cleaned up globals.css by removing the external font @import and duplicate font variables in :root.
- Updated tailwind.config.mjs to map default sans and serif fonts to CSS variables, resolving the Tailwind font override issue.
- Updated administrative changelogData.js to include v1.2.1 release detailing typography changes.

## [ag/women-first-polish] - Voice Removal, Live Stats Reset, and Admin Changelog Timeline
- Removed "voice-enabled" claims from the site's metadata description in layout.js.
- Updated title from "Prolve — Your Clothes Have a Problem. We're Listening." to "Prolve — Your Clothes Have a Problem. Share It Anonymously." to align with text-only submissions.
- Removed "speak or" from the submit page instructions to guide users to only write naturally.
- Changed the loader state text on submission from "Listening & processing..." to "Analyzing & processing...".
- Replaced mock statistics offsets (+5240, +12840) with actual live database values.
- Refactored homepage stats block into a three-column layout (Problems Shared, Validations, Data Clusters) matching the screenshot design.
- Implemented real-time polling to silently update counts every 5 seconds.
- Generated a structured project release history and git commit ledger dating back to the start of the project.
- Integrated a new "System Changelog" tab in the MIRA moderation console.
- Created an interactive timeline component showing release titles, dates, descriptions, and expandable commit logs.
- Fixed a silent bug by properly importing the `ShoppingBag` and `MapPin` components in the MIRA module.
- Backported button element 'asChild' cloning logic and tailwind container centering configurations to prevent layout breakage.

## [ag/women-first-redesign] - Visual Polish (ba1102de)
- Mapped missing custom CSS variables (radii, transition, fonts, and borders) to globals.css to restore broken SupportWidget styling.
- Constrained Header and Footer container widths to max-w-5xl, aligning them with the main body grid on wide monitors.
- Restrained SecurityGuard event listeners so they only run on admin pages (/mira, /dashboard, /admin), resolving the hostile blackout overlay on public pages.
- Harmonized homepage quick-taps color palette to a unified terracotta/warm sand blush styling and incorporated apparel-centric icons (Ruler, Shirt).

## [ag/women-first-redesign] - Style Update
- Redesigned color tokens in globals.css to use a warm cream background, deep charcoal text, terracotta rust accent, and Outfit/Playfair Display fonts.
- Rebranded Header logo to PROLVE: Clothing Feedback Initiative, replaced Zap icon with Sparkles, and updated navigation labels to feel more approachable.
- Redesigned Footer to replace industrial/telemetry copy with trustworthy messaging about the initiative and anonymous feedback collection.
- Redesigned Homepage to remove all system telemetry, active pipeline indicators, and operations portals. Replaced with a welcoming conversational headline, quick-tap frustration blocks, dynamic community voices, and privacy trust cards.
- Redesigned Submit page (/submit) to replace structured telemetry indicators with a warm, conversational progressive disclosure workflow, prioritizing mobile usability, quick-tap categories, and reassuring privacy callouts.
- Redesigned Shared Voices feed page (/feed) to replace the dense tabular grid with a legible feed of blockquote quote cards, clean metadata indicators, and horizontal category scroll pills.
- Redesigned Admin Moderation console (/mira) to transition widgets and tables to the warm neutral theme with Sparks logo, editorial headings, and clean inputs, preserving security protocols and administrative functionality.

- Set global border radius to 6px in globals.css
- Redesigned Header to use a flat border navigation layout, removed display italics, and simplified typography.
- Redesigned Footer to remove background animations, reduce visual padding, and standardize alignment.
- Redesigned Homepage as a structured telemetry dashboard and operations portal, replacing marketing hero with clean functional data widgets and a tabular category index.
- Redesigned Signal Feed page from a card layout to a dense, systematic tabular data grid with advanced filtering dropdowns and upvote consensus indicators.
- Redesigned Submit Page to introduce a three-step progressive workflow (Ingestion -> Verification -> Integration) with high-contrast static labels, direct parameter override fields, and clear inline instructions.
- Redesigned Admin Console page to flatten stats cards, simplify source channel distribution, match filters and search with the signal feed toolbar layout, and standardize tables for systematic data grid scanning without flashy elements.


