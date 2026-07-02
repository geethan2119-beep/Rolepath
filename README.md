# Rolepath

**AI career command center** — discover scored matches, track your pipeline, and apply with confidence.

> **Executive PRD:** See [`PRD.md`](PRD.md) for strategy, requirements, success metrics, OKRs, and roadmap.

Inspired by best-in-class patterns from [Teal](https://www.tealhq.com) (match scoring, ATS keywords) and [Huntr](https://huntr.co) (Kanban pipeline, contact CRM).

## Run

Open `index.html` in any modern browser. Sign in with Google, LinkedIn, or Apple (simulated OAuth). Click **Reset demo** if upgrading from an older version.

## Product name

**Rolepath** — your path from resume to offer, powered by multi-platform job scanning.

## Features

| Feature | Description |
|---------|-------------|
| **Sign up / Sign in** | Google, LinkedIn, or Apple ID (simulated OAuth for demo) |
| **Hiring profile** | LinkedIn-style page: summary, experience, education, projects, publications, GitHub links |
| **Publish & share** | Toggle published state and copy a shareable public profile URL |
| **Multi-platform scan** | LinkedIn, Indeed, Glassdoor, Greenhouse, Lever, Ashby |
| **0–100 match score** | Skills, level, visa, and title-fit breakdown |
| **High-score suggestions** | Surfaces strong matches even when the title differs |
| **ATS keyword check** | Missing keywords + tailor tips per job |
| **Sort: Relevant / Recommend / Latest** | Top-down filters for how you want to browse |
| **Filters** | Job type, level, visa type |
| **Save & excitement stars** | Shortlist jobs and rate how excited you are (1–5) |
| **Job description flow** | View JD in-app → apply externally → confirm on return |
| **Pipeline tracker** | List or Kanban board: Submitted → Interview → Rejected |
| **Follow-up reminders** | Due-date banner on pipeline |
| **People to connect** | LinkedIn chips per company |
| **Similar roles** | Suggestions on each job description page |
| **Weekly application goal** | Progress widget on dashboard |
| **Analytics** | Score distribution, platform mix, funnel |

## Demo script (portfolio)

1. **Sign in** — Google / LinkedIn / Apple
2. **Profile** — edit sections, switch to hiring manager preview, publish & copy share link
3. **Home** — upload resume, scan, show platform pills animating
4. **Matches** — open a high-score "different title" role, show breakdown + ATS gaps
5. **View job description** — similar roles, contacts, apply externally
6. Return to dashboard → **"Did you apply?"** popup → Yes → Pipeline
7. **Pipeline board** — Kanban view, move to Interview
8. **Saved** — bookmark + excitement stars
9. **Analytics** — funnel and platform charts

## Tech

Vanilla HTML/CSS/JS · localStorage · no build step · portfolio prototype
