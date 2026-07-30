import { useState } from "react";
import { ClientAvatar } from "../ui";

const pink   = "#B5195F";
const rose   = "#8E1048";
const gold   = "#C9A96E";
const pl     = "#FFF0F5";
const pb     = "#F9A8C9";
const border = "#F0ECF0";
const muted  = "#A89AA8";
const dark   = "#2D1F2D";
const white  = "#FFFFFF";

export default function AppHeader({
  role, isManager, selClient, preview,
  onBack, onLogout, onPreview,
  todos, events, keyDates,
  notifOpen, setNotifOpen,
}) {
  const allTodos = Object.entries(todos || {}).flatMap(([cid, list]) =>
    (list || []).map(t => ({ ...t, clientId: cid }))
  );
  const today = new Date().toISOString().slice(0, 10);
  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 7);
  const nextWeekStr = nextWeek.toISOString().slice(0, 10);

  const overdue  = allTodos.filter(t => t.dueDate && t.dueDate < today && t.status !== "Complete");
  const urgent   = allTodos.filter(t => t.priority === "Urgent" && t.status !== "Complete");
  const upcoming = (events || []).filter(e => e.date >= today && e.date <= nextWeekStr);
  const notifCount = overdue.length + upcoming.length + (urgent.length > 0 ? 1 : 0);

  const fmt = d => { if (!d) return "—"; const [y,m,day]=d.split("-"); return `${parseInt(m)}/${parseInt(day)}/${y}`; };
  const daysUntil = ds => { const d=new Date(ds+"T12:00:00"); const n=new Date(); n.setHours(0,0,0,0); return Math.ceil((d-n)/86400000); };

  const MONTHS_SHORT = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  const roleLabel = {
    manager:"Manager", vicSerg:"Vic & Sergio",
    cneSponsorship:"CNE Sponsorship", poderosa:"Poderosa",
    moni:"Moni", dibze:"Dibze",
  };

  return (
    <div style={{
      background: white, borderBottom: `1px solid ${border}`,
      padding: "0 20px 0 24px", height: 44,
      display: "flex", alignItems: "center", justifyContent: "space-between",
      position: "sticky", top: 0, zIndex: 200,
      boxShadow: "0 1px 3px rgba(181,25,95,.04)",
    }}>

      {/* Left — logo mark, then breadcrumb when in a client */}
      <div style={{ display:"flex", alignItems:"center", gap:14 }}>
        <img src="/casa-creative-logo.png" alt="Casa Creative" style={{ height:22, width:"auto", flexShrink:0 }}/>
        <div style={{ display:"flex", alignItems:"center", gap:6, fontSize:12, color:muted }}>
{selClient ? (
          <>
            {isManager && (
              <>
                <button onClick={onBack} style={{
                  background:"none", border:"none", cursor:"pointer",
                  color:muted, fontSize:12, padding:0, fontFamily:"inherit",
                  display:"flex", alignItems:"center", gap:4,
                }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={muted} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="15 18 9 12 15 6"/>
                  </svg>
                  Dashboard
                </button>
                <span style={{ color:border, fontSize:14 }}>›</span>
              </>
            )}
            <ClientAvatar client={selClient} size={20}/>
            <span style={{ fontWeight:700, color:dark }}>{selClient.name}</span>
          </>
        ) : null}
        </div>
      </div>

      {/* Right — utility controls only */}
      <div style={{ display:"flex", alignItems:"center", gap:6 }}>

        {/* Preview mode toggle — only when inside a client as manager */}
        {isManager && selClient && (
          <button onClick={onPreview} style={{
            background: preview ? pl : "transparent",
            border: `1px solid ${preview ? pb : border}`,
            borderRadius: 7, padding: "4px 10px",
            fontSize: 10, cursor: "pointer",
            color: preview ? pink : muted, fontWeight: 600,
            fontFamily:"inherit", transition: "all .15s",
          }}>
            {preview ? "Exit Preview" : "Preview"}
          </button>
        )}

        {/* Role chip — quiet, no icon */}
        <div style={{
          fontSize: 10, color: muted,
          border: `1px solid ${border}`,
          borderRadius: 7, padding: "4px 10px",
          fontWeight: 600, letterSpacing:.2,
          background: "#FAF8FA",
        }}>
          {roleLabel[role] || role}
        </div>

        {/* Notification bell — manager only */}
        {isManager && (
          <div style={{ position:"relative" }}>
            <button
              onClick={() => setNotifOpen && setNotifOpen(o => !o)}
              style={{
                background: notifOpen ? pl : "transparent",
                border: `1px solid ${notifOpen ? pb : border}`,
                borderRadius: 7, padding: "5px 9px",
                cursor: "pointer", display:"flex", alignItems:"center",
                transition: "all .15s", position:"relative",
              }}
              title="Notifications"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                stroke={notifOpen ? pink : muted} strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
              {notifCount > 0 && (
                <span style={{
                  position:"absolute", top:-3, right:-3,
                  background: pink, color: white,
                  borderRadius:"50%", width:14, height:14,
                  fontSize:8, fontWeight:700,
                  display:"flex", alignItems:"center", justifyContent:"center",
                  border:`2px solid ${white}`,
                }}>{notifCount > 9 ? "9+" : notifCount}</span>
              )}
            </button>

            {/* Notification dropdown */}
            {notifOpen && (
              <div style={{
                position:"absolute", right:0, top:"calc(100% + 6px)",
                width:320, background:white, borderRadius:12,
                border:`1px solid ${border}`,
                boxShadow:"0 8px 28px rgba(181,25,95,.11)",
                zIndex:300, overflow:"hidden",
              }}>
                <div style={{
                  padding:"12px 16px 10px",
                  borderBottom:`1px solid ${border}`,
                  display:"flex", justifyContent:"space-between", alignItems:"center",
                }}>
                  <div style={{ fontSize:12, fontWeight:700, color:dark }}>Notifications</div>
                  {notifCount > 0 && (
                    <span style={{
                      background:pink+"15", color:pink,
                      border:`1px solid ${pink}25`, borderRadius:20,
                      padding:"1px 8px", fontSize:10, fontWeight:700,
                    }}>{notifCount} alerts</span>
                  )}
                </div>
                <div style={{ maxHeight:320, overflowY:"auto" }}>
                  {notifCount === 0 ? (
                    <div style={{ padding:"22px", textAlign:"center", color:muted, fontSize:12 }}>
                      No active alerts
                    </div>
                  ) : (
                    <>
                      {overdue.map((t,i) => (
                        <div key={"od"+i} style={{
                          padding:"10px 16px", borderBottom:`1px solid #FAF8FA`,
                          borderLeft:`3px solid #C0392B`,
                        }}>
                          <div style={{ fontSize:12, fontWeight:600, color:dark }}>Overdue Task</div>
                          <div style={{ fontSize:11, color:"#9A8F99", marginTop:2 }}>
                            {t.task} · Due {fmt(t.dueDate)}
                          </div>
                        </div>
                      ))}
                      {urgent.length > 0 && (
                        <div style={{
                          padding:"10px 16px", borderBottom:`1px solid #FAF8FA`,
                          borderLeft:`3px solid #B85C00`,
                        }}>
                          <div style={{ fontSize:12, fontWeight:600, color:dark }}>
                            {urgent.length} Urgent {urgent.length===1?"Task":"Tasks"} Pending
                          </div>
                          <div style={{ fontSize:11, color:"#9A8F99", marginTop:2 }}>
                            Review your task board for items requiring immediate attention
                          </div>
                        </div>
                      )}
                      {upcoming.map((ev,i) => {
                        const days = daysUntil(ev.date);
                        const d = new Date(ev.date+"T12:00:00");
                        return (
                          <div key={"ev"+i} style={{
                            padding:"10px 16px", borderBottom:`1px solid #FAF8FA`,
                            borderLeft:`3px solid ${pink}`,
                          }}>
                            <div style={{ fontSize:12, fontWeight:600, color:dark }}>Upcoming Event</div>
                            <div style={{ fontSize:11, color:"#9A8F99", marginTop:2 }}>
                              {ev.name} · {d.getDate()} {MONTHS_SHORT[d.getMonth()]} ·{" "}
                              {days===0?"Today":days===1?"Tomorrow":`In ${days} days`}
                            </div>
                          </div>
                        );
                      })}
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Log out — text only, no box by default */}
        <button onClick={onLogout}
          style={{
            background:"none", border:"none",
            padding:"4px 8px", fontSize:11,
            cursor:"pointer", color:muted,
            fontWeight:500, fontFamily:"inherit",
            transition:"color .15s",
          }}
          onMouseEnter={e => { e.currentTarget.style.color = dark; }}
          onMouseLeave={e => { e.currentTarget.style.color = muted; }}
        >
          Log out
        </button>
      </div>
    </div>
  );
}
