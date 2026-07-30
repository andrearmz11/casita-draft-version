// ── LogisticsTab.jsx — Casita v9 ─────────────────────────────────────────────
// Operational hub for each client. Contains:
//   1. Platform Account Info
//   2. Brand Assets Quick Reference
//   3. Hashtag Bank
//   4. Caption Templates / Swipe File
//   5. Posting Checklist
//   6. Brand Outreach Tracker
//
// Props:
//   client       — current client object
//   isManager    — bool
//   outreach     — full outreach array from App state
//   setOutreach  — state setter
//   hashtags     — full hashtags object { [clientId]: [...sets] }
//   setHashtags  — state setter
//   setClients   — state setter (for saving brand assets + account info to client)

import { useState } from "react";
import { OutreachModal } from "../modals";

// ── Design tokens ─────────────────────────────────────────────────────────────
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
  danger:  "#C0392B",
  dangerBg:"#FDEDEC",
  warn:    "#B45309",
  warnBg:  "#FEF3E2",
};

const shadow = "0 1px 6px rgba(181,25,95,.06), 0 2px 16px rgba(181,25,95,.04)";

const OUTREACH_SC = {
  "Not Contacted":  { bg: "#F3F4F6", color: "#6B7280" },
  "Outreach Sent":  { bg: C.warnBg,   color: C.warn   },
  "Responded":      { bg: "#EDE9FE",  color: "#6B3FA0" },
  "Call Scheduled": { bg: "#E0F2FE",  color: "#0369A1" },
  "Proposal Sent":  { bg: "#ECFDF5",  color: "#065F46" },
  "Converted":      { bg: C.successBg,color: C.success },
  "Not Interested": { bg: C.dangerBg, color: C.danger  },
};

// ── Primitives ────────────────────────────────────────────────────────────────
function Card({ children, style = {}, pad = "20px 22px" }) {
  return (
    <div style={{
      background: C.white, borderRadius: 14,
      border: `1px solid ${C.border}`, boxShadow: shadow,
      padding: pad, ...style,
    }}>
      {children}
    </div>
  );
}

function SectionHeader({ title, subtitle, action }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
      <div>
        <div style={{ fontSize: 13, fontWeight: 800, color: C.dark, letterSpacing: -0.2 }}>{title}</div>
        {subtitle && <div style={{ fontSize: 11, color: C.soft, marginTop: 2 }}>{subtitle}</div>}
      </div>
      {action}
    </div>
  );
}

function Label({ children }) {
  return (
    <div style={{ fontSize: 9, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: 1.2, marginBottom: 5 }}>
      {children}
    </div>
  );
}

function Inp({ value, onChange, placeholder = "", type = "text", disabled = false }) {
  return (
    <input
      type={type}
      value={value || ""}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      style={{
        width: "100%", border: `1px solid ${C.border}`, borderRadius: 8,
        padding: "8px 11px", fontSize: 12, outline: "none", boxSizing: "border-box",
        background: disabled ? C.bg : C.white, color: C.dark, fontFamily: "inherit",
        transition: "border-color .15s",
      }}
      onFocus={e => e.target.style.borderColor = C.pb}
      onBlur={e => e.target.style.borderColor = C.border}
    />
  );
}

function TA({ value, onChange, placeholder = "", rows = 3, disabled = false }) {
  return (
    <textarea
      value={value || ""}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      disabled={disabled}
      style={{
        width: "100%", border: `1px solid ${C.border}`, borderRadius: 8,
        padding: "8px 11px", fontSize: 12, outline: "none", boxSizing: "border-box",
        resize: "vertical", background: disabled ? C.bg : C.white,
        color: C.dark, fontFamily: "inherit", lineHeight: 1.6,
      }}
      onFocus={e => e.target.style.borderColor = C.pb}
      onBlur={e => e.target.style.borderColor = C.border}
    />
  );
}

function Btn({ children, onClick, variant = "ghost", small = false, danger = false }) {
  const [hov, setHov] = useState(false);
  const base = {
    border: "none", cursor: "pointer", borderRadius: 8, fontWeight: 600,
    fontSize: small ? 11 : 12, display: "inline-flex", alignItems: "center",
    gap: 5, transition: "all .15s", fontFamily: "inherit",
    padding: small ? "5px 10px" : "8px 16px",
  };
  const v = {
    primary: { background: hov ? C.rose : C.pink, color: C.white, boxShadow: hov ? "0 4px 12px rgba(181,25,95,.3)" : "none" },
    ghost:   { background: hov ? C.pl : C.white, color: hov ? C.pink : C.soft, border: `1px solid ${hov ? C.pb : C.border}` },
    soft:    { background: hov ? C.pb + "50" : C.pl, color: C.pink, border: `1px solid ${C.pb}` },
    danger:  { background: hov ? "#FEE2E2" : C.white, color: C.danger, border: `1px solid ${hov ? "#FECACA" : C.border}` },
  };
  return (
    <button
      onClick={onClick}
      style={{ ...base, ...(danger ? v.danger : v[variant]) }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
    >
      {children}
    </button>
  );
}

function StatusBadge({ status }) {
  const s = OUTREACH_SC[status] || { bg: "#f3f4f6", color: "#6b7280" };
  return (
    <span style={{
      background: s.bg, color: s.color,
      border: `1px solid ${s.color}28`,
      borderRadius: 20, padding: "2px 10px",
      fontSize: 10, fontWeight: 700, whiteSpace: "nowrap",
    }}>
      {status}
    </span>
  );
}

function CopyBtn({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };
  return (
    <button onClick={copy} style={{
      background: copied ? C.successBg : C.pl,
      border: `1px solid ${copied ? C.success + "40" : C.pb}`,
      borderRadius: 7, padding: "4px 10px", fontSize: 10, fontWeight: 700,
      color: copied ? C.success : C.pink, cursor: "pointer",
      fontFamily: "inherit", flexShrink: 0, transition: "all .2s",
    }}>
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// SECTION 1 — Platform Account Info
// ══════════════════════════════════════════════════════════════════════════════
function AccountInfoSection({ client, isManager, setClients }) {
  const saved = client.accountInfo || {};
  const [editing, setEditing] = useState(false);
  const [d, setD] = useState(saved);
  const set = (k, v) => setD(p => ({ ...p, [k]: v }));

  const save = () => {
    setClients(prev => prev.map(c => c.id === client.id ? { ...c, accountInfo: d } : c));
    setEditing(false);
  };

  const cancel = () => { setD(saved); setEditing(false); };

  const platforms = [
    { key: "ig",  label: "Instagram"  },
    { key: "tt",  label: "TikTok"     },
    { key: "fb",  label: "Facebook"   },
    { key: "yt",  label: "YouTube"    },
    { key: "pin", label: "Pinterest"  },
  ];

  const fields = [
    { key: "username",  label: "Username / Handle"      },
    { key: "email",     label: "Linked Email"            },
    { key: "accountId", label: "Account ID"              },
    { key: "type",      label: "Account Type"            },
    { key: "notes",     label: "Notes"                   },
  ];

  return (
    <Card>
      <SectionHeader
        title="Platform Account Info"
        subtitle="Usernames, account IDs, and linked emails — no passwords"
        action={isManager && !editing && (
          <Btn variant="ghost" small onClick={() => setEditing(true)}>Edit</Btn>
        )}
      />
      {editing ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {platforms.map(p => (
            <div key={p.key}>
              <div style={{ fontSize: 10, fontWeight: 700, color: C.pink, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10, paddingBottom: 6, borderBottom: `1px solid ${C.border}` }}>
                {p.label}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                {fields.map(f => (
                  <div key={f.key} style={{ gridColumn: f.key === "notes" ? "1 / -1" : "auto" }}>
                    <Label>{f.label}</Label>
                    {f.key === "notes"
                      ? <TA value={d[`${p.key}_${f.key}`]} onChange={v => set(`${p.key}_${f.key}`, v)} rows={2} placeholder="Any notes..."/>
                      : <Inp value={d[`${p.key}_${f.key}`]} onChange={v => set(`${p.key}_${f.key}`, v)} placeholder={f.key === "type" ? "Business / Creator / Personal" : ""}/>
                    }
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div style={{ display: "flex", gap: 8 }}>
            <Btn variant="primary" onClick={save}>Save</Btn>
            <Btn variant="ghost" onClick={cancel}>Cancel</Btn>
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {platforms.map(p => {
            const hasData = fields.some(f => d[`${p.key}_${f.key}`]);
            if (!hasData && !isManager) return null;
            return (
              <div key={p.key}>
                <div style={{ fontSize: 10, fontWeight: 700, color: C.pink, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>
                  {p.label}
                </div>
                {hasData ? (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                    {fields.filter(f => d[`${p.key}_${f.key}`]).map(f => (
                      <div key={f.key} style={{ gridColumn: f.key === "notes" ? "1 / -1" : "auto" }}>
                        <Label>{f.label}</Label>
                        <div style={{ fontSize: 12, color: C.dark, fontWeight: 500 }}>{d[`${p.key}_${f.key}`]}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ fontSize: 11, color: C.muted, fontStyle: "italic" }}>No info added yet.</div>
                )}
              </div>
            );
          })}
          {!Object.values(saved).some(Boolean) && (
            <div style={{ fontSize: 12, color: C.muted, fontStyle: "italic" }}>No account info saved yet.</div>
          )}
        </div>
      )}
    </Card>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// SECTION 2 — Brand Assets Quick Reference
// ══════════════════════════════════════════════════════════════════════════════
function BrandAssetsSection({ client, isManager, setClients }) {
  const saved = client.brandAssets || { colors: ["", "", ""], fonts: ["", ""], visualStyle: "", logoNotes: "" };
  const [editing, setEditing] = useState(false);
  const [d, setD] = useState({ ...saved, colors: saved.colors || ["","",""], fonts: saved.fonts || ["",""] });

  const save = () => {
    setClients(prev => prev.map(c => c.id === client.id ? { ...c, brandAssets: d } : c));
    setEditing(false);
  };
  const cancel = () => { setD({ ...saved, colors: saved.colors || ["","",""], fonts: saved.fonts || ["",""] }); setEditing(false); };

  const setColor = (i, v) => setD(p => { const c = [...p.colors]; c[i] = v; return { ...p, colors: c }; });
  const setFont  = (i, v) => setD(p => { const f = [...p.fonts];  f[i] = v; return { ...p, fonts: f };  });

  const colorLabels = ["Primary", "Secondary", "Accent"];
  const fontLabels  = ["Primary Font", "Secondary Font"];

  return (
    <Card>
      <SectionHeader
        title="Brand Assets Quick Reference"
        subtitle="Colors, fonts, and visual style at a glance"
        action={isManager && !editing && (
          <Btn variant="ghost" small onClick={() => setEditing(true)}>Edit</Btn>
        )}
      />
      {editing ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <div style={{ fontSize: 10, fontWeight: 700, color: C.pink, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>Brand Colors</div>
            <div style={{ display: "flex", gap: 10 }}>
              {d.colors.map((col, i) => (
                <div key={i} style={{ flex: 1 }}>
                  <Label>{colorLabels[i]}</Label>
                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    <input
                      type="color"
                      value={col || "#B5195F"}
                      onChange={e => setColor(i, e.target.value)}
                      style={{ width: 36, height: 36, border: `1px solid ${C.border}`, borderRadius: 8, cursor: "pointer", padding: 2 }}
                    />
                    <Inp value={col} onChange={v => setColor(i, v)} placeholder="#000000"/>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 10, fontWeight: 700, color: C.pink, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>Fonts</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {d.fonts.map((font, i) => (
                <div key={i}>
                  <Label>{fontLabels[i]}</Label>
                  <Inp value={font} onChange={v => setFont(i, v)} placeholder="e.g. Playfair Display"/>
                </div>
              ))}
            </div>
          </div>
          <div>
            <Label>Visual Style Guide</Label>
            <TA value={d.visualStyle} onChange={v => setD(p => ({ ...p, visualStyle: v }))} rows={2} placeholder="e.g. Warm tones, soft shadows, no harsh filters, always show faces..."/>
          </div>
          <div>
            <Label>Logo Notes</Label>
            <TA value={d.logoNotes} onChange={v => setD(p => ({ ...p, logoNotes: v }))} rows={2} placeholder="e.g. Use white version on dark backgrounds, minimum size 120px..."/>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Btn variant="primary" onClick={save}>Save</Btn>
            <Btn variant="ghost" onClick={cancel}>Cancel</Btn>
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Colors */}
          <div>
            <Label>Brand Colors</Label>
            <div style={{ display: "flex", gap: 10 }}>
              {(saved.colors || []).map((col, i) => col ? (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 8, background: col, border: `1px solid ${C.border}`, flexShrink: 0 }}/>
                  <div style={{ fontSize: 11, color: C.dark, fontWeight: 600, fontFamily: "monospace" }}>{col}</div>
                  <div style={{ fontSize: 10, color: C.muted }}>{colorLabels[i]}</div>
                </div>
              ) : null)}
              {!(saved.colors || []).some(Boolean) && <div style={{ fontSize: 11, color: C.muted, fontStyle: "italic" }}>No colors saved.</div>}
            </div>
          </div>
          {/* Fonts */}
          {(saved.fonts || []).some(Boolean) && (
            <div>
              <Label>Fonts</Label>
              <div style={{ display: "flex", gap: 16 }}>
                {(saved.fonts || []).map((f, i) => f ? (
                  <div key={i}>
                    <div style={{ fontSize: 10, color: C.muted, marginBottom: 2 }}>{fontLabels[i]}</div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: C.dark }}>{f}</div>
                  </div>
                ) : null)}
              </div>
            </div>
          )}
          {saved.visualStyle && (
            <div>
              <Label>Visual Style</Label>
              <div style={{ fontSize: 12, color: C.dark, lineHeight: 1.6 }}>{saved.visualStyle}</div>
            </div>
          )}
          {saved.logoNotes && (
            <div>
              <Label>Logo Notes</Label>
              <div style={{ fontSize: 12, color: C.dark, lineHeight: 1.6 }}>{saved.logoNotes}</div>
            </div>
          )}
          {!saved.visualStyle && !saved.logoNotes && !(saved.colors || []).some(Boolean) && !(saved.fonts || []).some(Boolean) && (
            <div style={{ fontSize: 11, color: C.muted, fontStyle: "italic" }}>No brand assets saved yet.</div>
          )}
        </div>
      )}
    </Card>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// SECTION 3 — Hashtag Bank
// ══════════════════════════════════════════════════════════════════════════════
function HashtagBank({ client, isManager, hashtags, setHashtags }) {
  const sets = hashtags?.[client.id] || [];
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState("");
  const [tags, setTags] = useState("");

  const openNew = () => { setName(""); setTags(""); setEditing(null); setShowForm(true); };
  const openEdit = (s) => { setName(s.name); setTags(s.tags); setEditing(s.id); setShowForm(true); };
  const cancel = () => { setShowForm(false); setEditing(null); };

  const save = () => {
    if (!name.trim() || !tags.trim()) return;
    setHashtags(prev => {
      const list = prev[client.id] || [];
      const entry = { id: editing || Date.now(), name: name.trim(), tags: tags.trim() };
      const next = editing ? list.map(s => s.id === editing ? entry : s) : [...list, entry];
      return { ...prev, [client.id]: next };
    });
    cancel();
  };

  const del = (id) => {
    if (!window.confirm("Delete this hashtag set?")) return;
    setHashtags(prev => ({ ...prev, [client.id]: (prev[client.id] || []).filter(s => s.id !== id) }));
  };

  return (
    <Card>
      <SectionHeader
        title="Hashtag Bank"
        subtitle="Save sets of hashtags by category — copy with one click"
        action={isManager && !showForm && (
          <Btn variant="primary" small onClick={openNew}>+ Add Set</Btn>
        )}
      />

      {showForm && (
        <div style={{ background: C.pl, border: `1px solid ${C.pb}40`, borderRadius: 10, padding: "14px 16px", marginBottom: 16 }}>
          <div style={{ marginBottom: 10 }}>
            <Label>Set Name</Label>
            <Inp value={name} onChange={setName} placeholder="e.g. Niche, Location, Trending, Branded..."/>
          </div>
          <div style={{ marginBottom: 12 }}>
            <Label>Hashtags</Label>
            <TA
              value={tags}
              onChange={setTags}
              rows={4}
              placeholder="#hashtag1 #hashtag2 #hashtag3 — paste them space or line separated"
            />
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Btn variant="primary" small onClick={save}>Save Set</Btn>
            <Btn variant="ghost" small onClick={cancel}>Cancel</Btn>
          </div>
        </div>
      )}

      {sets.length === 0 && !showForm && (
        <div style={{ fontSize: 12, color: C.muted, fontStyle: "italic" }}>No hashtag sets saved yet.</div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {sets.map(s => (
          <div key={s.id} style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: "12px 14px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: C.dark }}>{s.name}</div>
              <div style={{ display: "flex", gap: 6 }}>
                <CopyBtn text={s.tags}/>
                {isManager && (
                  <>
                    <Btn variant="ghost" small onClick={() => openEdit(s)}>Edit</Btn>
                    <Btn danger small onClick={() => del(s.id)}>Delete</Btn>
                  </>
                )}
              </div>
            </div>
            <div style={{ fontSize: 11, color: C.soft, lineHeight: 1.8, wordBreak: "break-word" }}>{s.tags}</div>
            <div style={{ fontSize: 10, color: C.muted, marginTop: 6 }}>
              {s.tags.split(/\s+/).filter(t => t.startsWith("#")).length} hashtags
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// SECTION 4 — Caption Templates / Swipe File
// ══════════════════════════════════════════════════════════════════════════════
function CaptionTemplates({ client, isManager, setClients }) {
  const saved = client.captionTemplates || [];
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [d, setD] = useState({ label: "", type: "opener", content: "" });

  const TYPES = ["Opener", "CTA", "Full Caption", "Story Prompt", "Event Promo", "General"];

  const openNew  = () => { setD({ label: "", type: "Opener", content: "" }); setEditing(null); setShowForm(true); };
  const openEdit = (t) => { setD({ label: t.label, type: t.type, content: t.content }); setEditing(t.id); setShowForm(true); };
  const cancel   = () => { setShowForm(false); setEditing(null); };

  const save = () => {
    if (!d.label.trim() || !d.content.trim()) return;
    const entry = { id: editing || Date.now(), ...d };
    const next = editing ? saved.map(t => t.id === editing ? entry : t) : [...saved, entry];
    setClients(prev => prev.map(c => c.id === client.id ? { ...c, captionTemplates: next } : c));
    cancel();
  };

  const del = (id) => {
    if (!window.confirm("Delete this template?")) return;
    setClients(prev => prev.map(c => c.id === client.id ? { ...c, captionTemplates: saved.filter(t => t.id !== id) } : c));
  };

  const typeColors = {
    "Opener": { bg: C.pl, color: C.pink },
    "CTA": { bg: "#EDE9FE", color: "#6B3FA0" },
    "Full Caption": { bg: "#ECFDF5", color: "#065F46" },
    "Story Prompt": { bg: C.warnBg, color: C.warn },
    "Event Promo": { bg: "#E0F2FE", color: "#0369A1" },
    "General": { bg: "#F3F4F6", color: "#374151" },
  };

  return (
    <Card>
      <SectionHeader
        title="Caption Templates & Swipe File"
        subtitle="Reusable openers, CTAs, and caption structures for this client"
        action={isManager && !showForm && (
          <Btn variant="primary" small onClick={openNew}>+ Add Template</Btn>
        )}
      />

      {showForm && (
        <div style={{ background: C.pl, border: `1px solid ${C.pb}40`, borderRadius: 10, padding: "14px 16px", marginBottom: 16 }}>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 10, marginBottom: 10 }}>
            <div>
              <Label>Template Name</Label>
              <Inp value={d.label} onChange={v => setD(p => ({ ...p, label: v }))} placeholder="e.g. Event hype opener, Weekly CTA..."/>
            </div>
            <div>
              <Label>Type</Label>
              <select
                value={d.type}
                onChange={e => setD(p => ({ ...p, type: e.target.value }))}
                style={{ width: "100%", border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 11px", fontSize: 12, outline: "none", background: C.white, fontFamily: "inherit", color: C.dark }}
              >
                {TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div style={{ marginBottom: 12 }}>
            <Label>Content</Label>
            <TA
              value={d.content}
              onChange={v => setD(p => ({ ...p, content: v }))}
              rows={4}
              placeholder="Write the caption template here. Use [brackets] for fill-in-the-blank parts..."
            />
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Btn variant="primary" small onClick={save}>Save Template</Btn>
            <Btn variant="ghost" small onClick={cancel}>Cancel</Btn>
          </div>
        </div>
      )}

      {saved.length === 0 && !showForm && (
        <div style={{ fontSize: 12, color: C.muted, fontStyle: "italic" }}>No caption templates saved yet.</div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {saved.map(t => {
          const tc = typeColors[t.type] || typeColors["General"];
          return (
            <div key={t.id} style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: "12px 14px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ background: tc.bg, color: tc.color, border: `1px solid ${tc.color}28`, borderRadius: 20, padding: "2px 9px", fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.8 }}>
                    {t.type}
                  </span>
                  <div style={{ fontSize: 12, fontWeight: 700, color: C.dark }}>{t.label}</div>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <CopyBtn text={t.content}/>
                  {isManager && (
                    <>
                      <Btn variant="ghost" small onClick={() => openEdit(t)}>Edit</Btn>
                      <Btn danger small onClick={() => del(t.id)}>Delete</Btn>
                    </>
                  )}
                </div>
              </div>
              <div style={{ fontSize: 12, color: C.soft, lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{t.content}</div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// SECTION 5 — Posting Checklist
// ══════════════════════════════════════════════════════════════════════════════
const DEFAULT_CHECKLIST = [
  "Caption reviewed and proofread",
  "Hashtags copied and added",
  "Watermark or branding applied",
  "Location tagged (if applicable)",
  "Link in bio updated",
  "Stories cross-post scheduled",
  "Client approval received",
  "Posted at optimal time",
  "Engagement monitored first 30 min",
];

function PostingChecklist({ client, isManager, setClients }) {
  const saved = client.postingChecklist || DEFAULT_CHECKLIST.map((t, i) => ({ id: i + 1, text: t }));
  const [adding, setAdding] = useState(false);
  const [newItem, setNewItem] = useState("");

  const update = (next) => {
    setClients(prev => prev.map(c => c.id === client.id ? { ...c, postingChecklist: next } : c));
  };

  const addItem = () => {
    if (!newItem.trim()) return;
    update([...saved, { id: Date.now(), text: newItem.trim() }]);
    setNewItem("");
    setAdding(false);
  };

  const del = (id) => update(saved.filter(i => i.id !== id));

  return (
    <Card>
      <SectionHeader
        title="Pre-Publish Checklist"
        subtitle="Run through this before every post goes live"
        action={isManager && !adding && (
          <Btn variant="ghost" small onClick={() => setAdding(true)}>+ Add Item</Btn>
        )}
      />

      {adding && (
        <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
          <div style={{ flex: 1 }}>
            <Inp value={newItem} onChange={setNewItem} placeholder="New checklist item..."/>
          </div>
          <Btn variant="primary" small onClick={addItem}>Add</Btn>
          <Btn variant="ghost" small onClick={() => { setAdding(false); setNewItem(""); }}>Cancel</Btn>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {saved.map((item, i) => (
          <div key={item.id} style={{
            display: "flex", alignItems: "center", gap: 10,
            padding: "8px 10px", borderRadius: 8,
            background: i % 2 === 0 ? C.bg : C.white,
          }}>
            <div style={{ width: 18, height: 18, borderRadius: 5, border: `2px solid ${C.pb}`, flexShrink: 0, background: C.white }}/>
            <div style={{ flex: 1, fontSize: 12, color: C.dark }}>{item.text}</div>
            {isManager && (
              <button onClick={() => del(item.id)} style={{
                background: "none", border: "none", cursor: "pointer",
                color: C.muted, fontSize: 16, lineHeight: 1, padding: "0 2px",
                opacity: 0.5,
              }}>×</button>
            )}
          </div>
        ))}
      </div>
      <div style={{ marginTop: 10, fontSize: 10, color: C.muted, fontStyle: "italic" }}>
        Checkboxes are visual only — reset each session.
      </div>
    </Card>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// SECTION 6 — Brand Outreach Tracker
// ══════════════════════════════════════════════════════════════════════════════
function OutreachTracker({ client, isManager, outreach, setOutreach }) {
  const items = (outreach || []).filter(o => o.clientId === client.id);
  const [modal, setModal] = useState(null); // null | "new" | outreach object

  const save = (d) => {
    const entry = { ...d, clientId: client.id, id: d.id || Date.now() };
    setOutreach(prev => {
      const idx = prev.findIndex(o => o.id === entry.id);
      return idx >= 0 ? prev.map(o => o.id === entry.id ? entry : o) : [...prev, entry];
    });
    setModal(null);
  };

  const del = (id) => {
    if (!window.confirm("Delete this outreach record?")) return;
    setOutreach(prev => prev.filter(o => o.id !== id));
    setModal(null);
  };

  const statusOrder = ["Not Contacted","Outreach Sent","Responded","Call Scheduled","Proposal Sent","Converted","Not Interested"];
  const counts = statusOrder.reduce((acc, s) => ({ ...acc, [s]: items.filter(i => i.status === s).length }), {});

  return (
    <Card>
      <SectionHeader
        title="Brand Outreach Tracker"
        subtitle="Collab and partnership outreach for this client"
        action={isManager && (
          <Btn variant="primary" small onClick={() => setModal("new")}>+ Add Outreach</Btn>
        )}
      />

      {modal && (
        <OutreachModal
          existing={modal === "new" ? null : modal}
          onSave={save}
          onDelete={modal !== "new" ? () => del(modal.id) : null}
          onClose={() => setModal(null)}
        />
      )}

      {/* Status summary bar */}
      {items.length > 0 && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }}>
          {statusOrder.filter(s => counts[s] > 0).map(s => {
            const sc = OUTREACH_SC[s] || { bg: "#f3f4f6", color: "#6b7280" };
            return (
              <div key={s} style={{ background: sc.bg, color: sc.color, border: `1px solid ${sc.color}28`, borderRadius: 20, padding: "3px 10px", fontSize: 10, fontWeight: 700 }}>
                {counts[s]} {s}
              </div>
            );
          })}
        </div>
      )}

      {items.length === 0 ? (
        <div style={{ fontSize: 12, color: C.muted, fontStyle: "italic" }}>No outreach tracked yet.</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
          {/* Header */}
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1.5fr 1fr 1fr auto", gap: 10, padding: "6px 10px" }}>
            {["Brand", "Contact", "Niche", "Status", ""].map(h => (
              <div key={h} style={{ fontSize: 9, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: 1 }}>{h}</div>
            ))}
          </div>
          {items.map((o, i) => (
            <div key={o.id} style={{
              display: "grid", gridTemplateColumns: "2fr 1.5fr 1fr 1fr auto",
              gap: 10, padding: "10px 10px",
              background: i % 2 === 0 ? C.bg : C.white,
              borderRadius: 8, alignItems: "center",
            }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: C.dark }}>{o.brandName}</div>
                {o.ig && <div style={{ fontSize: 10, color: C.muted }}>{o.ig}</div>}
              </div>
              <div style={{ fontSize: 12, color: C.soft }}>{o.contactName || "—"}</div>
              <div style={{ fontSize: 11, color: C.soft }}>{o.niche || "—"}</div>
              <StatusBadge status={o.status}/>
              {isManager && (
                <button onClick={() => setModal(o)} style={{
                  background: "none", border: `1px solid ${C.border}`, borderRadius: 6,
                  padding: "4px 10px", fontSize: 10, fontWeight: 600, color: C.soft,
                  cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap",
                }}>
                  Edit
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// MAIN EXPORT
// ══════════════════════════════════════════════════════════════════════════════
export default function LogisticsTab({
  client, isManager,
  outreach, setOutreach,
  hashtags, setHashtags,
  setClients,
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18, paddingBottom: 48 }}>

      {/* Header */}
      <div style={{ marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: C.dark, letterSpacing: -0.4 }}>Logistics</h2>
        <p style={{ margin: "4px 0 0", fontSize: 12, color: C.soft }}>{client.name} — operational reference</p>
      </div>

      {/* Two column layout for top sections */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        <AccountInfoSection client={client} isManager={isManager} setClients={setClients}/>
        <BrandAssetsSection client={client} isManager={isManager} setClients={setClients}/>
      </div>

      {/* Hashtag bank — full width */}
      <HashtagBank client={client} isManager={isManager} hashtags={hashtags} setHashtags={setHashtags}/>

      {/* Caption templates — full width */}
      <CaptionTemplates client={client} isManager={isManager} setClients={setClients}/>

      {/* Two column — checklist + outreach */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 18 }}>
        <PostingChecklist client={client} isManager={isManager} setClients={setClients}/>
        <OutreachTracker client={client} isManager={isManager} outreach={outreach} setOutreach={setOutreach}/>
      </div>

    </div>
  );
}
