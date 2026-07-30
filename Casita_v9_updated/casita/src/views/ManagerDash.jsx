// ── ManagerDash.jsx — Casita v9 Redesign ─────────────────────────────────────
// Full manager dashboard with sidebar navigation, panels, and original brand colors.

import { useState } from "react";
import { JOURNEY_STEPS, PRIORITY_C } from "../data/constants";
import { fmt, daysUntil } from "../data/helpers";
import { ManageEventsModal, ManageDatesModal, AddClientModal } from "../modals";
import { ClientAvatar } from "../ui";
import SponsorTracker from "./SponsorTracker";

// ── Brand Tokens (Original Casita Palette) ────────────────────────────────────
const pink   = "#B5195F";
const rose   = "#8E1048";
const gold   = "#C9A96E";
const pl     = "#FFF0F5";   // pink light bg
const pb     = "#F9A8C9";   // pink border
const bg     = "#F7F5F7";   // page background
const white  = "#FFFFFF";
const border = "#F0ECF0";
const softBg = "#FAF8FA";
const muted  = "#A89AA8";
const dark   = "#2D1F2D";
const text   = "#3D2E3A";
const textSoft = "#6B5D6A";

// Status colors — kept to three meaningful tones
const danger  = "#C0392B";
const dangerBg= "#FDEDEC";
const warn    = "#B45309";
const warnBg  = "#FEF3E2";
const success = "#1A7A4A";
const successBg="#E8F5EE";

const shadow   = "0 1px 6px rgba(181,25,95,.06), 0 2px 16px rgba(181,25,95,.04)";
const shadowHv = "0 4px 20px rgba(181,25,95,.11), 0 1px 6px rgba(181,25,95,.06)";

// ── Primitives ────────────────────────────────────────────────────────────────
function Card({ children, style = {}, onClick, hover = false, pad = "20px 22px" }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => hover && setHov(true)}
      onMouseLeave={() => hover && setHov(false)}
      style={{
        background: white, borderRadius: 14, border: `1px solid ${border}`,
        boxShadow: hov ? shadowHv : shadow,
        transform: hov ? "translateY(-1px)" : "none",
        transition: "all .18s ease",
        cursor: onClick ? "pointer" : "default",
        padding: pad, ...style,
      }}
    >
      {children}
    </div>
  );
}

function SectionLabel({ children, style = {} }) {
  return (
    <div style={{
      fontSize: 10, fontWeight: 700, color: muted,
      textTransform: "uppercase", letterSpacing: 1.3,
      marginBottom: 14, ...style,
    }}>
      {children}
    </div>
  );
}

function Badge({ children, color = pink }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center",
      background: color + "16", color,
      border: `1px solid ${color}28`,
      borderRadius: 20, padding: "2px 9px",
      fontSize: 10, fontWeight: 700, whiteSpace: "nowrap",
    }}>
      {children}
    </span>
  );
}

function Btn({ children, onClick, variant = "ghost", style = {}, disabled = false }) {
  const [hov, setHov] = useState(false);
  const base = {
    border: "none", cursor: disabled ? "not-allowed" : "pointer",
    borderRadius: 9, fontWeight: 600, fontSize: 12,
    display: "inline-flex", alignItems: "center", gap: 6,
    transition: "all .15s", opacity: disabled ? .5 : 1,
    fontFamily: "inherit", ...style,
  };
  const v = {
    primary: { background: hov ? rose : pink, color: white, padding: "8px 16px", boxShadow: hov ? shadowHv : shadow },
    ghost:   { background: hov ? pl : white, color: hov ? pink : textSoft, padding: "7px 13px", border: `1px solid ${hov ? pb : border}` },
    soft:    { background: hov ? pb + "40" : pl, color: pink, padding: "7px 13px", border: `1px solid ${pb}` },
  };
  return (
    <button onClick={!disabled ? onClick : undefined}
      onMouseEnter={() => !disabled && setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{ ...base, ...v[variant] }}>
      {children}
    </button>
  );
}

// ── SVG Icons ─────────────────────────────────────────────────────────────────
const Ic = {
  dashboard: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>,
  clients:   <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  calendar:  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  tasks:     <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>,
  sponsors:  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>,
  reports:   <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/></svg>,
  vault:     <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/><circle cx="12" cy="16" r="1"/></svg>,
  profile:   <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  plus:      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  arrow:     <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>,
  eye:       <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
  eyeOff:    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>,
  edit:      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  alert:     <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>,
};

// ── Progress Ring ─────────────────────────────────────────────────────────────
function Ring({ pct, size = 36, stroke = 3, color = pink }) {
  const r = (size - stroke * 2) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)", flexShrink: 0 }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={border} strokeWidth={stroke}/>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={`${c*(pct/100)} ${c}`} strokeLinecap="round"/>
    </svg>
  );
}

// ── Panel Header ──────────────────────────────────────────────────────────────
function PanelHeader({ title, sub, action }) {
  return (
    <div style={{ display:"flex", alignItems:"flex-end", justifyContent:"space-between", marginBottom: 24 }}>
      <div>
        <h2 style={{ margin:0, fontSize: 20, fontWeight: 800, color: dark, letterSpacing: -.4 }}>{title}</h2>
        {sub && <p style={{ margin:"4px 0 0", fontSize: 12, color: textSoft }}>{sub}</p>}
      </div>
      {action}
    </div>
  );
}

// ── Sidebar Nav Item ──────────────────────────────────────────────────────────
function NavItem({ id, icon, label, active, onClick, badge }) {
  const [hov, setHov] = useState(false);
  const isActive = active === id;
  return (
    <button
      onClick={() => onClick(id)}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        width: "100%", display: "flex", alignItems: "center", gap: 10,
        padding: "9px 12px", border: "none", cursor: "pointer", borderRadius: 9,
        background: isActive ? pl : hov ? "#FDF5F9" : "transparent",
        color: isActive ? pink : hov ? rose : textSoft,
        transition: "all .14s", textAlign: "left", position: "relative",
        fontFamily: "inherit",
      }}
    >
      <span style={{ display:"flex", alignItems:"center", justifyContent:"center", width:18, flexShrink:0, color: isActive ? pink : "inherit" }}>
        {icon}
      </span>
      <span style={{ fontSize: 13, fontWeight: isActive ? 700 : 400 }}>{label}</span>
      {badge > 0 && (
        <span style={{
          marginLeft: "auto", background: pink, color: white,
          borderRadius: 20, fontSize: 9, fontWeight: 700,
          padding: "1px 6px", minWidth: 16, textAlign: "center",
        }}>{badge}</span>
      )}
      {isActive && (
        <div style={{
          position: "absolute", right: 0, top: "50%", transform: "translateY(-50%)",
          width: 3, height: 18, background: pink, borderRadius: "3px 0 0 3px",
        }}/>
      )}
    </button>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PANEL: Dashboard Home
// ═══════════════════════════════════════════════════════════════════════════════
function DashboardPanel({ roleClients, todos, events, pipeline, confirmed, posts, journeys, onAddClient, onNav }) {
  const now   = new Date();
  const hour  = now.getHours();
  const greeting = hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";
  const dateStr  = now.toLocaleDateString("en-US", { weekday:"long", month:"long", day:"numeric", year:"numeric" });

  const allTodos  = Object.entries(todos||{}).flatMap(([cid,list])=>(list||[]).map(t=>({...t,clientId:cid})));
  const openTodos = allTodos.filter(t=>t.status!=="Complete");
  const urgTodos  = openTodos.filter(t=>t.priority==="Urgent"||t.priority==="High");
  const todayStr  = now.toISOString().slice(0,10);
  const scheduledCalls = roleClients.filter(c => journeys?.[c.id]?.callDate && !journeys?.[c.id]?.strategy).map(c => ({
      id: "call_" + c.id,
      name: "Strategy Call — " + c.name,
      date: journeys[c.id].callDate,
      clientId: c.id,
      isCall: true,
    }));
  const today = new Date().toISOString().slice(0, 10);
  const upcomingEvt = [...(events || []), ...scheduledCalls].filter(e => e.date >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 6);
  
  const pipeTotal = (pipeline||[]).reduce((s,p)=>s+(parseFloat(p.targetAmount)||0),0);
  const confTotal = (confirmed||[]).reduce((s,c)=>s+(parseFloat(c.amount)||0),0);

  const allPosts  = Object.values(posts||{}).flat().filter(p=>!p.sourceType);
  const scheduled = allPosts.filter(p=>p.status==="Scheduled").length;
  const drafts    = allPosts.filter(p=>p.status==="Drafted").length;
  const inReview  = allPosts.filter(p=>p.status==="In Review").length;
  const needsRev  = allPosts.filter(p=>p.status==="Needs Revision").length;

  const journeyPct = cid => {
    const j = journeys?.[cid]||{};
    return Math.round((JOURNEY_STEPS.filter(s=>j[s.id]).length/JOURNEY_STEPS.length)*100);
  };

  const MNTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  return (
    <div>
      {/* Greeting Header */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:26 }}>
        <div>
          <div style={{ fontSize:24, fontWeight:800, color:dark, letterSpacing:-.5 }}>{greeting}, Cindy</div>
          <div style={{ fontSize:12, color:muted, marginTop:4 }}>{dateStr}</div>
        </div>
        <Btn variant="primary" onClick={onAddClient}>{Ic.plus} Add New Client</Btn>
      </div>

      {/* Stats Row — 4 cards */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:20 }}>

        {/* Active Clients */}
        <Card pad="18px 20px">
          <SectionLabel>Active Clients</SectionLabel>
          <div style={{ display:"flex", alignItems:"flex-end", justifyContent:"space-between" }}>
            <div style={{ fontSize:32, fontWeight:800, color:dark, letterSpacing:-1 }}>{roleClients.length}</div>
            <div style={{ color:pink, opacity:.5 }}>{Ic.clients}</div>
          </div>
          <div style={{ fontSize:11, color:textSoft, marginTop:6 }}>Across all service types</div>
        </Card>

        {/* Open Tasks — clickable */}
        <Card pad="18px 20px" hover onClick={() => onNav("tasks")} style={{ cursor:"pointer" }}>
          <SectionLabel>Open Tasks</SectionLabel>
          <div style={{ display:"flex", alignItems:"flex-end", justifyContent:"space-between" }}>
            <div style={{ fontSize:32, fontWeight:800, color: urgTodos.length > 0 ? danger : dark, letterSpacing:-1 }}>
              {openTodos.length}
            </div>
            <div style={{ color: urgTodos.length > 0 ? danger : pink, opacity:.6 }}>{Ic.tasks}</div>
          </div>
          <div style={{ fontSize:11, color: urgTodos.length > 0 ? danger : textSoft, marginTop:6, fontWeight: urgTodos.length > 0 ? 600 : 400 }}>
            {urgTodos.length > 0 ? `${urgTodos.length} require immediate attention` : "No urgent items"}
          </div>
        </Card>

        {/* Confirmed Revenue */}
        <Card pad="18px 20px">
          <SectionLabel>Confirmed Revenue</SectionLabel>
          <div style={{ display:"flex", alignItems:"flex-end", justifyContent:"space-between" }}>
            <div style={{ fontSize:26, fontWeight:800, color:pink, letterSpacing:-1 }}>${confTotal.toLocaleString()}</div>
            <div style={{ color:gold, opacity:.7 }}>{Ic.sponsors}</div>
          </div>
          <div style={{ fontSize:11, color:textSoft, marginTop:6 }}>${pipeTotal.toLocaleString()} in pipeline</div>
        </Card>

        {/* Content Status */}
        <Card pad="18px 20px">
          <SectionLabel>Content This Month</SectionLabel>
          <div style={{ fontSize:32, fontWeight:800, color:dark, letterSpacing:-1 }}>{allPosts.length}</div>
          <div style={{ fontSize:11, color:textSoft, marginTop:6 }}>{scheduled} scheduled · {drafts} drafts</div>
        </Card>
      </div>

      {/* Sponsorship Summary Strip */}
      <Card pad="18px 24px" style={{ marginBottom:20, borderLeft:`3px solid ${gold}` }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <div style={{ display:"flex", alignItems:"center", gap:36 }}>
            <div>
              <div style={{ fontSize:10, fontWeight:700, color:muted, textTransform:"uppercase", letterSpacing:1.2, marginBottom:4 }}>Sponsorship Pipeline</div>
              <div style={{ fontSize:22, fontWeight:800, color:dark, letterSpacing:-.5 }}>${pipeTotal.toLocaleString()}</div>
            </div>
            <div style={{ width:1, height:36, background:border }}/>
            <div>
              <div style={{ fontSize:10, fontWeight:700, color:muted, textTransform:"uppercase", letterSpacing:1.2, marginBottom:4 }}>Confirmed</div>
              <div style={{ fontSize:22, fontWeight:800, color:pink, letterSpacing:-.5 }}>${confTotal.toLocaleString()}</div>
            </div>
            <div style={{ width:1, height:36, background:border }}/>
            <div>
              <div style={{ fontSize:10, fontWeight:700, color:muted, textTransform:"uppercase", letterSpacing:1.2, marginBottom:4 }}>Conversion Rate</div>
              <div style={{ fontSize:22, fontWeight:800, color:dark, letterSpacing:-.5 }}>
                {pipeTotal > 0 ? Math.round((confTotal/pipeTotal)*100) : 0}%
              </div>
            </div>
          </div>
          <Btn variant="ghost" onClick={() => onNav("sponsorships")}> View Details {Ic.arrow}</Btn>
        </div>
      </Card>

      {/* Content Status Row */}
      <Card pad="18px 22px" style={{ marginBottom:20 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
          <SectionLabel style={{ marginBottom:0 }}>Content Status Summary</SectionLabel>
          <Btn variant="ghost" onClick={() => onNav("clients")} style={{ fontSize:11 }}>View Clients {Ic.arrow}</Btn>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:10 }}>
          {[
            { label:"Scheduled",    count:scheduled, color:success, bg:successBg },
            { label:"In Draft",     count:drafts,    color:"#1A5F8A", bg:"#E8F4FC" },
            { label:"In Review",    count:inReview,  color:warn,    bg:warnBg },
            { label:"Needs Revision",count:needsRev, color:danger,  bg:dangerBg },
          ].map(s => (
            <div key={s.label} style={{ textAlign:"center", background:s.bg, borderRadius:10, padding:"12px 8px" }}>
              <div style={{ fontSize:22, fontWeight:800, color:s.color, letterSpacing:-.5 }}>{s.count}</div>
              <div style={{ fontSize:10, color:s.color, fontWeight:600, marginTop:3 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* Main Grid */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 320px", gap:18 }}>

        {/* Left — Priority Tasks */}
        <Card pad="20px 22px">
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:6 }}>
            <SectionLabel style={{ marginBottom:0 }}>Priority Tasks</SectionLabel>
            <div style={{ display:"flex", gap:8, alignItems:"center" }}>
              {urgTodos.length > 0 && <Badge color={danger}>{urgTodos.length} Urgent</Badge>}
              <Btn variant="ghost" onClick={() => onNav("tasks")} style={{ fontSize:11 }}>All Tasks {Ic.arrow}</Btn>
            </div>
          </div>
          <p style={{ margin:"0 0 14px", fontSize:11, color:muted, lineHeight:1.5 }}>
            These tasks are pulled from individual client pages. To add or update a task, open a client and go to their Tasks tab.
          </p>
          {urgTodos.length === 0 ? (
            <div style={{ textAlign:"center", padding:"20px 0", color:muted, fontSize:13 }}>
              No priority tasks at this time
            </div>
          ) : urgTodos.slice(0,6).map((t,i) => {
            const cl = roleClients?.find(c=>c.id===t.clientId);
            const pc = PRIORITY_C[t.priority]||muted;
            return (
              <div key={t.id||i} style={{
                display:"flex", alignItems:"center", gap:12, padding:"10px 0",
                borderBottom: i < Math.min(urgTodos.length,6)-1 ? `1px solid ${border}` : "none",
              }}>
                <div style={{ width:8, height:8, borderRadius:"50%", background:pc, flexShrink:0 }}/>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:13, fontWeight:600, color:dark, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{t.task}</div>
                  <div style={{ fontSize:11, color:muted, marginTop:2 }}>{cl?.name}{t.dueDate ? " · Due " + fmt(t.dueDate) : ""}</div>
                </div>
                <Badge color={pc}>{t.priority}</Badge>
              </div>
            );
          })}
        </Card>

        {/* Right — Upcoming Events + Client Health combined */}
        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>

          {/* Upcoming Events — single card */}
          <Card pad="18px 20px">
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
              <SectionLabel style={{ marginBottom:0 }}>Upcoming Events</SectionLabel>
              <Btn variant="ghost" onClick={() => onNav("calendar")} style={{ fontSize:11 }}>Calendar {Ic.arrow}</Btn>
            </div>
            {upcomingEvt.length === 0 ? (
              <div style={{ textAlign:"center", padding:"16px 0", color:muted, fontSize:12 }}>No upcoming events</div>
            ) : upcomingEvt.map((ev,i) => {
              const cl   = roleClients?.find(c=>c.id===ev.clientId);
              const days = daysUntil(ev.date);
              const d    = new Date(ev.date+"T12:00:00");
              return (
                <div key={ev.id||i} style={{
                  display:"flex", alignItems:"center", gap:12, padding:"9px 0",
                  borderBottom: i < upcomingEvt.length-1 ? `1px solid ${border}` : "none",
                }}>
                  <div style={{
                    minWidth:40, textAlign:"center", background:pl,
                    borderRadius:9, padding:"5px 6px", flexShrink:0,
                    border:`1px solid ${pb}30`,
                  }}>
                    <div style={{ fontSize:16, fontWeight:800, color:pink, lineHeight:1 }}>{d.getDate()}</div>
                    <div style={{ fontSize:8, color:rose, textTransform:"uppercase", letterSpacing:.5, marginTop:1 }}>{MNTHS[d.getMonth()]}</div>
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:12, fontWeight:600, color:dark, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{ev.name}</div>
                    <div style={{ fontSize:10, color:muted }}>{cl?.name||"General"}</div>
                  </div>
                  <div style={{ fontSize:10, fontWeight:700, flexShrink:0, color: days<=3 ? danger : days<=7 ? warn : muted }}>
                    {days===0 ? "Today" : days===1 ? "Tomorrow" : `${days}d`}
                  </div>
                </div>
              );
            })}
          </Card>

          {/* Client Health */}
          <Card pad="18px 20px">
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
              <SectionLabel style={{ marginBottom:0 }}>Client Health</SectionLabel>
              <Btn variant="ghost" onClick={() => onNav("clients")} style={{ fontSize:11 }}>All Clients {Ic.arrow}</Btn>
            </div>
            {roleClients.slice(0,5).map((c,i) => {
              const pct  = journeyPct(c.id);
              const open = (todos?.[c.id]||[]).filter(t=>t.status!=="Complete").length;
              return (
                <div key={c.id} style={{
                  display:"flex", alignItems:"center", gap:10, padding:"8px 0",
                  borderBottom: i < Math.min(roleClients.length,5)-1 ? `1px solid ${border}` : "none",
                }}>
                  <ClientAvatar client={c} size={30}/>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:12, fontWeight:600, color:dark, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{c.name}</div>
                    <div style={{ fontSize:10, color: open>3 ? danger : muted }}>{open} open task{open!==1?"s":""}</div>
                  </div>
                  <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                    <span style={{ fontSize:10, fontWeight:700, color: pct<50 ? warn : success }}>{pct}%</span>
                    <Ring pct={pct} size={26} stroke={2.5} color={pct<50 ? warn : pink}/>
                  </div>
                </div>
              );
            })}
          </Card>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PANEL: Clients
// ═══════════════════════════════════════════════════════════════════════════════
function ClientsPanel({ roleClients, todos, posts, journeys, onSelect, onAddClient }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const journeyPct = cid => {
    const j = journeys?.[cid]||{};
    return Math.round((JOURNEY_STEPS.filter(s=>j[s.id]).length/JOURNEY_STEPS.length)*100);
  };

  const filtered = roleClients.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) &&
    (filter==="all" || c.clientType===filter)
  );

  const TYPE_LABELS = { social:"Social Media", sponsorship:"Sponsorship", strategy_session:"Strategy Session", own:"Own Brand", other:"Other" };

  return (
    <div>
      <PanelHeader
        title="Client Directory"
        sub={`${roleClients.length} active accounts managed by Casa Creative Agency`}
        action={<Btn variant="primary" onClick={onAddClient}>{Ic.plus} Add Client</Btn>}
      />
      <div style={{ display:"flex", gap:8, marginBottom:20, flexWrap:"wrap" }}>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search clients..."
          style={{ flex:1, minWidth:160, border:`1px solid ${border}`, borderRadius:9, padding:"8px 13px", fontSize:12, color:dark, outline:"none", background:white, fontFamily:"inherit" }}
        />
        {["all","social","sponsorship","strategy_session","own"].map(f => (
          <button key={f} onClick={()=>setFilter(f)} style={{
            border: filter===f ? `1px solid ${pink}` : `1px solid ${border}`,
            background: filter===f ? pl : white,
            color: filter===f ? pink : muted,
            borderRadius:8, padding:"7px 13px", fontSize:11, fontWeight:600,
            cursor:"pointer", whiteSpace:"nowrap", transition:"all .14s", fontFamily:"inherit",
          }}>
            {f==="all" ? "All" : TYPE_LABELS[f]||f}
          </button>
        ))}
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))", gap:14 }}>
        {filtered.map(c => {
          const pct  = journeyPct(c.id);
          const open = (todos?.[c.id]||[]).filter(t=>t.status!=="Complete").length;
          const pstCount = (posts?.[c.id]||[]).filter(p=>!p.sourceType).length;
          return (
            <Card key={c.id} hover onClick={()=>onSelect(c)} pad="18px 20px">
              <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:12 }}>
                <ClientAvatar client={c} size={40}/>
                <Ring pct={pct} size={36} stroke={3}/>
              </div>
              <div style={{ fontSize:14, fontWeight:700, color:dark, marginBottom:2 }}>{c.name}</div>
              <div style={{ fontSize:11, color:muted, marginBottom:10, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                {c.handle||c.scopeOfWork||TYPE_LABELS[c.clientType]||c.clientType}
              </div>
<button
  onClick={e => { e.stopPropagation(); onSelect(c); }}
  style={{
    width:"100%", marginBottom:12,
    background: pl, border:`1px solid ${pb}`,
    borderRadius:8, padding:"7px 0",
    fontSize:11, fontWeight:700, color:pink,
    cursor:"pointer", fontFamily:"inherit",
    transition:"all .15s",
  }}
  onMouseEnter={e => e.currentTarget.style.background = pb + "50"}
  onMouseLeave={e => e.currentTarget.style.background = pl}
>
  Manage Client →
</button>
              <div style={{ display:"flex", gap:5, flexWrap:"wrap", marginBottom:12 }}>
                <Badge color={pink}>{TYPE_LABELS[c.clientType]||c.clientType}</Badge>
                {open > 0 && <Badge color={open > 3 ? danger : warn}>{open} Task{open!==1?"s":""}</Badge>}
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", paddingTop:10, borderTop:`1px solid ${border}`, gap:4 }}>
                {[{ val:pstCount, lbl:"Posts" },{ val:open, lbl:"Tasks", c:open>0?danger:dark },{ val:`${pct}%`, lbl:"Journey", c:pink }].map(s => (
                  <div key={s.lbl} style={{ textAlign:"center" }}>
                    <div style={{ fontSize:14, fontWeight:700, color:s.c||dark }}>{s.val}</div>
                    <div style={{ fontSize:9, color:muted, textTransform:"uppercase", letterSpacing:.5 }}>{s.lbl}</div>
                  </div>
                ))}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PANEL: Tasks
// ═══════════════════════════════════════════════════════════════════════════════
function TasksPanel({ roleClients, todos }) {
  const [filter, setFilter] = useState("open");
  const allTodos = Object.entries(todos||{})
    .flatMap(([cid,list])=>(list||[]).map(t=>({...t,clientId:cid})))
    .sort((a,b)=>{ const po={Urgent:0,High:1,Normal:2,Low:3}; return (po[a.priority]||2)-(po[b.priority]||2); });

  const filtered = allTodos.filter(t=>
    filter==="open"    ? t.status!=="Complete" :
    filter==="urgent"  ? (t.priority==="Urgent"||t.priority==="High") :
    filter==="complete"? t.status==="Complete" : true
  );

  const openCount   = allTodos.filter(t=>t.status!=="Complete").length;
  const urgCount    = allTodos.filter(t=>(t.priority==="Urgent"||t.priority==="High")&&t.status!=="Complete").length;
  const doneCount   = allTodos.filter(t=>t.status==="Complete").length;

  return (
    <div>
      <PanelHeader
        title="Task Management"
        sub="Tasks are created and managed per client. Priority items surface on the main dashboard."
      />
      <div style={{ display:"flex", gap:8, marginBottom:18 }}>
        {[
          { val:"open",    label:`Open (${openCount})` },
          { val:"urgent",  label:`Priority (${urgCount})` },
          { val:"complete",label:`Completed (${doneCount})` },
          { val:"all",     label:`All (${allTodos.length})` },
        ].map(f => (
          <button key={f.val} onClick={()=>setFilter(f.val)} style={{
            border: filter===f.val ? `1px solid ${pink}` : `1px solid ${border}`,
            background: filter===f.val ? pl : white,
            color: filter===f.val ? pink : muted,
            borderRadius:8, padding:"7px 14px", fontSize:11, fontWeight:600,
            cursor:"pointer", transition:"all .14s", fontFamily:"inherit",
          }}>{f.label}</button>
        ))}
      </div>
      <Card pad="0">
        {filtered.length === 0 ? (
          <div style={{ padding:"40px", textAlign:"center", color:muted, fontSize:13 }}>No tasks found for this filter</div>
        ) : filtered.map((t,i) => {
          const cl   = roleClients?.find(c=>c.id===t.clientId);
          const pc   = PRIORITY_C[t.priority]||muted;
          const done = t.status==="Complete";
          return (
            <div key={t.id||i} style={{
              display:"flex", alignItems:"center", gap:14, padding:"13px 20px",
              borderBottom: i<filtered.length-1 ? `1px solid ${border}` : "none",
              opacity: done ? .55 : 1, background: done ? softBg : white,
            }}>
              <div style={{ width:8, height:8, borderRadius:"50%", background:pc, flexShrink:0 }}/>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:13, fontWeight:600, color:dark, textDecoration:done?"line-through":"none", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                  {t.task}
                </div>
                <div style={{ fontSize:11, color:muted, marginTop:2 }}>
                  {cl?.name||"—"}{t.dueDate ? " · Due " + fmt(t.dueDate) : ""}{t.assignedTo ? " · " + t.assignedTo : ""}
                </div>
              </div>
              <div style={{ display:"flex", gap:6, flexShrink:0 }}>
                <Badge color={pc}>{t.priority}</Badge>
                <Badge color={muted}>{t.status}</Badge>
              </div>
            </div>
          );
        })}
      </Card>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PANEL: Sponsorships
// ═══════════════════════════════════════════════════════════════════════════════
// ── PANEL: Sponsor Logins ─────────────────────────────────────────────────────
// Cindy creates/edits/deletes dynamic sponsor-only logins here.
// Each login gets a unique id, a password, and is tied to one client.
// On login, App.jsx matches the password against this list and routes
// the user to SponsorTracker filtered to that client.

function SponsorLoginsPanel({ sponsorLogins, setSponsorLogins, clients }) {
  const [editing, setEditing] = useState(null); // null | "new" | loginId
  const [form, setForm] = useState({ label:"", password:"", clientId:"" });
  const [showPw, setShowPw] = useState({});
  const [err, setErr] = useState("");

  function openNew() {
    setForm({ label:"", password:"", clientId:"" });
    setErr("");
    setEditing("new");
  }

  function openEdit(l) {
    setForm({ label: l.label, password: l.password, clientId: l.clientId });
    setErr("");
    setEditing(l.id);
  }

  function save() {
    if (!form.label.trim()) return setErr("Name is required.");
    if (!form.password.trim()) return setErr("Password is required.");
    if (form.password.length < 6) return setErr("Password must be at least 6 characters.");
    if (!form.clientId) return setErr("Please select a client.");

    if (editing === "new") {
      setSponsorLogins(p => [...p, {
        id: "sponsor_" + Date.now(),
        label: form.label.trim(),
        password: form.password.trim(),
        clientId: form.clientId,
        createdAt: new Date().toISOString(),
      }]);
    } else {
      setSponsorLogins(p => p.map(l => l.id === editing
        ? { ...l, label: form.label.trim(), password: form.password.trim(), clientId: form.clientId }
        : l
      ));
    }
    setEditing(null);
    setErr("");
  }

  function remove(id) {
    if (window.confirm("Delete this login? The person using it will be logged out on their next visit.")) {
      setSponsorLogins(p => p.filter(l => l.id !== id));
    }
  }

  const clientName = (id) => {
    const c = clients?.find(x => x.id === id);
    return c ? c.name : "—";
  };

  return (
    <div>
      <PanelHeader
        title="Sponsor Logins"
        sub="Create login credentials for sponsor contacts. Each login shows only that client's sponsorship tracker."
      />

      {/* ── Login list ─────────────────────────────────────────────────── */}
      {sponsorLogins.length === 0 && editing !== "new" ? (
        <Card pad="40px 24px" style={{ textAlign:"center", marginBottom:20 }}>
          <div style={{ fontSize:15, fontWeight:700, color:dark, marginBottom:8 }}>No sponsor logins yet</div>
          <div style={{ fontSize:12, color:muted, marginBottom:18 }}>
            Create a login for a sponsor contact and they'll be able to view their deal status directly.
          </div>
          <Btn variant="primary" onClick={openNew}>+ Create First Login</Btn>
        </Card>
      ) : (
        <div style={{ display:"flex", flexDirection:"column", gap:10, marginBottom:20 }}>
          {sponsorLogins.map(l => (
            <Card key={l.id} pad="16px 20px">
              <div style={{ display:"flex", alignItems:"center", gap:16 }}>
                {/* Avatar */}
                <div style={{
                  width:36, height:36, borderRadius:10, flexShrink:0,
                  background:`linear-gradient(135deg, ${pink}, ${gold})`,
                  display:"flex", alignItems:"center", justifyContent:"center",
                  fontSize:14, fontWeight:800, color:white,
                }}>
                  {l.label.charAt(0).toUpperCase()}
                </div>

                {/* Info */}
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:13, fontWeight:700, color:dark }}>{l.label}</div>
                  <div style={{ fontSize:11, color:muted, marginTop:2 }}>
                    Client: <span style={{ color:pink, fontWeight:600 }}>{clientName(l.clientId)}</span>
                  </div>
                </div>

                {/* Password display */}
                <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                  <code style={{
                    fontSize:12, background:softBg, border:`1px solid ${border}`,
                    borderRadius:6, padding:"4px 10px", color:dark, letterSpacing:.5,
                  }}>
                    {showPw[l.id] ? l.password : "••••••••"}
                  </code>
                  <button
                    onClick={() => setShowPw(p => ({ ...p, [l.id]: !p[l.id] }))}
                    style={{ background:"none", border:"none", cursor:"pointer", color:muted, fontSize:10, fontWeight:700, padding:"2px 4px", textTransform:"uppercase", letterSpacing:.5 }}
                  >
                    {showPw[l.id] ? "Hide" : "Show"}
                  </button>
                </div>

                {/* Actions */}
                <div style={{ display:"flex", gap:6 }}>
                  <Btn variant="ghost" onClick={() => openEdit(l)} style={{ fontSize:11, padding:"5px 12px" }}>Edit</Btn>
                  <Btn variant="ghost" onClick={() => remove(l.id)} style={{ fontSize:11, padding:"5px 12px", color:danger, borderColor:danger+"40" }}>Delete</Btn>
                </div>
              </div>
            </Card>
          ))}

          {editing !== "new" && (
            <div>
              <Btn variant="primary" onClick={openNew}>+ Add Login</Btn>
            </div>
          )}
        </div>
      )}

      {/* ── Add / Edit form ────────────────────────────────────────────── */}
      {editing && (
        <Card pad="22px 24px" style={{ border:`1px solid ${pb}`, background:pl }}>
          <div style={{ fontSize:13, fontWeight:700, color:dark, marginBottom:16 }}>
            {editing === "new" ? "New Sponsor Login" : "Edit Login"}
          </div>

          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:12 }}>
            {/* Name */}
            <div>
              <div style={{ fontSize:11, fontWeight:600, color:muted, marginBottom:5, textTransform:"uppercase", letterSpacing:1 }}>
                Name / Label
              </div>
              <input
                value={form.label}
                onChange={e => setForm(f => ({ ...f, label: e.target.value }))}
                placeholder="e.g. Vic & Sergio — CNE"
                style={{
                  width:"100%", border:`1px solid ${border}`, borderRadius:9,
                  padding:"9px 13px", fontSize:13, color:dark,
                  outline:"none", background:white, fontFamily:"inherit", boxSizing:"border-box",
                }}
              />
            </div>

            {/* Password */}
            <div>
              <div style={{ fontSize:11, fontWeight:600, color:muted, marginBottom:5, textTransform:"uppercase", letterSpacing:1 }}>
                Password
              </div>
              <input
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                placeholder="min 6 characters"
                style={{
                  width:"100%", border:`1px solid ${border}`, borderRadius:9,
                  padding:"9px 13px", fontSize:13, color:dark,
                  outline:"none", background:white, fontFamily:"inherit", boxSizing:"border-box",
                }}
              />
            </div>
          </div>

          {/* Client selector */}
          <div style={{ marginBottom:16 }}>
            <div style={{ fontSize:11, fontWeight:600, color:muted, marginBottom:5, textTransform:"uppercase", letterSpacing:1 }}>
              Client (they'll only see this client's sponsors)
            </div>
            <select
              value={form.clientId}
              onChange={e => setForm(f => ({ ...f, clientId: e.target.value }))}
              style={{
                width:"100%", border:`1px solid ${border}`, borderRadius:9,
                padding:"9px 13px", fontSize:13, color:form.clientId ? dark : muted,
                outline:"none", background:white, fontFamily:"inherit", cursor:"pointer",
              }}
            >
              <option value="">— Select a client —</option>
              {(clients||[]).map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {err && (
            <div style={{ fontSize:12, color:danger, marginBottom:12, padding:"8px 12px", background:dangerBg, borderRadius:7 }}>
              {err}
            </div>
          )}

          <div style={{ display:"flex", gap:8 }}>
            <Btn variant="primary" onClick={save}>
              {editing === "new" ? "Create Login" : "Save Changes"}
            </Btn>
            <Btn variant="ghost" onClick={() => { setEditing(null); setErr(""); }}>Cancel</Btn>
          </div>
        </Card>
      )}
    </div>
  );
}

// ── PANEL: Sponsorships ───────────────────────────────────────────────────────
function SponsorshipsPanel({ pipeline, confirmed, setPipeline, setConfirmed, spTab, setSpTab, modal, setModal, clients }) {
  return (
    <SponsorTracker
      pipeline={pipeline} confirmed={confirmed}
      setPipeline={setPipeline} setConfirmed={setConfirmed}
      spTab={spTab} setSpTab={setSpTab}
      canEdit
      modal={modal} setModal={setModal}
      clients={clients}
    />
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PANEL: Reports
// ═══════════════════════════════════════════════════════════════════════════════
function ReportsPanel({ roleClients, todos, posts, pipeline, confirmed, events }) {
  const allTodos = Object.entries(todos||{}).flatMap(([cid,list])=>(list||[]).map(t=>({...t,clientId:cid})));
  const allPosts = Object.values(posts||{}).flat().filter(p=>!p.sourceType);
  const pipeTotal = (pipeline||[]).reduce((s,p)=>s+(parseFloat(p.targetAmount)||0),0);
  const confTotal = (confirmed||[]).reduce((s,c)=>s+(parseFloat(c.amount)||0),0);
  const today = new Date().toISOString().slice(0,10);

  const sections = [
    { title:"Client Activity", rows:[
      ["Active Clients",            roleClients.length],
      ["Social Media Clients",      roleClients.filter(c=>c.clientType==="social").length],
      ["Sponsorship Clients",       roleClients.filter(c=>c.clientType==="sponsorship").length],
      ["Strategy Session Clients",  roleClients.filter(c=>c.clientType==="strategy_session").length],
    ]},
    { title:"Task Performance", rows:[
      ["Total Tasks",               allTodos.length],
      ["Completed",                 allTodos.filter(t=>t.status==="Complete").length],
      ["Open Tasks",                allTodos.filter(t=>t.status!=="Complete").length],
      ["Overdue",                   allTodos.filter(t=>t.dueDate&&t.dueDate<today&&t.status!=="Complete").length],
      ["Urgent / High Priority",    allTodos.filter(t=>t.priority==="Urgent"||t.priority==="High").length],
    ]},
    { title:"Content Output", rows:[
      ["Total Posts",               allPosts.length],
      ["Scheduled",                 allPosts.filter(p=>p.status==="Scheduled").length],
      ["Drafted",                   allPosts.filter(p=>p.status==="Drafted").length],
      ["Published",                 allPosts.filter(p=>p.status==="Posted").length],
      ["In Review",                 allPosts.filter(p=>p.status==="In Review").length],
      ["Needs Revision",            allPosts.filter(p=>p.status==="Needs Revision").length],
    ]},
    { title:"Revenue Summary", rows:[
      ["Sponsorship Pipeline",      `$${pipeTotal.toLocaleString()}`],
      ["Confirmed Revenue",         `$${confTotal.toLocaleString()}`],
      ["Prospects in Pipeline",     (pipeline||[]).length],
      ["Deals Confirmed",           (confirmed||[]).length],
      ["Conversion Rate",           pipeTotal>0 ? `${Math.round((confTotal/pipeTotal)*100)}%` : "—"],
    ]},
    { title:"Events", rows:[
      ["Total Events Tracked",      (events||[]).length],
      ["Upcoming Events",           (events||[]).filter(e=>e.date>=today).length],
      ["Past Events",               (events||[]).filter(e=>e.date<today).length],
    ]},
  ];

  return (
    <div>
      <PanelHeader title="Reports & Insights" sub="Operational overview for Casa Creative Agency"/>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
        {sections.map(sec => (
          <Card key={sec.title} pad="20px 22px">
            <SectionLabel>{sec.title}</SectionLabel>
            {sec.rows.map(([label,val],i) => (
              <div key={label} style={{
                display:"flex", justifyContent:"space-between", alignItems:"center",
                padding:"9px 0", borderBottom:i<sec.rows.length-1?`1px solid ${border}`:"none",
              }}>
                <div style={{ fontSize:12, color:textSoft }}>{label}</div>
                <div style={{ fontSize:14, fontWeight:700, color:dark }}>{val}</div>
              </div>
            ))}
          </Card>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PANEL: Vault
// ═══════════════════════════════════════════════════════════════════════════════
function VaultPanel({ passwords, setPasswords, pwsVisible, setPwsVisible }) {
  const [pwEdit, setPwEdit] = useState(null);
  const [pwVal,  setPwVal]  = useState("");
  const ROLE_LABELS = { manager:"Manager", vicSerg:"Vic & Sergio", cneSponsorship:"CNE Sponsorship", poderosa:"Poderosa", moni:"Moni", dibze:"Dibze" };

  return (
    <div>
      <PanelHeader
        title="Password Vault"
        sub="Secure access credentials for all platform roles"
        action={
          <Btn variant={pwsVisible?"soft":"ghost"} onClick={()=>setPwsVisible(!pwsVisible)}>
            {pwsVisible ? Ic.eyeOff : Ic.eye}
            {pwsVisible ? "Hide Credentials" : "Reveal Credentials"}
          </Btn>
        }
      />
      {!pwsVisible && (
        <div style={{ background:warnBg, border:`1px solid ${warn}25`, borderRadius:10, padding:"12px 16px", marginBottom:18, display:"flex", gap:10, alignItems:"center" }}>
          <div style={{ color:warn }}>{Ic.alert}</div>
          <div style={{ fontSize:12, color:warn, fontWeight:500 }}>
            Credentials are hidden. Select "Reveal Credentials" to view access passwords.
          </div>
        </div>
      )}
      <Card pad="0">
        {Object.entries(passwords||{}).map(([role,pw],i,arr) => (
          <div key={role} style={{
            display:"flex", justifyContent:"space-between", alignItems:"center",
            padding:"15px 22px", borderBottom:i<arr.length-1?`1px solid ${border}`:"none",
          }}>
            <div>
              <div style={{ fontSize:13, fontWeight:600, color:dark }}>{ROLE_LABELS[role]||role}</div>
              <div style={{ fontSize:11, color:muted, marginTop:2 }}>Portal access credential</div>
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              {pwEdit===role ? (
                <>
                  <input value={pwVal} onChange={e=>setPwVal(e.target.value)}
                    style={{ width:140, border:`1px solid ${pb}`, borderRadius:8, padding:"6px 10px", fontSize:12, outline:"none", fontFamily:"inherit" }}
                    onKeyDown={e=>{ if(e.key==="Enter"&&pwVal){setPasswords(p=>({...p,[role]:pwVal}));setPwEdit(null);setPwVal("");} if(e.key==="Escape"){setPwEdit(null);setPwVal("");} }}
                    autoFocus
                  />
                  <Btn variant="primary" onClick={()=>{if(pwVal){setPasswords(p=>({...p,[role]:pwVal}));}setPwEdit(null);setPwVal("");}}>Save</Btn>
                  <Btn variant="ghost" onClick={()=>{setPwEdit(null);setPwVal("");}}>Cancel</Btn>
                </>
              ) : (
                <>
                  <span style={{ fontSize:13, fontFamily:"monospace", color:dark, minWidth:90, textAlign:"right", letterSpacing:1 }}>
                    {pwsVisible ? pw : "••••••••"}
                  </span>
                  <Btn variant="ghost" onClick={()=>{setPwEdit(role);setPwVal(pw);}} style={{ padding:"5px 9px" }}>{Ic.edit}</Btn>
                </>
              )}
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ═══════════════════════════════════════════════════════════════════════════════
// PANEL: Master Calendar
// ═══════════════════════════════════════════════════════════════════════════════

// Event-type color map
const EV_COLORS = {
  event:      { dot: "#B5195F", bg: "#FFF0F5", label: "Event" },
  call:       { dot: "#6B3FA0", bg: "#F5F3FF", label: "Call" },
  post_ig:    { dot: "#E1306C", bg: "#FFF0F5", label: "IG Post" },
  post_tt:    { dot: "#000000", bg: "#F0F0F0", label: "TikTok" },
  post_both:  { dot: "#B5195F", bg: "#FFF0F5", label: "Post" },
  note:       { dot: "#0F766E", bg: "#F0FDF9", label: "Call Note" },
  keydate:    { dot: "#C9A96E", bg: "#FFFBF0", label: "Key Date" },
};

function getPostColor(post) {
  const plat = (post.platform || "Both").toLowerCase();
  if (plat === "instagram") return EV_COLORS.post_ig;
  if (plat === "tiktok")    return EV_COLORS.post_tt;
  return EV_COLORS.post_both;
}

function getPostStatus(post) {
  const SC2 = {
    "Not Started": "#aaa", "In Progress": "#7C3AED", "Drafted": "#0F766E",
    "In Review": "#B45309", "Scheduled": "#B45309", "Posted": "#16a34a", "Needs Revision": "#dc2626",
  };
  return SC2[post.status] || "#aaa";
}

function CalendarPanel({ events, clients, setEvents, keyDates, setKeyDates, posts, journeys, callNotes }) {
  const [showEvt,  setShowEvt]  = useState(false);
  const [showDts,  setShowDts]  = useState(false);
  const [listView, setListView] = useState(false);

  // Client filter state — all selected by default
  const [selClients, setSelClients] = useState(() => new Set((clients||[]).map(c=>c.id)));
  const [showClientFilter, setShowClientFilter] = useState(false);

  // Layer toggles
  const [showPosts,    setShowPosts]    = useState(true);
  const [showEvents,   setShowEvents]   = useState(true);
  const [showCalls,    setShowCalls]    = useState(true);
  const [showCallNotes,setShowCallNotes]= useState(true);
  const [showKeyDates, setShowKeyDates] = useState(true);

  const now = new Date();
  const [month, setMonth] = useState(now.getMonth());
  const [year,  setYear]  = useState(now.getFullYear());
  const todayStr = now.toISOString().slice(0,10);
  const DAYS  = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const MFULL = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const MSHRT = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  const prevMonth = () => { if(month===0){setMonth(11);setYear(y=>y-1);}else setMonth(m=>m-1); };
  const nextMonth = () => { if(month===11){setMonth(0);setYear(y=>y+1);}else setMonth(m=>m+1); };

  const firstDay    = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month+1, 0).getDate();

  // ── Build unified event list ──────────────────────────────────────────────
  const allItems = (() => {
    const items = [];

    // 1. Manual events (from ManageEventsModal)
    if (showEvents) {
      (events||[]).forEach(ev => {
        const cl = (clients||[]).find(c=>c.id===ev.clientId);
        if (cl && !selClients.has(cl.id)) return;
        if (!cl && ev.clientId) return; // skip if client filtered out
        items.push({
          id: "ev_" + ev.id,
          date: ev.date,
          label: ev.name,
          sub: cl?.name || "General",
          clientId: ev.clientId,
          ...EV_COLORS.event,
          type: "event",
          raw: ev,
        });
      });
    }

    // 2. Scheduled strategy calls from journeys
    if (showCalls) {
      (clients||[]).forEach(c => {
        if (!selClients.has(c.id)) return;
        const j = journeys?.[c.id] || {};
        if (j.callDate && !j.strategy) {
          items.push({
            id: "call_" + c.id,
            date: j.callDate,
            label: "Strategy Call",
            sub: c.name,
            clientId: c.id,
            ...EV_COLORS.call,
            type: "call",
          });
        }
        if (j.calDate && !j.calendar) {
          items.push({
            id: "calrev_" + c.id,
            date: j.calDate,
            label: "Calendar Review",
            sub: c.name,
            clientId: c.id,
            ...EV_COLORS.call,
            type: "call",
          });
        }
      });
    }

    // 3. Content posts (from each client's posts)
    if (showPosts) {
      (clients||[]).forEach(c => {
        if (!selClients.has(c.id)) return;
        (posts?.[c.id] || []).forEach(p => {
          if (!p.date || p.sourceType) return;
          const col = getPostColor(p);
          const statusDot = getPostStatus(p);
          items.push({
            id: "post_" + p.id,
            date: p.date,
            label: p.title || "Post",
            sub: c.name + (p.format ? " · " + p.format : ""),
            clientId: c.id,
            dot: statusDot,
            bg: col.bg,
            label2: p.status,
            type: "post",
            platform: p.platform || "Both",
            status: p.status,
            raw: p,
          });
        });
      });
    }

    // 4. Call notes
    if (showCallNotes) {
      (clients||[]).forEach(c => {
        if (!selClients.has(c.id)) return;
        (callNotes?.[c.id] || []).forEach(n => {
          if (!n.date || n.sourceType) return;
          items.push({
            id: "note_" + n.id,
            date: n.date,
            label: (n.callType || "Call") + " Note",
            sub: c.name + (n.attendees ? " · " + n.attendees : ""),
            clientId: c.id,
            ...EV_COLORS.note,
            type: "note",
          });
        });
      });
    }

    return items;
  })();

  // Key dates for this month
  const monthKeyDates = (showKeyDates ? (keyDates||[]) : []).filter(kd => kd.month === month + 1);

  // Items in this month
  const monthItems = allItems.filter(it => {
    if (!it.date) return false;
    const [y,m] = it.date.split("-").map(Number);
    return y === year && m === month + 1;
  });

  // Group by date
  const byDate = {};
  monthItems.forEach(it => {
    if (!byDate[it.date]) byDate[it.date] = [];
    byDate[it.date].push(it);
  });

  // Key dates by day
  const kdByDay = {};
  monthKeyDates.forEach(kd => {
    if (!kdByDay[kd.day]) kdByDay[kd.day] = [];
    kdByDay[kd.day].push(kd);
  });

  // Summary counts for this month
  const postsThisMonth = monthItems.filter(i=>i.type==="post");
  const posted    = postsThisMonth.filter(i=>i.status==="Posted").length;
  const scheduled = postsThisMonth.filter(i=>i.status==="Scheduled").length;
  const revision  = postsThisMonth.filter(i=>i.status==="Needs Revision").length;

  // Toggle a client in/out of the filter
  function toggleClient(id) {
    setSelClients(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  // Chip for a calendar cell item
  function ItemChip({ item, tiny = false }) {
    return (
      <div title={item.label + " — " + item.sub} style={{
        display:"flex", alignItems:"center", gap:3,
        background: item.bg || "#f5f5f5",
        borderRadius:4, padding: tiny ? "1px 4px" : "2px 5px",
        marginBottom:2, overflow:"hidden",
        border:`1px solid ${item.dot}30`,
        cursor:"default",
      }}>
        <div style={{ width:5, height:5, borderRadius:"50%", background:item.dot, flexShrink:0 }}/>
        <span style={{ fontSize:9, fontWeight:600, color:dark, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
          {item.label}
        </span>
      </div>
    );
  }

  // List row
  function ListItem({ item }) {
    const d = new Date(item.date + "T12:00:00");
    return (
      <div style={{
        display:"flex", alignItems:"center", gap:12,
        padding:"10px 16px",
        borderLeft:`3px solid ${item.dot}`,
        borderBottom:`1px solid ${border}`,
        background:white,
      }}>
        <div style={{ minWidth:44, textAlign:"center", flexShrink:0 }}>
          <div style={{ fontSize:9, fontWeight:700, color:muted, textTransform:"uppercase" }}>{MSHRT[d.getMonth()]}</div>
          <div style={{ fontSize:18, fontWeight:800, color:dark, lineHeight:1.1 }}>{d.getDate()}</div>
        </div>
        <div style={{ width:8, height:8, borderRadius:"50%", background:item.dot, flexShrink:0 }}/>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ fontSize:13, fontWeight:700, color:dark, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
            {item.label}
          </div>
          <div style={{ fontSize:11, color:muted, marginTop:2 }}>{item.sub}</div>
        </div>
        <Badge color={item.dot} style={{ flexShrink:0 }}>{item.label2 || EV_COLORS[item.type]?.label || item.type}</Badge>
      </div>
    );
  }

  const LayerToggle = ({ label, dot, active, onClick }) => (
    <button onClick={onClick} style={{
      display:"flex", alignItems:"center", gap:5,
      border:`1px solid ${active ? dot+"60" : border}`,
      borderRadius:20, padding:"3px 10px", fontSize:10, fontWeight:600,
      background: active ? dot+"15" : white, color: active ? dot : muted,
      cursor:"pointer", fontFamily:"inherit", transition:"all .15s",
    }}>
      <div style={{ width:6, height:6, borderRadius:"50%", background: active ? dot : "#ccc" }}/>
      {label}
    </button>
  );

  return (
    <div>
      <PanelHeader
        title="Master Calendar"
        sub="All clients · posts · calls · events in one view"
        action={
          <div style={{ display:"flex", gap:8 }}>
            <Btn variant="ghost" onClick={()=>setShowDts(true)}>Key Dates</Btn>
            <Btn variant="primary" onClick={()=>setShowEvt(true)}>{Ic.plus} Add Event</Btn>
          </div>
        }
      />

      {/* ── Summary bar ──────────────────────────────────────────────────── */}
      {postsThisMonth.length > 0 && (
        <div style={{
          display:"flex", gap:10, flexWrap:"wrap", marginBottom:16,
          background:pl, borderRadius:10, padding:"10px 16px",
          fontSize:11, fontWeight:600, border:`1px solid ${pb}30`,
        }}>
          <span style={{ color:dark }}>{postsThisMonth.length} posts in {MFULL[month]}</span>
          <span style={{ color:muted }}>·</span>
          <span style={{ color:"#16a34a" }}>✓ {posted} posted</span>
          {scheduled>0 && <><span style={{ color:muted }}>·</span><span style={{ color:warn }}>⏰ {scheduled} scheduled</span></>}
          {revision>0  && <><span style={{ color:muted }}>·</span><span style={{ color:danger }}>{revision} needs revision</span></>}
        </div>
      )}

      {/* ── Controls ─────────────────────────────────────────────────────── */}
      <div style={{ display:"flex", alignItems:"center", gap:10, flexWrap:"wrap", marginBottom:14 }}>

        {/* Month nav */}
        <div style={{ display:"flex", alignItems:"center", gap:6 }}>
          <button onClick={prevMonth} style={{ background:"none", border:`1px solid ${border}`, borderRadius:8, width:30, height:30, cursor:"pointer", color:muted, fontSize:16, display:"flex", alignItems:"center", justifyContent:"center" }}>‹</button>
          <div style={{ fontSize:14, fontWeight:700, color:dark, minWidth:150, textAlign:"center" }}>{MFULL[month]} {year}</div>
          <button onClick={nextMonth} style={{ background:"none", border:`1px solid ${border}`, borderRadius:8, width:30, height:30, cursor:"pointer", color:muted, fontSize:16, display:"flex", alignItems:"center", justifyContent:"center" }}>›</button>
          <button onClick={()=>{setMonth(now.getMonth());setYear(now.getFullYear());}} style={{ background:white, border:`1px solid ${border}`, borderRadius:8, padding:"4px 10px", fontSize:10, fontWeight:600, cursor:"pointer", color:muted, fontFamily:"inherit" }}>Today</button>
        </div>

        {/* Grid/List toggle */}
        <div style={{ display:"flex", gap:3, background:border+"80", borderRadius:8, padding:3, marginLeft:"auto" }}>
          {[["Grid",""],["List","☰"]].map(([lbl,ico])=>(
            <button key={lbl} onClick={()=>setListView(lbl==="List")} style={{
              border:"none", borderRadius:6, padding:"4px 10px", fontSize:11, cursor:"pointer",
              fontFamily:"inherit", fontWeight:600, display:"flex", alignItems:"center", gap:4,
              background: (lbl==="List")===listView ? pink : "transparent",
              color: (lbl==="List")===listView ? white : muted,
            }}>{ico ? `${ico} ` : ""}{lbl}</button>
          ))}
        </div>
      </div>

      {/* ── Client filter ─────────────────────────────────────────────────── */}
      <div style={{ marginBottom:14 }}>
        <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
          <button onClick={()=>setShowClientFilter(s=>!s)} style={{
            display:"flex", alignItems:"center", gap:6,
            background:white, border:`1px solid ${showClientFilter ? pink : border}`,
            borderRadius:8, padding:"5px 12px", fontSize:11, fontWeight:600,
            cursor:"pointer", fontFamily:"inherit", color: showClientFilter ? pink : dark,
          }}>
            Clients ({selClients.size}/{(clients||[]).length}) {showClientFilter ? "▲" : "▼"}
          </button>

          {showClientFilter && (
            <div style={{ display:"flex", gap:6, flexWrap:"wrap", alignItems:"center" }}>
              <button onClick={()=>setSelClients(new Set((clients||[]).map(c=>c.id)))}
                style={{ border:`1px solid ${border}`, borderRadius:20, padding:"3px 10px", fontSize:10, fontWeight:600, cursor:"pointer", background:white, color:muted, fontFamily:"inherit" }}>
                All
              </button>
              <button onClick={()=>setSelClients(new Set())}
                style={{ border:`1px solid ${border}`, borderRadius:20, padding:"3px 10px", fontSize:10, fontWeight:600, cursor:"pointer", background:white, color:muted, fontFamily:"inherit" }}>
                None
              </button>
              {(clients||[]).map(c=>(
                <button key={c.id} onClick={()=>toggleClient(c.id)} style={{
                  display:"flex", alignItems:"center", gap:5,
                  border:`1px solid ${selClients.has(c.id) ? pink+"60" : border}`,
                  borderRadius:20, padding:"3px 10px", fontSize:10, fontWeight:600,
                  cursor:"pointer", fontFamily:"inherit",
                  background: selClients.has(c.id) ? pl : white,
                  color: selClients.has(c.id) ? pink : muted,
                  transition:"all .12s",
                }}>
                  {selClients.has(c.id) && <span style={{ fontSize:8 }}>✓</span>}
                  <ClientAvatar client={c} size={14}/> {c.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Layer toggles ─────────────────────────────────────────────────── */}
      <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:16 }}>
        <span style={{ fontSize:10, fontWeight:700, color:muted, textTransform:"uppercase", letterSpacing:.5, alignSelf:"center" }}>Show:</span>
        <LayerToggle label="Posts"     dot={EV_COLORS.post_both.dot} active={showPosts}     onClick={()=>setShowPosts(s=>!s)}/>
        <LayerToggle label="Events"    dot={EV_COLORS.event.dot}     active={showEvents}    onClick={()=>setShowEvents(s=>!s)}/>
        <LayerToggle label="Calls"     dot={EV_COLORS.call.dot}      active={showCalls}     onClick={()=>setShowCalls(s=>!s)}/>
        <LayerToggle label="Call Notes"dot={EV_COLORS.note.dot}      active={showCallNotes} onClick={()=>setShowCallNotes(s=>!s)}/>
        <LayerToggle label="Key Dates" dot={EV_COLORS.keydate.dot}   active={showKeyDates}  onClick={()=>setShowKeyDates(s=>!s)}/>
      </div>

      {/* ── Grid view ─────────────────────────────────────────────────────── */}
      {!listView && (
        <Card pad="0">
          {/* Day headers */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", background:pl, borderRadius:"14px 14px 0 0" }}>
            {DAYS.map(d=><div key={d} style={{ padding:"9px 4px", textAlign:"center", fontSize:10, fontWeight:700, color:pink }}>{d}</div>)}
          </div>

          {/* Cells */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)" }}>
            {/* Empty prefix */}
            {Array.from({length:firstDay}).map((_,i)=>(
              <div key={"e"+i} style={{ minHeight:90, background:"#FAFAFA", borderRight:`1px solid ${border}`, borderBottom:`1px solid ${border}` }}/>
            ))}

            {Array.from({length:daysInMonth}).map((_,i)=>{
              const day = i+1;
              const ds  = `${year}-${String(month+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
              const isToday = ds === todayStr;
              const dayItems = byDate[ds] || [];
              const dayKD    = kdByDay[day] || [];

              return (
                <div key={day} style={{
                  minHeight:90, padding:"4px 4px",
                  borderRight:`1px solid ${border}`, borderBottom:`1px solid ${border}`,
                  background: isToday ? "#FFF5FB" : white,
                }}>
                  {/* Day number */}
                  <div style={{ marginBottom:3, paddingLeft:2 }}>
                    {isToday
                      ? <div style={{ width:20, height:20, background:pink, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center" }}>
                          <span style={{ fontSize:10, color:white, fontWeight:800 }}>{day}</span>
                        </div>
                      : <span style={{ fontSize:11, fontWeight:500, color:dark }}>{day}</span>
                    }
                  </div>

                  {/* Key dates */}
                  {dayKD.map(kd=>(
                    <div key={kd.id} title={kd.name} style={{
                      fontSize:8, fontWeight:700, color:"#8E1048",
                      background:"#FFF0F5", borderRadius:3, padding:"1px 4px",
                      marginBottom:2, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap",
                    }}>{kd.name}</div>
                  ))}

                  {/* Items */}
                  {dayItems.slice(0,3).map(it=><ItemChip key={it.id} item={it}/>)}
                  {dayItems.length>3 && <div style={{ fontSize:9, color:muted }}>+{dayItems.length-3} more</div>}
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* ── List view ─────────────────────────────────────────────────────── */}
      {listView && (
        <Card pad="0" style={{ overflow:"hidden" }}>
          {monthItems.length === 0 && (
            <div style={{ textAlign:"center", padding:"40px 20px", color:muted, fontSize:13 }}>
              Nothing scheduled this month for the selected clients.
            </div>
          )}
          {[...monthItems]
            .sort((a,b)=>a.date.localeCompare(b.date))
            .map(it=><ListItem key={it.id} item={it}/>)
          }
        </Card>
      )}

      {/* ── Legend ──────────────────────────────────────────────────────── */}
      <div style={{ display:"flex", gap:12, flexWrap:"wrap", marginTop:14, paddingTop:12, borderTop:`1px solid ${border}` }}>
        {Object.entries(EV_COLORS).filter(([k])=>k!=="post_ig"&&k!=="post_tt").map(([k,v])=>(
          <div key={k} style={{ display:"flex", alignItems:"center", gap:5 }}>
            <div style={{ width:7, height:7, borderRadius:"50%", background:v.dot }}/>
            <span style={{ fontSize:10, color:muted }}>{v.label}</span>
          </div>
        ))}
        <div style={{ display:"flex", alignItems:"center", gap:5 }}>
          <div style={{ width:7, height:7, borderRadius:"50%", background:"#16a34a" }}/>
          <span style={{ fontSize:10, color:muted }}>Posted</span>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:5 }}>
          <div style={{ width:7, height:7, borderRadius:"50%", background:"#dc2626" }}/>
          <span style={{ fontSize:10, color:muted }}>Needs Revision</span>
        </div>
      </div>

      {showEvt && <ManageEventsModal events={events} setEvents={setEvents} clients={clients} onClose={()=>setShowEvt(false)}/>}
      {showDts && <ManageDatesModal keyDates={keyDates} setKeyDates={setKeyDates} onClose={()=>setShowDts(false)}/>}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PANEL: Agency Info & Profile (Editable)
// ═══════════════════════════════════════════════════════════════════════════════

const PROFILE_DEFAULT = {
  fullName:       "Cindy Vee",
  role:           "Agency Owner & Creative Director",
  businessName:   "Casa Creative Agency",
  address:        "Toronto, Ontario, Canada",
  email:          "hello@casacreativeagency.com",
  phone:          "",
  website:        "",
  instagram:      "",
  timezone:       "Eastern Time (EST)",
  workingHours:   "Monday – Friday, 9:00 AM – 6:00 PM EST",
  about:          "Casa Creative Agency is a full-service digital creative agency specializing in social media management, influencer marketing, and brand sponsorships — primarily serving Latino-owned businesses and entertainment brands.",
  services:       ["Social Media Management","Sponsorship Management","Content Strategy & Planning","Brand Development","Creator Partnerships","Influencer Marketing Campaigns"],
  customFields:   [],
};

function ProfilePanel() {
  // Load from localStorage via db pattern (inline since db isn't imported here)
  const load = () => {
    try {
      const raw = localStorage.getItem("c9_agencyProfile");
      if (raw) return { ...PROFILE_DEFAULT, ...JSON.parse(raw) };
    } catch {}
    return PROFILE_DEFAULT;
  };
  const save = (data) => {
    try { localStorage.setItem("c9_agencyProfile", JSON.stringify(data)); } catch {}
  };

  const [editing,   setEditing]   = useState(false);
  const [profile,   setProfile]   = useState(load);
  const [draft,     setDraft]     = useState(null);
  const [newSvc,    setNewSvc]    = useState("");
  const [newField,  setNewField]  = useState({ label:"", value:"" });
  const [addingSvc, setAddingSvc] = useState(false);
  const [addingFld, setAddingFld] = useState(false);
  const [saved,     setSaved]     = useState(false);

  const startEdit = () => { setDraft(JSON.parse(JSON.stringify(profile))); setEditing(true); setSaved(false); };

  const cancelEdit = () => { setDraft(null); setEditing(false); setAddingSvc(false); setAddingFld(false); setNewSvc(""); setNewField({ label:"", value:"" }); };

  const saveEdit = () => {
    setProfile(draft);
    save(draft);
    setEditing(false);
    setDraft(null);
    setAddingSvc(false);
    setAddingFld(false);
    setNewSvc("");
    setNewField({ label:"", value:"" });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const d = editing ? draft : profile;
  const set = (key, val) => setDraft(p => ({ ...p, [key]: val }));

  // Services helpers
  const removeSvc = i => setDraft(p => ({ ...p, services: p.services.filter((_,j)=>j!==i) }));
  const addSvc    = () => { if (!newSvc.trim()) return; setDraft(p=>({...p, services:[...p.services, newSvc.trim()]})); setNewSvc(""); setAddingSvc(false); };

  // Custom fields helpers
  const removeCustom  = i => setDraft(p=>({ ...p, customFields: p.customFields.filter((_,j)=>j!==i) }));
  const updateCustom  = (i,key,val) => setDraft(p=>({ ...p, customFields: p.customFields.map((f,j)=>j===i?{...f,[key]:val}:f) }));
  const addCustom     = () => {
    if (!newField.label.trim()) return;
    setDraft(p=>({...p, customFields:[...p.customFields, { label:newField.label.trim(), value:newField.value.trim() }]}));
    setNewField({ label:"", value:"" });
    setAddingFld(false);
  };

  // Shared input style
  const inp = (extraStyle={}) => ({
    width:"100%", border:`1px solid ${pb}`, borderRadius:8,
    padding:"7px 10px", fontSize:12, color:dark, outline:"none",
    background:white, fontFamily:"inherit", boxSizing:"border-box",
    transition:"border-color .15s", ...extraStyle,
  });

  const CORE_FIELDS = [
    { key:"fullName",     label:"Full Name"         },
    { key:"role",         label:"Title / Role"       },
    { key:"businessName", label:"Business Name"      },
    { key:"address",      label:"Business Address"   },
    { key:"email",        label:"Business Email"     },
    { key:"phone",        label:"Business Phone"     },
    { key:"website",      label:"Website URL"        },
    { key:"instagram",    label:"Instagram Handle"   },
    { key:"timezone",     label:"Time Zone"          },
    { key:"workingHours", label:"Working Hours"      },
  ];

  return (
    <div>
      <PanelHeader
        title="Agency Info"
        sub="Casa Creative Agency — owner profile and business details"
        action={
          <div style={{ display:"flex", gap:8, alignItems:"center" }}>
            {saved && (
              <span style={{ fontSize:11, color:success, fontWeight:600 }}>
                ✓ Changes Saved
              </span>
            )}
            {editing ? (
              <>
                <Btn variant="ghost" onClick={cancelEdit}>Cancel</Btn>
                <Btn variant="primary" onClick={saveEdit}>Save Changes</Btn>
              </>
            ) : (
              <Btn variant="ghost" onClick={startEdit}>{Ic.edit} Edit Profile</Btn>
            )}
          </div>
        }
      />

      {editing && (
        <div style={{
          background: pl, border:`1px solid ${pb}`, borderRadius:10,
          padding:"10px 16px", marginBottom:20,
          fontSize:12, color:rose, fontWeight:500,
          display:"flex", alignItems:"center", gap:8,
        }}>
          {Ic.alert}
          You are in edit mode. Make your changes, then click Save Changes when done.
        </div>
      )}

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:18 }}>

        {/* ── Left Card: Core Profile Fields ── */}
        <Card pad="24px 26px">

          {/* Avatar + name header */}
          <div style={{ display:"flex", alignItems:"center", gap:16, marginBottom:20 }}>
            <div style={{
              width:56, height:56, borderRadius:16, flexShrink:0,
              background:`linear-gradient(135deg, ${pink}, ${gold})`,
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:22, fontWeight:800, color:white,
            }}>
              {d.fullName ? d.fullName.charAt(0).toUpperCase() : "C"}
            </div>
            <div>
              <div style={{ fontSize:17, fontWeight:800, color:dark }}>{d.fullName||"—"}</div>
              <div style={{ fontSize:12, color:pink, fontWeight:600, marginTop:2 }}>{d.role||"—"}</div>
              <div style={{ fontSize:11, color:muted, marginTop:1 }}>{d.businessName||"—"}</div>
            </div>
          </div>

          <div style={{ height:1, background:border, margin:"0 0 18px" }}/>

          {/* Core fields */}
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            {CORE_FIELDS.map(({ key, label }) => (
              <div key={key}>
                <div style={{ fontSize:9, fontWeight:700, color:muted, textTransform:"uppercase", letterSpacing:1.1, marginBottom:4 }}>
                  {label}
                </div>
                {editing ? (
                  <input
                    value={d[key]||""}
                    onChange={e => set(key, e.target.value)}
                    placeholder={`Enter ${label.toLowerCase()}...`}
                    style={inp()}
                  />
                ) : (
                  <div style={{ fontSize:12, color: d[key] ? dark : muted, fontWeight:500 }}>
                    {d[key]||<span style={{ fontStyle:"italic" }}>Not set</span>}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Custom fields */}
          {(d.customFields||[]).length > 0 && (
            <>
              <div style={{ height:1, background:border, margin:"18px 0 14px" }}/>
              <SectionLabel>Additional Information</SectionLabel>
              <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
                {(d.customFields||[]).map((cf,i) => (
                  <div key={i}>
                    {editing ? (
                      <div style={{ display:"flex", gap:6, alignItems:"flex-start" }}>
                        <div style={{ flex:"0 0 120px" }}>
                          <div style={{ fontSize:9, fontWeight:700, color:muted, textTransform:"uppercase", letterSpacing:1.1, marginBottom:4 }}>Label</div>
                          <input value={cf.label} onChange={e=>updateCustom(i,"label",e.target.value)} style={inp()} placeholder="Label"/>
                        </div>
                        <div style={{ flex:1 }}>
                          <div style={{ fontSize:9, fontWeight:700, color:muted, textTransform:"uppercase", letterSpacing:1.1, marginBottom:4 }}>Value</div>
                          <input value={cf.value} onChange={e=>updateCustom(i,"value",e.target.value)} style={inp()} placeholder="Value"/>
                        </div>
                        <button onClick={()=>removeCustom(i)} style={{
                          border:"none", background:"none", cursor:"pointer",
                          color:danger, fontSize:16, padding:"22px 0 0", flexShrink:0,
                        }}>×</button>
                      </div>
                    ) : (
                      <div>
                        <div style={{ fontSize:9, fontWeight:700, color:muted, textTransform:"uppercase", letterSpacing:1.1, marginBottom:2 }}>{cf.label}</div>
                        <div style={{ fontSize:12, color: cf.value ? dark : muted, fontWeight:500 }}>
                          {cf.value||<span style={{ fontStyle:"italic" }}>Not set</span>}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Add custom field */}
          {editing && (
            <div style={{ marginTop:16 }}>
              {addingFld ? (
                <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                  <div style={{ display:"flex", gap:6 }}>
                    <input
                      value={newField.label}
                      onChange={e=>setNewField(f=>({...f,label:e.target.value}))}
                      placeholder="Field label (e.g. Tax Number)"
                      style={inp({ flex:1 })}
                    />
                    <input
                      value={newField.value}
                      onChange={e=>setNewField(f=>({...f,value:e.target.value}))}
                      placeholder="Value"
                      style={inp({ flex:1 })}
                      onKeyDown={e=>{ if(e.key==="Enter") addCustom(); if(e.key==="Escape"){setAddingFld(false);setNewField({label:"",value:""});} }}
                    />
                  </div>
                  <div style={{ display:"flex", gap:6 }}>
                    <Btn variant="primary" onClick={addCustom} style={{ fontSize:11 }}>Add Field</Btn>
                    <Btn variant="ghost" onClick={()=>{setAddingFld(false);setNewField({label:"",value:""});}} style={{ fontSize:11 }}>Cancel</Btn>
                  </div>
                </div>
              ) : (
                <button onClick={()=>setAddingFld(true)} style={{
                  display:"flex", alignItems:"center", gap:6,
                  background:"none", border:`1px dashed ${pb}`,
                  borderRadius:8, padding:"7px 12px", cursor:"pointer",
                  fontSize:11, color:pink, fontWeight:600, fontFamily:"inherit",
                  width:"100%", justifyContent:"center",
                }}>
                  {Ic.plus} Add Custom Field
                </button>
              )}
            </div>
          )}
        </Card>

        {/* ── Right Card: About + Services ── */}
        <Card pad="24px 26px">
          <SectionLabel>About The Agency</SectionLabel>
          {editing ? (
            <textarea
              value={d.about||""}
              onChange={e=>set("about",e.target.value)}
              rows={5}
              placeholder="Write a short description of the agency..."
              style={{ ...inp(), resize:"vertical", lineHeight:1.6, marginBottom:18 }}
            />
          ) : (
            <p style={{ margin:"0 0 18px", fontSize:12, color:textSoft, lineHeight:1.7 }}>
              {d.about||<span style={{ fontStyle:"italic", color:muted }}>No description added yet.</span>}
            </p>
          )}

          <div style={{ height:1, background:border, margin:"0 0 18px" }}/>
          <SectionLabel>Services Offered</SectionLabel>

          <div style={{ display:"flex", flexDirection:"column" }}>
            {(d.services||[]).map((s,i) => (
              <div key={i} style={{
                display:"flex", alignItems:"center", gap:8,
                padding:"7px 0", borderBottom:`1px solid ${border}`,
              }}>
                <div style={{ width:5, height:5, borderRadius:"50%", background:pink, flexShrink:0 }}/>
                <div style={{ fontSize:12, color:textSoft, flex:1 }}>{s}</div>
                {editing && (
                  <button onClick={()=>removeSvc(i)} style={{
                    border:"none", background:"none", cursor:"pointer",
                    color:danger, fontSize:16, lineHeight:1, padding:"0 2px",
                    flexShrink:0,
                  }}>×</button>
                )}
              </div>
            ))}
          </div>

          {/* Add service */}
          {editing && (
            <div style={{ marginTop:12 }}>
              {addingSvc ? (
                <div style={{ display:"flex", gap:6 }}>
                  <input
                    value={newSvc}
                    onChange={e=>setNewSvc(e.target.value)}
                    placeholder="Service name..."
                    style={inp({ flex:1 })}
                    onKeyDown={e=>{ if(e.key==="Enter") addSvc(); if(e.key==="Escape"){setAddingSvc(false);setNewSvc("");} }}
                    autoFocus
                  />
                  <Btn variant="primary" onClick={addSvc} style={{ fontSize:11 }}>Add</Btn>
                  <Btn variant="ghost" onClick={()=>{setAddingSvc(false);setNewSvc("");}} style={{ fontSize:11 }}>Cancel</Btn>
                </div>
              ) : (
                <button onClick={()=>setAddingSvc(true)} style={{
                  display:"flex", alignItems:"center", gap:6, marginTop:4,
                  background:"none", border:`1px dashed ${pb}`,
                  borderRadius:8, padding:"7px 12px", cursor:"pointer",
                  fontSize:11, color:pink, fontWeight:600, fontFamily:"inherit",
                  width:"100%", justifyContent:"center",
                }}>
                  {Ic.plus} Add Service
                </button>
              )}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN EXPORT: ManagerDash
// ═══════════════════════════════════════════════════════════════════════════════
export default function ManagerDash({
  roleClients, onSelect,
  pwsVisible, setPwsVisible, passwords, setPasswords,
  todos, events, setEvents, keyDates, setKeyDates,
  clients, setClients, pipeline, confirmed,
  journeys, posts, callNotes,
  updateTodo,
  sponsorLogins, setSponsorLogins,
  ...sp
}) {
  const [activeNav,     setActiveNav]     = useState("dashboard");
  const [showAddClient, setShowAddClient] = useState(false);

  const allTodos   = Object.entries(todos||{}).flatMap(([cid,list])=>(list||[]).map(t=>({...t,clientId:cid})));
  const urgCount   = allTodos.filter(t=>t.status!=="Complete"&&(t.priority==="Urgent"||t.priority==="High")).length;

  const navItems = [
    { id:"dashboard",    icon:Ic.dashboard, label:"Dashboard"    },
    { id:"clients",      icon:Ic.clients,   label:"Clients"      },
    { id:"calendar",     icon:Ic.calendar,  label:"Calendar"     },
    { id:"tasks",        icon:Ic.tasks,     label:"Tasks",        badge:urgCount },
    { id:"sponsorships", icon:Ic.sponsors,  label:"Sponsorships" },
    { id:"logins",       icon:Ic.vault,     label:"Logins"       },
    { id:"reports",      icon:Ic.reports,   label:"Reports"      },
    { id:"vault",        icon:Ic.vault,     label:"Password Vault"},
    { id:"profile",      icon:Ic.profile,   label:"Agency Info"  },
  ];

  return (
    <div style={{ display:"flex", minHeight:"calc(100vh - 44px)", background:bg, fontFamily:"'DM Sans', system-ui, -apple-system, sans-serif" }}>

      {/* ── Sidebar ─────────────────────────────────────────────────────── */}
      <div style={{
        width: 200, flexShrink: 0,
        background: white, borderRight: `1px solid ${border}`,
        display: "flex", flexDirection: "column",
        padding: "16px 10px", gap: 2,
        position: "sticky", top: 44, height: "calc(100vh - 44px)",
        overflowY: "auto",
      }}>
        {/* Logo mark — compact, just the gradient C */}
        <div style={{
          display:"flex", alignItems:"center", gap:9,
          padding:"12px 12px 14px",
          borderBottom:`1px solid ${border}`, marginBottom:10,
        }}>
          <div style={{
            width:28, height:28, borderRadius:8, flexShrink:0,
            background:`linear-gradient(135deg, ${pink}, ${gold})`,
            display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:12, fontWeight:800, color:white,
          }}>C</div>
          <div style={{ fontSize:12, fontWeight:700, color:dark, letterSpacing:-.2 }}>Casa Creative</div>
        </div>

        {navItems.map(n => (
          <NavItem key={n.id} {...n} active={activeNav} onClick={setActiveNav}/>
        ))}

        <div style={{ flex:1 }}/>

        {/* Slim user row — just avatar + role, no name repeat */}
        <div style={{ borderTop:`1px solid ${border}`, paddingTop:10, margin:"0 2px" }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, padding:"6px 10px" }}>
            <div style={{
              width:24, height:24, borderRadius:7, flexShrink:0,
              background:`linear-gradient(135deg, ${pink}, ${gold})`,
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:10, fontWeight:800, color:white,
            }}>C</div>
            <div style={{ fontSize:10, color:muted, fontWeight:500 }}>Cindy Vee · Manager</div>
          </div>
        </div>
      </div>

      {/* ── Main Content ─────────────────────────────────────────────────── */}
      <div style={{ flex:1, padding:"28px 30px 48px", overflowY:"auto", minWidth:0 }}>

        {activeNav === "dashboard" && (
          <DashboardPanel
            roleClients={roleClients} todos={todos} events={events}
            pipeline={pipeline} confirmed={confirmed}
            posts={posts} journeys={journeys}
            onAddClient={() => setShowAddClient(true)}
            onNav={setActiveNav}
          />
        )}
        {activeNav === "clients" && (
          <ClientsPanel
            roleClients={roleClients} todos={todos}
            posts={posts} journeys={journeys}
            onSelect={onSelect}
            onAddClient={() => setShowAddClient(true)}
          />
        )}
        {activeNav === "calendar" && (
          <CalendarPanel
            events={events} clients={clients}
            setEvents={setEvents} keyDates={keyDates} setKeyDates={setKeyDates}
            posts={posts} journeys={journeys} callNotes={callNotes}
          />
        )}
        {activeNav === "tasks" && (
          <TasksPanel roleClients={roleClients} todos={todos} updateTodo={updateTodo}/>
        )}
        {activeNav === "sponsorships" && (
          <SponsorshipsPanel
            pipeline={pipeline} confirmed={confirmed}
            setPipeline={sp.setPipeline} setConfirmed={sp.setConfirmed}
            spTab={sp.spTab} setSpTab={sp.setSpTab}
            modal={sp.modal} setModal={sp.setModal}
            clients={clients}
          />
        )}
        {activeNav === "logins" && (
          <SponsorLoginsPanel
            sponsorLogins={sponsorLogins || []}
            setSponsorLogins={setSponsorLogins}
            clients={clients}
          />
        )}
        {activeNav === "reports" && (
          <ReportsPanel roleClients={roleClients} todos={todos} posts={posts} pipeline={pipeline} confirmed={confirmed} events={events}/>
        )}
        {activeNav === "vault" && (
          <VaultPanel passwords={passwords} setPasswords={setPasswords} pwsVisible={pwsVisible} setPwsVisible={setPwsVisible}/>
        )}
        {activeNav === "profile" && <ProfilePanel/>}

      </div>

      {/* ── Modals ───────────────────────────────────────────────────────── */}
      {showAddClient && (
        <AddClientModal
          onSave={c => { setClients(p=>[...p,c]); setShowAddClient(false); }}
          onClose={() => setShowAddClient(false)}
        />
      )}
    </div>
  );
}
