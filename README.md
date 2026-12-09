# Yahin Kahin — Campus Lost & Found (India)

> **"Lost something? Let's find it together!"**

**Yahin Kahin** is a responsive, privacy-first Campus Lost & Found web portal tailored for Indian colleges and universities (featuring **GLA University, Mathura** alongside institutions across all 28 Indian States and 8 Union Territories). Built as a clean, beginner-friendly B.Tech academic project that runs 100% in the browser using `localStorage`—with zero backend servers, zero external databases, and zero API keys required.

---

## Key Features

- **Cute Pastel & Dark Modes**: Original pastel palette (`#FFF9EF`, `#E9DDFB`, `#DDF3E4`, `#FFE3D5`, `#F9E1EB`, `#393444`) with an optional **Dark Mode** toggle persisted in `localStorage`.
- **Complete India Location Selector**: Searchable, alphabetically sorted cascading dropdowns (**State/UT → District → City/Town → College/University**) organized into lazy-loaded per-state JSON files under `src/data/indiaLocations/`, with `"Other / Not Listed"` manual entry support. **GLA University, Mathura** always appears first when Mathura is selected.
- **Role-Specific Dashboards & Responsive Navigation**:
  - **Student Portal**: Summary stats, Quick Actions (`Report Lost Item`, `Report Found Item`, `Browse Items`, `My Claims`), Urgent Lost Reports, Recently Added items, Claim Status Overview, and personal reports/activity.
  - **Authority Help-Desk Console**: Pending Claims Verification Queue with quick Approve/Reject confirmation, New Item Reports, Claim Status Overview, 30-day Archive management, and sanitized CSV exports.
  - **Desktop & Mobile Layouts**: Desktop left sidebar + top header bar (`EN / हिं`, theme toggle, notifications, profile, logout) and fixed 5-item mobile bottom navigation bar.
- **12 Item Categories & 18 Campus Locations**: Supports Indian campus essentials (`Stationery`, `Electronics`, `ID Cards`, `Books and Notes`, `Keys`, `Bags and Backpacks`, `Water Bottles`, `Clothing`, `Accessories`, `Documents`, `Sports Equipment`, `Other`) across 18 campus zones (`Library`, `Computer Lab`, `Canteen`, `Boys Hostel`, `Girls Hostel`, `Seminar Hall`, etc.).
- **Duplicate Detection & Urgent Reports**: Checks active items for similar titles, categories, or descriptions before submission, and supports marking urgent lost items with an Urgent badge.
- **Smart Match Engine (Local Keyword & Attribute Matching)**: Automatically compares lost and found reports across title, category, colour, brand, description keywords, campus location/zone proximity, and report dates with a percentage similarity score. Surfaces `"Possible Matches"` on Item Details, alerts Authorities on strong matches (`>= 60%`), and lets Authorities confirm or dismiss suggestions.
- **Interactive Real GPS System & All-Colleges Map (Leaflet + OpenStreetMap, Zero API Keys)**: Uses browser `navigator.geolocation` (one-shot GPS positioning & live `watchPosition` tracking with accuracy radius) and an interactive map of all 150+ bundled Indian colleges across states/UTs. Ranks nearest campuses by Haversine distance, plots GPS-tagged Lost & Found reports, lets users tag live GPS coordinates when reporting items, and displays item-level GPS distance maps on Item Details.
- **8-Stage Item Journey & Progress Tracker**: Responsive timeline tracking `Item Reported` → `Item Listed` → `Potential Match Found` → `Claim Submitted` → `Authority Verification` → `Claim Approved or Rejected` → `Item Successfully Returned` → `Resolved` without exposing `private_proof` or personal contact info. Rejected claims never resolve items; only approved + confirmed physical returns mark Stage 7 and 8 complete.
- **Good Samaritan Points & Campus Leaderboard**: Rewards students for reporting Found items (`+10 pts`), confirmed matches (`+15 pts`), and verified physical returns (`+25 pts`) with recognition milestones and a privacy-safe college leaderboard.
- **In-App Notifications & 30-Day Auto-Archiving**: Alerts students on claim approval/rejection/matches and authorities on new reports, strong matches, and claims; automatically marks items older than 30 days as `Archived` (synced to `archivedItems`) while supporting manual archive/restore.
- **Sanitized CSV Export**: Authorities can export Items CSV and Claims CSV without exposing passwords, emails, phone numbers, roll numbers, or confidential `private_proof`.
- **Bilingual English & Hindi (`EN / हिं`) UI Toggle**: Switches common navigation, stats, filters, and dashboard labels cleanly.
- **Local Keyword Helper (No API)**: Floating **AI-Assisted Suggestion (Labelled Local Mock)** widget uses deterministic JavaScript keyword matching and flags accidental phone numbers or email addresses.

---

## Project Structure

```text
├── .github/workflows/deploy.yml   # GitHub Pages automated deployment workflow
├── index.html                     # HTML5 entry point & Google Fonts
├── package.json                   # Dependencies and build scripts
├── vite.config.ts                 # Vite configuration (with relative base './')
└── src/
    ├── assets/images/             # Realistic Indian campus item photographs
    ├── components/                # TopBar, SidebarNav, BottomNav, SearchableSelect, NotificationCenter, etc.
    ├── data/
    │   ├── indiaLocations/        # 36 state & UT JSON files + lazy loader index
    │   ├── collegeCoordinates.ts  # Geographic coordinates for all bundled Indian colleges
    │   ├── colleges.ts            # Indian colleges & universities mapped by city/state
    │   └── sampleData.ts          # 11 sample items, photos, demo accounts, claims, notifications
    ├── pages/                     # Login, StudentDashboard, AuthorityDashboard, Browse, CollegeMap, Report, Details, Claims, Profile
    ├── types/                     # TypeScript interfaces
    ├── utils/                     # localStorage, gpsUtils, i18n, duplicate detection, CSV export, image compression, local matcher
    ├── App.tsx                    # Main controller, theme/language state, notification & archive orchestration
    ├── index.css                  # Tailwind CSS v4 (@custom-variant dark) & pastel styles
    └── main.tsx                   # React entry point
```

---

## Geographical Dataset Sources & Coverage Limitations

- **Sources**: The `src/data/indiaLocations/` dataset (all **28 Indian States** and **8 Union Territories**) is structured around official Indian administrative divisions from the **Census of India Town Directory (2011)** and **Local Government Directory (LGD)** administrative units (Districts, Municipal Corporations, Municipal Councils, Municipalities, Nagar Panchayats, Census Towns, and District Headquarters).
- **Coverage Limitations**:
  - While all 28 States, all 8 Union Territories, and major administrative districts/towns are represented locally without external APIs, not every rural village, smaller panchayat, or newly notified census town across India is enumerated in the bundled offline JSON files.
  - Similarly, `src/data/colleges.ts` covers major universities and engineering/degree colleges across India rather than every affiliated institution nationwide.
  - To ensure no user is blocked, every level (`State/UT`, `District`, `City/Town`, and `College/University`) includes **`Other / Not Listed`** with an inline manual text field. Custom entries are saved directly into the user's session and reported items without altering the bundled dataset.

---

## 1. How to Install & Run Locally

Make sure **Node.js (v18 or newer)** and **npm** are installed:

```bash
npm install
npm run dev
```

Open the URL printed in your terminal (for example `http://localhost:3000`). No `.env` file or API keys are required.

To build and preview locally:

```bash
npm run build
npm run preview
```

---

## 2. How `localStorage` Stores Data

All data persists locally in the browser using JSON collections:

- `items`: Reported lost/found items (including `urgent`, `color`, `brand`, `gps` coordinates, `journey_history`, `handover_confirmed_at`, and campus location metadata)
- `archivedItems`: Mirror of items marked `Archived` (auto-archived after 30 days or manually archived)
- `photos`: Compressed Base64 JPEG data URLs for uploaded photos
- `claims`: Claim records containing confidential `private_proof`
- `matchDecisions`: Authority-confirmed or dismissed Lost ↔ Found Smart Match records
- `samaritanLedger`: Student Good Samaritan appreciation point events
- `notifications`: In-app role/recipient notifications
- `users` & `currentUser`: Demo/local user profiles and active session
- `applicationSettings`: Initialization flag, `language` (`en`/`hi`), `theme` (`light`/`dark`), and timestamps

Existing user data in `items`, `photos`, `claims`, and `users` is preserved across refreshes and upgrades.

---

## 3. How to Deploy on GitHub Pages

`vite.config.ts` uses `base: './'`, so `dist/` works directly on `https://<username>.github.io/<repo-name>/`:

1. Push to a GitHub repository on `main`.
2. Go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. The included `.github/workflows/deploy.yml` workflow builds and deploys `dist/` automatically.

---

## 4. Limitations of Frontend-Only Authentication and Storage

Because this project is a frontend-only academic prototype backed solely by browser `localStorage`:
- **No Real Authentication or Authorization**: Login credentials are demo-level only without password hashing, server sessions, or server-side access control.
- **No True Confidentiality**: Although Private Proof, emails, roll numbers, and phone numbers are hidden from public UI screens and CSV exports, anyone inspecting Browser DevTools (`localStorage`) can read local browser storage.
- **Device-Local Persistence**: Data saved in one browser/device does not sync to other users' devices.
- **Storage Quota**: Browsers typically limit `localStorage` to ~5 MB per origin, which is why uploaded photos are compressed before saving.
