# Rolepath — Product Requirements Document

**Document owner:** Product  
**Version:** 1.0  
**Status:** Prototype validated · Pre-production  
**Last updated:** July 2026  
**Audience:** Executive leadership, Product, Engineering, Design, GTM

---

## 1. Executive summary

**Rolepath** is an AI-powered career command center that unifies how professionals discover jobs, present themselves to hiring managers, and manage applications end-to-end.

Today’s job search is fragmented across six or more platforms, three or more documents (resume, LinkedIn, portfolio), and ad-hoc spreadsheets for tracking. Candidates waste hours on low-fit roles; hiring managers lack a single, curated view of a candidate beyond a PDF resume. Rolepath closes that gap by combining:

1. **Identity & presence** — OAuth sign-up and a publishable hiring profile (LinkedIn-quality narrative + GitHub/projects)
2. **Intelligent discovery** — Multi-platform scan with 0–100 match scoring and ATS keyword guidance
3. **Execution & accountability** — Pipeline tracking, weekly goals, follow-ups, and analytics

The current deliverable is a **high-fidelity interactive prototype** (`index.html`) suitable for investor, customer, and internal executive demos. It demonstrates full user journeys without backend dependencies. This PRD defines the product vision, requirements for production, and **measurable success criteria** leadership can use to evaluate build vs. buy, investment, and go-to-market timing.

### Strategic recommendation

| Option | Recommendation |
|--------|----------------|
| **Invest in Rolepath** | Pursue if the goal is a differentiated B2C career platform or B2B recruiting wedge with data network effects |
| **Phase 1 focus** | Profile + match scoring + pipeline (core loop proven in prototype) |
| **Phase 1 timeline** | 12–16 weeks to closed beta with real OAuth and one job data source |
| **Primary monetization** | Freemium → Pro ($12–19/mo) → Teams/Recruiter (future) |

---

## 2. Problem statement

### 2.1 Candidate pain

| Pain | Impact | Evidence (industry) |
|------|--------|---------------------|
| **Platform sprawl** | 3–5 hrs/week re-searching the same roles across LinkedIn, Indeed, ATS boards | Average active job seeker uses 4+ channels (LinkedIn Economic Graph, 2024) |
| **Low signal-to-noise** | ~75% of viewed roles are poor fit; application fatigue rises after week 3 | Typical response rate 2–4% for cold applications |
| **Tracking chaos** | Spreadsheets, notes apps, email threads; lost follow-ups | #1 requested feature in job-tracker category (Huntr, Teal user research) |
| **Presentation gap** | Resume ≠ LinkedIn ≠ portfolio; hiring managers lack unified view | Recruiters spend &lt;7 sec on initial screen (Ladders, 2018; replicated in HR studies) |
| **International complexity** | Visa/sponsorship filtering is manual and error-prone | OPT/H1B candidates apply to 2× more roles for equivalent callbacks |

### 2.2 Hiring manager pain (secondary persona)

| Pain | Rolepath response |
|------|-------------------|
| Incomplete picture of candidate | Published Rolepath profile: summary, experience, projects, publications, GitHub |
| Hard to compare fit across applicants | Standardized match score + skill breakdown (B2B roadmap) |
| Fragmented sourcing | Shareable profile link replaces multiple attachments |

### 2.3 Why now

- **AI maturity:** LLM-powered resume parsing and job–candidate matching are production-viable at acceptable cost.
- **Category consolidation:** Teal, Huntr, and Simplify proved willingness to pay for workflow tools; none fully own identity + discovery + pipeline in one brand.
- **Remote & international hiring:** Visa-aware discovery is a defensible wedge for a large, underserved segment.

---

## 3. Vision, mission, and positioning

### Vision

*Every professional has one path from intent to offer — with clarity at every step.*

### Mission

Reduce time-to-interview and increase offer quality by giving candidates a single system for how they show up, what they pursue, and how they follow through.

### Positioning statement

**For** mid-career knowledge workers and international candidates in tech/product,  
**Rolepath** is an AI career command center  
**that** scores opportunities across platforms, surfaces a publishable hiring profile, and tracks the full application lifecycle  
**unlike** generic job boards or single-purpose trackers  
**because** it unifies identity, discovery, and execution with visa-aware matching and hiring-manager-ready presentation.

### Competitive landscape (simplified)

| Capability | LinkedIn | Teal | Huntr | Rolepath (target) |
|------------|----------|------|-------|-------------------|
| Job discovery | ●●● | ●● | ● | ●●● (multi-platform) |
| Match scoring | ● | ●●● | ● | ●●● |
| Application tracker | ● | ●● | ●●● | ●●● |
| Hiring profile / share | ●● | ● | ○ | ●●● |
| ATS keyword gaps | ○ | ●●● | ○ | ●●● |
| Visa / sponsorship filters | ○ | ● | ○ | ●●● |
| Kanban pipeline | ○ | ● | ●●● | ●●● |

**Differentiation:** Rolepath is the only solution in this set designed to be the **candidate’s system of record** — from public profile URL to pipeline analytics — not a feature bolted onto a single platform.

---

## 4. Goals and non-goals

### 4.1 Product goals (12 months)

1. **Activation:** 60%+ of sign-ups complete profile + first job scan within 7 days
2. **Engagement:** 40%+ WAU/MAU among active job seekers
3. **Outcome:** Measurable lift in interviews-per-application vs. user-reported baseline
4. **Monetization:** 8–12% free-to-paid conversion within 90 days of launch

### 4.2 Non-goals (Phase 1)

- Full ATS replacement for employers
- Automated job application submission (legal/ToS risk on many platforms)
- Real-time crawl of LinkedIn (API/partnership required)
- Mobile native apps (responsive web first)
- AI-generated cover letters as primary value prop

---

## 5. Target users and personas

### Persona A — **Priya, International PM** (primary)

- 3–6 YOE, OPT/H1B, targeting AI/enterprise SaaS PM roles
- Uses LinkedIn + Greenhouse + spreadsheets
- **Jobs to be done:** Find sponsored roles, know match quality before applying, track 30+ applications without dropping follow-ups
- **Rolepath value:** Visa filter, match score, pipeline, publishable profile for warm intros

### Persona B — **Marcus, Career switcher**

- Moving from engineering to product; title on resume doesn’t match job titles
- **Jobs to be done:** Discover “different title, high fit” roles; tailor resume keywords
- **Rolepath value:** Title-fit scoring, ATS gap chips, similar roles

### Persona C — **Elena, Hiring manager** (secondary, profile consumer)

- Reviews 50+ applicants per role
- **Jobs to be done:** Quickly assess fit beyond resume; share candidate with panel
- **Rolepath value:** Public profile link, structured sections, project/GitHub proof

---

## 6. Product architecture (conceptual)

```
┌─────────────────────────────────────────────────────────────────┐
│                        ROLEPATH PLATFORM                         │
├──────────────┬──────────────────────┬───────────────────────────┤
│   IDENTITY   │     INTELLIGENCE      │        EXECUTION          │
│              │                       │                           │
│ OAuth        │ Multi-platform ingest │ Pipeline (list/Kanban)    │
│ Profile      │ Match engine 0–100    │ Apply confirmation flow   │
│ Publish/share│ ATS keyword analysis  │ Notes & follow-ups        │
│ Public URL   │ Filters & sort        │ Weekly goals              │
│              │ Similar roles         │ Analytics dashboard       │
└──────────────┴──────────────────────┴───────────────────────────┘
```

### Prototype vs. production

| Layer | Prototype (today) | Production (required) |
|-------|-------------------|------------------------|
| Auth | Simulated Google / LinkedIn / Apple | OAuth 2.0 + session management |
| Data | Seeded jobs (20 roles), localStorage | Job APIs, partnerships, user sync |
| Matching | Client-side heuristic scoring | ML model + resume parsing service |
| Profile hosting | Query-param public view | CDN-backed public pages, SEO |
| Privacy | Local only | SOC2-aligned data handling |

---

## 7. Functional requirements

### 7.1 Authentication & onboarding

| ID | Requirement | Priority | Prototype |
|----|-------------|----------|-----------|
| AUTH-1 | Sign up / sign in with Google, LinkedIn, Apple | P0 | Simulated |
| AUTH-2 | Post-auth redirect to profile or home | P0 | ✓ |
| AUTH-3 | Sign out and session clear | P0 | ✓ |
| AUTH-4 | Onboarding checklist: profile → resume → first scan | P1 | Partial |

**Acceptance criteria:** User can authenticate in &lt;30 seconds; no password management in v1.

---

### 7.2 Hiring profile (identity layer)

| ID | Requirement | Priority | Prototype |
|----|-------------|----------|-----------|
| PROF-1 | Sections: About, Experience, Education, Projects, Publications, Links (GitHub, LinkedIn, portfolio) | P0 | ✓ |
| PROF-2 | Edit mode with auto-save | P0 | ✓ |
| PROF-3 | Hiring manager preview (read-only) | P0 | ✓ |
| PROF-4 | Publish / unpublish toggle | P0 | ✓ |
| PROF-5 | Shareable public URL (`?public={slug}`) | P0 | ✓ |
| PROF-6 | Profile completeness score (0–100%) | P1 | — |
| PROF-7 | Import from LinkedIn PDF / resume | P1 | — |
| PROF-8 | Custom slug (rolepath.com/in/name) | P2 | — |

**Acceptance criteria:** Published profile renders all sections in &lt;2s; share link copyable in one click; preview matches public view.

---

### 7.3 Resume & document management

| ID | Requirement | Priority | Prototype |
|----|-------------|----------|-----------|
| RES-1 | Upload resume (PDF/DOCX) | P0 | ✓ (simulated parse) |
| RES-2 | Multiple resumes; set active | P0 | ✓ |
| RES-3 | Active resume drives match scoring | P0 | ✓ |
| RES-4 | Server-side parsing with structured output | P1 | — |

---

### 7.4 Job discovery & matching

| ID | Requirement | Priority | Prototype |
|----|-------------|----------|-----------|
| JOB-1 | Scan across LinkedIn, Indeed, Glassdoor, Greenhouse, Lever, Ashby | P0 | Simulated crawl |
| JOB-2 | 0–100 match score per role | P0 | ✓ |
| JOB-3 | Score breakdown: skills, experience, visa, title fit | P0 | ✓ |
| JOB-4 | ATS missing-keyword chips | P0 | ✓ |
| JOB-5 | Filters: job type, level, visa/sponsorship | P0 | ✓ |
| JOB-6 | Sort: Relevant, Recommend, Latest | P0 | ✓ |
| JOB-7 | “Different title, high score” suggestions | P0 | ✓ |
| JOB-8 | In-app job description view | P0 | ✓ |
| JOB-9 | Similar roles on JD page | P1 | ✓ |
| JOB-10 | People to connect (recruiter/HM chips) | P1 | ✓ |

**Match score bands (user-facing):**

| Band | Range | UX treatment |
|------|-------|--------------|
| Strong | 80–100 | Green ring; prioritize in Recommend sort |
| Good | 60–79 | Amber ring |
| Weak | 0–59 | Gray ring; deprioritize |

---

### 7.5 Application execution & pipeline

| ID | Requirement | Priority | Prototype |
|----|-------------|----------|-----------|
| PIPE-1 | Save / shortlist jobs | P0 | ✓ |
| PIPE-2 | Excitement rating (1–5 stars) | P1 | ✓ |
| PIPE-3 | External apply link → return → “Did you apply?” confirmation | P0 | ✓ |
| PIPE-4 | Pipeline statuses: Submitted → Interview → Rejected | P0 | ✓ |
| PIPE-5 | List and Kanban views | P0 | ✓ |
| PIPE-6 | Per-application notes | P0 | ✓ |
| PIPE-7 | Follow-up date reminders (banner) | P1 | ✓ |
| PIPE-8 | Weekly application goal + progress | P1 | ✓ |

---

### 7.6 Analytics & insights

| ID | Requirement | Priority | Prototype |
|----|-------------|----------|-----------|
| AN-1 | Dashboard KPIs: matches, saved, pipeline count | P0 | ✓ |
| AN-2 | Score distribution chart | P1 | ✓ |
| AN-3 | Platform mix chart | P1 | ✓ |
| AN-4 | Funnel: discovered → saved → applied → interview | P1 | ✓ |
| AN-5 | Export CSV / weekly email digest | P2 | — |

---

### 7.7 Navigation & information architecture

| Order | Screen | Purpose |
|-------|--------|---------|
| 1 | **Profile** | Identity & hiring-manager presentation |
| 2 | **Home** | Scan, KPIs, top matches |
| 3 | **Matches** | Full recommendation feed |
| 4 | **Pipeline** | Application tracker |
| 5 | **Saved** | Shortlist + excitement |
| 6 | **Analytics** | Performance insights |
| 7 | **Resumes** | Document management |

Profile is intentionally **above Home** to signal that Rolepath is a career identity product, not only a job board.

---

## 8. Key user journeys

### Journey 1 — First value in 10 minutes (activation)

```
Sign up → Complete profile headline + summary → Upload resume → Run scan
→ Open top match → View ATS gaps → Save role → Apply externally → Confirm → Pipeline
```

**Success:** User lands one role in Pipeline with match score ≥70.

### Journey 2 — Hiring manager views candidate (profile GTM)

```
Candidate publishes profile → Copies share link → HM opens public view
→ Reviews experience, projects, GitHub → Replies or forwards to panel
```

**Success:** HM spends &gt;45 seconds on profile; candidate reports positive feedback.

### Journey 3 — Weekly search ritual (retention)

```
Return Monday → Check weekly goal → Review follow-up banner → Scan new roles
→ Sort Recommend → Apply to 2 high-excitement saved roles
```

**Success:** ≥2 applications logged per active week.

---

## 9. Success metrics framework

Metrics are organized for **board and executive review**: one North Star, three pillar KPIs, funnel diagnostics, and business outcomes.

### 9.1 North Star Metric

**Interviews secured per active job seeker per month**

*Rationale:* Captures discovery quality (good matches), execution (applications), and outcome (interviews) — not vanity sign-ups or page views.

| Phase | Target | Measurement |
|-------|--------|-------------|
| Prototype / user testing | Qualitative (≥7/10 usefulness) | Moderated sessions, n≥15 |
| Closed beta (n=500) | 1.5 interviews / user / month | In-app self-report + optional calendar link |
| GA (6 mo) | 2.0 interviews / user / month | Verified via pipeline status + survey |
| GA (12 mo) | 2.5 interviews / user / month | Cohort analysis |

---

### 9.2 Pillar KPIs (executive dashboard)

| Pillar | KPI | Definition | Beta target | GA target (12 mo) |
|--------|-----|------------|-------------|-------------------|
| **Identity** | Profile publish rate | % MAU with published profile | 35% | 55% |
| **Identity** | Profile share rate | % published users who copy/share link ≥1×/month | 20% | 40% |
| **Discovery** | Scan-to-save rate | Saved jobs / total jobs shown post-scan | 12% | 18% |
| **Discovery** | High-fit engagement | % sessions with ≥1 job opened at score ≥80 | 45% | 60% |
| **Execution** | Apply confirmation rate | Confirmed applies / external apply clicks | 50% | 65% |
| **Execution** | Pipeline hygiene | % tracked apps with status updated in 14 days | 60% | 75% |
| **Retention** | W4 retention | % sign-ups active in week 4 | 25% | 35% |
| **Retention** | WAU/MAU | Weekly actives / monthly actives | 0.35 | 0.45 |

---

### 9.3 Activation funnel metrics

| Stage | Event | Target conversion (beta → GA) |
|-------|-------|-------------------------------|
| 1 | Sign-up completed | 100% (baseline) |
| 2 | Profile ≥50% complete (headline + summary + 1 experience) | 70% → 80% |
| 3 | Resume uploaded | 65% → 75% |
| 4 | First scan completed | 60% → 72% |
| 5 | First job saved | 40% → 50% |
| 6 | First apply confirmed | 25% → 35% |
| **Activation (composite)** | Stages 1–4 within 7 days | **55% → 65%** |

**Leading indicator for executives:** Time to first scan (median) — target **&lt;8 minutes** post sign-up.

---

### 9.4 Product quality metrics

| Metric | Definition | Target |
|--------|------------|--------|
| Match score accuracy | User thumbs-up on top-5 recommendations | ≥70% agree “relevant” |
| ATS gap usefulness | % users who view gaps before apply | ≥50% |
| False positive rate | High-score (≥80) roles marked “not relevant” | ≤15% |
| Apply flow completion | External click → return → modal answered | ≥80% modal shown; ≥65% answered |
| Profile preview fidelity | Edit vs. HM view content parity | 100% |

---

### 9.5 Business & unit economics (projected)

*For executive investment decisions — assumptions to validate in beta.*

| Metric | Assumption | Notes |
|--------|------------|-------|
| **TAM (US knowledge workers actively searching)** | ~20M / year | BLS + LinkedIn workforce data |
| **SAM (tech/product + international)** | ~4M | Focus wedge |
| **SOM (Year 3)** | 150K paid users | 3.75% of SAM |
| **ARPU (Pro)** | $15/mo | Benchmark: Teal ~$9–19, Huntr ~$10–40 |
| **Free → Paid conversion** | 10% | At 12 months post-GA |
| **Monthly churn (paid)** | 8% | Job search is episodic; win-back campaigns |
| **LTV (paid)** | ~$112 | ARPU × avg paid lifespan (~7.5 mo) |
| **CAC target** | &lt;$35 | Content + profile virality + partnerships |
| **LTV:CAC** | ≥3:1 | Minimum for scalable paid acquisition |

---

### 9.6 OKRs — Example Q3 launch quarter

| Objective | Key result | Owner |
|-------------|------------|-------|
| **O1: Prove the core loop** | KR1: 65% activation (profile + scan in 7d) | Product |
| | KR2: 1.5 interviews/user/mo (beta cohort) | Product + Growth |
| **O2: Launch identity wedge** | KR1: 35% publish rate among activated users | Product |
| | KR2: 500 public profile views from shared links | Growth |
| **O3: Ship production foundation** | KR1: Real OAuth live for Google + LinkedIn | Engineering |
| | KR2: One live job ingest source (e.g. Greenhouse board API) | Engineering |
| | KR3: p95 page load &lt;2.5s on profile + matches | Engineering |

---

### 9.7 Metrics instrumentation plan

| Event | Properties | Used for |
|-------|------------|----------|
| `auth_completed` | provider | Activation |
| `profile_section_saved` | section | Profile completeness |
| `profile_published` | slug | Identity KPI |
| `profile_link_copied` | — | Share rate |
| `scan_started` / `scan_completed` | platforms, job_count, duration_ms | Discovery |
| `job_viewed` | job_id, score, platform | Engagement |
| `job_saved` | job_id, score | Funnel |
| `apply_clicked` | job_id, platform | Intent |
| `apply_confirmed` | job_id, yes/no | Execution |
| `pipeline_status_changed` | job_id, from, to | Outcomes |
| `interview_reported` | job_id | North Star |

---

## 10. Go-to-market (executive summary)

### Phase 0 — Prototype (current)

- Portfolio demos, executive walkthroughs, design partner conversations
- **Asset:** `job_search_hub_prototype/` — no install, browser-only

### Phase 1 — Closed beta

- **Audience:** International PMs and tech candidates (500 users)
- **Channels:** University career centers, OPT communities, PM Slack/Discord, LinkedIn content
- **Hook:** “One link for hiring managers + scored visa-friendly roles”

### Phase 2 — Public launch

- Freemium: profile + limited scans/month
- Pro: unlimited scans, advanced analytics, priority matching
- **Virality:** Public profile footer “Built with Rolepath” + share cards

---

## 11. Risks and mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Job platform ToS blocks crawling | High | High | Official APIs, user-connected accounts, aggregator partnerships |
| Match quality distrust | Medium | High | Explainable scores, feedback loop, human eval set |
| Episodic usage (churn when hired) | High | Medium | Alumni mode, salary insights, passive job alerts |
| LinkedIn identity overlap | Medium | Medium | Position as *application OS*, not social network |
| Data privacy / resume storage | Medium | High | Encryption, clear retention policy, SOC2 path |
| International visa data accuracy | Medium | High | User-reported + labeled data; no guarantee disclaimers |

---

## 12. Roadmap

| Quarter | Theme | Deliverables |
|---------|-------|--------------|
| **Q3 2026** | Foundation | Real OAuth, backend, Greenhouse/ATS ingest v1, beta 500 users |
| **Q4 2026** | Identity GTM | Custom profile URLs, completeness score, LinkedIn import |
| **Q1 2027** | Intelligence | ML matching v2, email digests, chrome extension (apply helper) |
| **Q2 2027** | Monetization | Pro tier, team referrals, recruiter read-only view (B2B pilot) |

---

## 13. Prototype demo script (for executive review)

1. **Sign in** — Google / LinkedIn / Apple (simulated)
2. **Profile** — Edit summary; toggle **Hiring manager view**; **Publish**; **Copy share link**
3. **Home** — Upload resume; **Scan** across 6 platforms (animated)
4. **Matches** — Open 85+ score role; show breakdown + ATS gaps; **Save**
5. **Job description** — Similar roles; recruiter contacts; **Apply on platform**
6. **Return** — “Did you apply?” → **Yes** → Pipeline
7. **Pipeline** — Kanban; move to Interview; add note
8. **Analytics** — Funnel and score distribution

**Demo duration:** 8–10 minutes  
**Key message:** *Rolepath is the system of record from how you present to what you pursue to how you close.*

---

## 14. Open questions for leadership

1. **B2C vs. B2B2C:** Do we pursue recruiter-side profile viewing in Year 1 or stay candidate-only?
2. **Data partnerships:** Budget for job feed APIs vs. engineering time on compliant ingest?
3. **Geographic focus:** US-only launch or India/US parallel (visa wedge)?
4. **AI positioning:** “AI career command center” vs. “Professional identity + job OS” — which resonates with enterprise partnerships?

---

## 15. Appendix

### A. Prototype technical stack

- Vanilla HTML, CSS, JavaScript — no build step
- `localStorage` persistence (`rolepath_state_v5`)
- Seeded data: 20 roles from portfolio research CSV
- Simulated OAuth and multi-platform crawl

### B. Document history

| Version | Date | Changes |
|---------|------|---------|
| 0.1 | Jun 2026 | Initial product overview |
| 1.0 | Jul 2026 | Executive PRD: metrics, journeys, roadmap, GTM |

### C. Related artifacts

- Interactive prototype: `index.html`
- Feature reference: `README.md`
- Seed data: `seed-data.js`

---

*This document describes intended product behavior. The prototype implements a subset with simulated backends; production requirements marked P1/P2 are forward-looking.*
