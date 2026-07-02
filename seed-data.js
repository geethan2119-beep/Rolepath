const PLATFORMS = ["LinkedIn", "Indeed", "Glassdoor", "Greenhouse", "Lever", "Ashby"];

const DEFAULT_RESUME = {
  id: "resume-default",
  name: "Geethan_Rajkumar_Resume.pdf",
  uploadedAt: "2026-06-28T10:00:00",
  size: "142 KB",
  text: `Geethan Rajkumar — Product Manager
Experience: 3 years in product management
Skills: LLM integration, AI agents, enterprise SaaS, roadmapping, A/B experimentation, GTM, 
B2B SaaS, data analytics, stakeholder management, Agile/Scrum, product analytics, 
Mixpanel, cross-functional leadership, regulated fintech, API products, user research
Education: MS / MBA background
Work authorization: OPT / H1B eligible
Target roles: Product Manager, Senior PM, AI PM`
};

const COMPANY_CONTACTS = {
  "Clay Labs": [
    { name: "Marcus Webb", title: "Talent Lead", linkedin: "https://www.linkedin.com/in/marcuswebb", type: "Recruiter" },
    { name: "Elena Voss", title: "VP Product", linkedin: "https://www.linkedin.com/in/elenavoss", type: "Hiring Manager" },
    { name: "Jordan Lee", title: "PM — Enrichment", linkedin: "https://www.linkedin.com/in/jordanlee", type: "Team Member" }
  ],
  "Decagon": [
    { name: "Sarah Chen", title: "Senior Recruiter", linkedin: "https://www.linkedin.com/in/sarahchen", type: "Recruiter" },
    { name: "Alex Torres", title: "Eng Lead", linkedin: "https://www.linkedin.com/in/alextorres", type: "Hiring Manager" }
  ],
  "Jerry.ai": [
    { name: "Anika Sharma", title: "Recruiting", linkedin: "https://www.linkedin.com/in/anikasharma", type: "Recruiter" },
    { name: "Chris Park", title: "Head of Product", linkedin: "https://www.linkedin.com/in/chrispark", type: "Hiring Manager" }
  ],
  "Glean": [
    { name: "Priya Nair", title: "Talent Partner", linkedin: "https://www.linkedin.com/in/priyanair", type: "Recruiter" },
    { name: "Rachel Kim", title: "VP Product", linkedin: "https://www.linkedin.com/in/rachelkim", type: "Hiring Manager" }
  ],
  "Affinity": [
    { name: "David Kim", title: "Recruiter", linkedin: "https://www.linkedin.com/in/davidkim", type: "Recruiter" },
    { name: "Morgan Hayes", title: "Director of PM", linkedin: "https://www.linkedin.com/in/morganhayes", type: "Hiring Manager" }
  ],
  "Sigma Computing": [
    { name: "Nina Patel", title: "Talent", linkedin: "https://www.linkedin.com/in/ninapatel", type: "Recruiter" },
    { name: "Tom Wright", title: "VP Engineering", linkedin: "https://www.linkedin.com/in/tomwright", type: "Hiring Manager" }
  ],
  "WorkWave": [
    { name: "Lisa Gomez", title: "HR Partner", linkedin: "https://www.linkedin.com/in/lisagomez", type: "Recruiter" }
  ],
  "Standard Template Labs": [
    { name: "Ryan Cho", title: "Founder", linkedin: "https://www.linkedin.com/in/ryancho", type: "Hiring Manager" }
  ],
  "Capitol AI": [
    { name: "Tom Rivera", title: "Recruiting", linkedin: "https://www.linkedin.com/in/tomrivera", type: "Recruiter" }
  ],
  "Cozmo AI": [
    { name: "Amy Liu", title: "CEO", linkedin: "https://www.linkedin.com/in/amyliu", type: "Hiring Manager" }
  ],
  "Voize": [
    { name: "Klaus Weber", title: "Co-founder", linkedin: "https://www.linkedin.com/in/klausweber", type: "Hiring Manager" }
  ],
  "Assembled": [
    { name: "Lisa Park", title: "Recruiting Lead", linkedin: "https://www.linkedin.com/in/lisapark", type: "Recruiter" },
    { name: "Chris Lee", title: "CEO", linkedin: "https://www.linkedin.com/in/chrislee", type: "Hiring Manager" }
  ],
  "Alex": [
    { name: "Sam Ortiz", title: "Talent", linkedin: "https://www.linkedin.com/in/samortiz", type: "Recruiter" }
  ],
  "Blank Metal": [
    { name: "James Okonkwo", title: "Talent", linkedin: "https://www.linkedin.com/in/jokonkwo", type: "Recruiter" }
  ],
  "Peek": [
    { name: "Dana Fox", title: "Recruiter", linkedin: "https://www.linkedin.com/in/danafox", type: "Recruiter" }
  ],
  "Greenhouse": [
    { name: "Pat Sullivan", title: "People Ops", linkedin: "https://www.linkedin.com/in/patsullivan", type: "Recruiter" }
  ],
  "Ashby": [
    { name: "Kim Tran", title: "Talent", linkedin: "https://www.linkedin.com/in/kimtran", type: "Recruiter" }
  ],
  "Decile Group": [
    { name: "Omar Hassan", title: "Head of Product", linkedin: "https://www.linkedin.com/in/omarhassan", type: "Hiring Manager" }
  ],
  "HackerRank": [
    { name: "Jess Wu", title: "Recruiting", linkedin: "https://www.linkedin.com/in/jesswu", type: "Recruiter" }
  ],
  "Cotera": [
    { name: "Sam Patel", title: "CTO", linkedin: "https://www.linkedin.com/in/sampatel", type: "Hiring Manager" }
  ]
};

const SEED_JOBS = [
  { id: "job-1", company: "Clay Labs", role: "Product Manager - Enrichment & AI", roleType: "PM - AI/GTM", experience: "2-4 yrs", location: "Remote", source: "Ashby", platform: "Ashby", url: "https://jobs.ashbyhq.com/claylabs/749a6373-0979-424a-abc9-9cfc511a5e44", skills: "LLM integration, GTM, enterprise SaaS, roadmapping, A/B experimentation", visaType: "H1B / OPT", jobType: "Full-time", salaryRange: "$140k–$180k" },
  { id: "job-2", company: "Decagon", role: "Senior Agent Product Manager", roleType: "PM - Conversational AI", experience: "3-5 yrs", location: "San Francisco CA", source: "Ashby", platform: "Ashby", url: "https://jobs.ashbyhq.com/decagon/123e4aae-9550-4e69-be08-6789e09db07e", skills: "LLM, AI agents, enterprise customers, case resolution, eval framework", visaType: "H1B / OPT", jobType: "Full-time", salaryRange: "$160k–$200k" },
  { id: "job-3", company: "Jerry.ai", role: "Senior PM - AI Agents and Platform", roleType: "PM - AI Platform", experience: "3-5 yrs", location: "Remote", source: "Ashby", platform: "LinkedIn", url: "https://jobs.ashbyhq.com/jerry.ai/94d1c682-0884-4a34-acc7-85b839a5d17d", skills: "LLMs, agentic AI, enterprise APIs, internal operations, cross-functional", visaType: "OPT / CPT", jobType: "Remote", salaryRange: "$150k–$190k" },
  { id: "job-4", company: "Glean", role: "Product Manager - AI Quality", roleType: "PM - AI/ML", experience: "3-4 yrs", location: "Mountain View CA", source: "Greenhouse", platform: "Greenhouse", url: "https://job-boards.greenhouse.io/gleanwork/jobs/4694764005", skills: "AI/ML ops, enterprise SaaS, LLM, API products, external-facing platform", visaType: "H1B / Green Card", jobType: "Hybrid", salaryRange: "$155k–$195k" },
  { id: "job-5", company: "Affinity", role: "Senior PM - CRM", roleType: "PM - Enterprise SaaS", experience: "3-4 yrs", location: "Remote", source: "Greenhouse", platform: "Indeed", url: "https://job-boards.greenhouse.io/affinity/jobs/7692719003", skills: "Enterprise SaaS, roadmap, AI feature ownership, cross-functional, design thinking", visaType: "OPT / H1B", jobType: "Remote", salaryRange: "$140k–$175k" },
  { id: "job-6", company: "Sigma Computing", role: "Senior PM - Platform Performance", roleType: "PM - Data Platform", experience: "3-4 yrs", location: "San Francisco CA", source: "Greenhouse", platform: "Glassdoor", url: "https://job-boards.greenhouse.io/sigmacomputing/jobs/7747570003", skills: "B2B SaaS, data platforms, APIs, enterprise customers, roadmap, analytics", visaType: "Citizen / GC only", jobType: "Full-time", salaryRange: "$145k–$185k" },
  { id: "job-7", company: "WorkWave", role: "PM - AI & Data Analytics", roleType: "PM - Analytics/AI", experience: "3-4 yrs", location: "Remote", source: "Lever", platform: "Lever", url: "https://jobs.lever.co/workwave/74257950-b2d2-4d34-bc12-70652e0f5b1a", skills: "Data analytics, AI, B2B SaaS, dashboards, customer value, ROI", visaType: "H1B / OPT", jobType: "Remote", salaryRange: "$130k–$165k" },
  { id: "job-8", company: "Standard Template Labs", role: "Product Manager", roleType: "PM - Enterprise AI", experience: "3-4 yrs", location: "Remote", source: "Ashby", platform: "Ashby", url: "https://jobs.ashbyhq.com/st-labs/9c3d2893-1793-4b37-aff1-a16985e1adc8", skills: "Enterprise SaaS, AI, APIs, deployment/compliance, startup environment", visaType: "OPT / H1B", jobType: "Remote", salaryRange: "$135k–$170k" },
  { id: "job-9", company: "Capitol AI", role: "Product Manager", roleType: "PM - Agentic AI", experience: "2-4 yrs", location: "Remote", source: "YC Work at Startup", platform: "LinkedIn", url: "https://www.workatastartup.com/jobs/79278", skills: "Agile/Scrum, LLM/RAG/function calling, enterprise SaaS, B2B, stakeholder mgmt", visaType: "OPT / CPT", jobType: "Full-time", salaryRange: "$130k–$160k" },
  { id: "job-10", company: "Cozmo AI", role: "Product Manager Associate", roleType: "PM - Voice AI", experience: "1-3 yrs", location: "Remote", source: "YC Work at Startup", platform: "Indeed", url: "https://www.workatastartup.com/jobs/84519", skills: "Mixpanel/Amplitude, B2B SaaS, LLM/voice AI, analytics, CRM integrations", visaType: "H1B / OPT", jobType: "Remote", salaryRange: "$110k–$140k" },
  { id: "job-11", company: "Voize", role: "Founding PM - US", roleType: "PM - AI Healthcare", experience: "2-4 yrs", location: "Remote", source: "YC Work at Startup", platform: "Glassdoor", url: "https://www.workatastartup.com/jobs/86551", skills: "AI/ML SaaS, product analytics, user research, zero-to-one product experience", visaType: "OPT / H1B", jobType: "Full-time", salaryRange: "$120k–$150k" },
  { id: "job-12", company: "Assembled", role: "AI Deployment Strategist", roleType: "Deployment/Growth PM", experience: "2-4 yrs", location: "San Francisco CA", source: "Greenhouse", platform: "Greenhouse", url: "https://builtin.com/job/new-product-growth-manager/3528774", skills: "Customer success, AI deployment, LLM evaluation, enterprise clients, product-market fit", visaType: "H1B / Green Card", jobType: "Hybrid", salaryRange: "$140k–$175k" },
  { id: "job-13", company: "Alex", role: "Product Manager", roleType: "PM - AI Recruiting", experience: "2-3 yrs", location: "Remote", source: "YC Work at Startup", platform: "LinkedIn", url: "https://www.workatastartup.com/jobs/79871", skills: "B2B SaaS, AI product, enterprise, stakeholder alignment, roadmap", visaType: "OPT / H1B", jobType: "Remote", salaryRange: "$125k–$155k" },
  { id: "job-14", company: "Blank Metal", role: "AI Product Leader / Senior Product Owner", roleType: "Product Owner - AI", experience: "3-4 yrs", location: "Remote", source: "Ashby", platform: "Ashby", url: "https://jobs.ashbyhq.com/blank-metal/5f3dc3d6-cb05-46ba-9b4f-601e5e940907", skills: "GenAI build/eval, regulated environments (finance), LLM monitoring, stakeholder leadership", visaType: "H1B / OPT", jobType: "Remote", salaryRange: "$160k–$200k" },
  { id: "job-15", company: "Peek", role: "Associate Product Manager", roleType: "APM - B2B SaaS", experience: "1-3 yrs", location: "Remote", source: "Ashby", platform: "Lever", url: "https://jobs.ashbyhq.com/peek/6d418ac7-65dd-4373-bd49-5dd8471509f4", skills: "B2B SaaS, product lifecycle, enterprise clients, analytics, roadmap", visaType: "OPT / CPT", jobType: "Remote", salaryRange: "$100k–$130k" },
  { id: "job-16", company: "Greenhouse", role: "Manager - Customer Success", roleType: "CSM Manager", experience: "3-4 yrs", location: "Remote", source: "Greenhouse", platform: "Greenhouse", url: "https://job-boards.greenhouse.io/greenhouse/jobs/7778916", skills: "Customer success, B2B SaaS, retention, product adoption, cross-functional", visaType: "Citizen / GC only", jobType: "Full-time", salaryRange: "$130k–$160k" },
  { id: "job-17", company: "Ashby", role: "Startup Customer Success Manager", roleType: "CSM - Startup", experience: "2+ yrs", location: "Remote", source: "Ashby", platform: "Ashby", url: "https://jobs.ashbyhq.com/ashby/a07aeb2d-3113-4ab4-866d-60004d1d25de", skills: "Customer-facing SaaS support, complex product, problem-solving, enterprise", visaType: "H1B / OPT", jobType: "Remote", salaryRange: "$110k–$140k" },
  { id: "job-18", company: "Decile Group", role: "Product Manager", roleType: "PM - Fintech SaaS", experience: "3-4 yrs", location: "Remote", source: "Lever", platform: "Lever", url: "https://jobs.lever.co/decilegroup/7819b869-34a0-4455-9fcb-b5cf686bb76d", skills: "SaaS PM, AI tools, financial/compliance workflows, product analytics, user research", visaType: "OPT / H1B", jobType: "Remote", salaryRange: "$125k–$155k" },
  { id: "job-19", company: "HackerRank", role: "Product Operations Manager", roleType: "Product Ops", experience: "3-4 yrs", location: "Remote", source: "Greenhouse", platform: "Indeed", url: "https://job-boards.greenhouse.io/hackerrank/jobs/product-operations", skills: "Product operations, SDLC, Jira, roadmap, AI-driven workflows, customer feedback", visaType: "H1B / OPT", jobType: "Remote", salaryRange: "$135k–$165k" },
  { id: "job-20", company: "Cotera", role: "Forward Deployed PM / AI PM", roleType: "Forward Deployed PM", experience: "1-3 yrs", location: "Remote", source: "YC Combinator", platform: "LinkedIn", url: "https://www.ycombinator.com/jobs/role/product-manager", skills: "AI agents, enterprise, APIs, fast deployment, customer-facing product", visaType: "OPT / CPT", jobType: "Contract", salaryRange: "$130k–$160k" }
];

const DEFAULT_PROFILE = {
  slug: "geethan-rajkumar",
  published: true,
  name: "Geethan Rajkumar",
  headline: "Product Manager · AI & Enterprise SaaS",
  location: "United States · Open to Remote",
  summary: "Product manager with 3+ years shipping LLM-powered platforms in regulated fintech and enterprise SaaS. I specialize in turning ambiguous customer problems into clear roadmaps, rapid experiments, and shipped features that improve activation, retention, and revenue.",
  experience: [
    {
      id: "exp-1", title: "Product Manager", company: "Enterprise Fintech Platform",
      dates: "2023 – Present", location: "Remote",
      description: "Owned AI-assisted compliance workflows end-to-end. Launched LLM document parsing that cut review time 40%. Ran A/B tests on onboarding, lifting activation 18%."
    },
    {
      id: "exp-2", title: "Associate Product Manager", company: "B2B SaaS Startup",
      dates: "2021 – 2023", location: "New York, NY",
      description: "Shipped analytics dashboards and API integrations for enterprise clients. Partnered with eng and design on roadmap prioritization using Mixpanel funnel data."
    }
  ],
  education: [
    { id: "edu-1", school: "State University", degree: "M.S. Engineering Management", dates: "2019 – 2021", notes: "Focus: product strategy & data analytics" },
    { id: "edu-2", school: "Undergraduate College", degree: "B.S. Computer Science", dates: "2015 – 2019", notes: "" }
  ],
  projects: [
    {
      id: "proj-1", name: "Rolepath",
      description: "AI career command center — multi-platform job scan, match scoring, and pipeline tracker for international PM candidates.",
      url: "#", tech: "JavaScript, HTML/CSS, localStorage"
    },
    {
      id: "proj-2", name: "LLM Eval Dashboard",
      description: "Internal tool for monitoring prompt quality and case-resolution accuracy across production LLM features.",
      url: "https://github.com/geethan", tech: "Python, React, OpenAI API"
    }
  ],
  publications: [
    {
      id: "pub-1",
      title: "Shipping AI in Regulated Environments: A PM Playbook",
      outlet: "Product Coalition",
      date: "Mar 2025",
      url: "https://example.com/article"
    }
  ],
  links: {
    github: "https://github.com/geethan",
    linkedin: "https://www.linkedin.com/in/geethan",
    portfolio: "https://geethan.dev"
  }
};

const SEED_DATA = {
  auth: { loggedIn: false, provider: null, email: null },
  profile: structuredClone(DEFAULT_PROFILE),
  resumes: [DEFAULT_RESUME],
  activeResumeId: "resume-default",
  jobs: SEED_JOBS.map((j, i) => ({
    ...j,
    rating: null,
    titleMatch: null,
    contacts: COMPANY_CONTACTS[j.company] || [],
    discoveredAt: new Date(Date.now() - i * 86400000).toISOString(),
    description: `We're hiring a ${j.role} at ${j.company}.\n\nAbout the role:\n${j.skills}.\n\nRequirements:\n• ${j.experience} experience\n• ${j.jobType} · ${j.location}\n• Visa: ${j.visaType}\n\nCompensation: ${j.salaryRange}\n\nApply via ${j.platform}.`
  })),
  savedJobIds: ["job-1", "job-14"],
  tracker: [
    { jobId: "job-2", status: "interview", submittedAt: "2026-06-12", resumeId: "resume-default" },
    { jobId: "job-4", status: "interview", submittedAt: "2026-06-10", resumeId: "resume-default" },
    { jobId: "job-12", status: "submitted", submittedAt: "2026-06-08", resumeId: "resume-default" },
    { jobId: "job-16", status: "rejected", submittedAt: "2026-05-15", resumeId: "resume-default" }
  ],
  pendingApply: null,
  lastSearch: null,
  searchHistory: []
};
