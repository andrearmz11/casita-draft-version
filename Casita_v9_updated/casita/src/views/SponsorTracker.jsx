// ── SponsorTracker.jsx — Casita v9 ───────────────────────────────────────────
// Standalone full-screen view for the cneSponsorship role.
// Also rendered inside ManagerDash's Sponsorships panel via the same import.
//
// Props:
//   pipeline       — array of pipeline prospect objects
//   confirmed      — array of confirmed deal objects
//   setPipeline    — state setter
//   setConfirmed   — state setter
//   spTab          — "pipeline" | "confirmed"  (controlled tab)
//   setSpTab       — tab setter
//   canEdit        — bool: true for manager & cneSponsorship roles
//   modal          — shared modal state (pass from App)
//   setModal       — modal state setter
//   clientId       — if set, new entries are auto-tagged to this client
//   clients        — full client list (shows client dropdown in manager view)

import { useState } from "react";
import { PIPE_SC } from "../data/constants";
import { PipelineModal, ConfirmedModal } from "../modals";
import { ClientAvatar } from "../ui";

// ── Design tokens ─────────────────────────────────────────────────────────────
const pink      = "#B5195F";
const rose      = "#8E1048";
const gold      = "#C9A96E";
const pl        = "#FFF0F5";
const pb        = "#F9A8C9";
const bg        = "#F7F5F7";
const white     = "#FFFFFF";
const border    = "#F0ECF0";
const softBg    = "#FAF8FA";
const muted     = "#A89AA8";
const dark      = "#2D1F2D";
const textSoft  = "#6B5D6A";

const success   = "#1A7A4A";
const successBg = "#E8F5EE";
const danger    = "#C0392B";
const dangerBg  = "#FDEDEC";
const warn      = "#B45309";
const warnBg    = "#FEF3E2";
const purple    = "#6B3FA0";
const purpleBg  = "#F5F3FF";
const teal      = "#0F766E";
const tealBg    = "#F0FDF9";

const shadow    = "0 1px 6px rgba(181,25,95,.06), 0 2px 16px rgba(181,25,95,.04)";
const shadowHv  = "0 4px 20px rgba(181,25,95,.11), 0 1px 6px rgba(181,25,95,.06)";

// ── Primitives ────────────────────────────────────────────────────────────────

function Card({ children, style = {}, pad = "20px 22px" }) {
  return (
    <div style={{
      background: white, borderRadius: 14, border: `1px solid ${border}`,
      boxShadow: shadow, padding: pad, ...style,
    }}>
      {children}
    </div>
  );
}

function SectionLabel({ children, style = {} }) {
  return (
    <div style={{
      fontSize: 10, fontWeight: 700, color: muted,
      textTransform: "uppercase", letterSpacing: 1.3,
      marginBottom: 12, ...style,
    }}>
      {children}
    </div>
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
    primary: { background: hov ? rose : pink, color: white, padding: "8px 18px", boxShadow: hov ? shadowHv : shadow },
    ghost:   { background: hov ? pl : white, color: hov ? pink : textSoft, padding: "7px 14px", border: `1px solid ${hov ? pb : border}` },
    soft:    { background: hov ? pb + "40" : pl, color: pink, padding: "7px 14px", border: `1px solid ${pb}` },
  };
  return (
    <button
      onClick={!disabled ? onClick : undefined}
      onMouseEnter={() => !disabled && setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{ ...base, ...v[variant] }}
    >
      {children}
    </button>
  );
}

function StatusPill({ status }) {
  const color = PIPE_SC[status] || muted;
  const bgMap = {
    "#aaa": "#f5f5f5", "#B45309": warnBg, "#6B3FA0": purpleBg,
    "#0F766E": tealBg, "#16a34a": successBg, "#dc2626": dangerBg,
  };
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      background: bgMap[color] || "#f5f5f5", color,
      border: `1px solid ${color}28`,
      borderRadius: 20, padding: "3px 10px",
      fontSize: 10, fontWeight: 700, whiteSpace: "nowrap",
    }}>
      <span style={{ width: 5, height: 5, borderRadius: "50%", background: color, display: "inline-block" }}/>
      {status}
    </span>
  );
}

function CheckIcon({ done }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", justifyContent: "center",
      width: 18, height: 18, borderRadius: "50%",
      background: done ? successBg : softBg,
      border: `1px solid ${done ? success : border}`,
      fontSize: 9, color: done ? success : muted, flexShrink: 0,
    }}>
      {done ? "✓" : "—"}
    </span>
  );
}

function StatCard({ label, value, sub, accent = dark, icon }) {
  return (
    <Card pad="18px 20px">
      <SectionLabel>{label}</SectionLabel>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
        <div style={{ fontSize: 28, fontWeight: 800, color: accent, letterSpacing: -1 }}>{value}</div>
        {icon && <div style={{ color: accent, opacity: .5, fontSize: 20 }}>{icon}</div>}
      </div>
      {sub && <div style={{ fontSize: 11, color: textSoft, marginTop: 6 }}>{sub}</div>}
    </Card>
  );
}

function fmt(ds) {
  if (!ds) return "—";
  const [y, m, d] = ds.split("-");
  return `${parseInt(m)}/${parseInt(d)}/${y}`;
}

// ── Pipeline Table ────────────────────────────────────────────────────────────
function PipelineTable({ pipeline, onEdit, canEdit, clients }) {
  const [search, setSearch]   = useState("");
  const [statusF, setStatusF] = useState("all");

  const statuses = ["all", "Not Contacted", "Outreach Sent", "In Talks", "Proposal Sent", "Confirmed", "Declined"];

  const filtered = (pipeline || []).filter(p => {
    const q = search.toLowerCase();
    const matchSearch = !search
      || (p.company||"").toLowerCase().includes(q)
      || (p.contactName||"").toLowerCase().includes(q)
      || (p.eventName||"").toLowerCase().includes(q)
      || (p.sponsorType||"").toLowerCase().includes(q);
    const matchStatus = statusF === "all" || p.status === statusF;
    return matchSearch && matchStatus;
  });

  const ORDER = { "Not Contacted":0,"Outreach Sent":1,"In Talks":2,"Proposal Sent":3,"Confirmed":4,"Declined":5 };
  const sorted = [...filtered].sort((a, b) =>
    (ORDER[a.status]||0) - (ORDER[b.status]||0) || (a.company||"").localeCompare(b.company||"")
  );

  // Show client column only in manager view (when clients list is passed)
  const showClientCol = clients && clients.length > 0;
  const colTemplate = showClientCol
    ? "1.4fr 1fr 1fr 1fr 1fr 1.2fr 1fr 80px"
    : "1.8fr 1.2fr 1fr 1fr 1.2fr 1fr 80px";
  const headers = showClientCol
    ? ["Company", "Client", "Contact", "Event", "Sponsor Type", "Status", "Target $", ""]
    : ["Company", "Contact", "Event", "Sponsor Type", "Status", "Target $", ""];

  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by company, contact, event..."
          style={{
            flex: 1, minWidth: 180, border: `1px solid ${border}`,
            borderRadius: 9, padding: "8px 13px", fontSize: 12,
            color: dark, outline: "none", background: white, fontFamily: "inherit",
          }}
        />
        <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
          {statuses.map(s => (
            <button key={s} onClick={() => setStatusF(s)} style={{
              border: statusF === s ? `1px solid ${pink}` : `1px solid ${border}`,
              background: statusF === s ? pl : white,
              color: statusF === s ? pink : muted,
              borderRadius: 8, padding: "6px 11px", fontSize: 11, fontWeight: 600,
              cursor: "pointer", fontFamily: "inherit", transition: "all .14s", whiteSpace: "nowrap",
            }}>
              {s === "all" ? "All" : s}
            </button>
          ))}
        </div>
      </div>

      {sorted.length === 0 ? (
        <Card pad="48px 24px" style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: dark, marginBottom: 8 }}>
            {search || statusF !== "all" ? "No matches found" : "No pipeline prospects yet"}
          </div>
          <div style={{ fontSize: 12, color: muted }}>
            {search || statusF !== "all"
              ? "Try adjusting the search or filter."
              : canEdit ? "Click + Add Prospect to start tracking your pipeline." : "No pipeline data yet."}
          </div>
        </Card>
      ) : (
        <Card pad="0" style={{ overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: colTemplate, background: pl, borderBottom: `1px solid ${pb}30`, padding: "10px 20px" }}>
            {headers.map(h => (
              <div key={h} style={{ fontSize: 10, fontWeight: 700, color: pink, textTransform: "uppercase", letterSpacing: 1 }}>{h}</div>
            ))}
          </div>
          {sorted.map((p, i) => {
            const cl = clients?.find(c => c.id === p.clientId);
            return (
              <div key={p.id || i} style={{
                display: "grid", gridTemplateColumns: colTemplate,
                padding: "13px 20px",
                borderBottom: i < sorted.length - 1 ? `1px solid ${border}` : "none",
                background: p.status === "Declined" ? softBg : white,
                alignItems: "center", opacity: p.status === "Declined" ? .65 : 1,
              }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: dark }}>{p.company || "—"}</div>
                  {p.eventDate && <div style={{ fontSize: 10, color: muted, marginTop: 2 }}>Event: {fmt(p.eventDate)}</div>}
                </div>
                {showClientCol && (
                  <div style={{ fontSize: 11, color: cl ? pink : muted, fontWeight: cl ? 600 : 400 }}>
                    {cl ? <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><ClientAvatar client={cl} size={16}/> {cl.name}</span> : "—"}
                  </div>
                )}
                <div style={{ fontSize: 12, color: textSoft }}>
                  <div>{p.contactName || "—"}</div>
                  {p.email && <div style={{ fontSize: 10, color: muted }}>{p.email}</div>}
                </div>
                <div style={{ fontSize: 12, color: textSoft }}>{p.eventName || "—"}</div>
                <div style={{ fontSize: 12, color: textSoft }}>{p.sponsorType || "—"}</div>
                <div><StatusPill status={p.status || "Not Contacted"}/></div>
                <div style={{ fontSize: 13, fontWeight: 700, color: p.targetAmount ? dark : muted }}>
                  {p.targetAmount ? `$${parseFloat(p.targetAmount).toLocaleString()}` : "—"}
                </div>
                <div>
                  {canEdit && (
                    <button onClick={() => onEdit(p)} style={{
                      background: pl, border: `1px solid ${pb}`,
                      borderRadius: 7, padding: "5px 11px",
                      fontSize: 11, fontWeight: 600, color: pink,
                      cursor: "pointer", fontFamily: "inherit",
                    }}>Edit</button>
                  )}
                </div>
              </div>
            );
          })}
        </Card>
      )}
    </div>
  );
}

// ── Confirmed Table ───────────────────────────────────────────────────────────
function ConfirmedTable({ confirmed, onEdit, canEdit, clients }) {
  const [search, setSearch] = useState("");

  const filtered = (confirmed || []).filter(c => {
    const q = search.toLowerCase();
    return !search
      || (c.company||"").toLowerCase().includes(q)
      || (c.event||"").toLowerCase().includes(q)
      || (c.sponsorType||"").toLowerCase().includes(q);
  });

  const sorted = [...filtered].sort((a, b) => (a.company||"").localeCompare(b.company||""));

  const CHECKS = [
    { key: "contractSigned",        label: "Contract" },
    { key: "invoiceSent",           label: "Invoice"  },
    { key: "paid",                  label: "Paid"     },
    { key: "deliverablesCompleted", label: "Delivered"},
    { key: "recapSent",             label: "Recap"    },
  ];

  const showClientCol = clients && clients.length > 0;
  const colTemplate = showClientCol
    ? "1.4fr 1fr 1fr 1fr 1fr repeat(5,56px) 80px"
    : "1.6fr 1fr 1fr 1fr repeat(5,56px) 80px";
  const headers = showClientCol
    ? ["Company", "Client", "Event", "Type", "Amount", ...CHECKS.map(c => c.label), ""]
    : ["Company", "Event", "Type", "Amount", ...CHECKS.map(c => c.label), ""];

  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search confirmed deals..."
          style={{
            flex: 1, border: `1px solid ${border}`,
            borderRadius: 9, padding: "8px 13px", fontSize: 12,
            color: dark, outline: "none", background: white, fontFamily: "inherit",
          }}
        />
      </div>

      {sorted.length === 0 ? (
        <Card pad="48px 24px" style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: dark, marginBottom: 8 }}>
            {search ? "No matches found" : "No confirmed deals yet"}
          </div>
          <div style={{ fontSize: 12, color: muted }}>
            {search ? "Try adjusting the search." : canEdit ? "Click + Add Deal to record a confirmed sponsorship." : "No confirmed deals yet."}
          </div>
        </Card>
      ) : (
        <Card pad="0" style={{ overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: colTemplate, background: pl, borderBottom: `1px solid ${pb}30`, padding: "10px 20px" }}>
            {headers.map(h => (
              <div key={h} style={{ fontSize: 10, fontWeight: 700, color: pink, textTransform: "uppercase", letterSpacing: 1 }}>{h}</div>
            ))}
          </div>
          {sorted.map((c, i) => {
            const allDone = CHECKS.every(ch => c[ch.key]);
            const cl = clients?.find(x => x.id === c.clientId);
            return (
              <div key={c.id || i} style={{
                display: "grid", gridTemplateColumns: colTemplate,
                padding: "13px 20px",
                borderBottom: i < sorted.length - 1 ? `1px solid ${border}` : "none",
                background: allDone ? successBg + "60" : white,
                alignItems: "center",
              }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: dark }}>{c.company || "—"}</div>
                  {c.notes && <div style={{ fontSize: 10, color: muted, marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.notes}</div>}
                </div>
                {showClientCol && (
                  <div style={{ fontSize: 11, color: cl ? pink : muted, fontWeight: cl ? 600 : 400 }}>
                    {cl ? <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><ClientAvatar client={cl} size={16}/> {cl.name}</span> : "—"}
                  </div>
                )}
                <div style={{ fontSize: 12, color: textSoft }}>{c.event || "—"}</div>
                <div style={{ fontSize: 12, color: textSoft }}>{c.sponsorType || "—"}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: success }}>
                  {c.amount ? `$${parseFloat(c.amount).toLocaleString()}` : "—"}
                </div>
                {CHECKS.map(ch => (
                  <div key={ch.key} style={{ display: "flex", justifyContent: "center" }}>
                    <CheckIcon done={!!c[ch.key]}/>
                  </div>
                ))}
                <div>
                  {canEdit && (
                    <button onClick={() => onEdit(c)} style={{
                      background: pl, border: `1px solid ${pb}`,
                      borderRadius: 7, padding: "5px 11px",
                      fontSize: 11, fontWeight: 600, color: pink,
                      cursor: "pointer", fontFamily: "inherit",
                    }}>Edit</button>
                  )}
                </div>
              </div>
            );
          })}
        </Card>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN EXPORT
// ═══════════════════════════════════════════════════════════════════════════════
export default function SponsorTracker({
  pipeline, confirmed,
  setPipeline, setConfirmed,
  spTab = "pipeline", setSpTab,
  canEdit = false,
  modal, setModal,
  clientId = null,
  clients = null,
}) {
  const [localModal, setLocalModal] = useState(null);

  const activeModal = modal      || localModal;
  const openModal   = setModal   || setLocalModal;
  const closeModal  = setModal   ? () => setModal(null) : () => setLocalModal(null);

  // ── Derived metrics ────────────────────────────────────────────────────────
  const pipeTotal = (pipeline  || []).reduce((s, p) => s + (parseFloat(p.targetAmount) || 0), 0);
  const confTotal = (confirmed || []).reduce((s, c) => s + (parseFloat(c.amount)       || 0), 0);
  const convRate  = pipeTotal > 0 ? Math.round((confTotal / pipeTotal) * 100) : 0;

  const activeProspects     = (pipeline  || []).filter(p => p.status !== "Declined" && p.status !== "Confirmed").length;
  const pendingDeliverables = (confirmed || []).filter(c => !c.deliverablesCompleted).length;

  const byStatus = (pipeline || []).reduce((acc, p) => {
    acc[p.status] = (acc[p.status] || 0) + 1;
    return acc;
  }, {});

  // ── Page subtitle — dynamic when inside a client tab ─────────────────────
  const clientName = clientId && clients
    ? (clients.find(c => c.id === clientId)?.name || "")
    : null;
  const subtitle = clientName
    ? `${clientName} — pipeline prospects and confirmed deals`
    : "All clients — pipeline prospects and confirmed deals";

  // ── Save handlers — auto-stamp clientId on new entries ────────────────────
  const savePipeline = (d) => {
    if (d.id) {
      setPipeline(p => p.map(x => x.id === d.id ? d : x));
    } else {
      setPipeline(p => [...p, { ...d, id: Date.now(), clientId: clientId || d.clientId || null }]);
    }
    closeModal();
  };

  const deletePipeline = (id) => {
    setPipeline(p => p.filter(x => x.id !== id));
    closeModal();
  };

  const saveConfirmed = (d) => {
    if (d.id) {
      setConfirmed(p => p.map(x => x.id === d.id ? d : x));
    } else {
      setConfirmed(p => [...p, { ...d, id: Date.now(), clientId: clientId || d.clientId || null }]);
    }
    closeModal();
  };

  const deleteConfirmed = (id) => {
    setConfirmed(p => p.filter(x => x.id !== id));
    closeModal();
  };

  return (
    <div style={{ fontFamily: "'DM Sans', system-ui, -apple-system, sans-serif" }}>

      {/* ── Page header ───────────────────────────────────────────────────── */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 26 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: dark, letterSpacing: -.4 }}>
            Sponsorship Tracker
          </h2>
          <p style={{ margin: "4px 0 0", fontSize: 12, color: textSoft }}>{subtitle}</p>
        </div>
        {canEdit && (
          <div style={{ display: "flex", gap: 8 }}>
            <Btn variant="ghost" onClick={() => openModal({ type: "pipeline", data: null })}>
              + Add Prospect
            </Btn>
            <Btn variant="primary" onClick={() => openModal({ type: "confirmed", data: null })}>
              + Add Deal
            </Btn>
          </div>
        )}
      </div>

      {/* ── Summary stats ─────────────────────────────────────────────────── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 20 }}>
        <StatCard label="Pipeline Value"        value={`$${pipeTotal.toLocaleString()}`}  sub={`${(pipeline||[]).length} prospects total`}         accent={dark}                                                  />
        <StatCard label="Confirmed Revenue"     value={`$${confTotal.toLocaleString()}`}  sub={`${(confirmed||[]).length} deals closed`}            accent={pink}                                                  />
        <StatCard label="Conversion Rate"       value={`${convRate}%`}                    sub={`${activeProspects} prospects in progress`}          accent={convRate >= 50 ? success : convRate >= 25 ? warn : dark}/>
        <StatCard label="Pending Deliverables"  value={pendingDeliverables}               sub={pendingDeliverables > 0 ? "confirmed deals needing action" : "All deliverables complete"} accent={pendingDeliverables > 0 ? warn : success}/>
      </div>

      {/* ── Pipeline status strip ─────────────────────────────────────────── */}
      {(pipeline || []).length > 0 && (
        <Card pad="14px 20px" style={{ marginBottom: 20, display: "flex", gap: 20, flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: muted, textTransform: "uppercase", letterSpacing: 1.2 }}>
            Pipeline Status
          </div>
          {Object.entries(PIPE_SC).map(([status, color]) => {
            const count = byStatus[status] || 0;
            if (!count) return null;
            return (
              <div key={status} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: color }}/>
                <span style={{ fontSize: 11, color: textSoft, fontWeight: 500 }}>{status}</span>
                <span style={{ fontSize: 11, fontWeight: 800, color: dark }}>{count}</span>
              </div>
            );
          })}
        </Card>
      )}

      {/* ── Tab switcher ──────────────────────────────────────────────────── */}
      <div style={{ display: "flex", gap: 4, marginBottom: 20, background: border + "80", borderRadius: 10, padding: 4, width: "fit-content" }}>
        {[
          { id: "pipeline",  label: `Pipeline (${(pipeline||[]).length})` },
          { id: "confirmed", label: `Confirmed (${(confirmed||[]).length})` },
        ].map(t => (
          <button key={t.id} onClick={() => setSpTab(t.id)} style={{
            background: spTab === t.id ? pink : "transparent",
            color: spTab === t.id ? white : muted,
            border: "none", borderRadius: 7, padding: "7px 18px",
            fontSize: 12, fontWeight: 600, cursor: "pointer",
            fontFamily: "inherit", transition: "all .14s",
          }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Content ───────────────────────────────────────────────────────── */}
      {spTab === "pipeline" ? (
        <PipelineTable
          pipeline={pipeline}
          canEdit={canEdit}
          clients={clients}
          onEdit={(p) => openModal({ type: "pipeline", data: p })}
        />
      ) : (
        <ConfirmedTable
          confirmed={confirmed}
          canEdit={canEdit}
          clients={clients}
          onEdit={(c) => openModal({ type: "confirmed", data: c })}
        />
      )}

      {/* ── Modals ────────────────────────────────────────────────────────── */}
      {activeModal?.type === "pipeline" && (
        <PipelineModal
          existing={activeModal.data}
          onSave={savePipeline}
          onDelete={activeModal.data ? () => deletePipeline(activeModal.data.id) : undefined}
          onClose={closeModal}
          clients={clients}
        />
      )}
      {activeModal?.type === "confirmed" && (
        <ConfirmedModal
          existing={activeModal.data}
          onSave={saveConfirmed}
          onDelete={activeModal.data ? () => deleteConfirmed(activeModal.data.id) : undefined}
          onClose={closeModal}
          clients={clients}
        />
      )}
    </div>
  );
}
