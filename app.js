const STORAGE_KEY = "rolepath_state_v5";
const PENDING_KEY = "rolepath_pending";
const PRODUCT = "Rolepath";

const PAGE_META = {
  profile: { title: "Profile", eyebrow: "Hiring profile" },
  dashboard: { title: "Home", eyebrow: "Overview" },
  search: { title: "Matches", eyebrow: "Recommendations" },
  tracker: { title: "Pipeline", eyebrow: "Job tracker" },
  saved: { title: "Saved", eyebrow: "Shortlist" },
  analytics: { title: "Analytics", eyebrow: "Insights" },
  resumes: { title: "Resumes", eyebrow: "Documents" },
  jobdetail: { title: "Job Description", eyebrow: "Details" }
};

const PLATFORM_CLASS = {
  LinkedIn: "platform-li", Indeed: "platform-indeed", Glassdoor: "platform-glassdoor",
  Greenhouse: "platform-greenhouse", Lever: "platform-lever", Ashby: "platform-ashby"
};

let state = loadState();
let filters = { jobType: "", level: "", visa: "" };
let sortMode = "relevant";
let trackerFilter = "submitted";
let trackerView = "list";
let previousPage = "dashboard";

let awaitingApplyConfirm = false;
let profileViewMode = "edit";

function $(sel) { return document.querySelector(sel); }
function $all(sel) { return [...document.querySelectorAll(sel)]; }

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getInitial(name) {
  return (name || "G").trim().charAt(0).toUpperCase();
}

function isLoggedIn() {
  return !!(state.auth && state.auth.loggedIn);
}

function ensureProfile() {
  if (!state.profile) state.profile = structuredClone(DEFAULT_PROFILE);
  if (!state.auth) state.auth = { loggedIn: false, provider: null, email: null };
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const p = JSON.parse(saved);
      if (!p.tracker && p.submitted) p.tracker = p.submitted.map(s => ({ ...s, status: "submitted" }));
      if (!p.savedJobIds) p.savedJobIds = [];
      if (!p.excitement) p.excitement = {};
      if (!p.weeklyGoal) p.weeklyGoal = 5;
      if (!p.auth) p.auth = { loggedIn: false, provider: null, email: null };
      if (!p.profile) p.profile = structuredClone(DEFAULT_PROFILE);
      return p;
    }
  } catch (_) { /* ignore */ }
  const seed = structuredClone(SEED_DATA);
  seed.excitement = {};
  seed.weeklyGoal = 5;
  return seed;
}

function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }

function resetState() {
  localStorage.removeItem(STORAGE_KEY);
  sessionStorage.removeItem(PENDING_KEY);
  state = structuredClone(SEED_DATA);
  state.excitement = {};
  state.weeklyGoal = 5;
  state.auth = { loggedIn: false, provider: null, email: null };
  state.profile = structuredClone(DEFAULT_PROFILE);
  awaitingApplyConfirm = false;
  profileViewMode = "edit";
  filters = { jobType: "", level: "", visa: "" };
  sortMode = "relevant";
  trackerFilter = "submitted";
  saveState();
  updateAuthUI();
  renderAll();
  toast("Demo reset complete");
}

function toast(msg) {
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  $("#toastHost").appendChild(el);
  setTimeout(() => el.remove(), 2800);
}

function getActiveResume() { return state.resumes.find(r => r.id === state.activeResumeId) || state.resumes[0]; }
function getJob(id) { return state.jobs.find(j => j.id === id); }
function getTrackerEntry(jobId) { return state.tracker.find(t => t.jobId === jobId); }
function isTracked(jobId) { return !!getTrackerEntry(jobId); }
function isSaved(jobId) { return state.savedJobIds.includes(jobId); }
function getExcitement(jobId) { return state.excitement[jobId] || 0; }

function scoreClass(s) {
  if (s >= 80) return "score-high";
  if (s >= 60) return "score-mid";
  return "score-low";
}

function formatDate(d) {
  if (!d) return "";
  return new Date(d + (d.includes("T") ? "" : "T12:00:00")).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function platformTag(platform) {
  const cls = PLATFORM_CLASS[platform] || "";
  return `<span class="tag platform ${cls}">${platform}</span>`;
}

/* ── Scoring engine (Teal-inspired breakdown) ── */
function parseResumeYears(text) {
  const m = text.match(/(\d+)\s*years?/i);
  return m ? parseInt(m[1], 10) : 3;
}

function extractResumeSkills(text) {
  const lower = text.toLowerCase();
  return ["llm", "ai", "saas", "b2b", "enterprise", "roadmap", "agile", "analytics", "api", "gtm",
    "stakeholder", "product management", "fintech", "agent", "data", "platform", "user research", "mixpanel"]
    .filter(k => lower.includes(k));
}

function isTitleRelevant(job, resumeText) {
  const role = job.role.toLowerCase();
  const lower = resumeText.toLowerCase();
  const pm = ["product manager", "pm", "product owner", "product ops"];
  return pm.some(t => role.includes(t)) && (lower.includes("product") || lower.includes("pm"));
}

function computeMatch(job, resumeText) {
  const resumeSkills = extractResumeSkills(resumeText);
  const jobSkills = job.skills.toLowerCase().split(/,\s*/);
  let hits = 0;
  const missing = [];
  jobSkills.forEach(js => {
    const found = resumeSkills.some(rs => js.includes(rs)) || resumeText.toLowerCase().includes(js.split(" ")[0]);
    if (found) hits++;
    else missing.push(js.trim());
  });
  const skillsPct = jobSkills.length ? Math.round((hits / jobSkills.length) * 100) : 50;

  const years = parseResumeYears(resumeText);
  const exp = job.experience.match(/(\d+)/g)?.map(Number) || [0];
  const expMin = exp[0] || 0;
  const expMax = exp[1] || expMin + 2;
  const expPct = years >= expMin && years <= expMax + 1 ? 95 : years >= expMin - 1 ? 72 : 45;

  const vt = resumeText.toLowerCase();
  let visaPct = 80;
  if (job.visaType.includes("Citizen") && !vt.includes("citizen") && !vt.includes("green card")) visaPct = 30;
  else if (vt.includes("opt") || vt.includes("h1b")) visaPct = 92;

  const titleMatch = isTitleRelevant(job, resumeText);
  const titlePct = titleMatch ? 90 : (skillsPct >= 60 ? 55 : 35);

  const raw = skillsPct * 0.45 + expPct * 0.2 + visaPct * 0.15 + titlePct * 0.2;
  const rating = Math.min(100, Math.max(48, Math.round(raw)));

  return {
    rating,
    titleMatch,
    scoreBreakdown: { skills: skillsPct, experience: expPct, visa: visaPct, title: titlePct },
    missingKeywords: missing.slice(0, 4)
  };
}

function scoreAllJobs(resumeText) {
  state.jobs.forEach(job => {
    if (!isTracked(job.id)) {
      const m = computeMatch(job, resumeText);
      Object.assign(job, m);
      if (!job.discoveredAt) job.discoveredAt = new Date().toISOString();
    }
  });
  state.lastSearch = new Date().toISOString();
  state.searchHistory.unshift({ at: state.lastSearch, resumeId: state.activeResumeId, count: availableJobs().length });
  saveState();
}

function availableJobs() { return state.jobs.filter(j => !isTracked(j.id) && j.rating != null); }

function weeklyAppliedCount() {
  const weekAgo = Date.now() - 7 * 86400000;
  return state.tracker.filter(t => new Date(t.submittedAt).getTime() >= weekAgo).length;
}

/* ── Crawl ── */
async function simulateCrawl() {
  const btn = $("#searchJobsBtn");
  const progress = $("#crawlProgress");
  const fill = $("#crawlFill");
  const stepsEl = $("#crawlSteps");

  btn.disabled = true;
  progress.classList.remove("hidden");
  stepsEl.innerHTML = PLATFORMS.map(p => `<span class="crawl-step" data-platform="${p}">${p}</span>`).join("");

  for (let i = 0; i < PLATFORMS.length; i++) {
    const step = stepsEl.querySelector(`[data-platform="${PLATFORMS[i]}"]`);
    step.classList.add("active");
    fill.style.width = `${((i + 0.5) / PLATFORMS.length) * 100}%`;
    await delay(400 + Math.random() * 300);
    step.classList.remove("active");
    step.classList.add("done");
    fill.style.width = `${((i + 1) / PLATFORMS.length) * 100}%`;
  }

  scoreAllJobs(getActiveResume().text);
  await delay(200);
  progress.classList.add("hidden");
  btn.disabled = false;
  const n = availableJobs().length;
  toast(`Found ${n} scored matches across ${PLATFORMS.length} platforms`);
  renderAll();
  navigate("search");
}

function delay(ms) { return new Promise(r => setTimeout(r, ms)); }

function handleResumeUpload(file) {
  if (!file) return;
  const add = (text) => {
    const id = `resume-${Date.now()}`;
    state.resumes.unshift({ id, name: file.name, uploadedAt: new Date().toISOString(), size: formatFileSize(file.size), text });
    state.activeResumeId = id;
    saveState();
    renderAll();
    toast(`Resume "${file.name}" uploaded`);
  };
  if (file.type === "application/pdf") {
    add(`Resume: ${file.name}\nProduct Manager — 3 years experience\nSkills: LLM, AI agents, enterprise SaaS, roadmapping, analytics, B2B, stakeholder management\nWork authorization: OPT / H1B eligible`);
    return;
  }
  const reader = new FileReader();
  reader.onload = e => add(e.target.result);
  reader.readAsText(file);
}

function formatFileSize(b) {
  if (b < 1024) return b + " B";
  if (b < 1048576) return Math.round(b / 1024) + " KB";
  return (b / 1048576).toFixed(1) + " MB";
}

function toggleSave(jobId) {
  const idx = state.savedJobIds.indexOf(jobId);
  if (idx >= 0) { state.savedJobIds.splice(idx, 1); toast("Removed from saved"); }
  else { state.savedJobIds.push(jobId); toast("Job saved to shortlist"); }
  saveState();
  renderAll();
}

function setExcitement(jobId, level) {
  state.excitement[jobId] = level;
  saveState();
  renderAll();
}

function markSubmitted(jobId) {
  if (isTracked(jobId)) return;
  state.tracker.unshift({ jobId, status: "submitted", submittedAt: new Date().toISOString().split("T")[0], resumeId: state.activeResumeId, followUpDate: addDays(7), notes: "" });
  clearPendingApply();
  saveState();
  renderAll();
  toast("Added to pipeline — Submitted");
}

function addDays(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().split("T")[0];
}

function setTrackerStatus(jobId, status) {
  const entry = getTrackerEntry(jobId);
  if (entry) { entry.status = status; if (status === "interview") entry.followUpDate = addDays(3); }
  saveState();
  renderTracker();
  toast(`Moved to ${status}`);
}

function updateTrackerNote(jobId, notes) {
  const entry = getTrackerEntry(jobId);
  if (entry) { entry.notes = notes; saveState(); }
}

function clearPendingApply() {
  state.pendingApply = null;
  awaitingApplyConfirm = false;
  sessionStorage.removeItem(PENDING_KEY);
  saveState();
}

function markExternalApply(job) {
  const pending = { jobId: job.id, company: job.company, role: job.role };
  state.pendingApply = pending;
  awaitingApplyConfirm = true;
  sessionStorage.setItem(PENDING_KEY, JSON.stringify({ ...pending, awaiting: true }));
  saveState();
}

function getSimilarJobs(job, limit = 3) {
  return availableJobs()
    .filter(j => j.id !== job.id && (j.roleType === job.roleType || j.company !== job.company))
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))
    .slice(0, limit);
}

function renderMatchBreakdown(job, compact) {
  if (!job.scoreBreakdown) return "";
  const b = job.scoreBreakdown;
  if (compact) return "";
  return `
    <div class="match-breakdown">
      <div class="match-factor"><div class="mf-val">${b.skills}%</div><div class="mf-label">Skills</div></div>
      <div class="match-factor"><div class="mf-val">${b.experience}%</div><div class="mf-label">Level</div></div>
      <div class="match-factor"><div class="mf-val">${b.visa}%</div><div class="mf-label">Visa</div></div>
      <div class="match-factor"><div class="mf-val">${b.title}%</div><div class="mf-label">Title fit</div></div>
    </div>
  `;
}

function renderAtsGaps(job) {
  if (!job.missingKeywords?.length) return "";
  const resume = getActiveResume();
  const allSkills = job.skills.toLowerCase().split(/,\s*/);
  return `
    <div class="ats-gaps">
      <h5>Resume keyword check</h5>
      <div class="gap-chips">
        ${allSkills.slice(0, 6).map(kw => {
          const found = !job.missingKeywords.includes(kw);
          return `<span class="gap-chip${found ? " found" : ""}">${found ? "✓" : "+"} ${kw}</span>`;
        }).join("")}
      </div>
      ${job.missingKeywords.length ? `<p class="muted" style="font-size:11px;margin-top:6px">Tip: add "${job.missingKeywords[0]}" to your resume to boost ATS match.</p>` : ""}
    </div>
  `;
}

function renderStars(jobId) {
  const current = getExcitement(jobId);
  return `<div class="star-rating" data-stars="${jobId}">${[1,2,3,4,5].map(n =>
    `<button type="button" class="star-btn${n <= current ? " on" : ""}" data-star="${n}" data-star-job="${jobId}" aria-label="${n} stars">★</button>`
  ).join("")}</div>`;
}

function openJobDescription(jobId) {
  const job = getJob(jobId);
  if (!job) return;
  previousPage = $all(".page").find(p => p.classList.contains("active-page"))?.id?.replace("page-", "") || "dashboard";

  const similar = getSimilarJobs(job);
  $("#jobDetailContent").innerHTML = `
    <div class="jd-header">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px">
        <div>
          <h2>${job.company}</h2>
          <p class="muted" style="font-size:15px;margin-top:4px">${job.role}</p>
          <div style="margin-top:10px">${renderStars(job.id)}</div>
        </div>
        ${job.rating != null ? `<div class="score-ring ${scoreClass(job.rating)}">${job.rating}</div>` : ""}
      </div>
      <div class="job-meta" style="margin-top:14px">
        ${platformTag(job.platform)}
        <span class="tag">${job.experience}</span>
        <span class="tag">${job.visaType}</span>
        <span class="tag">${job.jobType}</span>
        <span class="tag">${job.location}</span>
        <span class="tag">${job.salaryRange}</span>
        ${!job.titleMatch && job.rating >= 75 ? '<span class="tag suggest">High score · different title</span>' : ""}
      </div>
    </div>
    ${renderMatchBreakdown(job)}
    ${renderAtsGaps(job)}
    <div class="jd-description">${job.description || job.skills}</div>
    ${renderContactsHTML(job)}
    ${similar.length ? `
      <div class="jd-section">
        <h3>Similar roles you may like</h3>
        ${similar.map(s => `
          <div class="similar-role" data-view-job="${s.id}">
            <span><strong>${s.company}</strong> — ${s.role}</span>
            <span class="score-ring ${scoreClass(s.rating)}" style="width:36px;height:36px;font-size:12px;border-width:2px">${s.rating}</span>
          </div>
        `).join("")}
      </div>
    ` : ""}
    <div class="jd-actions">
      <a class="btn-primary" href="${job.url}" target="_blank" rel="noopener" data-external-apply="${job.id}">Apply on ${job.platform} ↗</a>
      <button class="btn-save${isSaved(job.id) ? " on" : ""}" type="button" data-save="${job.id}">${isSaved(job.id) ? "🔖 Saved" : "🔖 Save"}</button>
      ${isTracked(job.id) ? `<span class="btn-success">✓ ${getTrackerEntry(job.id).status}</span>` : ""}
    </div>
  `;
  navigate("jobdetail");
}

function renderContactsHTML(job) {
  const contacts = job.contacts || [];
  if (!contacts.length) return "";
  return `
    <div class="contacts-section" style="margin-bottom:14px">
      <h4>People to connect with</h4>
      <div class="contact-chips">
        ${contacts.map(c => `
          <a class="contact-chip" href="${c.linkedin}" target="_blank" rel="noopener noreferrer">
            <span class="li-icon">in</span>
            <span><strong>${c.name}</strong><br><span class="contact-type">${c.title} · ${c.type}</span></span>
          </a>
        `).join("")}
      </div>
    </div>
  `;
}

function showApplyConfirm() {
  if (!awaitingApplyConfirm) return;
  let pending = state.pendingApply;
  if (!pending) {
    try {
      const stored = JSON.parse(sessionStorage.getItem(PENDING_KEY));
      if (stored?.awaiting) pending = stored;
    } catch (_) { /* ignore */ }
  }
  if (!pending || isTracked(pending.jobId)) {
    clearPendingApply();
    return;
  }
  $("#confirmTitle").textContent = `Did you apply to ${pending.company}?`;
  $("#confirmBody").textContent = `${pending.role} — confirm to add it to your pipeline.`;
  $("#applyConfirmModal").showModal();
}

function maybeShowApplyConfirm() {
  if (awaitingApplyConfirm) showApplyConfirm();
}

/* ── Filters & sort ── */
function readFilters() {
  const onDash = $("#page-dashboard").classList.contains("active-page");
  if (onDash) {
    filters.jobType = $("#filterJobType")?.value || "";
    filters.level = $("#filterLevel")?.value || "";
    filters.visa = $("#filterVisa")?.value || "";
  } else {
    filters.jobType = $("#filterJobType2")?.value || "";
    filters.level = $("#filterLevel2")?.value || "";
    filters.visa = $("#filterVisa2")?.value || "";
  }
  if ($("#filterJobType")) $("#filterJobType").value = filters.jobType;
  if ($("#filterLevel")) $("#filterLevel").value = filters.level;
  if ($("#filterVisa")) $("#filterVisa").value = filters.visa;
  if ($("#filterJobType2")) $("#filterJobType2").value = filters.jobType;
  if ($("#filterLevel2")) $("#filterLevel2").value = filters.level;
  if ($("#filterVisa2")) $("#filterVisa2").value = filters.visa;
}

function applyFilters(jobs) {
  let r = [...jobs];
  if (filters.jobType) r = r.filter(j => j.jobType === filters.jobType);
  if (filters.level) r = r.filter(j => j.experience.replace(/\s/g, "").includes(filters.level.replace(/\s/g, "")));
  if (filters.visa) r = r.filter(j => j.visaType.toLowerCase().includes(filters.visa.toLowerCase()));
  const q = ($("#jobSearchInput")?.value || "").toLowerCase().trim();
  if (q) r = r.filter(j => j.company.toLowerCase().includes(q) || j.role.toLowerCase().includes(q) || j.skills.toLowerCase().includes(q));
  return r;
}

function sortJobs(jobs) {
  const list = [...jobs];
  if (sortMode === "recommend") list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  else if (sortMode === "latest") list.sort((a, b) => new Date(b.discoveredAt || 0) - new Date(a.discoveredAt || 0));
  else list.sort((a, b) => {
    if (a.titleMatch !== b.titleMatch) return a.titleMatch ? -1 : 1;
    const aAlt = !a.titleMatch && (a.rating || 0) >= 75;
    const bAlt = !b.titleMatch && (b.rating || 0) >= 75;
    if (aAlt !== bAlt) return aAlt ? -1 : 1;
    return (b.rating || 0) - (a.rating || 0);
  });
  return list;
}

function getRecommendations() { return sortJobs(applyFilters(availableJobs())); }

/* ── Job card ── */
function renderJobCard(job, opts = {}) {
  const { compact = false, context = "search" } = opts;
  const tracked = getTrackerEntry(job.id);
  const saved = isSaved(job.id);

  return `
    <article class="job-card" data-job-id="${job.id}">
      <div class="job-card-top">
        <div>
          <h3>${job.company}</h3>
          <p class="role">${job.role}</p>
          ${context === "saved" ? renderStars(job.id) : ""}
        </div>
        ${job.rating != null ? `<div class="score-ring ${scoreClass(job.rating)}">${job.rating}</div>` : ""}
      </div>
      <div class="job-meta">
        ${platformTag(job.platform)}
        <span class="tag">${job.experience}</span>
        <span class="tag">${job.visaType}</span>
        <span class="tag">${job.jobType}</span>
        ${job.salaryRange ? `<span class="tag">${job.salaryRange}</span>` : ""}
        ${!job.titleMatch && job.rating >= 75 ? '<span class="tag suggest">High match · different title</span>' : ""}
        ${saved ? '<span class="tag saved">Saved</span>' : ""}
        ${tracked ? `<span class="tracker-status ${tracked.status}">${tracked.status}</span>` : ""}
      </div>
      ${renderMatchBreakdown(job, compact)}
      ${!compact ? `<p class="job-skills">${job.skills}</p>` : ""}
      ${!compact ? renderContactsHTML(job) : ""}
      ${context === "tracker" && tracked ? `
        <textarea class="tracker-note" placeholder="Add notes…" data-note-job="${job.id}">${tracked.notes || ""}</textarea>
        ${tracked.followUpDate ? `<p class="muted" style="font-size:11px;margin-top:4px">Follow-up: ${formatDate(tracked.followUpDate)}</p>` : ""}
      ` : ""}
      <div class="job-actions">
        ${context !== "tracker" ? `<button class="btn-primary" type="button" data-view-job="${job.id}">View job description</button>` : ""}
        <button class="btn-save${saved ? " on" : ""}" type="button" data-save="${job.id}" title="Save">🔖</button>
        ${context === "tracker" && tracked?.status === "submitted" ? `<button class="btn-outline" type="button" data-track-status="${job.id}" data-status="interview">→ Interview</button>` : ""}
        ${context === "tracker" && tracked?.status === "interview" ? `<button class="btn-outline" type="button" data-track-status="${job.id}" data-status="rejected">→ Rejected</button>` : ""}
        ${tracked ? `<span class="btn-success">✓ ${tracked.status}</span>` : ""}
      </div>
    </article>
  `;
}

/* ── Pages ── */
function renderWeeklyGoal() {
  const applied = weeklyAppliedCount();
  const goal = state.weeklyGoal || 5;
  const pct = Math.min(100, Math.round((applied / goal) * 100));
  const html = `
    <h4>Weekly goal</h4>
    <p><strong>${applied}</strong> of <strong>${goal}</strong> applications</p>
    <div class="goal-bar"><div class="fill" style="width:${pct}%"></div></div>
    <p>${pct >= 100 ? "Goal hit — great momentum!" : `${goal - applied} more to hit your goal`}</p>
  `;
  $("#weeklyGoalCard").innerHTML = html;
  $("#sidebarGoal").innerHTML = `Weekly: ${applied}/${goal} apps`;
}

function renderDashQuickStats() {
  const jobs = availableJobs();
  const avg = jobs.length ? Math.round(jobs.reduce((s, j) => s + j.rating, 0) / jobs.length) : 0;
  $("#dashQuickStats").innerHTML = `
    <div class="quick-stat"><span class="qs-value">${jobs.length || "—"}</span><span class="qs-label">Matches</span></div>
    <div class="quick-stat"><span class="qs-value">${avg || "—"}</span><span class="qs-label">Avg score</span></div>
    <div class="quick-stat"><span class="qs-value">${state.savedJobIds.length}</span><span class="qs-label">Saved</span></div>
    <div class="quick-stat"><span class="qs-value">${state.tracker.length}</span><span class="qs-label">Pipeline</span></div>
    <button class="link-btn analytics-link" data-goto="analytics" type="button">Analytics →</button>
  `;
}

function renderDashboard() {
  renderDashQuickStats();
  renderWeeklyGoal();
  const top = getRecommendations().slice(0, 3);
  $("#topRecsPreview").innerHTML = top.length
    ? top.map(j => renderJobCard(j, { compact: true })).join("")
    : `<p class="muted" style="padding:14px 0">Upload a resume and scan for matches.</p>`;
}

function renderSearch() {
  const jobs = getRecommendations();
  $("#searchEmpty").classList.toggle("hidden", jobs.length > 0);
  $("#jobResults").innerHTML = jobs.map(j => renderJobCard(j)).join("");
}

function renderTrackerFollowups() {
  const due = state.tracker.filter(t => t.followUpDate && new Date(t.followUpDate) <= new Date() && t.status !== "rejected");
  const banner = $("#trackerFollowups");
  if (!due.length) { banner.classList.add("hidden"); return; }
  banner.classList.remove("hidden");
  banner.innerHTML = `⏰ <strong>${due.length} follow-up${due.length > 1 ? "s" : ""} due</strong> — check your pipeline notes and reach out to contacts.`;
}

function renderTracker() {
  renderTrackerFollowups();
  let entries = state.tracker;
  if (trackerFilter !== "all") entries = entries.filter(t => t.status === trackerFilter);
  const jobs = entries.map(t => getJob(t.jobId)).filter(Boolean);

  $("#trackerEmpty").classList.toggle("hidden", jobs.length > 0);
  $("#trackerList").classList.toggle("hidden", trackerView === "kanban");
  $("#trackerKanban").classList.toggle("hidden", trackerView !== "kanban");

  if (trackerView === "list") {
    $("#trackerList").innerHTML = jobs.map(j => renderJobCard(j, { context: "tracker" })).join("");
  } else {
    const cols = ["submitted", "interview", "rejected"];
    $("#trackerKanban").innerHTML = cols.map(status => {
      const colJobs = state.tracker.filter(t => t.status === status).map(t => getJob(t.jobId)).filter(Boolean);
      return `
        <div class="kanban-col">
          <h4>${status} <span>${colJobs.length}</span></h4>
          ${colJobs.map(j => `
            <div class="kanban-mini" data-view-job="${j.id}">
              <strong>${j.company}</strong>
              <span>${j.role}</span>
            </div>
          `).join("")}
        </div>
      `;
    }).join("");
  }
}

function renderSaved() {
  const jobs = state.savedJobIds.map(id => getJob(id)).filter(Boolean);
  $("#savedEmpty").classList.toggle("hidden", jobs.length > 0);
  $("#savedList").innerHTML = jobs.map(j => renderJobCard(j, { context: "saved" })).join("");
}

function renderBarChart(id, data, cls = "") {
  const el = $(id);
  if (!el) return;
  const entries = Object.entries(data).sort((a, b) => b[1] - a[1]);
  if (!entries.length) { el.innerHTML = `<p class="muted" style="font-size:12px">No data yet</p>`; return; }
  const max = Math.max(...entries.map(([, v]) => v), 1);
  el.innerHTML = entries.map(([l, c]) => `
    <div class="bar-item"><span>${l.length > 9 ? l.slice(0, 8) + "…" : l}</span>
    <div class="track"><div class="fill ${cls}" style="width:${(c / max) * 100}%"></div></div><span>${c}</span></div>
  `).join("");
}

function renderAnalytics() {
  const jobs = availableJobs();
  const avg = jobs.length ? Math.round(jobs.reduce((s, j) => s + j.rating, 0) / jobs.length) : 0;
  $("#kpiGrid").innerHTML = `
    <div class="kpi-card"><div class="label">Matches</div><div class="value">${jobs.length || "—"}</div></div>
    <div class="kpi-card"><div class="label">Avg score</div><div class="value">${avg || "—"}</div></div>
    <div class="kpi-card"><div class="label">Saved</div><div class="value">${state.savedJobIds.length}</div></div>
    <div class="kpi-card"><div class="label">Pipeline</div><div class="value">${state.tracker.length}</div></div>
  `;
  const buckets = { "90+": 0, "80-89": 0, "70-79": 0, "60-69": 0, "<60": 0 };
  jobs.forEach(j => {
    if (j.rating >= 90) buckets["90+"]++;
    else if (j.rating >= 80) buckets["80-89"]++;
    else if (j.rating >= 70) buckets["70-79"]++;
    else if (j.rating >= 60) buckets["60-69"]++;
    else buckets["<60"]++;
  });
  renderBarChart("#scoreDistChart", buckets, "green");
  renderBarChart("#platformChart", state.jobs.reduce((a, j) => { a[j.platform] = (a[j.platform] || 0) + 1; return a; }, {}), "purple");
  $("#pipelineChart").innerHTML = `
    <div class="pipe-stat"><span>Matches</span><strong>${jobs.length}</strong></div>
    <div class="pipe-stat"><span>Submitted</span><strong>${state.tracker.filter(t => t.status === "submitted").length}</strong></div>
    <div class="pipe-stat"><span>Interview</span><strong>${state.tracker.filter(t => t.status === "interview").length}</strong></div>
    <div class="pipe-stat"><span>Rejected</span><strong>${state.tracker.filter(t => t.status === "rejected").length}</strong></div>
  `;
  renderBarChart("#experienceChart", jobs.reduce((a, j) => { a[j.experience] = (a[j.experience] || 0) + 1; return a; }, {}));
  renderBarChart("#visaChart", jobs.reduce((a, j) => { const k = j.visaType.split(" / ")[0]; a[k] = (a[k] || 0) + 1; return a; }, {}), "purple");
  renderBarChart("#jobTypeChart", jobs.reduce((a, j) => { a[j.jobType] = (a[j.jobType] || 0) + 1; return a; }, {}), "green");
}

function renderResumes() {
  $("#resumeList").innerHTML = state.resumes.map(r => `
    <div class="resume-card${r.id === state.activeResumeId ? " active" : ""}">
      ${r.id === state.activeResumeId ? '<span class="active-label">Active</span>' : ""}
      <div style="font-size:26px;margin-bottom:6px">📄</div>
      <h3 style="font-size:14px">${r.name}</h3>
      <p class="muted" style="font-size:11px;margin:4px 0 8px">${formatDate(r.uploadedAt.split("T")[0])} · ${r.size}</p>
      <div class="resume-preview">${r.text.slice(0, 160)}…</div>
      <div class="resume-actions">
        ${r.id !== state.activeResumeId ? `<button type="button" data-set-active="${r.id}">Set active</button>` : `<button class="active-btn" disabled>Active</button>`}
        <button type="button" data-use-search="${r.id}">Scan</button>
      </div>
    </div>
  `).join("");
}

function renderResumePicker() {
  const sel = $("#resumePicker");
  if (!sel) return;
  sel.innerHTML = state.resumes.map(r => `<option value="${r.id}"${r.id === state.activeResumeId ? " selected" : ""}>${r.name}</option>`).join("");
}

function updateBadges() {
  $("#recCountBadge").textContent = availableJobs().length || "—";
  $("#trackerBadge").textContent = state.tracker.length;
  $("#savedBadge").textContent = state.savedJobIds.length;
}

function getProfileShareUrl() {
  const slug = state.profile?.slug || "profile";
  const base = window.location.href.split("?")[0].split("#")[0];
  return `${base}?public=${encodeURIComponent(slug)}`;
}

function updateAvatar() {
  const btn = $("#avatarBtn");
  if (!btn) return;
  const name = state.profile?.name || state.auth?.name || "Geethan Rajkumar";
  btn.textContent = getInitial(name);
  btn.title = name;
}

function updateAuthUI() {
  ensureProfile();
  const gate = $("#authGate");
  const shell = $("#appShell");
  const loggedIn = isLoggedIn();
  gate?.classList.toggle("hidden", loggedIn);
  shell?.classList.toggle("hidden", !loggedIn);
  updateAvatar();
}

function oauthLogin(provider) {
  const emails = {
    google: "geethan@gmail.com",
    linkedin: "geethan@linkedin.com",
    apple: "geethan@icloud.com"
  };
  const btn = $(`.oauth-btn[data-oauth="${provider}"]`);
  if (btn) {
    btn.disabled = true;
    btn.classList.add("loading");
  }
  setTimeout(() => {
    ensureProfile();
    state.auth = {
      loggedIn: true,
      provider,
      email: emails[provider] || "user@example.com",
      signedInAt: new Date().toISOString()
    };
    if (!state.profile.name) state.profile = structuredClone(DEFAULT_PROFILE);
    saveState();
    updateAuthUI();
    renderProfile();
    navigate("profile");
    toast(`Signed in with ${provider.charAt(0).toUpperCase() + provider.slice(1)}`);
    if (btn) {
      btn.disabled = false;
      btn.classList.remove("loading");
    }
  }, 900);
}

function signOut() {
  state.auth = { loggedIn: false, provider: null, email: null };
  saveState();
  updateAuthUI();
  profileViewMode = "edit";
}

function syncProfileViewTabs() {
  $all("[data-profile-view]").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.profileView === profileViewMode);
  });
  const toolbar = $(".profile-toolbar");
  const isPreview = profileViewMode === "preview";
  toolbar?.classList.toggle("preview-mode", isPreview);
  $("#profilePublished")?.closest(".publish-toggle")?.classList.toggle("hidden", isPreview);
  $("#copyProfileLink")?.classList.toggle("hidden", isPreview);
}

function renderProfileSection(title, bodyHtml, extraClass = "") {
  return `<section class="profile-section profile-card ${extraClass}">
    <h3 class="profile-section-title">${escapeHtml(title)}</h3>
    ${bodyHtml}
  </section>`;
}

function renderProfileLinks(links, editable) {
  const items = [
    { key: "github", label: "GitHub", icon: "⌘" },
    { key: "linkedin", label: "LinkedIn", icon: "in" },
    { key: "portfolio", label: "Portfolio", icon: "↗" }
  ];
  if (editable) {
    return `<div class="profile-links-edit">
      ${items.map(i => `
        <label class="profile-link-field">
          <span>${i.label}</span>
          <input type="url" data-profile-link="${i.key}" value="${escapeHtml(links[i.key] || "")}" placeholder="https://..." />
        </label>
      `).join("")}
    </div>`;
  }
  return `<div class="profile-links">
    ${items.filter(i => links[i.key]).map(i => `
      <a class="profile-link-chip" href="${escapeHtml(links[i.key])}" target="_blank" rel="noopener noreferrer">
        <span class="link-icon">${i.icon}</span> ${i.label}
      </a>
    `).join("") || `<p class="muted">No links added yet.</p>`}
  </div>`;
}

function renderProfileExperience(items, editable) {
  if (!items.length) return `<p class="muted">Add your work experience.</p>`;
  if (editable) {
    return items.map((exp, idx) => `
      <div class="profile-entry edit-entry" data-exp-idx="${idx}">
        <input class="profile-input" data-exp-field="title" data-exp-idx="${idx}" value="${escapeHtml(exp.title)}" placeholder="Job title" />
        <input class="profile-input" data-exp-field="company" data-exp-idx="${idx}" value="${escapeHtml(exp.company)}" placeholder="Company" />
        <div class="profile-row-2">
          <input class="profile-input" data-exp-field="dates" data-exp-idx="${idx}" value="${escapeHtml(exp.dates)}" placeholder="Dates" />
          <input class="profile-input" data-exp-field="location" data-exp-idx="${idx}" value="${escapeHtml(exp.location)}" placeholder="Location" />
        </div>
        <textarea class="profile-textarea" data-exp-field="description" data-exp-idx="${idx}" rows="3" placeholder="Description">${escapeHtml(exp.description)}</textarea>
      </div>
    `).join("");
  }
  return items.map(exp => `
    <article class="profile-entry">
      <h4>${escapeHtml(exp.title)}</h4>
      <p class="profile-entry-meta">${escapeHtml(exp.company)} · ${escapeHtml(exp.dates)}${exp.location ? ` · ${escapeHtml(exp.location)}` : ""}</p>
      <p class="profile-entry-body">${escapeHtml(exp.description)}</p>
    </article>
  `).join("");
}

function renderProfileEducation(items, editable) {
  if (!items.length) return `<p class="muted">Add your education.</p>`;
  if (editable) {
    return items.map((edu, idx) => `
      <div class="profile-entry edit-entry" data-edu-idx="${idx}">
        <input class="profile-input" data-edu-field="school" data-edu-idx="${idx}" value="${escapeHtml(edu.school)}" placeholder="School" />
        <input class="profile-input" data-edu-field="degree" data-edu-idx="${idx}" value="${escapeHtml(edu.degree)}" placeholder="Degree" />
        <input class="profile-input" data-edu-field="dates" data-edu-idx="${idx}" value="${escapeHtml(edu.dates)}" placeholder="Dates" />
        <input class="profile-input" data-edu-field="notes" data-edu-idx="${idx}" value="${escapeHtml(edu.notes || "")}" placeholder="Notes (optional)" />
      </div>
    `).join("");
  }
  return items.map(edu => `
    <article class="profile-entry">
      <h4>${escapeHtml(edu.school)}</h4>
      <p class="profile-entry-meta">${escapeHtml(edu.degree)} · ${escapeHtml(edu.dates)}</p>
      ${edu.notes ? `<p class="profile-entry-body">${escapeHtml(edu.notes)}</p>` : ""}
    </article>
  `).join("");
}

function renderProfileProjects(items, editable) {
  if (!items.length) return `<p class="muted">Add projects hiring managers can explore.</p>`;
  if (editable) {
    return items.map((proj, idx) => `
      <div class="profile-entry edit-entry" data-proj-idx="${idx}">
        <input class="profile-input" data-proj-field="name" data-proj-idx="${idx}" value="${escapeHtml(proj.name)}" placeholder="Project name" />
        <textarea class="profile-textarea" data-proj-field="description" data-proj-idx="${idx}" rows="2">${escapeHtml(proj.description)}</textarea>
        <div class="profile-row-2">
          <input class="profile-input" data-proj-field="url" data-proj-idx="${idx}" value="${escapeHtml(proj.url)}" placeholder="URL" />
          <input class="profile-input" data-proj-field="tech" data-proj-idx="${idx}" value="${escapeHtml(proj.tech)}" placeholder="Tech stack" />
        </div>
      </div>
    `).join("");
  }
  return items.map(proj => `
    <article class="profile-entry">
      <h4>${proj.url && proj.url !== "#" ? `<a href="${escapeHtml(proj.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(proj.name)}</a>` : escapeHtml(proj.name)}</h4>
      <p class="profile-entry-body">${escapeHtml(proj.description)}</p>
      ${proj.tech ? `<p class="profile-tech">${escapeHtml(proj.tech)}</p>` : ""}
    </article>
  `).join("");
}

function renderProfilePublications(items, editable) {
  if (!items.length) return `<p class="muted">Add articles, talks, or papers.</p>`;
  if (editable) {
    return items.map((pub, idx) => `
      <div class="profile-entry edit-entry" data-pub-idx="${idx}">
        <input class="profile-input" data-pub-field="title" data-pub-idx="${idx}" value="${escapeHtml(pub.title)}" placeholder="Title" />
        <div class="profile-row-2">
          <input class="profile-input" data-pub-field="outlet" data-pub-idx="${idx}" value="${escapeHtml(pub.outlet)}" placeholder="Outlet" />
          <input class="profile-input" data-pub-field="date" data-pub-idx="${idx}" value="${escapeHtml(pub.date)}" placeholder="Date" />
        </div>
        <input class="profile-input" data-pub-field="url" data-pub-idx="${idx}" value="${escapeHtml(pub.url)}" placeholder="URL" />
      </div>
    `).join("");
  }
  return items.map(pub => `
    <article class="profile-entry">
      <h4><a href="${escapeHtml(pub.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(pub.title)}</a></h4>
      <p class="profile-entry-meta">${escapeHtml(pub.outlet)} · ${escapeHtml(pub.date)}</p>
    </article>
  `).join("");
}

function renderProfile() {
  const host = $("#profileContent");
  if (!host) return;
  ensureProfile();
  const p = state.profile;
  const editable = profileViewMode === "edit";
  const published = p.published;
  const pubInput = $("#profilePublished");
  if (pubInput) pubInput.checked = !!published;

  const banner = profileViewMode === "preview"
    ? `<div class="profile-preview-banner">Hiring manager view — this is what recruiters see when your profile is published.</div>`
    : "";

  const headerEdit = editable ? `
    <input class="profile-headline-input" id="profileName" value="${escapeHtml(p.name)}" placeholder="Full name" />
    <input class="profile-headline-input sub" id="profileHeadline" value="${escapeHtml(p.headline)}" placeholder="Headline" />
    <input class="profile-headline-input sub muted-input" id="profileLocation" value="${escapeHtml(p.location)}" placeholder="Location" />
  ` : `
    <h2 class="profile-name">${escapeHtml(p.name)}</h2>
    <p class="profile-headline">${escapeHtml(p.headline)}</p>
    <p class="profile-location muted">${escapeHtml(p.location)}</p>
  `;

  const summaryBlock = editable
    ? `<textarea class="profile-textarea summary" id="profileSummary" rows="5" placeholder="Professional summary">${escapeHtml(p.summary)}</textarea>`
    : `<p class="profile-summary">${escapeHtml(p.summary)}</p>`;

  host.innerHTML = `
    ${banner}
    <div class="profile-card profile-hero">
      <div class="profile-avatar-lg">${getInitial(p.name)}</div>
      <div class="profile-hero-text">${headerEdit}</div>
      ${!editable && published ? `<span class="published-badge">Published</span>` : ""}
      ${!editable && !published ? `<span class="draft-badge">Draft — not visible to hiring managers</span>` : ""}
    </div>
    ${renderProfileSection("About", summaryBlock)}
    ${renderProfileSection("Experience", renderProfileExperience(p.experience, editable))}
    ${renderProfileSection("Education", renderProfileEducation(p.education, editable))}
    ${renderProfileSection("Projects", renderProfileProjects(p.projects, editable))}
    ${renderProfileSection("Publications", renderProfilePublications(p.publications, editable))}
    ${renderProfileSection("Links & GitHub", renderProfileLinks(p.links, editable))}
  `;
  syncProfileViewTabs();
}

function persistProfileFromForm() {
  ensureProfile();
  const p = state.profile;
  const name = $("#profileName")?.value?.trim();
  const headline = $("#profileHeadline")?.value?.trim();
  const location = $("#profileLocation")?.value?.trim();
  const summary = $("#profileSummary")?.value?.trim();
  if (name) p.name = name;
  if (headline) p.headline = headline;
  if (location != null) p.location = location;
  if (summary != null) p.summary = summary;

  $all("[data-exp-field]").forEach(el => {
    const idx = parseInt(el.dataset.expIdx, 10);
    const field = el.dataset.expField;
    if (p.experience[idx]) p.experience[idx][field] = el.value;
  });
  $all("[data-edu-field]").forEach(el => {
    const idx = parseInt(el.dataset.eduIdx, 10);
    const field = el.dataset.eduField;
    if (p.education[idx]) p.education[idx][field] = el.value;
  });
  $all("[data-proj-field]").forEach(el => {
    const idx = parseInt(el.dataset.projIdx, 10);
    const field = el.dataset.projField;
    if (p.projects[idx]) p.projects[idx][field] = el.value;
  });
  $all("[data-pub-field]").forEach(el => {
    const idx = parseInt(el.dataset.pubIdx, 10);
    const field = el.dataset.pubField;
    if (p.publications[idx]) p.publications[idx][field] = el.value;
  });
  $all("[data-profile-link]").forEach(el => {
    p.links[el.dataset.profileLink] = el.value.trim();
  });
  saveState();
  updateAvatar();
}

function showPublicProfile(slug) {
  ensureProfile();
  const profile = state.profile?.slug === slug ? state.profile : structuredClone(DEFAULT_PROFILE);
  profileViewMode = "preview";
  document.body.classList.add("public-profile-mode");
  $("#authGate")?.classList.add("hidden");
  $("#appShell")?.classList.remove("hidden");
  $all(".sidebar, .topbar, .profile-toolbar .profile-view-toggle, .profile-toolbar .profile-actions").forEach(el => el.classList.add("hidden"));
  $("#pageTitle").textContent = profile.name;
  $("#pageEyebrow").textContent = "Public profile";
  $all(".page").forEach(pg => pg.classList.remove("active-page"));
  $("#page-profile")?.classList.add("active-page");
  state.profile = profile;
  renderProfile();
}

function syncSortTabs() { $all(".sort-tab").forEach(t => t.classList.toggle("active", t.dataset.sort === sortMode)); }

function renderAll() {
  renderResumePicker();
  syncSortTabs();
  renderProfile();
  renderDashboard();
  renderSearch();
  renderTracker();
  renderSaved();
  renderAnalytics();
  renderResumes();
  updateBadges();
  updateAvatar();
}

function navigate(page) {
  if (page !== "jobdetail") previousPage = page;
  $all(".nav-item").forEach(n => n.classList.toggle("active", n.dataset.page === page));
  $all(".page").forEach(p => p.classList.remove("active-page"));
  $(`#page-${page}`)?.classList.add("active-page");
  const meta = PAGE_META[page];
  if (meta) { $("#pageTitle").textContent = meta.title; $("#pageEyebrow").textContent = meta.eyebrow; }
}

function setupEvents() {
  $all(".nav-item").forEach(btn => btn.addEventListener("click", () => navigate(btn.dataset.page)));
  $all("[data-goto]").forEach(btn => btn.addEventListener("click", () => navigate(btn.dataset.goto)));
  $("[data-goto-back]")?.addEventListener("click", () => {
    navigate(previousPage);
    maybeShowApplyConfirm();
  });

  $all("[data-oauth]").forEach(btn => btn.addEventListener("click", () => oauthLogin(btn.dataset.oauth)));
  $("#signOutBtn")?.addEventListener("click", () => {
    if (confirm("Sign out of Rolepath?")) signOut();
  });
  $("#avatarBtn")?.addEventListener("click", () => navigate("profile"));

  $all("[data-profile-view]").forEach(btn => btn.addEventListener("click", () => {
    persistProfileFromForm();
    profileViewMode = btn.dataset.profileView;
    renderProfile();
  }));

  $("#profilePublished")?.addEventListener("change", e => {
    ensureProfile();
    state.profile.published = e.target.checked;
    saveState();
    toast(state.profile.published ? "Profile published — share link is live (demo)" : "Profile unpublished");
  });

  $("#copyProfileLink")?.addEventListener("click", async () => {
    persistProfileFromForm();
    const url = getProfileShareUrl();
    try {
      await navigator.clipboard.writeText(url);
      toast("Share link copied");
    } catch (_) {
      prompt("Copy this link:", url);
    }
  });

  $("#profileContent")?.addEventListener("input", () => {
    clearTimeout(window._profileSaveTimer);
    window._profileSaveTimer = setTimeout(persistProfileFromForm, 400);
  });

  $("#searchJobsBtn").addEventListener("click", simulateCrawl);
  $("#resetDemoBtn").addEventListener("click", () => { if (confirm("Reset all Rolepath demo data?")) resetState(); });
  $("#resumeUpload").addEventListener("change", e => handleResumeUpload(e.target.files[0]));
  $("#resumeUploadPage").addEventListener("change", e => handleResumeUpload(e.target.files[0]));
  $("#resumePicker").addEventListener("change", e => { state.activeResumeId = e.target.value; saveState(); renderAll(); });

  ["filterJobType", "filterLevel", "filterVisa", "filterJobType2", "filterLevel2", "filterVisa2"].forEach(id => {
    $(`#${id}`)?.addEventListener("change", () => { readFilters(); renderAll(); });
  });

  $all(".sort-tab").forEach(tab => tab.addEventListener("click", () => {
    sortMode = tab.dataset.sort;
    syncSortTabs();
    renderDashboard();
    renderSearch();
  }));

  $all(".tracker-tab").forEach(tab => tab.addEventListener("click", () => {
    trackerFilter = tab.dataset.tracker;
    $all(".tracker-tab").forEach(t => t.classList.toggle("active", t === tab));
    renderTracker();
  }));

  $all("[data-tracker-view]").forEach(btn => btn.addEventListener("click", () => {
    trackerView = btn.dataset.trackerView;
    $all("[data-tracker-view]").forEach(b => b.classList.toggle("active", b === btn));
    renderTracker();
  }));

  $("#jobSearchInput")?.addEventListener("input", renderSearch);

  $("#confirmApplied").addEventListener("click", () => {
    const pending = state.pendingApply || JSON.parse(sessionStorage.getItem(PENDING_KEY) || "null");
    if (pending) markSubmitted(pending.jobId);
    $("#applyConfirmModal").close();
    navigate("tracker");
  });
  $("#confirmNotApplied").addEventListener("click", () => {
    clearPendingApply();
    $("#applyConfirmModal").close();
  });

  document.addEventListener("click", e => {
    const extApply = e.target.closest("[data-external-apply]");
    if (extApply) {
      const job = getJob(extApply.dataset.externalApply);
      if (job) markExternalApply(job);
      return;
    }
    if (e.target.closest("[data-view-job]")) { openJobDescription(e.target.closest("[data-view-job]").dataset.viewJob); return; }
    if (e.target.closest("[data-save]")) { toggleSave(e.target.closest("[data-save]").dataset.save); return; }
    if (e.target.closest("[data-track-status]")) {
      const el = e.target.closest("[data-track-status]");
      setTrackerStatus(el.dataset.trackStatus, el.dataset.status);
      return;
    }
    if (e.target.closest("[data-star]")) {
      const el = e.target.closest("[data-star]");
      setExcitement(el.dataset.starJob, parseInt(el.dataset.star, 10));
      return;
    }
    if (e.target.closest("[data-set-active]")) {
      state.activeResumeId = e.target.closest("[data-set-active]").dataset.setActive;
      saveState(); renderAll(); return;
    }
    if (e.target.closest("[data-use-search]")) {
      state.activeResumeId = e.target.closest("[data-use-search]").dataset.useSearch;
      saveState(); navigate("dashboard"); simulateCrawl(); return;
    }
  });

  document.addEventListener("input", e => {
    const note = e.target.closest("[data-note-job]");
    if (note) updateTrackerNote(note.dataset.noteJob, note.value);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  ensureProfile();
  const publicSlug = new URLSearchParams(window.location.search).get("public");
  setupEvents();
  readFilters();
  if (publicSlug) {
    showPublicProfile(publicSlug);
    return;
  }
  updateAuthUI();
  const resume = getActiveResume();
  if (resume && isLoggedIn() && !state.jobs.some(j => j.rating != null && !isTracked(j.id))) {
    scoreAllJobs(resume.text);
    if (!state.lastSearch) state.lastSearch = new Date().toISOString();
    saveState();
  }
  try {
    const pending = sessionStorage.getItem(PENDING_KEY);
    if (pending) {
      const parsed = JSON.parse(pending);
      state.pendingApply = parsed;
      awaitingApplyConfirm = !!parsed.awaiting;
    }
  } catch (_) { /* ignore */ }
  if (isLoggedIn()) renderAll();
});
