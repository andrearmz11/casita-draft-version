// ── AnalyticsTab.jsx — Casita v9 ─────────────────────────────────────────────
// Full analytics tab for social media clients.
// Tracks: reach, engagement, follower growth, saves, story views, link clicks,
//         gender split, top countries, age breakdown, best post, and notes.
// Charts drawn with inline SVG — no external chart library needed.
//
// Props:
//   client       — the current client object
//   analytics    — the full analytics object from App state { [clientId]: [reports] }
//   setAnalytics — state setter
//   isManager    — bool

import { useState } from "react";

// ── Design tokens (matches Casita palette) ────────────────────────────────────
const C = {
  pink:    "#B5195F",
  rose:    "#8E1048",
  gold:    "#C9A96E",
  pl:      "#FFF0F5",
  pb:      "#F9A8C9",
  border:  "#F0ECF0",
  muted:   "#A89AA8",
  dark:    "#2D1F2D",
  text:    "#3D2E3A",
  soft:    "#6B5D6A",
  bg:      "#F7F5F7",
  white:   "#FFFFFF",
  success: "#1A7A4A",
  successBg: "#E8F5EE",
};

const shadow   = "0 1px 6px rgba(181,25,95,.06), 0 2px 16px rgba(181,25,95,.04)";
const shadowHv = "0 4px 20px rgba(181,25,95,.12)";

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December"
];

const MONTH_SHORT = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

// ── Empty report template ─────────────────────────────────────────────────────
function emptyReport(month, year) {
  return {
    id: Date.now(),
    month,
    year,
    // Instagram
    ig_reach: "",
    ig_impressions: "",
    ig_interactions: "",
    ig_saves: "",
    ig_story_views: "",
    ig_link_clicks: "",
    ig_net_followers: "",
    ig_total_followers: "",
    // TikTok
    tt_views: "",
    tt_likes: "",
    tt_comments: "",
    tt_shares: "",
    tt_saves: "",
    tt_net_followers: "",
    tt_total_followers: "",
    // Demographics (shared across platforms)
    demo_female: "",
    demo_male: "",
    demo_other: "",
    // Age (%)
    age_13_17: "",
    age_18_24: "",
    age_25_34: "",
    age_35_44: "",
    age_45plus: "",
    // Countries (top 3)
    country1: "",
    country1_pct: "",
    country2: "",
    country2_pct: "",
    country3: "",
    country3_pct: "",
    // Qualitative
    best_post: "",
    notes: "",
  };
}

// ── Small helpers ─────────────────────────────────────────────────────────────
const n  = v => parseFloat(v) || 0;
const pct = (a, b) => b > 0 ? ((a / b) * 100).toFixed(1) + "%" : "—";
const fmt = v => v === "" || v === undefined || v === null ? "—" : Number(v).toLocaleString();
const engRate = (r) => {
  const ig_eng = n(r.ig_interactions) + n(r.ig_saves);
  const ig_reach = n(r.ig_reach);
  if (ig_reach === 0) return "—";
  return ((ig_eng / ig_reach) * 100).toFixed(2) + "%";
};

// ── Card wrapper ──────────────────────────────────────────────────────────────
function Card({ children, style = {}, pad = "22px 24px" }) {
  return (
    <div style={{
      background: C.white, borderRadius: 16,
      border: `1px solid ${C.border}`, boxShadow: shadow,
      padding: pad, ...style,
    }}>
      {children}
    </div>
  );
}

function SectionLabel({ children, style = {} }) {
  return (
    <div style={{
      fontSize: 9, fontWeight: 700, color: C.muted,
      textTransform: "uppercase", letterSpacing: 1.4,
      marginBottom: 14, ...style,
    }}>
      {children}
    </div>
  );
}

function StatPill({ label, value, color = C.pink, sub }) {
  return (
    <div style={{
      background: C.pl, borderRadius: 12, padding: "14px 18px",
      border: `1px solid ${C.pb}40`, minWidth: 110,
    }}>
      <div style={{ fontSize: 9, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: 1.1, marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 800, color, letterSpacing: -0.5, lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: 10, color: C.soft, marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

// ── LINE CHART ────────────────────────────────────────────────────────────────
function LineChart({ data, color = C.pink, label, height = 120 }) {
  if (!data || data.length < 2) return (
    <div style={{ height, display: "flex", alignItems: "center", justifyContent: "center", color: C.muted, fontSize: 12 }}>
      Not enough data to show chart
    </div>
  );

  const values = data.map(d => n(d.value));
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const w = 500;
  const h = height;
  const pad = 10;
  const innerW = w - pad * 2;
  const innerH = h - pad * 2;

  const pts = values.map((v, i) => {
    const x = pad + (i / (values.length - 1)) * innerW;
    const y = pad + (1 - (v - min) / range) * innerH;
    return [x, y];
  });

  const pathD = pts.map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`)).join(" ");
  const areaD = `${pathD} L${pts[pts.length-1][0]},${h} L${pts[0][0]},${h} Z`;

  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} style={{ width: "100%", height }} preserveAspectRatio="none">
        <defs>
          <linearGradient id={`grad-${color.replace("#","")}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.18"/>
            <stop offset="100%" stopColor={color} stopOpacity="0"/>
          </linearGradient>
        </defs>
        <path d={areaD} fill={`url(#grad-${color.replace("#","")})`}/>
        <path d={pathD} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
        {pts.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="4" fill={C.white} stroke={color} strokeWidth="2.5"/>
        ))}
      </svg>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
        {data.map((d, i) => (
          <div key={i} style={{ fontSize: 9, color: C.muted, textAlign: "center" }}>{d.label}</div>
        ))}
      </div>
    </div>
  );
}

// ── PIE CHART ─────────────────────────────────────────────────────────────────
function PieChart({ slices, size = 140 }) {
  // slices: [{ label, value, color }]
  const total = slices.reduce((s, sl) => s + n(sl.value), 0);
  if (total === 0) return (
    <div style={{ height: size, display: "flex", alignItems: "center", justifyContent: "center", color: C.muted, fontSize: 12 }}>
      No data yet
    </div>
  );

  let angle = -Math.PI / 2;
  const cx = size / 2, cy = size / 2, r = size / 2 - 8;

  const paths = slices.map(sl => {
    const val = n(sl.value);
    const sweep = (val / total) * 2 * Math.PI;
    const x1 = cx + r * Math.cos(angle);
    const y1 = cy + r * Math.sin(angle);
    angle += sweep;
    const x2 = cx + r * Math.cos(angle);
    const y2 = cy + r * Math.sin(angle);
    const large = sweep > Math.PI ? 1 : 0;
    return { d: `M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${large},1 ${x2},${y2} Z`, color: sl.color, label: sl.label, val, pct: ((val / total) * 100).toFixed(1) };
  });

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
      <svg width={size} height={size} style={{ flexShrink: 0 }}>
        {paths.map((p, i) => <path key={i} d={p.d} fill={p.color} stroke={C.white} strokeWidth="2"/>)}
        <circle cx={cx} cy={cy} r={r * 0.52} fill={C.white}/>
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {paths.map((p, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: p.color, flexShrink: 0 }}/>
            <div style={{ fontSize: 12, color: C.dark, fontWeight: 600 }}>{p.label}</div>
            <div style={{ fontSize: 12, color: C.muted }}>{p.pct}%</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── HORIZONTAL BAR ────────────────────────────────────────────────────────────
function HBar({ label, value, max, color = C.pink, suffix = "%" }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
        <span style={{ fontSize: 12, color: C.dark, fontWeight: 500 }}>{label}</span>
        <span style={{ fontSize: 12, color: C.pink, fontWeight: 700 }}>{value > 0 ? value + suffix : "—"}</span>
      </div>
      <div style={{ height: 7, background: C.border, borderRadius: 10, overflow: "hidden" }}>
        <div style={{ height: "100%", width: pct + "%", background: color, borderRadius: 10, transition: "width .4s ease" }}/>
      </div>
    </div>
  );
}

// ── FORM FIELD ────────────────────────────────────────────────────────────────
function Field({ label, hint, value, onChange, type = "number", placeholder = "0", half = false }) {
  return (
    <div style={{ flex: half ? "0 0 calc(50% - 6px)" : 1, minWidth: 100 }}>
      <div style={{ fontSize: 9, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>{label}</div>
      {hint && <div style={{ fontSize: 10, color: C.soft, marginBottom: 4, fontStyle: "italic" }}>{hint}</div>}
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width: "100%", border: `1px solid ${C.border}`, borderRadius: 9,
          padding: "8px 12px", fontSize: 13, outline: "none",
          background: C.white, color: C.dark, boxSizing: "border-box",
          fontFamily: "inherit",
        }}
        onFocus={e => e.target.style.borderColor = C.pb}
        onBlur={e => e.target.style.borderColor = C.border}
      />
    </div>
  );
}

function TextareaField({ label, value, onChange, rows = 3, placeholder = "" }) {
  return (
    <div>
      <div style={{ fontSize: 9, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>{label}</div>
      <textarea
        value={value}
        onChange={e => onChange(e.target.value)}
        rows={rows}
        placeholder={placeholder}
        style={{
          width: "100%", border: `1px solid ${C.border}`, borderRadius: 9,
          padding: "8px 12px", fontSize: 13, outline: "none",
          resize: "vertical", background: C.white, color: C.dark,
          boxSizing: "border-box", fontFamily: "inherit",
        }}
        onFocus={e => e.target.style.borderColor = C.pb}
        onBlur={e => e.target.style.borderColor = C.border}
      />
    </div>
  );
}

function GroupLabel({ children }) {
  return (
    <div style={{
      fontSize: 11, fontWeight: 700, color: C.pink,
      textTransform: "uppercase", letterSpacing: 1,
      marginBottom: 12, marginTop: 4,
      paddingBottom: 8, borderBottom: `1px solid ${C.border}`,
    }}>
      {children}
    </div>
  );
}

// ── ENTRY FORM MODAL ──────────────────────────────────────────────────────────
function ReportFormModal({ existing, onSave, onClose }) {
  const now = new Date();
  const [d, setD] = useState(existing || emptyReport(MONTHS[now.getMonth()], now.getFullYear()));

  const set = (k, v) => setD(p => ({ ...p, [k]: v }));

  const handleSave = () => {
    if (!d.month || !d.year) return;
    onSave({ ...d, id: d.id || Date.now() });
  };

  return (
    <div
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      style={{
        position: "fixed", inset: 0, background: "rgba(45,31,45,.55)",
        zIndex: 400, display: "flex", alignItems: "flex-start",
        justifyContent: "center", padding: "24px 16px", overflowY: "auto",
      }}
    >
      <div style={{
        background: C.white, borderRadius: 18, width: "100%", maxWidth: 680,
        margin: "auto", boxShadow: "0 12px 48px rgba(181,25,95,.15)",
        overflow: "hidden",
      }}>
        {/* Header */}
        <div style={{
          background: `linear-gradient(135deg, ${C.pink}, ${C.rose})`,
          padding: "20px 26px", display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800, color: C.white, letterSpacing: -0.3 }}>
              {existing ? "Edit Report" : "New Monthly Report"}
            </div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,.7)", marginTop: 2 }}>
              Enter your monthly analytics data below
            </div>
          </div>
          <button onClick={onClose} style={{
            background: "rgba(255,255,255,.2)", border: "none", borderRadius: 8,
            color: C.white, fontSize: 18, cursor: "pointer", width: 32, height: 32,
            display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700,
          }}>×</button>
        </div>

        <div style={{ padding: "24px 26px", display: "flex", flexDirection: "column", gap: 24 }}>

          {/* Month / Year */}
          <div>
            <GroupLabel>Report Period</GroupLabel>
            <div style={{ display: "flex", gap: 12 }}>
              <div style={{ flex: 2 }}>
                <div style={{ fontSize: 9, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>Month</div>
                <select
                  value={d.month}
                  onChange={e => set("month", e.target.value)}
                  style={{ width: "100%", border: `1px solid ${C.border}`, borderRadius: 9, padding: "8px 12px", fontSize: 13, outline: "none", background: C.white, fontFamily: "inherit", color: C.dark }}
                >
                  {MONTHS.map(m => <option key={m}>{m}</option>)}
                </select>
              </div>
              <div style={{ flex: 1 }}>
                <Field label="Year" type="number" value={d.year} onChange={v => set("year", v)} placeholder={String(now.getFullYear())}/>
              </div>
            </div>
          </div>

          {/* Instagram */}
          <div>
            <GroupLabel>Instagram</GroupLabel>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              <Field label="Reach"         value={d.ig_reach}          onChange={v => set("ig_reach", v)}/>
              <Field label="Impressions"   value={d.ig_impressions}    onChange={v => set("ig_impressions", v)}/>
              <Field label="Interactions"  value={d.ig_interactions}   onChange={v => set("ig_interactions", v)}/>
              <Field label="Saves"         value={d.ig_saves}          onChange={v => set("ig_saves", v)}/>
              <Field label="Story Views"   value={d.ig_story_views}    onChange={v => set("ig_story_views", v)}/>
              <Field label="Link Clicks"   value={d.ig_link_clicks}    onChange={v => set("ig_link_clicks", v)}/>
              <Field label="Net Followers" value={d.ig_net_followers}  onChange={v => set("ig_net_followers", v)} hint="Gained minus lost"/>
              <Field label="Total Followers" value={d.ig_total_followers} onChange={v => set("ig_total_followers", v)} hint="Current total"/>
            </div>
          </div>

          {/* TikTok */}
          <div>
            <GroupLabel>TikTok</GroupLabel>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              <Field label="Post Views"    value={d.tt_views}          onChange={v => set("tt_views", v)}/>
              <Field label="Likes"         value={d.tt_likes}          onChange={v => set("tt_likes", v)}/>
              <Field label="Comments"      value={d.tt_comments}       onChange={v => set("tt_comments", v)}/>
              <Field label="Shares"        value={d.tt_shares}         onChange={v => set("tt_shares", v)}/>
              <Field label="Saves"         value={d.tt_saves}          onChange={v => set("tt_saves", v)}/>
              <Field label="Net Followers" value={d.tt_net_followers}  onChange={v => set("tt_net_followers", v)} hint="Gained minus lost"/>
              <Field label="Total Followers" value={d.tt_total_followers} onChange={v => set("tt_total_followers", v)} hint="Current total"/>
            </div>
          </div>

          {/* Demographics */}
          <div>
            <GroupLabel>Audience Demographics</GroupLabel>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
              <Field label="Female (%)"   value={d.demo_female} onChange={v => set("demo_female", v)} placeholder="e.g. 68"/>
              <Field label="Male (%)"     value={d.demo_male}   onChange={v => set("demo_male", v)}   placeholder="e.g. 28"/>
              <Field label="Other (%)"    value={d.demo_other}  onChange={v => set("demo_other", v)}  placeholder="e.g. 4"/>
            </div>
            <div style={{ fontSize: 10, color: C.soft, marginBottom: 12 }}>Age breakdown (%)</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              <Field label="13–17" value={d.age_13_17}  onChange={v => set("age_13_17", v)}  placeholder="0"/>
              <Field label="18–24" value={d.age_18_24}  onChange={v => set("age_18_24", v)}  placeholder="0"/>
              <Field label="25–34" value={d.age_25_34}  onChange={v => set("age_25_34", v)}  placeholder="0"/>
              <Field label="35–44" value={d.age_35_44}  onChange={v => set("age_35_44", v)}  placeholder="0"/>
              <Field label="45+"   value={d.age_45plus} onChange={v => set("age_45plus", v)} placeholder="0"/>
            </div>
          </div>

          {/* Top Countries */}
          <div>
            <GroupLabel>Top Countries</GroupLabel>
            {[1,2,3].map(i => (
              <div key={i} style={{ display: "flex", gap: 12, marginBottom: 10 }}>
                <div style={{ flex: 3 }}>
                  <Field
                    label={`Country ${i}`}
                    type="text"
                    value={d[`country${i}`]}
                    onChange={v => set(`country${i}`, v)}
                    placeholder="e.g. United States"
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <Field
                    label="% of audience"
                    value={d[`country${i}_pct`]}
                    onChange={v => set(`country${i}_pct`, v)}
                    placeholder="0"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Qualitative */}
          <div>
            <GroupLabel>Highlights & Notes</GroupLabel>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <TextareaField
                label="Best Performing Post"
                value={d.best_post}
                onChange={v => set("best_post", v)}
                rows={2}
                placeholder="Describe the post that performed best this month and why..."
              />
              <TextareaField
                label="Monthly Notes"
                value={d.notes}
                onChange={v => set("notes", v)}
                rows={3}
                placeholder="Observations, context for spikes or drops, strategy notes..."
              />
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: "flex", gap: 10, paddingTop: 4 }}>
            <button onClick={handleSave} style={{
              background: C.pink, color: C.white, border: "none", borderRadius: 10,
              padding: "11px 24px", fontSize: 13, fontWeight: 700, cursor: "pointer",
              fontFamily: "inherit", flex: 1,
            }}>
              Save Report
            </button>
            <button onClick={onClose} style={{
              background: C.white, color: C.soft, border: `1px solid ${C.border}`,
              borderRadius: 10, padding: "11px 18px", fontSize: 13, fontWeight: 600,
              cursor: "pointer", fontFamily: "inherit",
            }}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── MAIN EXPORT ───────────────────────────────────────────────────────────────
export default function AnalyticsTab({ client, analytics, setAnalytics, isManager }) {
  const reports = (analytics?.[client.id] || []).slice().sort((a, b) => {
    const ai = MONTHS.indexOf(a.month) + (n(a.year) * 12);
    const bi = MONTHS.indexOf(b.month) + (n(b.year) * 12);
    return ai - bi;
  });

  const [showForm,    setShowForm]    = useState(false);
  const [editing,     setEditing]     = useState(null);
  const [selReport,   setSelReport]   = useState(null); // index into reports for detail view
  const [activeTab,   setActiveTab]   = useState("overview"); // overview | demographics | history

  const latest = reports[reports.length - 1] || null;
  const prev   = reports[reports.length - 2] || null;

  const saveReport = (rep) => {
    setAnalytics(prev => {
      const list = prev[client.id] || [];
      const idx  = list.findIndex(r => r.id === rep.id);
      const next = idx >= 0 ? list.map((r, i) => i === idx ? rep : r) : [...list, rep];
      return { ...prev, [client.id]: next };
    });
    setShowForm(false);
    setEditing(null);
  };

  const deleteReport = (id) => {
    if (!window.confirm("Delete this report?")) return;
    setAnalytics(prev => ({ ...prev, [client.id]: (prev[client.id] || []).filter(r => r.id !== id) }));
    setSelReport(null);
  };

  // ── Chart data helpers ──────────────────────────────────────────────────────
  const growthData = (field) => reports.map(r => ({
    label: MONTH_SHORT[MONTHS.indexOf(r.month)] + " '" + String(r.year).slice(2),
    value: n(r[field]),
  }));

  const igFollowerData   = growthData("ig_total_followers");
  const ttFollowerData   = growthData("tt_total_followers");
  const igReachData      = growthData("ig_reach");
  const igEngData        = growthData("ig_interactions");

  // ── Trend arrow ─────────────────────────────────────────────────────────────
  const trend = (curr, prev) => {
    if (!prev || n(prev) === 0) return null;
    const diff = n(curr) - n(prev);
    const pct  = ((diff / n(prev)) * 100).toFixed(1);
    const up   = diff >= 0;
    return (
      <span style={{ fontSize: 10, fontWeight: 700, color: up ? C.success : "#C0392B", marginLeft: 6 }}>
        {up ? "+" : ""}{pct}%
      </span>
    );
  };

  // ── No data state ───────────────────────────────────────────────────────────
  if (reports.length === 0) {
    return (
      <div style={{ padding: "0 0 40px" }}>
        {showForm && <ReportFormModal onSave={saveReport} onClose={() => setShowForm(false)}/>}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: C.dark, letterSpacing: -0.4 }}>Analytics</h2>
            <p style={{ margin: "4px 0 0", fontSize: 12, color: C.soft }}>{client.name}</p>
          </div>
          {isManager && (
            <button onClick={() => setShowForm(true)} style={{
              background: C.pink, color: C.white, border: "none", borderRadius: 10,
              padding: "10px 20px", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
            }}>
              Add First Report
            </button>
          )}
        </div>
        <Card style={{ textAlign: "center", padding: "60px 40px" }}>
          <div style={{ fontSize: 36, marginBottom: 12, opacity: 0.15 }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke={C.pink} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/>
            </svg>
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, color: C.dark, marginBottom: 6 }}>No reports yet</div>
          <div style={{ fontSize: 13, color: C.soft, maxWidth: 340, margin: "0 auto" }}>
            Add your first monthly report to start tracking growth and performance over time.
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div style={{ padding: "0 0 48px" }}>
      {showForm && (
        <ReportFormModal
          existing={editing}
          onSave={saveReport}
          onClose={() => { setShowForm(false); setEditing(null); }}
        />
      )}

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: C.dark, letterSpacing: -0.4 }}>Analytics</h2>
          <p style={{ margin: "4px 0 0", fontSize: 12, color: C.soft }}>
            {client.name} — {reports.length} report{reports.length !== 1 ? "s" : ""} tracked
          </p>
        </div>
        {isManager && (
          <button onClick={() => { setEditing(null); setShowForm(true); }} style={{
            background: C.pink, color: C.white, border: "none", borderRadius: 10,
            padding: "10px 20px", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
            boxShadow: "0 2px 12px rgba(181,25,95,.25)",
          }}>
            + Add Report
          </button>
        )}
      </div>

      {/* ── Tab switcher ───────────────────────────────────────────────────── */}
      <div style={{ display: "flex", gap: 4, marginBottom: 22, background: C.border + "60", borderRadius: 10, padding: 4, width: "fit-content" }}>
        {[["overview","Overview"],["demographics","Demographics"],["history","All Reports"]].map(([id, label]) => (
          <button key={id} onClick={() => setActiveTab(id)} style={{
            border: "none", borderRadius: 7, padding: "7px 18px", fontSize: 12, fontWeight: 600,
            cursor: "pointer", fontFamily: "inherit", transition: "all .15s",
            background: activeTab === id ? C.pink : "transparent",
            color: activeTab === id ? C.white : C.soft,
          }}>
            {label}
          </button>
        ))}
      </div>

      {/* ════════════════════════════════════════════════════════════════════ */}
      {/* OVERVIEW TAB                                                        */}
      {/* ════════════════════════════════════════════════════════════════════ */}
      {activeTab === "overview" && latest && (
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>

          {/* Current month label */}
          <div style={{ fontSize: 11, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: 1.2 }}>
            Latest — {latest.month} {latest.year}
          </div>

          {/* Headline stats */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 12 }}>
            <StatPill label="IG Reach"        value={fmt(latest.ig_reach)}         sub={prev ? trend(latest.ig_reach, prev.ig_reach) && `vs ${MONTH_SHORT[MONTHS.indexOf(prev.month)]}` : null}/>
            <StatPill label="IG Interactions" value={fmt(latest.ig_interactions)}  color={C.rose}/>
            <StatPill label="IG Saves"        value={fmt(latest.ig_saves)}         color={C.gold}/>
            <StatPill label="Engagement Rate" value={engRate(latest)}              color={C.success}/>
            <StatPill label="TT Views"        value={fmt(latest.tt_views)}         color="#2D1F2D"/>
            <StatPill label="TT Shares"       value={fmt(latest.tt_shares)}        color={C.soft}/>
            <StatPill label="IG Followers"    value={fmt(latest.ig_total_followers)} sub={latest.ig_net_followers ? (n(latest.ig_net_followers) >= 0 ? "+" : "") + fmt(latest.ig_net_followers) + " this month" : null}/>
            <StatPill label="TT Followers"    value={fmt(latest.tt_total_followers)} sub={latest.tt_net_followers ? (n(latest.tt_net_followers) >= 0 ? "+" : "") + fmt(latest.tt_net_followers) + " this month" : null}/>
          </div>

          {/* Charts row */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <Card>
              <SectionLabel>Instagram Follower Growth</SectionLabel>
              <LineChart data={igFollowerData} color={C.pink} height={130}/>
            </Card>
            <Card>
              <SectionLabel>TikTok Follower Growth</SectionLabel>
              <LineChart data={ttFollowerData} color={C.rose} height={130}/>
            </Card>
            <Card>
              <SectionLabel>Instagram Reach Over Time</SectionLabel>
              <LineChart data={igReachData} color={C.gold} height={130}/>
            </Card>
            <Card>
              <SectionLabel>Instagram Engagement Over Time</SectionLabel>
              <LineChart data={igEngData} color={C.success} height={130}/>
            </Card>
          </div>

          {/* Best post + notes */}
          {(latest.best_post || latest.notes) && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              {latest.best_post && (
                <Card>
                  <SectionLabel>Best Performing Post</SectionLabel>
                  <p style={{ margin: 0, fontSize: 13, color: C.dark, lineHeight: 1.6 }}>{latest.best_post}</p>
                </Card>
              )}
              {latest.notes && (
                <Card>
                  <SectionLabel>Monthly Notes</SectionLabel>
                  <p style={{ margin: 0, fontSize: 13, color: C.dark, lineHeight: 1.6 }}>{latest.notes}</p>
                </Card>
              )}
            </div>
          )}

          {/* Story views + link clicks */}
          {(latest.ig_story_views || latest.ig_link_clicks) && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <Card>
                <SectionLabel>Instagram Story Views</SectionLabel>
                <div style={{ fontSize: 28, fontWeight: 800, color: C.pink, letterSpacing: -0.5 }}>{fmt(latest.ig_story_views)}</div>
              </Card>
              <Card>
                <SectionLabel>Link Clicks</SectionLabel>
                <div style={{ fontSize: 28, fontWeight: 800, color: C.rose, letterSpacing: -0.5 }}>{fmt(latest.ig_link_clicks)}</div>
              </Card>
            </div>
          )}

          {/* Edit button */}
          {isManager && (
            <div>
              <button onClick={() => { setEditing(latest); setShowForm(true); }} style={{
                background: C.white, color: C.pink, border: `1px solid ${C.pb}`,
                borderRadius: 9, padding: "8px 18px", fontSize: 12, fontWeight: 700,
                cursor: "pointer", fontFamily: "inherit",
              }}>
                Edit This Report
              </button>
            </div>
          )}
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════ */}
      {/* DEMOGRAPHICS TAB                                                    */}
      {/* ════════════════════════════════════════════════════════════════════ */}
      {activeTab === "demographics" && latest && (
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: 1.2 }}>
            Based on — {latest.month} {latest.year}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>

            {/* Gender */}
            <Card>
              <SectionLabel>Gender Split</SectionLabel>
              <PieChart slices={[
                { label: "Female", value: latest.demo_female, color: C.pink },
                { label: "Male",   value: latest.demo_male,   color: C.rose },
                { label: "Other",  value: latest.demo_other,  color: C.gold },
              ]}/>
            </Card>

            {/* Top Countries */}
            <Card>
              <SectionLabel>Top Countries</SectionLabel>
              {[1,2,3].map(i => {
                const country = latest[`country${i}`];
                const pct     = n(latest[`country${i}_pct`]);
                if (!country) return null;
                return (
                  <HBar
                    key={i}
                    label={country}
                    value={pct}
                    max={100}
                    color={i === 1 ? C.pink : i === 2 ? C.rose : C.gold}
                  />
                );
              })}
              {!latest.country1 && (
                <div style={{ fontSize: 12, color: C.muted }}>No country data entered yet.</div>
              )}
            </Card>

            {/* Age breakdown */}
            <Card style={{ gridColumn: "1 / -1" }}>
              <SectionLabel>Age Breakdown</SectionLabel>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 40px" }}>
                {[
                  ["13–17", "age_13_17"],
                  ["18–24", "age_18_24"],
                  ["25–34", "age_25_34"],
                  ["35–44", "age_35_44"],
                  ["45+",   "age_45plus"],
                ].map(([label, key]) => (
                  <HBar
                    key={key}
                    label={label}
                    value={n(latest[key])}
                    max={100}
                    color={C.pink}
                  />
                ))}
              </div>
            </Card>
          </div>

          {/* Demographics over time */}
          {reports.length >= 2 && (
            <Card>
              <SectionLabel>Female Audience % Over Time</SectionLabel>
              <LineChart
                data={growthData("demo_female").map(d => ({ ...d, value: d.value }))}
                color={C.pink}
                height={120}
              />
            </Card>
          )}
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════ */}
      {/* HISTORY TAB                                                         */}
      {/* ════════════════════════════════════════════════════════════════════ */}
      {activeTab === "history" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[...reports].reverse().map((r, i) => (
            <Card key={r.id} pad="0" style={{ overflow: "hidden" }}>
              {/* Row header */}
              <div
                onClick={() => setSelReport(selReport === r.id ? null : r.id)}
                style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "16px 22px", cursor: "pointer",
                  background: selReport === r.id ? C.pl : C.white,
                  borderBottom: selReport === r.id ? `1px solid ${C.pb}40` : "none",
                  transition: "background .15s",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <div style={{
                    minWidth: 48, textAlign: "center", background: C.pink,
                    borderRadius: 10, padding: "6px 8px",
                  }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: C.white, lineHeight: 1 }}>
                      {MONTH_SHORT[MONTHS.indexOf(r.month)]}
                    </div>
                    <div style={{ fontSize: 9, color: "rgba(255,255,255,.7)", marginTop: 1 }}>{r.year}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: C.dark }}>{r.month} {r.year}</div>
                    <div style={{ fontSize: 11, color: C.soft, marginTop: 2 }}>
                      IG Reach: {fmt(r.ig_reach)} &nbsp;·&nbsp; TT Views: {fmt(r.tt_views)} &nbsp;·&nbsp; Engagement: {engRate(r)}
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  {isManager && (
                    <>
                      <button onClick={e => { e.stopPropagation(); setEditing(r); setShowForm(true); }} style={{
                        background: C.white, border: `1px solid ${C.border}`, borderRadius: 7,
                        padding: "5px 12px", fontSize: 11, fontWeight: 600, color: C.soft,
                        cursor: "pointer", fontFamily: "inherit",
                      }}>Edit</button>
                      <button onClick={e => { e.stopPropagation(); deleteReport(r.id); }} style={{
                        background: C.white, border: "1px solid #fecaca", borderRadius: 7,
                        padding: "5px 12px", fontSize: 11, fontWeight: 600, color: "#C0392B",
                        cursor: "pointer", fontFamily: "inherit",
                      }}>Delete</button>
                    </>
                  )}
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={C.muted} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                    style={{ transform: selReport === r.id ? "rotate(180deg)" : "none", transition: "transform .2s" }}>
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </div>
              </div>

              {/* Expanded detail */}
              {selReport === r.id && (
                <div style={{ padding: "18px 22px", display: "flex", flexDirection: "column", gap: 18 }}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>

                    {/* IG */}
                    <div>
                      <div style={{ fontSize: 10, fontWeight: 700, color: C.pink, textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>Instagram</div>
                      {[
                        ["Reach",         r.ig_reach],
                        ["Impressions",   r.ig_impressions],
                        ["Interactions",  r.ig_interactions],
                        ["Saves",         r.ig_saves],
                        ["Story Views",   r.ig_story_views],
                        ["Link Clicks",   r.ig_link_clicks],
                        ["Net Followers", r.ig_net_followers],
                        ["Total Followers", r.ig_total_followers],
                        ["Engagement Rate", engRate(r)],
                      ].map(([label, val]) => (
                        <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: `1px solid ${C.border}` }}>
                          <span style={{ fontSize: 12, color: C.soft }}>{label}</span>
                          <span style={{ fontSize: 12, fontWeight: 700, color: C.dark }}>{typeof val === "string" && val.includes("%") ? val : fmt(val)}</span>
                        </div>
                      ))}
                    </div>

                    {/* TT */}
                    <div>
                      <div style={{ fontSize: 10, fontWeight: 700, color: C.rose, textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>TikTok</div>
                      {[
                        ["Post Views",    r.tt_views],
                        ["Likes",         r.tt_likes],
                        ["Comments",      r.tt_comments],
                        ["Shares",        r.tt_shares],
                        ["Saves",         r.tt_saves],
                        ["Net Followers", r.tt_net_followers],
                        ["Total Followers", r.tt_total_followers],
                      ].map(([label, val]) => (
                        <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: `1px solid ${C.border}` }}>
                          <span style={{ fontSize: 12, color: C.soft }}>{label}</span>
                          <span style={{ fontSize: 12, fontWeight: 700, color: C.dark }}>{fmt(val)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Demographics */}
                  <div>
                    <div style={{ fontSize: 10, fontWeight: 700, color: C.gold, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>Demographics</div>
                    <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
                      <div style={{ fontSize: 12, color: C.soft }}>Female: <strong style={{ color: C.dark }}>{r.demo_female ? r.demo_female + "%" : "—"}</strong></div>
                      <div style={{ fontSize: 12, color: C.soft }}>Male: <strong style={{ color: C.dark }}>{r.demo_male ? r.demo_male + "%" : "—"}</strong></div>
                      <div style={{ fontSize: 12, color: C.soft }}>Other: <strong style={{ color: C.dark }}>{r.demo_other ? r.demo_other + "%" : "—"}</strong></div>
                      {r.country1 && <div style={{ fontSize: 12, color: C.soft }}>Top Country: <strong style={{ color: C.dark }}>{r.country1} {r.country1_pct ? "(" + r.country1_pct + "%)" : ""}</strong></div>}
                    </div>
                  </div>

                  {/* Notes */}
                  {(r.best_post || r.notes) && (
                    <div style={{ display: "grid", gridTemplateColumns: r.best_post && r.notes ? "1fr 1fr" : "1fr", gap: 16 }}>
                      {r.best_post && (
                        <div>
                          <div style={{ fontSize: 10, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Best Post</div>
                          <p style={{ margin: 0, fontSize: 12, color: C.dark, lineHeight: 1.6 }}>{r.best_post}</p>
                        </div>
                      )}
                      {r.notes && (
                        <div>
                          <div style={{ fontSize: 10, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Notes</div>
                          <p style={{ margin: 0, fontSize: 12, color: C.dark, lineHeight: 1.6 }}>{r.notes}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
