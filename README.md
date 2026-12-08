# NearJob — Tamil Nadu Student Part-Time Job Platform

NearJob is a full-stack React + TypeScript + Firebase marketplace exclusively connecting college students and local businesses across **all 38 districts of Tamil Nadu** (`Chennai`, `Coimbatore`, `Madurai`, `Tiruchirappalli`, `Salem`, `Vellore`, and more).

---

## Core Features

### 1. Public Website & SEO
- **Landing Page (`/`):** Hero search by place/skill/category, trending Tamil Nadu shift chips, 1-click Demo Portals, 6-category Bento grid, live Firebase counts, 3-step student/employer workflow, Tamil Nadu district hub shortcuts, and FAQ accordion.
- **Public Info Pages (`/about`, `/faq`, `/contact`, `*` 404):** Categorized Tamil Nadu FAQs, quick-start guides, support inquiry form, and branded 404 Not Found recovery page.
- **Full SEO & Hosting Optimization:** Configured `index.html` Open Graph/Twitter/JSON-LD metadata, dynamic route-level `RouteMetaSync`, `public/sitemap.xml`, `public/robots.txt`, `public/site.webmanifest`, custom `public/favicon.svg`, and `vercel.json` SPA rewrites.

### 2. Student Portal (`/student/*`)
- **Dashboard (`/student`):** Personalized KPI summary, 2-card top matches / urgent shifts snapshot, upcoming confirmed shift card, and live application pipeline bars.
- **Find Jobs (`/student/find-jobs`):** Real-time Firestore search by keyword, place/district name in Tamil Nadu, slide-over **Filters** drawer (Place, Working Hours, Category, Schedule Type, Minimum Pay, Urgent toggle), and sorting (`Best Match %`, `Highest Pay`, `Most Openings`, `Newest First`).
- **Job Details & Apply (`/student/jobs/:id`):** Full shift details, required skills, one-click bookmarking, deterministic duplicate-safe application submission, and moderation reporting.
- **Applications (`/student/applications`), Saved (`/student/saved`), Messages (`/student/messages`), Notifications (`/student/notifications`), Profile (`/student/profile`):** Full status timelines, direct student-employer chat threads, and resume/skills management.

### 3. Employer Portal (`/employer/*`)
- **Dashboard (`/employer`):** Hiring KPIs, weekly job performance Recharts area graph built from live Firestore data, recent applicants feed, and active shift snapshot.
- **Post a Job (`/employer/post-job`):** 4-step wizard with free-text **Category** input, **District (Tamil Nadu)** required selector across all 38 districts, locality + full address, live student card preview, and direct Firestore publish.
- **Applicants & Full Details Drawer (`/employer/applicants`):** Inspect complete applicant profiles including clickable **Mobile Number**, **Email**, college/degree, verified skills, inline **Resume Preview & Download**, cover note, and **Accept Hire / Reject / Message** actions.
- **My Jobs (`/employer/jobs`), Messages (`/employer/messages`), Business Profile (`/employer/profile`), Student Reviews (`/employer/reviews`), Alerts (`/employer/settings`).**

### 4. Admin Console (`/admin/*`)
- **Overview (`/admin`):** Live Firestore marketplace KPIs, growth trajectory charts, application conversion split, category hiring liquidity, moderation action queue, and recent activity feed.
- **Users Directory (`/admin/users`), Job Moderation (`/admin/jobs`), Reports & Blocks (`/admin/reports`), Reviews Queue (`/admin/reviews`), Analytics (`/admin/analytics` with CSV export).**

---

## Full Working Flow

```
Visitor -> Public Landing / Find Jobs (Firestore active jobs)
        -> Sign Up / Sign In (Firebase Auth + users/{uid} + students/{uid} or employers/{uid})
        │
        ├── Student Flow:
        │     Search by Tamil Nadu place/district + working hours
        │     -> View Job Details -> Apply (deterministic ID: {jobId}_{studentId})
        │     -> Auto-creates chat thread -> Track status & reply in Messages
        │
        ├── Employer Flow:
        │     Post Shift (custom Category + 38 TN Districts) -> Saved to Firestore jobs/
        │     -> Open Applicants -> View Full Details (phone, email, skills, resume)
        │     -> Accept / Reject / Message candidate
        │
        └── Admin Flow:
              Monitor live KPIs & charts -> Moderate flagged jobs & safety reports
              -> Manage student & employer accounts and reviews
```

---

## Firebase Backend Architecture

Connected via `src/lib/firebase.ts` (`auth`, `firestore`, `analyticsPromise`) with helper guards (`stripUndefined`, `dedupeById`):

| Collection | Purpose |
| --- | --- |
| `users/{uid}` | Role (`student` / `employer` / `admin`), display profile, and `savedJobIds` |
| `admins/{uid}` | Administrator account profiles (`admin@gmail.com`) |
| `students/{uid}` | Mobile number, college, degree, year, skills, Tamil Nadu locality, bio, resume filename |
| `employers/{uid}` | Business details, contact phone/email, address, area, status |
| `jobs/{jobId}` | Published shifts including `categoryName`, `district`, `area`, timing, pay, `applicantsCount` |
| `applications/{jobId}_{studentId}` | Duplicate-safe job applications with timeline milestones and cover note |
| `conversations/{id}` & `messages/{id}` | Direct chat threads between student and employer |
| `reviews`, `reports`, `notifications` | Community feedback, safety moderation queue, and alerts |

### Firebase Console Requirements
1. Enable **Authentication -> Sign-in method -> Email/Password**.
2. Enable **Cloud Firestore Database** and deploy the security rules in `firestore.rules` (`allow read, write` strictly limited to authenticated users, owners, and admins).

---

## Route & Security Directory

All portal routes require authentication with the matching role (`student`, `employer`, or `admin`). Unauthenticated visitors cannot view student/employer details or job listings and are redirected to `/register`, `/login`, or `/admin/login`.

- **Public:** `/`, `/about`, `/faq`, `/contact`, `/login`, `/register`, `/forgot-password`, `/admin/login`
- **Student (`/student/*`):** `/student`, `/student/find-jobs`, `/student/jobs/:id`, `/student/applications`, `/student/saved`, `/student/messages`, `/student/notifications`, `/student/profile`
- **Employer (`/employer/*`):** `/employer`, `/employer/post-job`, `/employer/jobs`, `/employer/applicants`, `/employer/messages`, `/employer/profile`, `/employer/reviews`, `/employer/settings`
- **Admin (`/admin/*`):** `/admin`, `/admin/users`, `/admin/jobs`, `/admin/reports`, `/admin/reviews`, `/admin/analytics`

---

## Sample Login Credentials

> **Note:** Student and Employer accounts sign in on `/login`, while Administrators sign in on the dedicated Admin Console login page at `/admin/login`.

| Role | Login URL | Email | Password |
| --- | --- | --- | --- |
| **Student** | `/login` | `student@gmail.com` | `student@123` |
| **Employer** | `/login` | `employe@gmail.com` | `employe@123` |
| **Admin** | `/admin/login` | `admin@gmail.com` | `admin@123` |

---

## Project Structure

```
├── .github/workflows/ci.yml   # GitHub Actions (tsc + vite build CI)
├── public/                    # favicon.svg, robots.txt, sitemap.xml, site.webmanifest
├── src/
│   ├── components/
│   │   ├── layout/            # PublicLayout, StudentLayout, DashboardLayout
│   │   ├── shared/            # BrandLogo, DataTable, FilterPanel, JobCard, ChatUI, ErrorBoundary, RouteMetaSync
│   │   └── ui/                # Reusable Radix/Tailwind UI primitives
│   ├── context/               # AppContext (Firebase Auth state, dark mode, saved jobs)
│   ├── lib/                   # firebase.ts, constants.ts (38 TN districts, category presets), utils.ts
│   ├── pages/                 # public/, auth/, student/, employer/, admin/
│   ├── routes/                # AppRoutes.tsx (lazy-loaded code splitting + 404 fallback)
│   ├── services/              # Firebase Auth & Firestore services
│   └── types/                 # Shared TypeScript interfaces
├── index.html                 # SEO meta tags, Open Graph, Twitter Card & JSON-LD
├── vercel.json                # Vercel SPA rewrites, security & cache headers
└── vite.config.ts             # Rollup manualChunks optimization
```

---

## Local Development & Deployment

### Run Locally
```bash
npm install
npm run dev
```

### Type Check & Production Build
```bash
npx tsc --noEmit
npm run build
```

### Deploy on Vercel
1. Connect this GitHub repository (`MAHESHK-1634/job-finder`) in Vercel.
2. Vercel auto-detects `vercel.json` (`framework: vite`, `buildCommand: npm run build`, `outputDirectory: dist`).
3. All SPA client routes (`/about`, `/faq`, `/student/find-jobs`, `/employer/*`, `/admin/*`) rewrite cleanly to `/index.html`, and unknown paths render the branded 404 page (`NotFoundPage`).
