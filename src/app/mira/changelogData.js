export const CHANGELOG_ITEMS = [
  {
    version: "v1.2.3",
    date: "2026-05-26",
    title: "Google Sheets Database Backend Integration",
    commits: [
      { hash: "2cdfe42", author: "shadowcleets-new", msg: "feat: migrate database backend from Supabase to Google Sheets using Apps Script and CSV" }
    ],
    details: [
      "Created a zero-dependency CSV state-machine parser in sheets.js to support highly efficient CDN-cached GET requests to the public Google Sheet export endpoint.",
      "Re-engineered the database adapter to route all SELECT queries through the public Google Sheet CSV export to preserve free Apps Script quota limits.",
      "Designed a Google Apps Script Web App payload system for POST mutations (create, vote, update, delete, clear) supporting problems and feedback logs.",
      "Replaced Supabase Postgres client with the new Sheets adapter inside supabase.js to redirect all API routes instantly with zero layout/routing breakages."
    ]
  },
  {
    version: "v1.2.2",
    date: "2026-05-25",
    title: "Light/Dark Mode Theme Support",
    commits: [
      { hash: "81cbaf1", author: "shadowcleets-new", msg: "feat: add light/dark mode support with system detection and pre-hydration check script" }
    ],
    details: [
      "Designed and integrated a smooth, high-fidelity light/dark mode toggle button inside the header bar.",
      "Implemented a pre-hydration inline script inside layout.js to prevent light/dark theme flashing during initial paint.",
      "Added CSS transitions in globals.css for background, border, and text properties to enable smooth visual theme switching."
    ]
  },
  {
    version: "v1.2.1",
    date: "2026-05-25",
    title: "Typography Refresh & Performance Optimization",
    commits: [
      { hash: "67241ed", author: "shadowcleets-new", msg: "style: refresh typography with Fraunces and Plus Jakarta Sans and fix Tailwind overriding" }
    ],
    details: [
      "Upgraded Prolve typography pairing to Fraunces (serif for headings) and Plus Jakarta Sans (sans-serif for body and UI).",
      "Replaced blocking external CSS Google Fonts @import with optimized next/font/google loading to prevent layout shifts (CLS) and speed up page rendering.",
      "Updated tailwind.config.mjs to map default sans and serif fonts to CSS variables, resolving the Tailwind font override issue."
    ]
  },
  {
    version: "v1.2.0",
    date: "2026-05-25",
    title: "Live Stats Reset & Voice Removal Integration",
    commits: [
      { hash: "3ddf7a1", author: "shadowcleets-new", msg: "chore: update changelog and version ledger for live stats reset" },
      { hash: "48bd79d", author: "shadowcleets-new", msg: "refactor: reset mock stats on homepage and implement real-time polling" },
      { hash: "32ba580", author: "shadowcleets-new", msg: "chore: update changelog and version ledger for voice removal" },
      { hash: "f9171c8", author: "shadowcleets-new", msg: "refactor: remove voice input and related marketing copy" }
    ],
    details: [
      "Removed the option of inputting complaints via voice, updating description texts and metadata across the entire site.",
      "Reset the homepage statistics to actual live database values, completely removing the legacy mock offsets.",
      "Re-engineered the statistics section into a three-column layout (Problems Shared, Validations, Data Clusters) matching high-fidelity design specs.",
      "Implemented dynamic client-side polling to seamlessly fetch statistics and recent problems in real-time every 5 seconds."
    ]
  },
  {
    version: "v1.1.0",
    date: "2026-05-21",
    title: "Women-First Redesign & Accessibility Compliance",
    commits: [
      { hash: "ddb2003", author: "shadowcleets-new", msg: "chore: update changelog and version ledger for visual polish" },
      { hash: "ba1102d", author: "shadowcleets-new", msg: "style: resolve layout misalignment, missing css variables, and restrict screenshot guards" },
      { hash: "1e6a6da", author: "shadowcleets-new", msg: "docs: sync ledger and changelog for redesign commits" },
      { hash: "a8208a0", author: "shadowcleets-new", msg: "style: restyle admin console to match warm editorial theme" },
      { hash: "b11cec3", author: "shadowcleets-new", msg: "style: redesign shared voices feed as a grid of blockquote cards" },
      { hash: "52cdeea", author: "shadowcleets-new", msg: "style: redesign submit flow to be conversational and privacy-first" },
      { hash: "36f6314", author: "shadowcleets-new", msg: "style: redesign homepage as a warm, women-first consumer initiative" },
      { hash: "baeee52", author: "shadowcleets-new", msg: "style: update footer styling and messaging for trustworthy consumer feel" },
      { hash: "7fb5ae9", author: "shadowcleets-new", msg: "style: update global colors and header for calm consumer voice" },
      { hash: "f2590ef", author: "shadowcleets-new", msg: "style: redesign admin console for systematic telemetry and data grids" },
      { hash: "d223c48", author: "shadowcleets-new", msg: "style: redesign submit page with structured step-by-step progress tracking" },
      { hash: "9710c84", author: "shadowcleets-new", msg: "style: redesign signal feed page into dense tabular data grid" },
      { hash: "98e675e", author: "shadowcleets-new", msg: "style: redesign homepage as structured telemetry dashboard" }
    ],
    details: [
      "Overhauled site theme to Outfit/Playfair typography with custom terracotta/warm sand color scheme.",
      "Redesigned the submission page to support progressive disclosure and a mobile-friendly 3-step wizard.",
      "Implemented blockquote grid cards in the Shared Voices feed.",
      "Restyled the Moderation Console (MIRA) with clean dashboards, search toolbars, and advanced filters.",
      "Secured session isolation and added PrintScreen/Print block guards for admin pages."
    ]
  },
  {
    version: "v1.0.1",
    date: "2026-05-19",
    title: "Vercel Build Optimizations & Accessibility Compliance",
    commits: [
      { hash: "e62e45d", author: "shadowcleets-new", msg: "lockfile update for next@15.1.11" },
      { hash: "0723c14", author: "shadowcleets-new", msg: "bump next to 15.1.11 to resolve remaining security vulnerabilities" },
      { hash: "1891e63", author: "shadowcleets-new", msg: "bump next to 15.1.9 to resolve Vercel deployment block" },
      { hash: "88ad744", author: "shadowcleets-new", msg: "chore: implement accessibility and UX improvements for core flows" },
      { hash: "657a0f1", author: "shadowcleets-new", msg: "fix: isolate admin /mira from public chrome" }
    ],
    details: [
      "Upgraded Next.js to 15.1.11 to resolve Vercel deployment blockers and fix security advisories.",
      "Implemented accessibility audit suggestions including semantic headings, alt attributes, and tab indexes.",
      "Isolated the MIRA console header/footer from the public chrome layout."
    ]
  },
  {
    version: "v1.0.0",
    date: "2026-05-13",
    title: "Major Outfit Source & Quiet Luxury UI Launch",
    commits: [
      { hash: "0fcd5ae", author: "shadowcleets-new", msg: "Integrate Major Outfit Source across submission flow and admin dashboard. Fix Google branding and remove legacy-peer-deps." },
      { hash: "a91b7c7", author: "shadowcleets-new", msg: "fix: resolve Vercel build conflict, fix Google OAuth loop, and finalize Quiet Luxury Admin UI" },
      { hash: "ce81133", author: "shadowcleets-new", msg: "fix: update next version in lockfile to resolve Vercel build error" },
      { hash: "89b50ab", author: "shadowcleets-new", msg: "feat: upgrade admin dashboard to premium quiet luxury UI" },
      { hash: "bd69fcf", author: "shadowcleets-new", msg: "feat: added Google OAuth support to admin login" }
    ],
    details: [
      "Added the 'Major Outfit Source' optional field to the main submit page to collect retailer/brand context.",
      "Migrated admin dashboard styles to the premium Quiet Luxury theme standard.",
      "Integrated Google OAuth login support for administrative access securely."
    ]
  },
  {
    version: "v0.9.0",
    date: "2026-05-11",
    title: "Initial Prolve MVP Launch",
    commits: [
      { hash: "951d45a", author: "shadowcleets-new", msg: "feat: complete Prolve platform with SupportWidget, feedback API and security" }
    ],
    details: [
      "Setup main database schemas in Supabase including problems, votes, and user feedback tables.",
      "Integrated Gemini API for real-time multilingual Hinglish/Hindi/English parsing, categorization, title generation, and defect classification.",
      "Created initial responsive feed and anonymous submission interfaces."
    ]
  }
];
