
// src/data/constants.js
// Casita v9 — Static constants and configuration
// No defaults, no helpers, no storage logic

// Brand colors
export const B = {
  pink: "#B5195F",
  fuchsia: "#8E1048",
  gold: "#C9A96E",
  gray: "#F7F7F7",
  pl: "#FFF0F5",
  pb: "#F9A8C9",
};

// Date / calendar constants
export const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December"
];

export const DAY_MAP = {
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
  Sunday: 0,
};

// Post & task statuses
export const POST_STATUSES = [
  "Not Started",
  "In Progress",
  "Drafted",
  "In Review",
  "Scheduled",
  "Posted",
  "Needs Revision"
];

export const TASK_STATUSES = ["Not Started","In Progress","Complete"];
export const TASK_PRIORITIES = ["Low","Normal","High","Urgent"];

// Status colors
export const SC = {
  "Not Started": "#aaa",
  "In Progress": "#6B3FA0",
  "Drafted": "#0F766E",
  "In Review": "#B45309",
  "Scheduled": "#B45309",
  "Posted": "#16a34a",
  "Needs Revision": "#dc2626",
};

export const ACTION_STATUS_C = {
  "Not Started": "#aaa",
  "In Progress": "#B45309",
  "Complete": "#16a34a",
};

export const PRIORITY_C = {
  Low: "#aaa",
  Normal: "#0F766E",
  High: "#B45309",
  Urgent: "#dc2626",
};

// Sponsorship / tier colors
export const TIER_C = { Semanal: "#16a34a", Mensual: "#B45309" };

export const PIPE_SC = {
  "Not Contacted": "#aaa",
  "Outreach Sent": "#B45309",
  "In Talks": "#6B3FA0",
  "Proposal Sent": "#0F766E",
  "Confirmed": "#16a34a",
  "Declined": "#dc2626",
};

export const CAT_C = {
  us_holiday: "#B5195F",
  latino: "#C9A96E",
  nightlife: "#6B3FA0",
  arabic: "#0F766E",
  wellness: "#B5195F",
  real_estate: "#0F766E",
  creator: "#8E1048",
  fun: "#B45309",
};

// Client types
export const CLIENT_TYPES = [
  "social",
  "sponsorship",
  "strategy_session",
  "own",
  "other",
];

export const CLIENT_TYPE_LABELS = {
  social: "Social Media Management",
  sponsorship: "Sponsorship Management",
  strategy_session: "One-Time Strategy Session",
  own: "Own Brand",
  other: "Other",
};

// Call types
export const CALL_TYPES = [
  "Client Check-In",
  "Strategy",
  "Sponsorship",
  "Partnership",
  "Discovery",
  "Internal",
  "Other",
];

// Roles & permissions (STATIC — not passwords)
export const ROLES = {
  manager: {
    label: "Manager",
    clients: ["baila","cne","poderosa","dibze","casacreative","cindyvee"],
    isManager: true,
  },
  vicSerg: {
    label: "Vic & Sergio",
    clients: ["baila","cne"],
  },
  cneSponsorship: {
    label: "CNE Sponsorship",
    clients: [],
    sponsorOnly: true,
  },
  poderosa: {
    label: "Poderosa",
    clients: ["poderosa"],
  },
  moni: {
    label: "Moni",
    clients: ["poderosa"], // Poderosa ONLY
  },
  dibze: {
    label: "Dibze",
    clients: ["dibze"],
  },
};

// Default tab visibility (STATIC RULES)
export const DEFAULT_TABS = {
  social: {
    journey: true,
    calendar: true,
    strategy: true,
    analytics: true,
    events: true,
    ambassadors: false,
    creators: false,
    sponsors: false,
    notes: true,
    todos: true,
    logistics: true,
  },
  sponsorship: {
    journey: true,
    calendar: false,
    strategy: true,
    analytics: false,
    events: false,
    ambassadors: false,
    creators: false,
    sponsors: true,
    notes: true,
    todos: true,
    logistics: true,
  },
  strategy_session: {
    journey: true,
    calendar: false,
    strategy: true,
    analytics: false,
    events: false,
    ambassadors: false,
    creators: false,
    sponsors: false,
    notes: true,
    todos: true,
    logistics: true,
  },
  own: {
    journey: false,
    calendar: true,
    strategy: true,
    analytics: true,
    events: false,
    ambassadors: false,
    creators: false,
    sponsors: false,
    notes: true,
    todos: true,
    logistics: false,
  },
  other: {
    journey: true,
    calendar: true,
    strategy: true,
    analytics: false,
    events: false,
    ambassadors: false,
    creators: false,
    sponsors: false,
    notes: true,
    todos: true,
    logistics: true,
  },
};

// Journey steps (STATIC CONTENT)
export const JOURNEY_STEPS = [
  {
    id: "questionnaire",
    label: "Complete New Client Questionnaire",
    desc: "Fill out your brand questionnaire so we can build your strategy.",
  },
  {
    id: "strategy",
    label: "Strategy Review Call",
    desc: "We'll review your custom strategy together on a call and finalize everything before anything goes live.",
  },
  {
    id: "calendar",
    label: "Review Your Content Calendar",
    desc: "Look over your first content calendar and give the green light.",
  },
];

// Questionnaire structure (STATIC FORM CONFIG)
export const Q_SECTIONS = [
  { section: "01 Brand Identity & Voice", fields: [
    { id: "q1", label: "In 2–3 sentences, describe what your business does and who it serves.", type: "textarea" },
    { id: "q2", label: "What is your brand tagline or slogan? If you don't have one yet, write what you'd want it to say.", type: "text" },
    { id: "q3", label: "Describe your brand in 5 words and the tone you want your content to have.", type: "text", hint: "e.g. Bold, warm, real, culturally-rooted, empowering — conversational & inspiring" },
    { id: "q4", label: "What do you want your audience to FEEL when they see your content?", type: "textarea" },
    { id: "q5", label: "Brand Colors", type: "text", hint: "Hex codes if known" },
    { id: "q6", label: "Brand Fonts", type: "text", hint: "Typefaces if known" },
    { id: "q7", label: "Logo, Brand Assets & Style Guide", type: "textarea" },
    { id: "q8", label: "Recurring visual or cultural motifs?", type: "textarea" },
    { id: "q23", label: "Are there brands whose voice or aesthetic you admire? What do you love about how they show up?", type: "textarea" },
  ]},
  { section: "02 Audience & Content", fields: [
    { id: "q9",  label: "Who is your ideal client or audience? Describe them in detail.", type: "textarea", hint: "Age, location, interests, income, lifestyle, values" },
    { id: "q10", label: "What platforms are you currently on and which do you want to grow?", type: "text" },
    { id: "q11", label: "What type of content performs best for you right now?", type: "textarea" },
    { id: "q12", label: "How often do you want to post per week?", type: "text" },
    { id: "q13", label: "Do you have photo/video content ready or do you need help with that?", type: "textarea" },
    { id: "q14", label: "Are there any topics, themes, or content styles you absolutely do NOT want?", type: "textarea" },
    { id: "q24", label: "Are there any words or phrases you always want used — or never want used?", type: "textarea" },
  ]},
  { section: "03 Business Goals", fields: [
    { id: "q15", label: "What are your top 3 goals for social media in the next 90 days?", type: "textarea" },
    { id: "q16", label: "Do you have any upcoming launches, events, or promotions we should plan content around?", type: "textarea" },
    { id: "q17", label: "What does success look like to you 6 months from now?", type: "textarea" },
    { id: "q18", label: "What has stopped you from growing on social media before?", type: "textarea" },
    { id: "q26", label: "Do you have testimonials, press features, media mentions, or partnerships you'd like us to highlight?", type: "textarea" },
    { id: "q27", label: "Do you have notable stats or achievements we can feature?", type: "text", hint: 'e.g. "500+ clients served," "10 years in business," awards' },
    { id: "q28", label: "What's the single most important thing you want Casa Creative to focus on first?", type: "textarea" },
  ]},
  { section: "04 Logistics", fields: [
    { id: "q19", label: "What is your monthly budget for content creation (photography, video, ads)?", type: "text" },
    { id: "q20", label: "Who on your team (if anyone) will we be communicating with regularly?", type: "text" },
    { id: "q21", label: "How do you prefer to communicate — email, WhatsApp, portal?", type: "text" },
    { id: "q25", label: "Are there seasonal moments, holidays, or awareness dates relevant to your brand or audience?", type: "textarea" },
    { id: "q22", label: "Is there anything else you want Cindy to know before we get started?", type: "textarea" },
  ]},
];