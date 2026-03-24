import { useState, useEffect, useRef, useCallback } from "react";
import emailjs from "@emailjs/browser";

// Initialize EmailJS
emailjs.init("xcGIauWHLo1DW3wur");

/* ══════════════════════════════════════════════
   DESIGN TOKENS
══════════════════════════════════════════════ */
const C = {
  bg:        "#080808",
  bg1:       "#0f0f0f",
  bg2:       "#161616",
  bg3:       "#1e1e1e",
  border:    "#2a2a2a",
  border2:   "#333",
  text:      "#ededeb",
  muted:     "#a1a1aa", // Brighter gray for excellent visibility
  muted2:    "#d4d4d8", // Even brighter for specific accents
  accent:    "#c8a96e",
  accentDim: "#7a6030",
  blue:      "#4a9eff",
  green:     "#4ec9a0",
};
const F = {
  serif: "'Cormorant Garamond', 'Palatino Linotype', Georgia, serif",
  mono:  "'JetBrains Mono', 'Fira Code', 'Courier New', monospace",
  sans:  "'Plus Jakarta Sans', 'Helvetica Neue', sans-serif",
};

/* ══════════════════════════════════════════════
   BLOG DATA  (full articles)
══════════════════════════════════════════════ */
const BLOGS = [
  {
    id: 1,
    tag: "Backend",
    tagColor: C.green,
    date: "Mar 12, 2026",
    readTime: "7 min",
    title: "Load Testing Node.js APIs with k6 — What I Learned",
    excerpt: "How I reduced API latency from ~460ms to ~350ms in UniLink by profiling bottlenecks, tuning MongoDB indexes, and stress-testing under 100 virtual users.",
    content: [
      { type: "h2", text: "The Problem" },
      { type: "p", text: "When UniLink went live, the first real stress test revealed something uncomfortable: our chat endpoint was averaging 460ms under load. For a real-time platform, that's a disaster. Here's how I diagnosed and fixed it." },
      { type: "h2", text: "Setting Up k6" },
      { type: "p", text: "k6 is a Go-based load testing tool that lets you write test scripts in JavaScript. This made it a natural fit for a Node.js stack — same mental model, zero context switching." },
      { type: "code", lang: "javascript", text: `import http from 'k6/http';
import { sleep, check } from 'k6';

export const options = {
  vus: 100,           // 100 virtual users
  duration: '30s',    // for 30 seconds
};

export default function () {
  const res = http.get('https://api.unilink.app/messages');
  check(res, {
    'status 200': (r) => r.status === 200,
    'latency < 400ms': (r) => r.timings.duration < 400,
  });
  sleep(0.5);
}` },
      { type: "h2", text: "Finding the Bottleneck" },
      { type: "p", text: "After running the test, the flamegraph pointed straight at a MongoDB query on the messages collection. We were doing a full collection scan because we lacked a compound index on {roomId, createdAt}. A single line of schema definition cut query time by 65%." },
      { type: "code", lang: "javascript", text: `// Before: no index, full collection scan
// After:
MessageSchema.index({ roomId: 1, createdAt: -1 });` },
      { type: "h2", text: "Results" },
      { type: "p", text: "After indexing + enabling connection pooling (maxPoolSize: 20) and switching from synchronous bcrypt to async, p95 latency dropped from 460ms to 340ms. Zero failures across 100 VUs for 30 seconds." },
      { type: "p", text: "The lesson: instrument before you optimise. k6's metrics dashboard told me exactly where to look — no guessing required." },
    ],
  },
  {
    id: 2,
    tag: "AI / LLM",
    tagColor: C.accent,
    date: "Feb 28, 2026",
    readTime: "9 min",
    title: "Building DocGen AI — Using AST + GPT to Auto-Document Code",
    excerpt: "How I combined Python AST parsing with the ChatGPT API to generate structured architecture docs for any GitHub repository — cutting manual effort by 70%.",
    content: [
      { type: "h2", text: "Why Auto-Documentation?" },
      { type: "p", text: "Every developer knows the pain: you clone a repo, stare at 40 files, and have zero idea where to start. DocGen AI solves this by generating architecture summaries and function-level docs automatically." },
      { type: "h2", text: "The Architecture" },
      { type: "p", text: "The pipeline has three stages: (1) clone + parse the repository with Python's AST module, (2) serialize the syntax tree into a structured JSON payload, (3) pass that payload to GPT-4 with a carefully crafted prompt." },
      { type: "code", lang: "python", text: `import ast
import json

def parse_file(filepath):
    with open(filepath, 'r') as f:
        source = f.read()

    tree = ast.parse(source)
    result = { 'functions': [], 'classes': [], 'imports': [] }

    for node in ast.walk(tree):
        if isinstance(node, ast.FunctionDef):
            result['functions'].append({
                'name': node.name,
                'args': [a.arg for a in node.args.args],
                'lineno': node.lineno,
                'docstring': ast.get_docstring(node)
            })
        elif isinstance(node, ast.ClassDef):
            result['classes'].append({'name': node.name})

    return result` },
      { type: "h2", text: "The GPT Prompt Strategy" },
      { type: "p", text: "The key insight was treating GPT-4 as a senior architect, not a documentation generator. The prompt asks it to reason about module relationships and architectural decisions, not just describe what a function does." },
      { type: "p", text: "This produced documentation that actually answers 'why does this exist' rather than 'what does this do' — a meaningful distinction when onboarding to an unfamiliar codebase." },
    ],
  },
  {
    id: 3,
    tag: "DSA",
    tagColor: C.blue,
    date: "Jan 15, 2026",
    readTime: "5 min",
    title: "How Solving 250+ LeetCode Problems Changed How I Write Code",
    excerpt: "Reaching a 1657 rating wasn't about grinding — it was about pattern recognition. Here are the mental models I built and how they show up in production code.",
    content: [
      { type: "h2", text: "The Misunderstood Purpose of LeetCode" },
      { type: "p", text: "Most developers treat LeetCode as interview prep — a box to tick. I treated it as a mental workout. The goal wasn't to memorise solutions; it was to build instincts for recognising problem structure." },
      { type: "h2", text: "Pattern 1: Sliding Window" },
      { type: "p", text: "Once you understand sliding window, you stop writing O(n²) loops for subarray problems. More importantly, you start recognising it in the wild — like when optimising a rate limiter that tracks requests in a time window." },
      { type: "code", lang: "javascript", text: `// Rate limiter using sliding window
function isAllowed(requests, windowMs, limit, now) {
  // Remove requests outside the window
  while (requests.length && requests[0] < now - windowMs) {
    requests.shift();
  }
  return requests.length < limit;
}` },
      { type: "h2", text: "Pattern 2: Two Pointers" },
      { type: "p", text: "I now instinctively reach for two pointers whenever I'm working with sorted data or need to find pairs. This shows up when de-duplicating sorted arrays from MongoDB aggregations." },
      { type: "h2", text: "The Real Takeaway" },
      { type: "p", text: "After 250 problems, my code review comments changed. I started asking 'can this be O(n log n) instead of O(n²)?' — not because I was optimising prematurely, but because I could see the pattern. That instinct is worth more than any specific solution." },
    ],
  },
  {
    id: 4,
    tag: "Architecture",
    tagColor: "#ce9178",
    date: "Dec 4, 2025",
    readTime: "6 min",
    title: "Designing MongoDB Schemas for Real-Time Collaboration Apps",
    excerpt: "From UniLink's schema decisions — embedding vs referencing, efficient indexing, and why I chose MongoDB for this particular use case.",
    content: [
      { type: "h2", text: "The Core Question: Embed or Reference?" },
      { type: "p", text: "In a collaboration app like UniLink, the most common query is 'fetch all messages in a room, sorted by time'. This shaped every schema decision. If your query pattern is known and consistent, embedding often wins." },
      { type: "h2", text: "The Message Schema" },
      { type: "code", lang: "javascript", text: `const MessageSchema = new Schema({
  roomId:    { type: ObjectId, ref: 'Room', index: true },
  sender: {
    _id:     { type: ObjectId, ref: 'User' },
    name:    String,
    avatar:  String,   // denormalised for read speed
  },
  content:   { type: String, required: true },
  type:      { type: String, enum: ['text','image','file'] },
  createdAt: { type: Date,   default: Date.now },
  readBy:    [{ type: ObjectId, ref: 'User' }],
}, { timestamps: true });

// Compound index — the most critical optimisation
MessageSchema.index({ roomId: 1, createdAt: -1 });` },
      { type: "h2", text: "Why Denormalise the Sender?" },
      { type: "p", text: "Embedding the sender's name and avatar directly into each message avoids a join on every message read. Yes, if a user changes their avatar, old messages show the old one — but in a chat context, that's acceptable. Performance > perfect consistency." },
      { type: "p", text: "The rule I follow: denormalise data that is read far more often than it is written, and where stale data is acceptable. For usernames and avatars in chat, this holds true." },
    ],
  },
];



/* ══════════════════════════════════════════════
   PROJECT SCREENSHOT SVG
══════════════════════════════════════════════ */
function ProjectShot({ title, idx, github, demo, image }) {
  if (image) {
    return <img src={image} alt={title} loading="lazy" style={{ width:"100%", height:"100%", objectFit:"cover" }} />;
  }
  const acs = [C.accent, C.green, C.blue];
  const ac = acs[idx % 3];
  return (
    <svg viewBox="0 0 560 300" xmlns="http://www.w3.org/2000/svg"
      style={{ width: "100%", height: "100%", display: "block" }}>
      <rect width="560" height="300" fill="#0d1117"/>
      {/* Browser bar */}
      <rect width="560" height="28" fill="#161b22"/>
      <circle cx="14" cy="14" r="4.5" fill="#e05a5a"/>
      <circle cx="27" cy="14" r="4.5" fill="#e0aa5a"/>
      <circle cx="40" cy="14" r="4.5" fill="#5ae05a" opacity=".7"/>
      <rect x="60" y="7" width="400" height="14" rx="7" fill="#0d1117"/>
      <text x="260" y="18" textAnchor="middle" fill="#4a5568" fontSize="8" fontFamily="monospace">
        {title.toLowerCase().replace(/\s+/g, '-')}.vercel.app
      </text>
      {/* Sidebar */}
      <rect x="0" y="28" width="160" height="272" fill="#0a0f18"/>
      <rect x="0" y="28" width="160" height="272" fill={ac} opacity="0.03"/>
      {[0,1,2,3,4,5].map(i => (
        <g key={i}>
          <rect x="14" y={46 + i*32} width="14" height="14" rx="3"
            fill={i===0 ? ac : "#1e2433"} opacity={i===0 ? .7 : 1}/>
          <rect x="34" y={49 + i*32} width={i===0 ? 80 : 60+(i%3)*10} height="6"
            rx="3" fill={i===0 ? ac : "#1e2433"} opacity={i===0 ? .6 : 1}/>
        </g>
      ))}
      {/* Main content */}
      <rect x="160" y="28" width="400" height="272" fill="#0d1117"/>
      {/* Top bar */}
      <rect x="160" y="28" width="400" height="38" fill="#161b22"/>
      <rect x="174" y="38" width="80" height="8" rx="4" fill={ac} opacity=".6"/>
      <rect x="468" y="36" width="70" height="12" rx="6" fill={ac} opacity=".15"/>
      <rect x="474" y="39" width="58" height="6" rx="3" fill={ac} opacity=".4"/>
      {/* Cards row */}
      {[0,1,2].map(i => (
        <g key={i}>
          <rect x={174+i*126} y="84" width="114" height="68" rx="6" fill="#161b22"/>
          <rect x={182+i*126} y="92" width="50" height="7" rx="3.5" fill={ac} opacity=".5"/>
          <rect x={182+i*126} y="105" width="90" height="5" rx="2.5" fill="#1e2433"/>
          <rect x={182+i*126} y="115" width="70" height="5" rx="2.5" fill="#1e2433"/>
          <rect x={182+i*126} y="135" width="44" height="10" rx="5" fill={ac} opacity=".15"/>
          <rect x={184+i*126} y="137" width="40" height="6" rx="3" fill={ac} opacity=".35"/>
        </g>
      ))}
      {/* Table */}
      <rect x="174" y="172" width="366" height="1" fill="#1e2433"/>
      {[0,1,2,3].map(i => (
        <g key={i}>
          <rect x="174" y={180+i*22} width="366" height="20" rx="2"
            fill={i%2===0 ? "#0f1318" : "#0d1117"}/>
          <rect x="182" y={185+i*22} width="60" height="6" rx="3" fill="#1e2433"/>
          <rect x="280" y={185+i*22} width="50" height="6" rx="3" fill="#1e2433"/>
          <rect x="460" y={185+i*22} width="50" height="6" rx="3" fill={ac} opacity=".25"/>
        </g>
      ))}
      {/* Faint title */}
      <text x="280" y="155" textAnchor="middle" fill={ac} fontSize="18"
        fontFamily="serif" opacity=".07" fontStyle="italic">{title}</text>
    </svg>
  );
}

/* ══════════════════════════════════════════════
   CERT IMAGE SVG
══════════════════════════════════════════════ */
function CertImg({ title, issuer, idx, link, image }) {
  if (image) {
    return <img src={image} alt={title} loading="lazy" style={{ width:"100%", height:"100%", objectFit:"contain", objectPosition:"center" }} />;
  }
  if (link && link !== "#" && link.match(/\.(jpeg|jpg|gif|png)$/i)) {
    return <img src={link} alt={title} loading="lazy" style={{ width:"100%", height:"100%", objectFit:"contain", objectPosition:"top", background: "#fff" }} />;
  }

  const acs  = [C.green, C.accent, C.blue, "#ce9178"];
  const ac   = acs[idx % 4];
  return (
    <svg viewBox="0 0 380 260" xmlns="http://www.w3.org/2000/svg"
      style={{ width: "100%", height: "100%", display: "block" }}>
      <rect width="380" height="260" fill="#0c0c0c"/>
      <rect x="10" y="10" width="360" height="240" fill="none" stroke={ac} strokeWidth="1" opacity=".3"/>
      <rect x="16" y="16" width="348" height="228" fill="none" stroke={ac} strokeWidth=".4" opacity=".15"/>
      {/* Ornament corners */}
      {[[16,16],[364,16],[16,244],[364,244]].map(([x,y],i) => (
        <g key={i} transform={`translate(${x},${y}) rotate(${i*90})`}>
          <path d="M0 0 L12 0 M0 0 L0 12" stroke={ac} strokeWidth="1.5" fill="none" opacity=".5"/>
        </g>
      ))}
      {/* Badge */}
      <circle cx="190" cy="72" r="30" fill="none" stroke={ac} strokeWidth="1" opacity=".3"/>
      <circle cx="190" cy="72" r="22" fill={ac} opacity=".08"/>
      <text x="190" y="78" textAnchor="middle" fill={ac} fontSize="18" fontWeight="700" opacity=".75">
        {issuer.charAt(0)}
      </text>
      {/* Issuer name */}
      <text x="190" y="118" textAnchor="middle" fill={ac} fontSize="10"
        fontFamily="monospace" letterSpacing="3" opacity=".6">
        {issuer.toUpperCase()}
      </text>
      {/* Title */}
      <text x="190" y="145" textAnchor="middle" fill="#ededeb" fontSize="11.5"
        fontFamily="Georgia, serif" opacity=".8">Certificate of Completion</text>
      {/* Course name (truncated) */}
      <text x="190" y="168" textAnchor="middle" fill={ac} fontSize="9"
        fontFamily="monospace" opacity=".6">
        {title.length > 44 ? title.slice(0, 44) + "…" : title}
      </text>
      {/* Divider */}
      <line x1="60" y1="192" x2="320" y2="192" stroke={ac} strokeWidth=".5" opacity=".2"/>
      {/* Seal */}
      <circle cx="190" cy="220" r="14" fill="none" stroke={ac} strokeWidth=".8" opacity=".3"/>
      <circle cx="190" cy="220" r="9" fill={ac} opacity=".08"/>
      <text x="190" y="224" textAnchor="middle" fill={ac} fontSize="9" opacity=".5">✓ VERIFIED</text>
    </svg>
  );
}
/* ══════════════════════════════════════════════
   PORTFOLIO DATA
══════════════════════════════════════════════ */
const DATA = {
  name: "Khushi Sharma",
  role: "Data Analyst / Software Engineer",
  email: "ks8047663@gmail.com",
  phone: "+91-7217288338",
  github: "https://github.com/KhushiSharma72",
  linkedin: "https://www.linkedin.com/in/khushisharma2/",
  location: "Punjab, India",
  stats: [
    { num: "3+", label: "Projects Completed" },
    { num: "6+", label: "Tools Mastered" },
    { num: "97.6%", label: "Model Accuracy" },
    { num: "100+", label: "Problems Solved" },
  ],
  about: [
    <span key="a">I'm a <strong>Computer Science undergraduate</strong> at Lovely Professional University passionate about <strong>Data Science</strong> and software engineering.</span>,
    <span key="b">I specialize in analyzing complex datasets, building interactive dashboards with <strong>Tableau and Power BI</strong>, and developing machine learning models using Python and Pandas.</span>,
    <span key="c">I strive to translate data into actionable insights and build intelligent systems where performance perfectly meets accuracy.</span>,
  ],
  skills: [
    { cat: "Languages",             items: ["C++","Python","Java"],                 featured: ["Python","C++"] },
    { cat: "Frameworks & Libraries",items: ["HTML","CSS","NumPy","Pandas","Scikit-learn"], featured: ["Pandas","Scikit-learn"] },
    { cat: "Tools / Platforms",     items: ["MySQL","Tableau","Power BI","Excel"],       featured: ["Tableau","Power BI"] },
    { cat: "Soft Skills",           items: ["Problem-Solving","Collaboration","Time Management","Adaptability"], featured: [] },
  ],
  projects: [
    { num:"01", title:"CosmetriScan",  date:"Apr’25 - Apr’25",
      bullets:["Performed in-depth chemical usage and safety analysis on cosmetic product datasets using Python.","Utilized Pandas, Matplotlib, and Seaborn for data cleaning, outlier handling, and visualization.","Identified most-used chemicals, category formulation trends, and brand-level chemical risks."],
      tech:["Python","Pandas","Matplotlib","Seaborn"],
      github:"https://github.com/KhushiSharma72/PYTHON-PROJECT", demo:null },
    { num:"02", title:"Electric Vehicle Range Prediction",    date:"Jul’25 - Jul’25",
      bullets:["Developed an EV range prediction system estimating driving range based on model, manufacturer, year, and MSRP.","Leveraged Power BI, Python, Pandas, NumPy, and Machine Learning.","Achieved a prediction accuracy of 97.6%, enabling performance evaluation and profitability improvements."],
      tech:["Power BI","Python","Pandas","NumPy","Machine Learning"],
      github:"https://github.com/KhushiSharma72/CODESENIETH_PROJECT", demo:"https://app.powerbi.com/groups/me/reports/5d2a0992-9e5c-49dc-94a1-5437953a1db4/aa4577c601a118362052?experience=power-bi" },
    { num:"03", title:"Digital Wellbeing Model", date:"Nov’25 - Dec’25",
      bullets:["Developed a predictive analysis model focused on digital wellbeing and mental health tracking.","Built supervised Machine Learning pipelines to analyze user activity and predict wellbeing scores.","Processed and evaluated datasets using Python, Pandas, and Scikit-learn to generate actionable insights."],
      tech:["Python","Machine Learning","Pandas","Scikit-learn"],
      github:"https://github.com/KhushiSharma72/Predictive_Analysis_Project/tree/main", demo:null },
  ],
  training: [
    { role:"Data Analytics Virtual Simulation", org:"Deloitte (Forage)", date:"Jun 2025",
      bullets:["Completed a virtual experience analyzing complex business datasets using Excel to identify trends, track KPIs, and support recommendations.","Developed interactive Tableau dashboards that visualized key performance metrics for stakeholders."],
      badges:["Data Analysis","Excel","Tableau"] },
    { role:"From Data to Decisions Training", org:"LPU", date:"Jun – Jul 2025",
      bullets:["Cleaned and preprocessed datasets in Excel and Python, performed EDA, and used Power Query Editor.","Built interactive Power BI dashboards and implemented supervised ML models using Python, NumPy, and Pandas."],
      badges:["Power BI","Python","Machine Learning"] },
  ],
  education: [
    { degree:"B.Tech — CS & Engineering", org:"Lovely Professional University", date:"Aug 2023 — Present" },
    { degree:"Intermediate",  org:"Genesis International School, Jaspur, India",  date:"Apr 2022 – Mar 2023" },
    { degree:"Matriculation", org:"Genesis International School, Jaspur, India",   date:"Apr 2020 – Mar 2021" },
  ],
  achievements: [
    { icon:"◆", text:"Achieved <strong>3rd position</strong> in Google Cloud Gen AI Academy; earned Gold League Badge", sub:"July 2025", link:"https://drive.google.com/file/d/1PLSstATdiDQiAM1my0HQtQXBeejCAzww/view?usp=sharing" },
    { icon:"◆", text:"Participated in Google Developer Groups On-Campus Solution Challenge", sub:"Aug 2025", link:"https://drive.google.com/file/d/1DEDRaZtiJQqtkvZbYKJfKHPV-hWYPOBw/view" },
    { icon:"◆", text:"Participated in COD-A-FESTx Competition", sub:"Oct 2023", link:"https://drive.google.com/file/d/1T_Uio5RDQ8n03SjMg6yVz4vqQF7YzEKV/view" },
  ],
  certs: [
    { name:"Google Cloud Gen AI Academy", issuer:"Google Cloud", image: "/gen-ai-academy.png", date:"Jul 2025", link:"https://d3uam8jk4sa4y4.cloudfront.net/static/certificates/graph_camp/khushi-sharma.png" },
    { name:"Data Analytics Virtual Simulation", issuer:"Deloitte (Forage)", image: "/forage-certificate.png", date:"Jun 2025", link:"https://www.theforage.com/completion-certificates/9PBTqmSxAf6zZTseP/io9DzWKe3PTsiS6GG_9PBTqmSxAf6zZTseP_mJtGCFcZDWWfwpJCT_1750829957670_completion_certificate.pdf" },
    { name:"Data to Decisions (Data Science)", issuer:"LPU", image: "/lpu-certificate.png", date:"Jul 2025", link:"https://files.lpu.in/umsweb/skilldevcourse/SkillDevelopmentCertificates/12308323_846_20_08_2025.pdf" },
    { name:"Zinnovatio 3.0 Hackathon", issuer:"Chandigarh Univ.", image: "/chandigarh-university.jpeg", date:"Oct 2025", link:"https://drive.google.com/file/d/1T_Uio5RDQ8n03SjMg6yVz4vqQF7YzEKV/view" },
    { name:"Cloud Computing",             issuer:"NPTEL", image: "/cloud-computing.png", date:"May 2025", link:"https://drive.google.com/file/d/1OQEwm-Tjqt-8meU3oGMglGJYHScCvakL/view" },
  ],
};

/* ══════════════════════════════════════════════
   GLOBAL STYLES
══════════════════════════════════════════════ */
const GS = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Plus+Jakarta+Sans:wght@300;400;500;600&family=JetBrains+Mono:wght@300;400;500&display=swap');

    *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
    html { scroll-behavior:smooth; font-size:16px; }
    body {
      background:${C.bg}; color:${C.text};
      font-family:${F.sans}; overflow-x:hidden;
      cursor:none; -webkit-font-smoothing:antialiased;
      line-height:1.6;
    }
    ::selection { background:${C.accent}; color:${C.bg}; }
    ::-webkit-scrollbar { width:3px; }
    ::-webkit-scrollbar-track { background:${C.bg}; }
    ::-webkit-scrollbar-thumb { background:${C.accentDim}; }
    a { text-decoration:none; }
    strong { font-weight:600; color:${C.text}; }

    /* ── Scroll reveals ── */
    .rv { opacity:0; transform:translateY(32px); transition:opacity .7s cubic-bezier(.16,1,.3,1), transform .7s cubic-bezier(.16,1,.3,1); }
    .rv.in { opacity:1; transform:translateY(0); }
    .rv-l { opacity:0; transform:translateX(-24px); transition:opacity .7s cubic-bezier(.16,1,.3,1), transform .7s cubic-bezier(.16,1,.3,1); }
    .rv-l.in { opacity:1; transform:translateX(0); }
    .rv-s { opacity:0; transform:scale(.96); transition:opacity .6s ease, transform .6s ease; }
    .rv-s.in { opacity:1; transform:scale(1); }
    .d1{transition-delay:.06s} .d2{transition-delay:.12s} .d3{transition-delay:.18s}
    .d4{transition-delay:.24s} .d5{transition-delay:.30s} .d6{transition-delay:.36s}

    /* ── Keyframes ── */
    @keyframes fillBar  { to { width:100%; } }
    @keyframes fadeUp   { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
    @keyframes fadeIn   { from{opacity:0} to{opacity:1} }
    @keyframes float    { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-14px)} }
    @keyframes scrollDrop {
      0%   { transform:scaleY(0); transform-origin:top;    opacity:1; }
      50%  { transform:scaleY(1); transform-origin:top;    opacity:1; }
      100% { transform:scaleY(1); transform-origin:bottom; opacity:0; }
    }
    @keyframes blogOpen {
      from { opacity:0; transform:scale(.97) translateY(12px); }
      to   { opacity:1; transform:scale(1)   translateY(0);    }
    }
    @keyframes blogClose {
      from { opacity:1; transform:scale(1)   translateY(0);    }
      to   { opacity:0; transform:scale(.97) translateY(12px); }
    }

    /* ── Nav links ── */
    .nl { color:${C.muted}; font-family:${F.mono}; font-size:10.5px; letter-spacing:.1em;
          text-transform:uppercase; text-decoration:none; position:relative; transition:color .2s; }
    .nl::after { content:''; position:absolute; bottom:-2px; left:0; width:0; height:1px;
                 background:${C.accent}; transition:width .22s; }
    .nl:hover,.nl.active { color:${C.text}; }
    .nl:hover::after,.nl.active::after { width:100%; }

    /* ── Buttons ── */
    .bp { display:inline-flex; align-items:center; gap:8px; padding:13px 28px;
          background:${C.accent}; color:${C.bg}; font-family:${F.mono}; font-size:11px;
          letter-spacing:.1em; text-transform:uppercase; border:none; cursor:none;
          transition:background .2s, transform .18s; font-weight:500; }
    .bp:hover { background:${C.text}; transform:translateY(-2px); }
    .bg { display:inline-flex; align-items:center; gap:8px; padding:13px 28px;
          border:1px solid ${C.border2}; color:${C.muted}; font-family:${F.mono}; font-size:11px;
          letter-spacing:.1em; text-transform:uppercase; background:none; cursor:none;
          transition:border-color .2s, color .2s, transform .18s; }
    .bg:hover { border-color:${C.text}; color:${C.text}; transform:translateY(-2px); }

    /* ── Skill tags ── */
    .st { font-family:${F.mono}; font-size:11.5px; padding:6px 13px;
          border:1px solid ${C.border}; color:${C.muted}; transition:border-color .2s,color .2s; cursor:default; }
    .st:hover { border-color:${C.accentDim}; color:${C.text}; }
    .st.ft { border-color:${C.accentDim}; color:${C.accent}; }

    /* ── Project cards ── */
    .pc { background:${C.bg1}; position:relative; overflow:hidden;
          transition:background .28s; display:flex; flex-direction:column; }
    .pc::before { content:''; position:absolute; top:0; left:0; right:0; height:1px;
                  background:${C.accent}; transform:scaleX(0); transform-origin:left; transition:transform .4s; }
    .pc:hover { background:${C.bg2}; }
    .pc:hover::before { transform:scaleX(1); }

    /* ── Cert image cards ── */
    .ci { position:relative; overflow:hidden; border:1px solid ${C.border};
          cursor:pointer; transition:border-color .25s, transform .25s; display:block; }
    .ci:hover { border-color:${C.accentDim}; transform:scale(1.025); }
    .ci .cio { position:absolute; inset:0; background:rgba(8,8,8,.78);
               opacity:0; display:flex; align-items:center; justify-content:center;
               transition:opacity .25s; }
    .ci:hover .cio { opacity:1; }

    /* ── Blog cards ── */
    .bc { background:${C.bg1}; border:1px solid ${C.border}; padding:32px;
          display:flex; flex-direction:column; gap:16px; cursor:none;
          transition:background .25s, border-color .25s, transform .25s;
          position:relative; overflow:hidden; }
    .bc::before { content:''; position:absolute; left:0; top:0; bottom:0; width:2px;
                  background:${C.accent}; transform:scaleY(0); transform-origin:bottom; transition:transform .32s; }
    .bc:hover { background:${C.bg2}; border-color:${C.accentDim}; transform:translateY(-3px); }
    .bc:hover::before { transform:scaleY(1); }

    /* ── Blog full-screen overlay ── */
    .blog-overlay {
      position:fixed; inset:0; background:${C.bg}; z-index:900;
      overflow-y:auto; display:flex; flex-direction:column;
    }
    .blog-overlay.enter { animation:blogOpen .4s cubic-bezier(.16,1,.3,1) both; }
    .blog-overlay.exit  { animation:blogClose .3s ease both; }
    .blog-code {
      background:${C.bg2}; border:1px solid ${C.border}; border-left:3px solid ${C.accent};
      padding:24px 28px; border-radius:4px; overflow-x:auto;
      font-family:${F.mono}; font-size:13px; line-height:1.8; color:#9cdcfe;
    }
    .blog-code .kw  { color:#569cd6; }
    .blog-code .fn  { color:#4ec9b0; }
    .blog-code .str { color:#ce9178; }
    .blog-code .cm  { color:#5a6470; font-style:italic; }

    /* ── Forms ── */
    .fi { background:transparent; border:none; border-bottom:1px solid ${C.border};
          padding:12px 0; color:${C.text}; font-family:${F.sans}; font-size:14px;
          outline:none; transition:border-color .2s; resize:none; width:100%; }
    .fi:focus { border-bottom-color:${C.accent}; }
    .fi::placeholder { color:${C.muted}; }

    /* ── Rows ── */
    .dr { display:flex; align-items:flex-start; justify-content:space-between;
          padding:16px 0; border-bottom:1px solid ${C.border}; gap:20px; }
    .dr:first-child { border-top:1px solid ${C.border}; }
    .cr { display:flex; align-items:center; justify-content:space-between;
          padding:16px 0; border-bottom:1px solid ${C.border}; gap:16px;
          transition:padding-left .2s; }
    .cr:first-child { border-top:1px solid ${C.border}; }
    .cr:hover { padding-left:8px; }
    .ct { display:flex; align-items:center; justify-content:space-between;
          padding:16px 0; border-bottom:1px solid ${C.border}; }
    .ct:first-child { border-top:1px solid ${C.border}; }

    /* ── Achievement items ── */
    .ai { background:${C.bg1}; padding:32px; display:flex; flex-direction:column; gap:12px; transition:background .2s; }
    .ai:hover { background:${C.bg2}; }
    .sk { background:${C.bg1}; padding:28px; transition:background .2s; }
    .sk:hover { background:${C.bg2}; }

    /* ── Responsive ── */
    @media(max-width:960px) {
      .hm  { display:none!important; }
      .sm  { display:flex!important; }
      .tc  { grid-template-columns:1fr!important; }
      .tci { grid-template-columns:1fr!important; }
    }
    @media(min-width:961px) { .sm { display:none!important; } }
    @media(max-width:640px) {
      .cig { grid-template-columns:1fr 1fr!important; }
      .blg { grid-template-columns:1fr!important; }
      .ag  { grid-template-columns:1fr!important; }
    }
  `}</style>
);

/* ══════════════════════════════════════════════
   ANTI-GRAVITY CANVAS
══════════════════════════════════════════════ */
function Particles() {
  const ref   = useRef(null);
  const mouse = useRef({ x: -9999, y: -9999 });
  const pts   = useRef([]);
  const raf   = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx    = canvas.getContext("2d");
    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    pts.current = Array.from({ length: 75 }, () => {
      const x = Math.random() * window.innerWidth;
      const y = Math.random() * window.innerHeight;
      return { x, y, hx: x, hy: y, vx: 0, vy: 0,
        size: Math.random() * 1.5 + .4,
        a: Math.random() * .28 + .06 };
    });

    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const { x: mx, y: my } = mouse.current;

      pts.current.forEach(p => {
        const dx = p.x - mx, dy = p.y - my;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < 150 && d > 0) {
          const s = (150 - d) / 150;
          p.vx += (dx / d) * s * 5;
          p.vy += (dy / d) * s * 5;
        }
        p.vx += (p.hx - p.x) * .03;
        p.vy += (p.hy - p.y) * .03;
        p.vx *= .84; p.vy *= .84;
        p.x  += p.vx; p.y  += p.vy;
      });

      for (let i = 0; i < pts.current.length; i++) {
        for (let j = i + 1; j < pts.current.length; j++) {
          const dx = pts.current[i].x - pts.current[j].x;
          const dy = pts.current[i].y - pts.current[j].y;
          const d  = Math.sqrt(dx * dx + dy * dy);
          if (d < 105) {
            ctx.beginPath();
            ctx.moveTo(pts.current[i].x, pts.current[i].y);
            ctx.lineTo(pts.current[j].x, pts.current[j].y);
            ctx.strokeStyle = `rgba(200,169,110,${(1 - d / 105) * .05})`;
            ctx.lineWidth   = .5;
            ctx.stroke();
          }
        }
      }
      pts.current.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200,169,110,${p.a})`;
        ctx.fill();
      });
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);

    const mv = e => { mouse.current.x = e.clientX; mouse.current.y = e.clientY; };
    const ml = () => { mouse.current.x = -9999; mouse.current.y = -9999; };
    window.addEventListener("mousemove",  mv);
    window.addEventListener("mouseleave", ml);

    return () => {
      cancelAnimationFrame(raf.current);
      window.removeEventListener("resize",    resize);
      window.removeEventListener("mousemove", mv);
      window.removeEventListener("mouseleave",ml);
    };
  }, []);

  return <canvas ref={ref} style={{ position:"fixed", inset:0, zIndex:0, pointerEvents:"none", opacity:.75 }}/>;
}

/* ══════════════════════════════════════════════
   CURSOR
══════════════════════════════════════════════ */
function Cursor() {
  const d = useRef(null), r = useRef(null), p = useRef({ mx:0,my:0,rx:0,ry:0 });
  useEffect(() => {
    const mv = e => { p.current.mx = e.clientX; p.current.my = e.clientY; };
    document.addEventListener("mousemove", mv);
    let raf;
    const tick = () => {
      const { mx,my,rx,ry } = p.current;
      if (d.current) { d.current.style.left=mx+"px"; d.current.style.top=my+"px"; }
      p.current.rx += (mx-rx)*.15; p.current.ry += (my-ry)*.15;
      if (r.current) { r.current.style.left=p.current.rx+"px"; r.current.style.top=p.current.ry+"px"; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const on  = () => r.current && (r.current.style.cssText += ";width:50px;height:50px;border-color:rgba(200,169,110,.65)");
    const off = () => r.current && (r.current.style.cssText += ";width:34px;height:34px;border-color:rgba(255,255,255,.32)");
    const t = setTimeout(() => {
      document.querySelectorAll("a,button,.bc,.pc,.ci,.ai,.sk").forEach(el => {
        el.addEventListener("mouseenter", on); el.addEventListener("mouseleave", off);
      });
    }, 600);
    return () => { document.removeEventListener("mousemove",mv); cancelAnimationFrame(raf); clearTimeout(t); };
  }, []);
  return (
    <div style={{position:"fixed",inset:0,zIndex:9999,pointerEvents:"none",mixBlendMode:"difference"}}>
      <div ref={d} style={{width:7,height:7,background:"#fff",borderRadius:"50%",position:"absolute",transform:"translate(-50%,-50%)"}}/>
      <div ref={r} style={{width:34,height:34,border:"1px solid rgba(255,255,255,.32)",borderRadius:"50%",position:"absolute",transform:"translate(-50%,-50%)",transition:"width .2s,height .2s,border-color .2s"}}/>
    </div>
  );
}

/* ══════════════════════════════════════════════
   LOADER
══════════════════════════════════════════════ */
function Loader({ onDone }) {
  const [gone, setGone] = useState(false);
  useEffect(() => { const t = setTimeout(() => { setGone(true); onDone(); }, 2000); return () => clearTimeout(t); }, [onDone]);
  return (
    <div style={{position:"fixed",inset:0,background:C.bg,zIndex:9998,display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:28,opacity:gone?0:1,visibility:gone?"hidden":"visible",transition:"opacity .7s ease,visibility .7s ease",pointerEvents:gone?"none":"auto"}}>
      <div style={{fontFamily:F.serif,fontSize:"clamp(26px,5vw,46px)",color:C.text,letterSpacing:".04em",fontWeight:400}}>{DATA.name}</div>
      <div style={{width:220,height:1,background:C.border,overflow:"hidden"}}>
        <div style={{height:"100%",width:0,background:C.accent,animation:"fillBar 1.7s ease forwards"}}/>
      </div>
      <div style={{fontFamily:F.mono,fontSize:10,letterSpacing:".18em",textTransform:"uppercase",color:C.muted}}>Loading Portfolio</div>
    </div>
  );
}

/* ══════════════════════════════════════════════
   HOOKS
══════════════════════════════════════════════ */
function useScrollPct() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const fn = () => { const mx = document.documentElement.scrollHeight - window.innerHeight; setP(mx > 0 ? (window.scrollY / mx) * 100 : 0); };
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);
  return p;
}
function useActiveSection() {
  const [a, setA] = useState("");
  useEffect(() => {
    const ids = ["about","skills","projects","experience","achievements","training","contact"];
    const fn  = () => { let c = ""; ids.forEach(id => { const el = document.getElementById(id); if (el && window.scrollY >= el.offsetTop - 220) c = id; }); setA(c); };
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);
  return a;
}
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".rv,.rv-l,.rv-s");
    const obs = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("in"); }), { threshold: .08, rootMargin: "0px 0px -40px 0px" });
    els.forEach(el => obs.observe(el));
    return () => obs.disconnect();
  });
}

/* ══════════════════════════════════════════════
   SHARED PRIMITIVES
══════════════════════════════════════════════ */
const S   = { padding: "120px 40px", maxWidth: 1200, margin: "0 auto" };
const Div = () => <div style={{ width:"100%", height:1, background:C.border, maxWidth:1200, margin:"0 auto" }}/>;

function SH({ label, title }) {
  return (
    <>
      <div className="rv" style={{ fontFamily:F.mono, fontSize:10, letterSpacing:".22em", textTransform:"uppercase", color:C.accent, marginBottom:14, display:"flex", alignItems:"center", gap:12 }}>
        {label} <span style={{ flex:1, maxWidth:56, height:1, background:C.accentDim }}/>
      </div>
      <h2 className="rv d1" style={{ fontFamily:F.serif, fontSize:"clamp(34px,5vw,58px)", color:C.text, lineHeight:1.08, letterSpacing:"-.02em", marginBottom:56, fontWeight:400 }}
        dangerouslySetInnerHTML={{ __html: title }}/>
    </>
  );
}

function Mono({ children, style = {} }) {
  return <span style={{ fontFamily:F.mono, fontSize:10, letterSpacing:".12em", textTransform:"uppercase", color:C.muted, ...style }}>{children}</span>;
}

const GithubIco = () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>;
const ExtIco    = () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>;

/* ══════════════════════════════════════════════
   NAVBAR
══════════════════════════════════════════════ */
function Navbar({ active, mob, setMob }) {
  const [sc, setSc] = useState(false);
  useEffect(() => { const fn = () => setSc(window.scrollY > 60); window.addEventListener("scroll", fn, { passive:true }); return () => window.removeEventListener("scroll", fn); }, []);
  const links = [
    {h:"#about",id:"about",l:"About"},{h:"#skills",id:"skills",l:"Skills"},
    {h:"#projects",id:"projects",l:"Projects"},{h:"#experience",id:"experience",l:"Experience"},
    {h:"#training",id:"training",l:"Training"},{h:"#contact",id:"contact",l:"Contact"},
  ];
  return (
    <>
      <nav style={{ position:"fixed",top:0,left:0,right:0,zIndex:200, padding:"18px 40px",display:"flex",alignItems:"center",justifyContent:"space-between", background:sc?"rgba(8,8,8,.92)":"transparent", backdropFilter:sc?"blur(16px)":"none", borderBottom:sc?`1px solid ${C.border}`:"1px solid transparent", transition:"background .3s,border-color .3s" }}>
        <a href="#hero" style={{ fontFamily:F.serif, fontSize:20, color:C.text, letterSpacing:".04em", fontWeight:400 }}>KS.</a>
        <ul style={{ display:"flex", gap:32, listStyle:"none" }} className="hm">
          {links.map(l => <li key={l.id}><a href={l.h} className={`nl${active===l.id?" active":""}`}>{l.l}</a></li>)}
        </ul>
        <button className="sm" onClick={() => setMob(true)} style={{ background:"none",border:"none",cursor:"none",flexDirection:"column",gap:5 }}>
          <span style={{ width:22,height:1,background:C.text,display:"block" }}/>
          <span style={{ width:16,height:1,background:C.text,display:"block" }}/>
        </button>
      </nav>
      {mob && (
        <div style={{ position:"fixed",inset:0,background:C.bg,zIndex:500,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:32,animation:"fadeIn .25s ease" }}>
          <button onClick={() => setMob(false)} style={{ position:"absolute",top:20,right:24,background:"none",border:"none",cursor:"none",color:C.muted,fontSize:22 }}>✕</button>
          {links.map(l => <a key={l.id} href={l.h} onClick={() => setMob(false)} style={{ fontFamily:F.serif,fontSize:34,color:C.text,fontWeight:400 }}>{l.l}</a>)}
        </div>
      )}
    </>
  );
}

/* ══════════════════════════════════════════════
   HERO
══════════════════════════════════════════════ */
function Hero() {
  return (
    <section id="hero" style={{ minHeight:"100vh", display:"flex", flexDirection:"column", justifyContent:"flex-end", padding:"0 40px 80px", position:"relative", overflow:"hidden" }}>
      {/* BG text */}
      <div style={{ position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)", fontFamily:F.serif, fontSize:"clamp(90px,16vw,220px)", color:"transparent", WebkitTextStroke:"1px rgba(255,255,255,.022)", pointerEvents:"none", whiteSpace:"nowrap", letterSpacing:"-.02em", userSelect:"none" }}>KHUSHI</div>

      <div style={{ maxWidth:1200, margin:"0 auto", width:"100%", position:"relative", zIndex:1 }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 340px", gap:70, alignItems:"flex-end" }} className="tc">
          {/* Left */}
          <div style={{ animation:"fadeUp .9s cubic-bezier(.16,1,.3,1) both" }}>

            <h1 style={{ fontFamily:F.serif, fontSize:"clamp(50px,9vw,116px)", lineHeight:.93, letterSpacing:"-.025em", color:C.text, marginBottom:36, fontWeight:500 }}>
              Khushi<br/><em style={{ fontStyle:"italic", color:C.accent }}>Sharma</em>
            </h1>
            <div style={{ display:"flex", alignItems:"flex-end", justifyContent:"space-between", gap:40, flexWrap:"wrap" }}>
              <p style={{ maxWidth:460, color:C.muted, fontSize:15, lineHeight:1.78 }}>
                <strong>Aspiring Data Scientist & Data Analyst</strong> building intelligent solutions.
                Specialised in <strong>Data Science</strong> — sharp focus on data modeling,
                analytics dashboards, and predicting accurate outcomes.
              </p>
              <div style={{ display:"flex", gap:14, flexShrink:0 }}>
                <a href="#projects" className="bp">View Work</a>
                <a href="/resume.pdf" download className="bg">Download CV</a>
              </div>
            </div>
            <div style={{ display:"flex", gap:44, marginTop:60, paddingTop:40, borderTop:`1px solid ${C.border}`, flexWrap:"wrap" }}>
              {DATA.stats.map(s => (
                <div key={s.label}>
                  <div style={{ fontFamily:F.serif, fontSize:34, color:C.text, lineHeight:1, marginBottom:4 }}>{s.num}</div>
                  <Mono>{s.label}</Mono>
                </div>
              ))}
            </div>
          </div>
          {/* Avatar */}
          <div className="hm" style={{ flexShrink:0, position:"relative", animation:"float 6s ease-in-out infinite, fadeIn 1s ease .4s both" }}>
            <div style={{ width: 340, aspectRatio:"3/4", position:"relative", borderRadius: "24px", overflow:"hidden", border:`1px solid ${C.border}`, boxShadow:"0 20px 40px rgba(0,0,0,0.4)" }}>
              <img src="/profile.jpg" alt="Khushi Sharma" style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:"center bottom", transform:"scale(1.35)", transformOrigin:"center bottom" }} />
            </div>
            {/* Glow under avatar */}
            <div style={{ position:"absolute", bottom:-10, left:"50%", transform:"translateX(-50%)", width:200, height:24, background:C.accent, filter:"blur(32px)", opacity:.15, borderRadius:"50%" }}/>
            {/* Status badge */}
            <div style={{ position:"absolute", bottom:30, right:-20, background:C.bg1, border:`1px solid ${C.border}`, padding:"12px 20px", borderRadius: 12, boxShadow:"0 10px 30px rgba(0,0,0,0.6)" }}>
              <Mono style={{ color:C.accent, display:"block", marginBottom:4 }}>Available</Mono>
              <span style={{ fontSize:11, color:C.text }}>for opportunities</span>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll hint */}
      <div className="hm" style={{ position:"absolute", right:40, bottom:80, display:"flex", flexDirection:"column", alignItems:"center", gap:8, writingMode:"vertical-rl" }}>
        <div style={{ width:1, height:64, background:`linear-gradient(to bottom,${C.muted},transparent)`, animation:"scrollDrop 2.2s ease infinite" }}/>
        <Mono>Scroll</Mono>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════
   ABOUT
══════════════════════════════════════════════ */
function About() {
  return (
    <section id="about" style={S}>
      <SH label="About" title='Who I <em style="font-style:italic;color:#c8a96e">am</em>'/>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:80, alignItems:"start" }} className="tc">
        <div className="rv d2">
          {DATA.about.map((p, i) => <p key={i} style={{ color:C.muted, fontSize:15, lineHeight:1.85, marginBottom:i<DATA.about.length-1?20:0 }}>{p}</p>)}
          <div style={{ display:"flex", gap:14, marginTop:36, flexWrap:"wrap" }}>
            <a href={DATA.github}   target="_blank" rel="noreferrer" className="bg">GitHub ↗</a>
            <a href={DATA.linkedin} target="_blank" rel="noreferrer" className="bg">LinkedIn ↗</a>
          </div>
        </div>
        <div className="rv d3">
          {[
            {k:"Email",    v:<a href={`mailto:${DATA.email}`} style={{color:C.accent}}>{DATA.email}</a>},
            {k:"Phone",    v:DATA.phone},
            {k:"Location", v:DATA.location},
            {k:"Degree",   v:"B.Tech — CS & Eng."},
            {k:"Status",   v:<span style={{color:C.accent}}>Open to opportunities</span>},
          ].map(({k,v}) => (
            <div key={k} className="dr">
              <Mono>{k}</Mono>
              <span style={{ fontSize:13.5, color:C.text, textAlign:"right" }}>{v}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════
   SKILLS
══════════════════════════════════════════════ */
function Skills() {
  return (
    <section id="skills" style={S}>
      <SH label="" title='Skills'/>
      <div className="rv d2" style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(255px,1fr))", gap:1, background:C.border, border:`1px solid ${C.border}` }}>
        {DATA.skills.map(({ cat, items, featured }) => (
          <div key={cat} className="sk">
            <Mono style={{ color:C.accent, display:"block", marginBottom:18 }}>{cat}</Mono>
            <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
              {items.map(item => <span key={item} className={`st${featured.includes(item)?" ft":""}`}>{item}</span>)}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════
   PROJECTS
══════════════════════════════════════════════ */
function Projects() {
  return (
    <section id="projects" style={S}>
      <SH label="" title='Project Journey'/>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(340px,1fr))", gap:1, background:C.border, border:`1px solid ${C.border}` }}>
        {DATA.projects.map((p, i) => (
          <div key={p.title} className={`pc rv d${i+1}`}>
            {/* Screenshot */}
            <div style={{ height:180, overflow:"hidden", borderBottom:`1px solid ${C.border}`, flexShrink:0 }}>
              <ProjectShot title={p.title} idx={i} github={p.github} demo={p.demo} image={`/project${i+1}-image.png`} />
            </div>
            <div style={{ padding:36, display:"flex", flexDirection:"column", flex:1 }}>
              <Mono style={{ marginBottom:14 }}>Project {p.num}</Mono>
              <Mono style={{ color:C.accent, display:"block", marginBottom:12 }}>{p.date}</Mono>
              <div style={{ fontFamily:F.serif, fontSize:24, color:C.text, marginBottom:18, lineHeight:1.18, fontWeight:500 }}>{p.title}</div>
              <ul style={{ listStyle:"none", padding:0, marginBottom:24, flex:1 }}>
                {p.bullets.map((b, j) => (
                  <li key={j} style={{ fontSize:13.5, color:C.muted, lineHeight:1.78, marginBottom:7, paddingLeft:18, position:"relative" }}>
                    <span style={{ position:"absolute", left:0, color:C.accentDim, fontSize:11 }}>—</span>{b}
                  </li>
                ))}
              </ul>
              <div style={{ display:"flex", flexWrap:"wrap", gap:6, marginBottom:24 }}>
                {p.tech.map(t => <span key={t} style={{ fontFamily:F.mono, fontSize:10, padding:"4px 10px", background:C.bg2, border:`1px solid ${C.border}`, color:C.muted, letterSpacing:".07em" }}>{t}</span>)}
              </div>
              <div style={{ display:"flex", gap:18 }}>
                <a href={p.github} target="_blank" rel="noreferrer" style={{ fontFamily:F.mono, fontSize:10, letterSpacing:".1em", textTransform:"uppercase", color:C.accent, display:"flex", alignItems:"center", gap:6 }}><GithubIco/> GitHub</a>
                {p.demo && <a href={p.demo} target="_blank" rel="noreferrer" style={{ fontFamily:F.mono, fontSize:10, letterSpacing:".1em", textTransform:"uppercase", color:C.accent, display:"flex", alignItems:"center", gap:6 }}><ExtIco/> Live Demo</a>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════
   EXPERIENCE + EDUCATION
══════════════════════════════════════════════ */
function TLItem({ item, delay, isLast }) {
  return (
    <div className={`rv d${delay} tci`} style={{ display:"grid", gridTemplateColumns:"170px 1px 1fr", gap:"0 40px", paddingBottom:isLast?0:52 }}>
      <Mono style={{ textAlign:"right", paddingTop:4, lineHeight:1.6, display:"block" }}>{item.date}</Mono>
      <div style={{ position:"relative", display:"flex", justifyContent:"center" }}>
        <div style={{ width:9, height:9, borderRadius:"50%", background:C.accent, border:`2px solid ${C.bg}`, boxShadow:`0 0 0 1px ${C.accentDim}`, marginTop:2, flexShrink:0 }}/>
        {!isLast && <div style={{ position:"absolute", top:12, bottom:-52, left:"50%", transform:"translateX(-50%)", width:1, background:C.border }}/>}
      </div>
      <div>
        <div style={{ fontSize:16.5, fontWeight:500, color:C.text, marginBottom:5, lineHeight:1.35 }}>{item.role || item.degree}</div>
        <Mono style={{ color:C.accent, display:"block", marginBottom:14, lineHeight:1.6 }}>{item.org}</Mono>
        {item.bullets && (
          <ul style={{ listStyle:"none", padding:0, fontSize:13, color:C.muted, lineHeight:1.8 }}>
            {item.bullets.map((b, i) => (
              <li key={i} style={{ paddingLeft:18, position:"relative", marginBottom:6 }}>
                <span style={{ position:"absolute", left:0, color:C.accentDim, fontSize:11 }}>→</span>{b}
              </li>
            ))}
          </ul>
        )}
        {item.meta && <div style={{ fontSize:13, color:C.muted }}>{item.meta}</div>}
        {item.badges && (
          <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginTop:14 }}>
            {item.badges.map(b => <span key={b} style={{ fontFamily:F.mono, fontSize:10, padding:"3px 8px", border:`1px solid ${C.border}`, color:C.muted }}>{b}</span>)}
          </div>
        )}
      </div>
    </div>
  );
}
function Experience() {
  const items = [...DATA.education];
  return (
    <section id="experience" style={S}>
      <SH label="" title='My Journey'/>
      <div>{items.map((it, i) => <TLItem key={i} item={it} delay={Math.min(i+1,5)} isLast={i===items.length-1}/>)}</div>
    </section>
  );
}

/* ══════════════════════════════════════════════
   ACHIEVEMENTS + CERTS
══════════════════════════════════════════════ */
function Achievements() {
  return (
    <section id="achievements" style={S}>
      <SH label="" title='Certificates'/>
      {/* Achievement grid */}
      <div className="rv d2 ag" style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:1, background:C.border, border:`1px solid ${C.border}`, marginBottom:60 }}>
        {DATA.achievements.map((a, i) => (
          <a key={i} href={a.link || "#"} target={a.link ? "_blank" : "_self"} rel="noreferrer" className="ai" style={{ textDecoration:"none", color:"inherit" }}>
            <div style={{ fontSize:22, color:C.accent, fontFamily:F.mono }}>{a.icon}</div>
            <div style={{ fontSize:14, color:C.text, lineHeight:1.65 }} dangerouslySetInnerHTML={{ __html:a.text }}/>
            <Mono>{a.sub}</Mono>
          </a>
        ))}
      </div>
      {/* Cert image grid */}
      <Mono style={{ display:"block", marginBottom:20, color:C.muted }} className="rv d3">Certificates</Mono>
      <div className="rv d3 cig" style={{ display:"flex", flexWrap:"wrap", justifyContent:"center", gap:14, marginBottom:40 }}>
        {DATA.certs.map((c, i) => (
          <a key={i} href={c.link} target="_blank" rel="noreferrer" className="ci" style={{ flex:"1 1 200px", minWidth:260, maxWidth:380, aspectRatio:"380/260" }}>
            <CertImg title={c.name} issuer={c.issuer} idx={i} link={c.link} image={c.image} />
            <div className="cio">
              <Mono style={{ color:C.accent }}>View Cert ↗</Mono>
            </div>
          </a>
        ))}
      </div>
      {/* Cert list */}
      <div className="rv d4">
        {DATA.certs.map((c, i) => (
          <div key={i} className="cr">
            <span style={{ fontSize:14, color:C.text, flex:1 }}>{c.name}</span>
            <Mono style={{ color:C.accent, flexShrink:0 }}>{c.issuer}</Mono>
            <Mono style={{ flexShrink:0 }}>{c.date}</Mono>
            <a href={c.link} target="_blank" rel="noreferrer" style={{ fontFamily:F.mono, fontSize:10, color:C.muted, border:`1px solid ${C.border}`, padding:"4px 10px", transition:"border-color .2s,color .2s" }}>View ↗</a>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════
   TRAINING
══════════════════════════════════════════════ */
function Training() {
  return (
    <section id="training" style={S}>
      <SH label="" title='Training & Simulations'/>
      <div>{DATA.training.map((it, i) => <TLItem key={i} item={it} delay={Math.min(i+1,5)} isLast={i===DATA.training.length-1}/>)}</div>
    </section>
  );
}

/* ══════════════════════════════════════════════
   BLOG — FULL SCREEN READER
══════════════════════════════════════════════ */
function BlogReader({ blog, onClose }) {
  const [pct, setPct] = useState(0);
  const [closing, setClosing] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  const handleClose = () => {
    setClosing(true);
    setTimeout(onClose, 280);
  };

  const onScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const scrollable = el.scrollHeight - el.clientHeight;
    setPct(scrollable > 0 ? (el.scrollTop / scrollable) * 100 : 0);
  }, []);

  const tagColor = { "Backend":C.green, "AI / LLM":C.accent, "DSA":C.blue, "Architecture":"#ce9178" };
  const tc = tagColor[blog.tag] || C.accent;

  const renderContent = (block, idx) => {
    switch (block.type) {
      case "h2":
        return <h2 key={idx} style={{ fontFamily:F.serif, fontSize:"clamp(22px,3.5vw,32px)", color:C.text, marginTop:52, marginBottom:20, lineHeight:1.2, fontWeight:500, letterSpacing:"-.01em" }}>{block.text}</h2>;
      case "p":
        return <p key={idx} style={{ fontSize:"clamp(15px,1.5vw,17px)", color:C.muted, lineHeight:1.9, marginBottom:24 }}>{block.text}</p>;
      case "code":
        return (
          <div key={idx} style={{ margin:"32px 0" }}>
            <div style={{ display:"flex", alignItems:"center", gap:10, padding:"8px 16px", background:C.bg3, borderBottom:`1px solid ${C.border}` }}>
              <Mono style={{ color:tc }}>{block.lang}</Mono>
              <div style={{ marginLeft:"auto", display:"flex", gap:6 }}>
                {["#e05a5a","#e0aa5a","#5ae05a"].map(col => <div key={col} style={{ width:10, height:10, borderRadius:"50%", background:col, opacity:.7 }}/>)}
              </div>
            </div>
            <pre className="blog-code" style={{ margin:0, borderTop:"none", borderRadius:"0 0 4px 4px" }}>
              <code>{block.text}</code>
            </pre>
          </div>
        );
      default: return null;
    }
  };

  return (
    <div
      className={`blog-overlay ${closing ? "exit" : "enter"}`}
      ref={scrollRef}
      onScroll={onScroll}
    >
      {/* Reading progress bar */}
      <div style={{ position:"sticky", top:0, left:0, right:0, height:2, background:C.border, zIndex:10, flexShrink:0 }}>
        <div style={{ height:"100%", background:tc, width:`${pct}%`, transition:"width .1s linear" }}/>
      </div>

      {/* Sticky header */}
      <div style={{ position:"sticky", top:2, left:0, right:0, background:"rgba(8,8,8,.95)", backdropFilter:"blur(16px)", borderBottom:`1px solid ${C.border}`, padding:"16px 40px", display:"flex", alignItems:"center", justifyContent:"space-between", zIndex:10, flexShrink:0 }}>
        <button onClick={handleClose} style={{ background:"none", border:"none", cursor:"none", display:"flex", alignItems:"center", gap:10, color:C.muted, transition:"color .2s", fontFamily:F.mono, fontSize:11, letterSpacing:".1em", textTransform:"uppercase" }}
          onMouseEnter={e => e.currentTarget.style.color=C.text}
          onMouseLeave={e => e.currentTarget.style.color=C.muted}>
          ← Back
        </button>
        <div style={{ fontFamily:F.mono, fontSize:11, color:C.muted, letterSpacing:".08em", maxWidth:"50%", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{blog.title}</div>
        <Mono style={{ color:C.muted }}>{blog.readTime}</Mono>
      </div>

      {/* Content */}
      <div style={{ maxWidth:740, margin:"0 auto", padding:"64px 40px 120px", flex:1, animation:"fadeUp .5s ease both" }}>
        {/* Tag + meta */}
        <div style={{ display:"flex", alignItems:"center", gap:16, marginBottom:28 }}>
          <span style={{ fontFamily:F.mono, fontSize:10, padding:"5px 12px", border:`1px solid ${tc}`, color:tc, letterSpacing:".1em" }}>{blog.tag}</span>
          <Mono>{blog.date}</Mono>
          <span style={{ width:4, height:4, borderRadius:"50%", background:C.border }}/>
          <Mono>{blog.readTime}</Mono>
        </div>

        {/* Title */}
        <h1 style={{ fontFamily:F.serif, fontSize:"clamp(28px,5vw,48px)", color:C.text, lineHeight:1.12, letterSpacing:"-.02em", marginBottom:32, fontWeight:500 }}>{blog.title}</h1>

        {/* Author */}
        <div style={{ display:"flex", alignItems:"center", gap:14, paddingBottom:36, borderBottom:`1px solid ${C.border}`, marginBottom:40 }}>
          <div style={{ width:40, height:40, borderRadius:"50%", background:`linear-gradient(135deg,${C.bg2},${C.bg3})`, border:`1px solid ${C.border}`, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:F.serif, fontSize:16, color:C.accent }}>K</div>
          <div>
            <div style={{ fontSize:14, color:C.text, fontWeight:500 }}>{DATA.name}</div>
            <Mono>{DATA.role} · LPU</Mono>
          </div>
        </div>

        {/* Lead excerpt */}
        <p style={{ fontSize:"clamp(16px,1.8vw,18px)", color:C.text, lineHeight:1.8, marginBottom:36, fontStyle:"italic", borderLeft:`2px solid ${tc}`, paddingLeft:20 }}>{blog.excerpt}</p>

        {/* Body */}
        {blog.content.map((block, i) => renderContent(block, i))}

        {/* Footer */}
        <div style={{ marginTop:64, paddingTop:40, borderTop:`1px solid ${C.border}`, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <div>
            <div style={{ fontSize:14, color:C.text, marginBottom:4 }}>{DATA.name}</div>
            <Mono>{DATA.email}</Mono>
          </div>
          <button onClick={handleClose} className="bg" style={{ cursor:"none" }}>← All Posts</button>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════
   BLOG SECTION
══════════════════════════════════════════════ */
function Blog() {
  const [open, setOpen] = useState(null);
  const tagColor = { "Backend":C.green, "AI / LLM":C.accent, "DSA":C.blue, "Architecture":"#ce9178" };

  return (
    <>
      <section id="blog" style={S}>
        <SH label="Writing" title='Latest <em style="font-style:italic;color:#c8a96e">Thoughts</em>'/>
        <div className="blg" style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:20 }}>
          {BLOGS.map((b, i) => (
            <div key={b.id} className={`bc rv d${(i%2)+1}`} onClick={() => setOpen(b)} role="button" tabIndex={0}>
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                <span style={{ fontFamily:F.mono, fontSize:10, padding:"4px 10px", border:`1px solid ${tagColor[b.tag]||C.border}`, color:tagColor[b.tag]||C.muted, letterSpacing:".08em" }}>{b.tag}</span>
                <Mono>{b.date}</Mono>
              </div>
              <div style={{ fontFamily:F.serif, fontSize:21, color:C.text, lineHeight:1.28, letterSpacing:"-.01em", fontWeight:500 }}>{b.title}</div>
              <p style={{ fontSize:13.5, color:C.muted, lineHeight:1.75, flex:1 }}>{b.excerpt}</p>
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                <Mono>{b.readTime}</Mono>
                <Mono style={{ color:C.accent }}>Read Article →</Mono>
              </div>
            </div>
          ))}
        </div>
      </section>

      {open && <BlogReader blog={open} onClose={() => setOpen(null)}/>}
    </>
  );
}

/* ══════════════════════════════════════════════
   CONTACT
══════════════════════════════════════════════ */
function Contact() {
  const [st, setSt] = useState("idle");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  
  const sub = async () => {
    if (!name.trim() || !email.trim() || !message.trim()) {
      alert("Please fill all fields");
      return;
    }
    
    setSt("sending");
    try {
      const currentTime = new Date().toLocaleString();
      
      // Send email to portfolio owner
      await emailjs.send(
        "service_831k0co",
        "template_cjrxhtz",
        {
          from_name: name,
          from_email: email,
          message: message,
          time: currentTime,
        }
      );
      
      // Auto-reply temporarily disabled (needs a new template ID for the new account)
      /*
      await emailjs.send(
        "service_xd3hkep",
        "template_4d73qhr",
        {
          email: email,
          from_name: name,
          message: message,
        }
      );
      */
      
      setSt("sent");
      setName("");
      setEmail("");
      setMessage("");
      setTimeout(() => setSt("idle"), 3000);
    } catch (error) {
      console.error("Email send failed:", error);
      alert("Failed to send message. Please try again.");
      setSt("idle");
    }
  };
  
  const contactTitle = `Let's <em style="font-style:italic;color:#c8a96e">Connect</em>`;
  return (
    <section id="contact" style={S}>
      <SH label="Contact" title={contactTitle}/>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:80, alignItems:"start" }} className="tc">
        <div className="rv d2">
          <p style={{ fontSize:15, color:C.muted, lineHeight:1.8, marginBottom:40 }}>Open to internships, full-time roles, and interesting projects. Prefer work around backend systems, real-time applications, or anything that involves genuinely hard engineering problems.</p>
          <div>
            {[{l:"Email",v:DATA.email,h:`mailto:${DATA.email}`},{l:"Phone",v:DATA.phone,h:`tel:${DATA.phone}`},{l:"GitHub",v:"KhushiSharma72",h:DATA.github},{l:"LinkedIn",v:"khushisharma2",h:DATA.linkedin}].map(({l,v,h}) => (
              <div key={l} className="ct">
                <Mono>{l}</Mono>
                <a href={h} target="_blank" rel="noreferrer" style={{ fontSize:13.5, color:C.text, transition:"color .2s" }} onMouseEnter={e=>e.target.style.color=C.accent} onMouseLeave={e=>e.target.style.color=C.text}>{v}</a>
              </div>
            ))}
          </div>
        </div>
        <div className="rv d3" style={{ display:"flex", flexDirection:"column", gap:22 }}>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            <label style={{ fontFamily:F.mono, fontSize:10, letterSpacing:".12em", textTransform:"uppercase", color:C.muted }}>Name</label>
            <input type="text" placeholder="Your name" className="fi" value={name} onChange={(e) => setName(e.target.value)} disabled={st !== "idle"}/>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            <label style={{ fontFamily:F.mono, fontSize:10, letterSpacing:".12em", textTransform:"uppercase", color:C.muted }}>Email</label>
            <input type="email" placeholder="your@email.com" className="fi" value={email} onChange={(e) => setEmail(e.target.value)} disabled={st !== "idle"}/>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            <label style={{ fontFamily:F.mono, fontSize:10, letterSpacing:".12em", textTransform:"uppercase", color:C.muted }}>Message</label>
            <textarea className="fi" placeholder="What are you working on?" style={{ minHeight:96 }} value={message} onChange={(e) => setMessage(e.target.value)} disabled={st !== "idle"}/>
          </div>
          <button className="bp" style={{ alignSelf:"flex-start", background:st==="sent"?C.text:C.accent, opacity:st==="sending"?.6:1 }} onClick={sub} disabled={st!=="idle"}>
            {st==="idle"&&"Send Message →"}{st==="sending"&&"Sending…"}{st==="sent"&&"Sent ✓"}
          </button>
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════
   FOOTER
══════════════════════════════════════════════ */
function Footer() {
  return (
    <footer style={{ borderTop:`1px solid ${C.border}`, padding:"40px", display:"flex", alignItems:"center", justifyContent:"space-between", maxWidth:1200, margin:"0 auto", flexWrap:"wrap", gap:20 }}>
      <Mono>© 2026 {DATA.name}. Built with precision.</Mono>
      <div style={{ display:"flex", gap:28 }}>
        {[{l:"GitHub",h:DATA.github},{l:"LinkedIn",h:DATA.linkedin},{l:"Email",h:`mailto:${DATA.email}`}].map(({l,h}) => (
          <a key={l} href={h} target="_blank" rel="noreferrer" style={{ fontFamily:F.mono, fontSize:11, color:C.muted, letterSpacing:".08em", transition:"color .2s" }} onMouseEnter={e=>e.target.style.color=C.accent} onMouseLeave={e=>e.target.style.color=C.muted}>{l}</a>
        ))}
      </div>
    </footer>
  );
}

/* ══════════════════════════════════════════════
   APP ROOT
══════════════════════════════════════════════ */
function App() {
  const [loaded,  setLoaded]  = useState(false);
  const [mob,     setMob]     = useState(false);
  const progress = useScrollPct();
  const active   = useActiveSection();
  useReveal();

  return (
    <>
      <GS/>
      <Particles/>
      {/* Top progress bar */}
      <div style={{ position:"fixed", top:0, left:0, height:2, background:C.accent, zIndex:1000, width:`${progress}%`, transition:"width .1s linear" }}/>
      <Cursor/>
      <Loader onDone={() => setLoaded(true)}/>
      <Navbar active={active} mob={mob} setMob={setMob}/>

      <main style={{ opacity:loaded?1:0, transition:"opacity .5s ease .2s", position:"relative", zIndex:1 }}>
        <Hero/>
        <Div/><About/>
        <Div/><Skills/>
        <Div/><Projects/>
        <Div/><Experience/>
        <Div/><Achievements/>
        <Div/><Training/>
        <Div/><Contact/>
        <Footer/>
      </main>
    </>
  );
}

export default App;