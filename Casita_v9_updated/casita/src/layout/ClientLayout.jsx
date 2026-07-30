import { useState, useMemo, useEffect } from "react";
import { Q_SECTIONS, JOURNEY_STEPS, B, DEFAULT_TABS,
  TASK_STATUSES, TASK_PRIORITIES, CALL_TYPES,
  ACTION_STATUS_C, PRIORITY_C, MONTHS, SC } from "../data/constants";
import { isSocial, isOwn, isSponsor, clientSuggestions, fmt, todayStr } from "../data/helpers";
import { WELCOME_DEFAULT } from "../data/defaults";
import { ClientAvatar, AvatarPicker } from "../ui";
import {
  PostModal, AmbModal, CreatorModal,
  PipelineModal, ConfirmedModal, NoteModal,
  TodoModal, ManageEventsModal, ManageDatesModal,
  AddClientModal, CallModal, OutreachModal,
} from "../modals";

import SponsorTracker from "../views/SponsorTracker";
import AnalyticsTab from "../views/AnalyticsTab";
import LogisticsTab from "../views/LogisticsTab";

// ─── Design tokens ──────────────────────────────────────────────────────────
const C = {
  pink: "#B5195F", rose: "#8E1048", gold: "#C9A96E",
  pl: "#FFF0F5", pb: "#F9A8C9",
  border: "#F0ECF0", muted: "#A89AA8", dark: "#2D1F2D",
  bg: "#F7F5F7", white: "#FFFFFF",
  success: "#1A7A4A", successBg: "#E8F5EE",
  warnBg: "#FEF9F0", urgent: "#dc2626",
};

// ─── Shared inline style helpers ────────────────────────────────────────────
const card = (extra = {}) => ({
  background: C.white, borderRadius: 14, border: `1px solid ${C.border}`,
  boxShadow: "0 1px 4px rgba(181,25,95,.04)", ...extra,
});

const btn = (primary, extra = {}) => ({
  borderRadius: 8, border: "none", cursor: "pointer",
  padding: "8px 18px", fontSize: 12, fontWeight: 700,
  fontFamily: "inherit",
  background: primary ? C.pink : C.border,
  color: primary ? "#fff" : C.muted,
  ...extra,
});

const inp = {
  width: "100%", border: `1px solid ${C.border}`, borderRadius: 8,
  padding: "8px 11px", fontSize: 12, color: C.dark, outline: "none",
  background: "#fff", fontFamily: "inherit", boxSizing: "border-box",
};

const pill = (color, bg) => ({
  display: "inline-flex", alignItems: "center",
  borderRadius: 20, padding: "2px 10px",
  fontSize: 10, fontWeight: 700,
  color, background: bg || color + "18",
});

// ─── Tab labels (single source of truth) ────────────────────────────────────
const TAB_LABELS = {
  dashboard: "Dashboard", journey: "Journey", calendar: "Calendar",
  strategy: "Strategy", analytics: "Analytics", events: "Events",
  ambassadors: "Ambassadors", creators: "Creators", sponsors: "Sponsors",
  notes: "Notes", todos: "To-Do", logistics: "Logistics", settings: "Settings",
};

// ─── StatusBadge ────────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const map = {
    "Not Started": { color: "#888", bg: "#f5f5f5" },
    "In Progress": { color: "#7C3AED", bg: "#F5F3FF" },
    "Complete":    { color: C.success, bg: C.successBg },
  };
  const s = map[status] || map["Not Started"];
  return <span style={pill(s.color, s.bg)}>{status}</span>;
}

// ─── PriorityBadge ──────────────────────────────────────────────────────────
function PriorityBadge({ priority }) {
  const map = {
    Low:    { color: C.muted,    bg: "#f5f5f5" },
    Normal: { color: "#0F766E",  bg: "#F0FDF9" },
    High:   { color: "#B45309",  bg: "#FFFBEB" },
    Urgent: { color: C.urgent,   bg: "#FEF2F2" },
  };
  const s = map[priority] || map.Normal;
  return <span style={pill(s.color, s.bg)}>{priority}</span>;
}

// ─── Section header ─────────────────────────────────────────────────────────
function SectionHeader({ title, subtitle, action }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
      <div>
        <div style={{ fontSize: 18, fontWeight: 800, color: C.dark, letterSpacing: -.4 }}>{title}</div>
        {subtitle && <div style={{ fontSize: 12, color: C.muted, marginTop: 3 }}>{subtitle}</div>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

// ─── AddButton ──────────────────────────────────────────────────────────────
function AddButton({ onClick, label }) {
  return (
    <button onClick={onClick} style={{
      ...btn(true), display: "flex", alignItems: "center", gap: 5,
      padding: "8px 16px",
    }}>
      <span style={{ fontSize: 16, lineHeight: 1 }}>+</span> {label}
    </button>
  );
}

// ─── Empty state ────────────────────────────────────────────────────────────
function EmptyState({ message, sub }) {
  return (
    <div style={{ textAlign: "center", padding: "48px 24px" }}>
      <div style={{ width: 48, height: 48, background: C.pl, borderRadius: 12, margin: "0 auto 14px", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={C.pink} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
        </svg>
      </div>
      <div style={{ fontSize: 14, fontWeight: 700, color: C.dark, marginBottom: 6 }}>{message}</div>
      {sub && <div style={{ fontSize: 12, color: C.muted }}>{sub}</div>}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// NOTES TAB
// ════════════════════════════════════════════════════════════════════════════
function NotesTab({ client, isManager, role, callNotes, setCallNotes, todos, setTodos, posts, setPosts }) {
  const [showModal, setShowModal] = useState(false);
  const [editNote, setEditNote]   = useState(null);
  const [expandId, setExpandId]   = useState(null);

  const notes = (callNotes[client.id] || []).slice().sort((a, b) => b.date.localeCompare(a.date));
  const suggestions = clientSuggestions(client, role);

  function handleSave(data) {
    const isNew = !data.id;
    const noteId = isNew ? Date.now() : data.id;
    const noteWithId = { ...data, id: noteId };

    const currentTodos = todos[client.id] || [];
    let updatedTodos = [...currentTodos];
    const updatedActionItems = (noteWithId.actionItems || []).map(ai => {
      if (!ai.task?.trim()) return ai;

      if (ai.todoId) {
        updatedTodos = updatedTodos.map(t =>
          t.id === ai.todoId
            ? { ...t, task: ai.task, assignedTo: ai.assignedTo, dueDate: ai.dueDate, status: ai.status, priority: ai.priority || "Normal" }
            : t
        );
        return ai;
      } else {
        const newId = Date.now() + Math.random();
        const newTodo = {
          ...ai,
          id: newId,
          priority: ai.priority || "Normal",
          createdAt: new Date().toISOString(),
          sourceNoteId: noteId,
          sourceType: "call_note",
        };
        updatedTodos = [...updatedTodos, newTodo];
        return { ...ai, todoId: newId };
      }
    });

    if (!isNew) {
      const linkedIds = new Set(updatedActionItems.map(ai => ai.todoId).filter(Boolean));
      const prevNote = (callNotes[client.id] || []).find(n => n.id === noteWithId.id);
      if (prevNote) {
        const deletedTodoIds = (prevNote.actionItems || [])
          .map(ai => ai.todoId)
          .filter(id => id && !linkedIds.has(id));
        updatedTodos = updatedTodos.filter(t => !deletedTodoIds.includes(t.id));
      }
    }

    setTodos(p => ({ ...p, [client.id]: updatedTodos }));

    const finalNote = { ...noteWithId, actionItems: updatedActionItems };
    if (isNew) {
      setCallNotes(p => ({ ...p, [client.id]: [finalNote, ...(p[client.id] || [])] }));
    } else {
      setCallNotes(p => ({
        ...p,
        [client.id]: (p[client.id] || []).map(n => n.id === finalNote.id ? finalNote : n),
      }));
    }

    if (isNew && noteWithId.date && setPosts) {
      const calEntry = {
        id: Date.now() + 2,
        title: `${noteWithId.callType || "Note"}: ${client.name}`,
        date: noteWithId.date,
        format: "Event",
        status: "Posted",
        caption: noteWithId.summary || "",
        notes: noteWithId.attendees ? `With: ${noteWithId.attendees}` : "",
        pillarTag: "",
        postedBy: "Cindy",
        isStory: false,
        sourceNoteId: noteId,
        sourceType: "call_note",
      };
      setPosts(p => ({ ...p, [client.id]: [...(p[client.id] || []), calEntry] }));
    }

    setShowModal(false);
    setEditNote(null);
  }

  function handleDelete(noteId) {
    const note = (callNotes[client.id] || []).find(n => n.id === noteId);
    if (note) {
      const linkedTodoIds = new Set((note.actionItems || []).map(ai => ai.todoId).filter(Boolean));
      if (linkedTodoIds.size > 0) {
        setTodos(p => ({
          ...p,
          [client.id]: (p[client.id] || []).filter(t => !linkedTodoIds.has(t.id)),
        }));
      }
    }
    setCallNotes(p => ({ ...p, [client.id]: (p[client.id] || []).filter(n => n.id !== noteId) }));
    setShowModal(false);
    setEditNote(null);
  }

  const callTypeColor = {
    "Client Check-In":   { color: "#0F766E", bg: "#F0FDF9" },
    "Strategy Call":     { color: C.pink,    bg: C.pl },
    "Onboarding Call":   { color: "#7C3AED", bg: "#F5F3FF" },
    "Review Call":       { color: "#B45309", bg: "#FFFBEB" },
    "Internal":          { color: C.muted,   bg: "#f5f5f5" },
    "Other":             { color: C.muted,   bg: "#f5f5f5" },
  };

  return (
    <div>
      <SectionHeader
        title="Call Notes"
        subtitle={`${notes.length} note${notes.length !== 1 ? "s" : ""} · action items auto-sync to To-Do`}
        action={isManager && <AddButton onClick={() => { setEditNote(null); setShowModal(true); }} label="Log Call Note" />}
      />

      {notes.length === 0 && (
        <EmptyState
          message="No call notes yet"
          sub={isManager ? "Log your first call to get started." : "Call notes from Cindy will appear here."}
        />
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {notes.map(note => {
          const isExpanded = expandId === note.id;
          const ct = callTypeColor[note.callType] || { color: C.muted, bg: "#f5f5f5" };
          const aiCount = (note.actionItems || []).filter(ai => ai.task?.trim()).length;

          return (
            <div key={note.id} style={card({ overflow: "hidden", transition: "box-shadow .15s" })}>
              <div
                onClick={() => setExpandId(isExpanded ? null : note.id)}
                style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 18px", cursor: "pointer" }}
              >
                <div style={{
                  background: C.pl, borderRadius: 10, padding: "6px 12px",
                  textAlign: "center", flexShrink: 0, minWidth: 48,
                }}>
                  <div style={{ fontSize: 11, fontWeight: 800, color: C.pink, lineHeight: 1 }}>
                    {note.date ? new Date(note.date + "T12:00:00").toLocaleDateString("en-US", { month: "short" }).toUpperCase() : "—"}
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: C.dark, lineHeight: 1.1 }}>
                    {note.date ? new Date(note.date + "T12:00:00").getDate() : "—"}
                  </div>
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 3 }}>
                    <span style={pill(ct.color, ct.bg)}>{note.callType || "Call"}</span>
                    {aiCount > 0 && (
                      <span style={pill(C.pink, C.pl)}>
                        {aiCount} action item{aiCount !== 1 ? "s" : ""}
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 12, color: C.muted }}>
                    {note.attendees ? `With: ${note.attendees}` : "No attendees listed"}
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                  {isManager && (
                    <button
                      onClick={e => { e.stopPropagation(); setEditNote(note); setShowModal(true); }}
                      style={{ ...btn(false), padding: "4px 12px", fontSize: 11 }}
                    >Edit</button>
                  )}
                  <span style={{ color: C.muted, fontSize: 12 }}>{isExpanded ? "▲" : "▼"}</span>
                </div>
              </div>

              {isExpanded && (
                <div style={{ borderTop: `1px solid ${C.border}`, padding: "16px 18px" }}>
                  {note.summary && (
                    <div style={{ marginBottom: 14 }}>
                      <div style={{ fontSize: 10, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>
                        Summary
                      </div>
                      <div style={{ fontSize: 13, color: C.dark, lineHeight: 1.7 }}>{note.summary}</div>
                    </div>
                  )}

                  {(note.actionItems || []).filter(ai => ai.task?.trim()).length > 0 && (
                    <div>
                      <div style={{ fontSize: 10, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>
                        Action Items
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        {note.actionItems.filter(ai => ai.task?.trim()).map((ai, i) => (
                          <div key={i} style={{
                            display: "flex", alignItems: "center", gap: 10,
                            background: "#FAFAFA", borderRadius: 8, padding: "8px 12px",
                            border: `1px solid ${C.border}`,
                          }}>
                            <div style={{ flex: 1 }}>
                              <div style={{ fontSize: 12, fontWeight: 600, color: C.dark }}>{ai.task}</div>
                              {ai.assignedTo && <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>Assigned: {ai.assignedTo}</div>}
                            </div>
                            <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                              {ai.dueDate && <span style={{ fontSize: 10, color: C.muted }}>{fmt(ai.dueDate)}</span>}
                              <StatusBadge status={ai.status || "Not Started"} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {showModal && (
        <NoteModal
          client={client}
          existing={editNote || undefined}
          suggestions={suggestions}
          onSave={handleSave}
          onDelete={editNote ? () => handleDelete(editNote.id) : null}
          onClose={() => { setShowModal(false); setEditNote(null); }}
        />
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// TODO TAB
// ════════════════════════════════════════════════════════════════════════════
function TodoTab({ client, isManager, isMoni, todos, setTodos, role }) {
  const [showModal, setShowModal]       = useState(false);
  const [editTodo, setEditTodo]         = useState(null);
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterPriority, setFilterPriority] = useState("All");

  const allTodos = todos[client.id] || [];
  const suggestions = clientSuggestions(client, role);
  const canEdit = isManager || isMoni;

  const filtered = allTodos.filter(t => {
    if (filterStatus !== "All" && t.status !== filterStatus) return false;
    if (filterPriority !== "All" && t.priority !== filterPriority) return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    const urgentA = a.priority === "Urgent" ? 0 : 1;
    const urgentB = b.priority === "Urgent" ? 0 : 1;
    if (urgentA !== urgentB) return urgentA - urgentB;
    if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
    if (a.dueDate) return -1;
    if (b.dueDate) return 1;
    return 0;
  });

  const urgent = sorted.filter(t => t.priority === "Urgent" && t.status !== "Complete");
  const rest   = sorted.filter(t => !(t.priority === "Urgent" && t.status !== "Complete"));

  function handleSave(data) {
    const isNew = !data.id;
    if (isNew) {
      const newTodo = { ...data, id: Date.now(), createdAt: new Date().toISOString() };
      setTodos(p => ({ ...p, [client.id]: [...(p[client.id] || []), newTodo] }));
    } else {
      setTodos(p => ({ ...p, [client.id]: (p[client.id] || []).map(t => t.id === data.id ? data : t) }));
    }
    setShowModal(false);
    setEditTodo(null);
  }

  function handleDelete(tid) {
    setTodos(p => ({ ...p, [client.id]: (p[client.id] || []).filter(t => t.id !== tid) }));
    setShowModal(false);
    setEditTodo(null);
  }

  function toggleComplete(todo) {
    const next = todo.status === "Complete" ? "Not Started" : "Complete";
    setTodos(p => ({ ...p, [client.id]: (p[client.id] || []).map(t => t.id === todo.id ? { ...t, status: next } : t) }));
  }

  const counts = {
    total: allTodos.length,
    complete: allTodos.filter(t => t.status === "Complete").length,
    urgent: allTodos.filter(t => t.priority === "Urgent" && t.status !== "Complete").length,
  };

  const FilterPill = ({ label, active, onClick }) => (
    <button onClick={onClick} style={{
      borderRadius: 20, border: "none", padding: "4px 12px", fontSize: 11,
      fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
      background: active ? C.pink : C.border,
      color: active ? "#fff" : C.muted,
    }}>{label}</button>
  );

  return (
    <div>
      <SectionHeader
        title="To-Do Board"
        subtitle={`${counts.complete} of ${counts.total} complete${counts.urgent > 0 ? ` · ${counts.urgent} urgent` : ""}`}
        action={canEdit && <AddButton onClick={() => { setEditTodo(null); setShowModal(true); }} label="Add Task" />}
      />

      {counts.total > 0 && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ height: 5, background: C.border, borderRadius: 99, overflow: "hidden" }}>
            <div style={{
              height: "100%", borderRadius: 99,
              width: `${Math.round((counts.complete / counts.total) * 100)}%`,
              background: `linear-gradient(90deg, ${C.pink}, ${C.gold})`,
              transition: "width .4s ease",
            }} />
          </div>
        </div>
      )}

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
          <span style={{ fontSize: 10, color: C.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: .5, marginRight: 2 }}>Status:</span>
          {["All", ...TASK_STATUSES].map(s => (
            <FilterPill key={s} label={s} active={filterStatus === s} onClick={() => setFilterStatus(s)} />
          ))}
        </div>
        <div style={{ display: "flex", gap: 4, alignItems: "center", marginLeft: 8 }}>
          <span style={{ fontSize: 10, color: C.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: .5, marginRight: 2 }}>Priority:</span>
          {["All", ...TASK_PRIORITIES].map(p => (
            <FilterPill key={p} label={p} active={filterPriority === p} onClick={() => setFilterPriority(p)} />
          ))}
        </div>
      </div>

      {allTodos.length === 0 && (
        <EmptyState
          message="No tasks yet"
          sub="Tasks added here or from call note action items will appear here."
        />
      )}

      {urgent.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
            <div style={{ width: 6, height: 6, background: C.urgent, borderRadius: "50%" }} />
            <span style={{ fontSize: 10, fontWeight: 700, color: C.urgent, textTransform: "uppercase", letterSpacing: 1 }}>
              Urgent — {urgent.length} task{urgent.length !== 1 ? "s" : ""}
            </span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {urgent.map(t => (
              <TodoRow key={t.id} todo={t} canEdit={canEdit} onEdit={() => { setEditTodo(t); setShowModal(true); }} onToggle={() => toggleComplete(t)} urgent />
            ))}
          </div>
        </div>
      )}

      {rest.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {rest.map(t => (
            <TodoRow key={t.id} todo={t} canEdit={canEdit} onEdit={() => { setEditTodo(t); setShowModal(true); }} onToggle={() => toggleComplete(t)} />
          ))}
        </div>
      )}

      {filtered.length === 0 && allTodos.length > 0 && (
        <div style={{ textAlign: "center", padding: "24px", color: C.muted, fontSize: 12 }}>
          No tasks match the current filters.
        </div>
      )}

      {showModal && (
        <TodoModal
          existing={editTodo || undefined}
          suggestions={suggestions}
          onSave={handleSave}
          onDelete={editTodo ? () => handleDelete(editTodo.id) : undefined}
          onClose={() => { setShowModal(false); setEditTodo(null); }}
        />
      )}
    </div>
  );
}

// ─── TodoRow component ──────────────────────────────────────────────────────
function TodoRow({ todo, canEdit, onEdit, onToggle, urgent }) {
  const isComplete = todo.status === "Complete";
  const isOverdue = todo.dueDate && !isComplete && todo.dueDate < todayStr();

  return (
    <div style={{
      ...card({
        display: "flex", alignItems: "center", gap: 12, padding: "12px 16px",
        borderLeft: urgent ? `3px solid ${C.urgent}` : undefined,
        opacity: isComplete ? 0.65 : 1,
        transition: "opacity .15s",
      })
    }}>
      <button
        onClick={onToggle}
        style={{
          width: 20, height: 20, borderRadius: 6, border: `2px solid ${isComplete ? C.success : C.border}`,
          background: isComplete ? C.success : "#fff", flexShrink: 0,
          cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
          padding: 0, transition: "all .15s",
        }}
      >
        {isComplete && (
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        )}
      </button>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 13, fontWeight: 600, color: isComplete ? C.muted : C.dark,
          textDecoration: isComplete ? "line-through" : "none",
          marginBottom: 2,
        }}>
          {todo.task}
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          {todo.assignedTo && (
            <span style={{ fontSize: 11, color: C.muted }}>{todo.assignedTo}</span>
          )}
          {todo.dueDate && (
            <span style={{ fontSize: 11, color: isOverdue ? C.urgent : C.muted, fontWeight: isOverdue ? 700 : 400 }}>
              {isOverdue ? "Overdue · " : ""}{fmt(todo.dueDate)}
            </span>
          )}
          {todo.sourceType === "call_note" && (
            <span style={{ fontSize: 10, color: C.muted, background: C.border, borderRadius: 4, padding: "1px 6px" }}>
              from call notes
            </span>
          )}
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
        <PriorityBadge priority={todo.priority || "Normal"} />
        <StatusBadge status={todo.status || "Not Started"} />
        {canEdit && (
          <button onClick={onEdit} style={{ ...btn(false), padding: "4px 10px", fontSize: 10 }}>Edit</button>
        )}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// CLIENT DASHBOARD TAB
// ════════════════════════════════════════════════════════════════════════════
function ClientDashboardTab({ client, isManager, journey, posts, todos, events, callNotes, welcomeMsgs }) {
  const today = new Date();
  // FIX: renamed to avoid shadowing the imported todayStr helper
  const todayDateStr = today.toISOString().slice(0, 10);

  const j = journey || {};
  const step1Done = !!j.questionnaire;
  const step2Done = !!j.strategy;
  const step3Done = !!j.calendar;
  const completedCount = [step1Done, step2Done, step3Done].filter(Boolean).length;
  const journeyPct = Math.round((completedCount / 3) * 100);

  const end = new Date(today);
  end.setDate(end.getDate() + 6);
  const weekEnd = end.toISOString().slice(0, 10);
  const clientPosts = (posts[client.id] || [])
    .filter(p => p.date && p.date >= todayDateStr && p.date <= weekEnd && !p.sourceType)
    .sort((a, b) => a.date.localeCompare(b.date));

  const clientTodos = (todos[client.id] || []).filter(t => t.status !== "Complete");
  const urgentTodos = clientTodos.filter(t => t.priority === "Urgent");

  const upcomingEvents = (events || [])
    .filter(e => e.clientId === client.id && e.date >= todayDateStr)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);

  const notes = (callNotes[client.id] || []).slice().sort((a, b) => b.date?.localeCompare(a.date || ""));
  const latestNote = notes[0];

  const welcomeMsg = welcomeMsgs?.[client.id];

  const STATUS_COLORS = {
    "Not Started": "#aaa",
    "In Progress": "#7C3AED",
    "Drafted": "#0F766E",
    "In Review": "#B45309",
    "Scheduled": "#B45309",
    "Posted": "#16a34a",
    "Needs Revision": "#dc2626",
  };

  return (
    <div style={{ fontFamily: "'Inter', -apple-system, sans-serif" }}>

      <div style={{
        background: `linear-gradient(135deg, ${C.pl} 0%, #fff 100%)`,
        borderRadius: 14, border: `1px solid ${C.border}`,
        padding: "28px 28px 24px", marginBottom: 20, textAlign: "center",
      }}>
        <img
          src="/casa-creative-logo.png"
          alt="Casa Creative"
          style={{ width: 100, height: "auto", marginBottom: 14 }}
          onError={e => { e.target.style.display = "none"; }}
        />
        <div style={{ fontSize: 20, fontWeight: 800, color: C.dark, marginBottom: 4 }}>
          Welcome back, {client.poc || client.name}
        </div>
        <div style={{ fontSize: 12, color: C.muted }}>
          {today.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
        </div>

        {journeyPct < 100 && (
          <div style={{ marginTop: 18, maxWidth: 400, margin: "18px auto 0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
              <span style={{ fontSize: 11, color: C.muted, fontWeight: 600 }}>Onboarding Progress</span>
              <span style={{ fontSize: 11, fontWeight: 800, color: C.pink }}>{journeyPct}%</span>
            </div>
            <div style={{ height: 6, background: C.border, borderRadius: 99, overflow: "hidden" }}>
              <div style={{
                height: "100%", borderRadius: 99,
                width: `${journeyPct}%`,
                background: `linear-gradient(90deg, ${C.pink}, ${C.gold})`,
                transition: "width .5s ease",
              }} />
            </div>
            {!step1Done && (
              <div style={{ fontSize: 11, color: C.muted, marginTop: 8, textAlign: "center" }}>
                Start by completing the questionnaire in the Journey tab.
              </div>
            )}
          </div>
        )}
        {journeyPct === 100 && (
          <div style={{ marginTop: 14, fontSize: 12, color: C.success, fontWeight: 700 }}>
            ✓ Onboarding complete — your account is fully active
          </div>
        )}
      </div>

      {welcomeMsg && (
        <div style={{
          ...card({ padding: "16px 18px", marginBottom: 16 }),
          borderLeft: `3px solid ${C.gold}`,
        }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: C.gold, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>
            Message from Cindy
          </div>
          <div style={{ fontSize: 13, color: C.dark, lineHeight: 1.8, whiteSpace: "pre-wrap" }}>
            {welcomeMsg}
          </div>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 16 }}>
        {[
          { label: "Posts This Week", val: clientPosts.length, color: C.pink },
          { label: "Open Tasks", val: clientTodos.length, color: urgentTodos.length > 0 ? "#dc2626" : C.dark },
          { label: "Upcoming Events", val: upcomingEvents.length, color: C.dark },
        ].map(s => (
          <div key={s.label} style={card({ padding: "14px 16px", textAlign: "center" })}>
            <div style={{ fontSize: 26, fontWeight: 800, color: s.color, letterSpacing: -1 }}>{s.val}</div>
            <div style={{ fontSize: 10, color: C.muted, textTransform: "uppercase", letterSpacing: .5, marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>

        <div style={card({ padding: "16px 18px" })}>
          <div style={{ fontSize: 10, fontWeight: 700, color: C.pink, textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>
            Content This Week
          </div>
          {clientPosts.length === 0 ? (
            <div style={{ fontSize: 12, color: C.muted, textAlign: "center", padding: "16px 0" }}>
              No posts scheduled this week.
            </div>
          ) : clientPosts.map(p => {
            const d = new Date(p.date + "T12:00:00");
            const statusColor = STATUS_COLORS[p.status] || "#aaa";
            return (
              <div key={p.id} style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "8px 0", borderBottom: `1px solid ${C.border}`,
              }}>
                <div style={{
                  minWidth: 36, textAlign: "center",
                  background: C.pl, borderRadius: 8, padding: "4px 6px", flexShrink: 0,
                }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: C.pink, lineHeight: 1 }}>{d.getDate()}</div>
                  <div style={{ fontSize: 8, color: C.rose, textTransform: "uppercase" }}>
                    {d.toLocaleDateString("en-US", { month: "short" })}
                  </div>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: C.dark, marginBottom: 1 }}>{p.title}</div>
                  <div style={{ fontSize: 10, color: C.muted }}>{p.platform || "Both"} · {p.format}</div>
                </div>
                <div style={{
                  fontSize: 10, fontWeight: 700, color: statusColor,
                  background: statusColor + "15", borderRadius: 20, padding: "2px 8px", flexShrink: 0,
                }}>{p.status}</div>
              </div>
            );
          })}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>

          <div style={card({ padding: "16px 18px" })}>
            <div style={{ fontSize: 10, fontWeight: 700, color: C.pink, textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>
              Open Tasks
            </div>
            {clientTodos.length === 0 ? (
              <div style={{ fontSize: 12, color: C.muted, textAlign: "center", padding: "12px 0" }}>
                No open tasks right now.
              </div>
            ) : clientTodos.slice(0, 4).map(t => (
              <div key={t.id} style={{
                display: "flex", alignItems: "center", gap: 8,
                padding: "7px 0", borderBottom: `1px solid ${C.border}`,
              }}>
                <div style={{
                  width: 7, height: 7, borderRadius: "50%", flexShrink: 0,
                  background: t.priority === "Urgent" ? "#dc2626" : t.priority === "High" ? "#B45309" : C.muted,
                }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: C.dark }}>{t.task}</div>
                  {t.dueDate && <div style={{ fontSize: 10, color: C.muted }}>Due {fmt(t.dueDate)}</div>}
                </div>
              </div>
            ))}
            {clientTodos.length > 4 && (
              <div style={{ fontSize: 11, color: C.muted, textAlign: "center", paddingTop: 8 }}>
                +{clientTodos.length - 4} more in To-Do tab
              </div>
            )}
          </div>

          {upcomingEvents.length > 0 && (
            <div style={card({ padding: "16px 18px" })}>
              <div style={{ fontSize: 10, fontWeight: 700, color: C.pink, textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>
                Upcoming Events
              </div>
              {upcomingEvents.map(ev => {
                const d = new Date(ev.date + "T12:00:00");
                const daysLeft = Math.ceil((d - today) / 86400000);
                return (
                  <div key={ev.id} style={{
                    display: "flex", alignItems: "center", gap: 10,
                    padding: "7px 0", borderBottom: `1px solid ${C.border}`,
                  }}>
                    <div style={{
                      minWidth: 36, textAlign: "center",
                      background: C.pl, borderRadius: 8, padding: "4px 6px", flexShrink: 0,
                    }}>
                      <div style={{ fontSize: 14, fontWeight: 800, color: C.pink, lineHeight: 1 }}>{d.getDate()}</div>
                      <div style={{ fontSize: 8, color: C.rose, textTransform: "uppercase" }}>
                        {d.toLocaleDateString("en-US", { month: "short" })}
                      </div>
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: C.dark }}>{ev.name}</div>
                      <div style={{ fontSize: 10, color: daysLeft <= 3 ? "#dc2626" : C.muted, fontWeight: daysLeft <= 3 ? 700 : 400 }}>
                        {daysLeft === 0 ? "Today" : daysLeft === 1 ? "Tomorrow" : `In ${daysLeft} days`}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {latestNote && (
            <div style={card({ padding: "16px 18px" })}>
              <div style={{ fontSize: 10, fontWeight: 700, color: C.pink, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>
                Last Call with Cindy
              </div>
              <div style={{ fontSize: 11, color: C.muted, marginBottom: 6 }}>
                {latestNote.date ? new Date(latestNote.date + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : "—"}
                {latestNote.callType ? ` · ${latestNote.callType}` : ""}
              </div>
              {latestNote.summary && (
                <div style={{ fontSize: 12, color: C.dark, lineHeight: 1.6,
                  overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 3,
                  WebkitBoxOrient: "vertical",
                }}>
                  {latestNote.summary}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const Section = ({ title, icon, children }) => (
    <div style={{ marginBottom: 28 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, paddingBottom: 10, borderBottom: `1px solid ${C.border}` }}>
        {icon && <span style={{ fontSize: 16 }}>{icon}</span>}
        <div style={{ fontSize: 14, fontWeight: 800, color: C.dark, letterSpacing: -0.3 }}>{title}</div>
      </div>
      {children}
    </div>
  );

const ViewText = ({ value, placeholder }) => (
    <div style={{
      fontSize: 13, color: value ? C.dark : C.muted,
      lineHeight: 1.8, fontStyle: value ? "normal" : "italic",
      whiteSpace: "pre-wrap",
    }}>
      {value || placeholder}
    </div>
  );

// ════════════════════════════════════════════════════════════════════════════
// STRATEGY TAB
// ════════════════════════════════════════════════════════════════════════════
function StrategyTab({ client, isManager, clients, setClients, questionnaire }) {
  const strategy = client.strategy || {};
  const [editing, setEditing] = useState(false);
  const [draft,   setDraft]   = useState(null);
  const [saved,   setSaved]   = useState(false);

  const startEdit = () => {
    setDraft({
      overview:       strategy.overview       || "",
      pillars:        strategy.pillars        || [],
      voice:          strategy.voice          || "",
      postingRhythm:  strategy.postingRhythm  || "",
      targetAudience: strategy.targetAudience || questionnaire.q9  || "",
      goals:          strategy.goals          || questionnaire.q15 || "",
      competitors:    strategy.competitors    || questionnaire.q23 || "",  // FIX: was q12, which is now the posting-frequency question, not brands-admired
      doNot:          strategy.doNot          || questionnaire.q14 || "",
    });
    setEditing(true);
  };

  const saveEdit = () => {
    setClients(p => p.map(c => c.id === client.id ? { ...c, strategy: { ...c.strategy, ...draft } } : c));
    setEditing(false);
    setDraft(null);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const cancelEdit = () => { setEditing(false); setDraft(null); };

  const d = editing ? draft : {
    overview:       strategy.overview       || "",
    pillars:        strategy.pillars        || [],
    voice:          strategy.voice          || "",
    postingRhythm:  strategy.postingRhythm  || "",
    targetAudience: strategy.targetAudience || questionnaire.q9  || "",
    goals:          strategy.goals          || questionnaire.q15 || "",
    competitors:    strategy.competitors    || questionnaire.q23 || "",  // FIX: was q12, which is now the posting-frequency question, not brands-admired
    doNot:          strategy.doNot          || questionnaire.q14 || "",
  };

  const set = (key, val) => setDraft(p => ({ ...p, [key]: val }));

  const fieldStyle = {
  width: "100%", border: `1px solid ${C.border}`, borderRadius: 8,
  padding: "10px 13px", fontSize: 13, color: C.dark, outline: "none",
  background: "#fff", fontFamily: "inherit", boxSizing: "border-box",
  lineHeight: 1.7, resize: "vertical", minHeight: 80, overflow: "auto",
};

  return (
    <div style={{ maxWidth: 760, fontFamily: "'Inter', -apple-system, sans-serif" }}>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 800, color: C.dark, letterSpacing: -0.5 }}>Brand Strategy</div>
          <div style={{ fontSize: 12, color: C.muted, marginTop: 4 }}>
            {client.name} — {client.clientType === "social" ? "Social Media Management" : client.clientType}
          </div>
        </div>
        {isManager && (
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            {saved && <span style={{ fontSize: 11, color: C.success, fontWeight: 600 }}>✓ Saved</span>}
            {editing ? (
              <>
                <button onClick={cancelEdit} style={{ background: "none", border: `1px solid ${C.border}`, borderRadius: 8, padding: "7px 14px", fontSize: 12, cursor: "pointer", color: C.muted, fontFamily: "inherit", fontWeight: 600 }}>
                  Cancel
                </button>
                <button onClick={saveEdit} style={{ background: C.pink, color: "#fff", border: "none", borderRadius: 8, padding: "7px 14px", fontSize: 12, cursor: "pointer", fontFamily: "inherit", fontWeight: 700 }}>
                  Save Changes
                </button>
              </>
            ) : (
              <button onClick={startEdit} style={{ background: "none", border: `1px solid ${C.border}`, borderRadius: 8, padding: "7px 14px", fontSize: 12, cursor: "pointer", color: C.dark, fontFamily: "inherit", fontWeight: 600 }}>
                Edit Strategy
              </button>
            )}
          </div>
        )}
      </div>

      {editing && (
        <div style={{ background: "#FEF9F0", border: "1px solid #C9A96E30", borderRadius: 10, padding: "10px 16px", marginBottom: 20, fontSize: 12, color: "#92600A", fontWeight: 500 }}>
          You are editing the brand strategy. Changes are saved to the client profile.
        </div>
      )}

      <Section title="Brand Overview">
        {editing ? (
          <textarea value={d.overview} onChange={e => set("overview", e.target.value)} rows={4} style={fieldStyle} placeholder="Describe the brand in 2-3 sentences..."/>
        ) : (
          <ViewText value={d.overview} placeholder="No brand overview added yet."/>
        )}
      </Section>

      <Section title="Content Pillars">
        {editing ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {(d.pillars || []).map((p, i) => (
              <div key={i} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <div style={{ width: 24, height: 24, borderRadius: "50%", background: C.pl, border: `1px solid ${C.pb}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 800, color: C.pink, flexShrink: 0 }}>{i + 1}</div>
                <input value={p} onChange={e => { const arr = [...d.pillars]; arr[i] = e.target.value; set("pillars", arr); }}
                  style={{ ...fieldStyle, resize: "none" }} placeholder={`Pillar ${i + 1}`}/>
                <button onClick={() => set("pillars", d.pillars.filter((_, j) => j !== i))} style={{ background: "none", border: "none", cursor: "pointer", color: C.muted, fontSize: 18, padding: "0 4px" }}>×</button>
              </div>
            ))}
            {(d.pillars || []).length < 6 && (
              <button onClick={() => set("pillars", [...(d.pillars || []), ""])} style={{ background: "none", border: `1px dashed ${C.pb}`, borderRadius: 8, padding: "8px 14px", fontSize: 12, cursor: "pointer", color: C.pink, fontFamily: "inherit", fontWeight: 600 }}>
                + Add Pillar
              </button>
            )}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {(d.pillars || []).length === 0
              ? <ViewText value="" placeholder="No content pillars defined yet."/>
              : (d.pillars || []).map((p, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", background: C.pl, borderRadius: 10, border: `1px solid ${C.pb}30` }}>
                  <div style={{ width: 24, height: 24, borderRadius: "50%", background: C.pink, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, color: "#fff", flexShrink: 0 }}>{i + 1}</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: C.dark }}>{p}</div>
                </div>
              ))
            }
          </div>
        )}
      </Section>

      <Section title="Brand Voice & Tone">
        {editing ? (
          <textarea value={d.voice} onChange={e => set("voice", e.target.value)} rows={3} style={fieldStyle} placeholder="Describe the tone, personality, and language style..."/>
        ) : (
          <ViewText value={d.voice} placeholder="No brand voice defined yet."/>
        )}
      </Section>

      <Section title="Target Audience">
        {editing ? (
          <textarea value={d.targetAudience} onChange={e => set("targetAudience", e.target.value)} rows={3} style={fieldStyle} placeholder="Who is the ideal audience? Age, interests, values, lifestyle..."/>
        ) : (
          <ViewText value={d.targetAudience} placeholder="No target audience defined yet."/>
        )}
      </Section>

      <Section title="Goals & Objectives">
        {editing ? (
          <textarea value={d.goals} onChange={e => set("goals", e.target.value)} rows={3} style={fieldStyle} placeholder="What are the top goals for social media in the next 90 days?"/>
        ) : (
          <ViewText value={d.goals} placeholder="No goals defined yet."/>
        )}
      </Section>

      <Section title="Competitors & Inspiration">
        {editing ? (
          <textarea value={d.competitors} onChange={e => set("competitors", e.target.value)} rows={3} style={fieldStyle} placeholder="Brands they admire or competitors to be aware of..."/>
        ) : (
          <ViewText value={d.competitors} placeholder="No competitor notes added yet."/>
        )}
      </Section>

      <Section title="Content Do's & Don'ts">
        {editing ? (
          <textarea value={d.doNot} onChange={e => set("doNot", e.target.value)} rows={3} style={fieldStyle} placeholder="Topics, styles, or content types to avoid..."/>
        ) : (
          <ViewText value={d.doNot} placeholder="No restrictions noted yet."/>
        )}
      </Section>

      <Section title="Posting Schedule">
        {editing ? (
          <textarea value={d.postingRhythm} onChange={e => set("postingRhythm", e.target.value)} rows={2} style={fieldStyle} placeholder="Posting days, frequency, stories per week..."/>
        ) : (
          <ViewText value={d.postingRhythm} placeholder="No posting schedule defined yet."/>
        )}
      </Section>

      {!isManager && (
        <div style={{ marginTop: 8, fontSize: 11, color: C.muted, textAlign: "center", lineHeight: 1.6 }}>
          This strategy was built by Casa Creative for your brand. Questions? Contact Cindy at hello@casacreativeagency.com
        </div>
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// JOURNEY TAB
// ════════════════════════════════════════════════════════════════════════════
const StepCard = ({ stepId, index, done, title, subtitle, children, clientMessage, locked, openStep, setOpenStep, isManager, colors }) => {
  const { pink, border, muted, dark, success, successBg, warnBg, pb } = colors;
  const isOpen = openStep === stepId;

  return (
    <div style={{
      borderRadius: 12,
      border: `1px solid ${done ? success+"30" : isOpen ? pb : border}`,
      background: done ? successBg : isOpen ? "#FFFBFD" : "#fff",
      overflow: "hidden",
      transition: "all .2s",
      borderLeft: `3px solid ${done ? success : isOpen ? pink : border}`,
    }}>
      <div
        onClick={() => {
          if (locked) return;
          setOpenStep(isOpen ? null : stepId);
        }}
        style={{
          display: "flex", alignItems: "center", gap: 14,
          padding: "16px 18px",
          cursor: locked ? "default" : "pointer",
        }}
      >
        <div style={{
          width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
          background: done ? success : isOpen ? pink : border,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          {done ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          ) : (
            <span style={{ fontSize: 12, fontWeight: 800, color: isOpen ? "#fff" : muted }}>{index}</span>
          )}
        </div>

        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: done ? success : dark }}>
            {title}
          </div>
          <div style={{ fontSize: 11, color: muted, marginTop: 2 }}>{subtitle}</div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          {done ? (
            <span style={{
              fontSize: 10, fontWeight: 700, color: success,
              background: successBg, border: `1px solid ${success}30`,
              borderRadius: 20, padding: "2px 10px",
            }}>Completed</span>
          ) : (
            <span style={{
              fontSize: 10, fontWeight: 700, color: muted,
              background: border, borderRadius: 20, padding: "2px 10px",
            }}>Pending</span>
          )}
          {!locked && (
            <span style={{ color: muted, fontSize: 13 }}>{isOpen ? "▲" : "▼"}</span>
          )}
        </div>
      </div>

      {isOpen && (
        <div style={{ padding: "0 18px 18px", borderTop: `1px solid ${border}` }}>
          {!isManager && clientMessage && (
            <div style={{
              background: warnBg, border: `1px solid #C9A96E30`,
              borderRadius: 8, padding: "10px 14px", margin: "14px 0",
              fontSize: 12, color: "#92600A", lineHeight: 1.6,
            }}>
              {clientMessage}
            </div>
          )}
          {children}
        </div>
      )}
    </div>
  );
};

// FIX: default props for setPosts and setCallNotes to avoid silent no-ops
function JourneyTab({ client, isManager, journey, setJourney, questionnaire, setQuestionnaire, todos, setTodos, posts, setPosts = () => {}, setCallNotes = () => {} }) {
  const [openStep, setOpenStep]       = useState(null);
  const [callDate, setCallDate]       = useState(journey.callDate || "");
  const [callNoteText, setCallNoteText] = useState(journey.callNote || "");
  const [calDate, setCalDate]         = useState(journey.calDate || "");
  const [calNoteText, setCalNoteText] = useState(journey.calNote || "");
  const [saved, setSaved]             = useState(false);
  const [qSaved, setQSaved]           = useState(false);

  const pink     = "#B5195F";
  const gold     = "#C9A96E";
  const pl       = "#FFF0F5";
  const pb       = "#F9A8C9";
  const border   = "#F0ECF0";
  const muted    = "#A89AA8";
  const dark     = "#2D1F2D";
  const success  = "#1A7A4A";
  const successBg= "#E8F5EE";
  const warnBg   = "#FEF9F0";

  const colors = { pink, gold, pl, pb, border, muted, dark, success, successBg, warnBg };

  const step1Done = !!journey.questionnaire;
  const step2Done = !!journey.strategy;
  const step3Done = !!journey.calendar;
  const completedCount = [step1Done, step2Done, step3Done].filter(Boolean).length;
  const pct = Math.round((completedCount / 3) * 100);

  const inpStyle = {
    width: "100%", border: `1px solid ${border}`, borderRadius: 8,
    padding: "8px 11px", fontSize: 12, color: dark, outline: "none",
    background: "#fff", fontFamily: "inherit", boxSizing: "border-box",
  };

  const submitQuestionnaire = () => {
    const allFilled = Q_SECTIONS.every(sec =>
      sec.fields.every(f => questionnaire[f.id]?.trim())
    );
    if (!allFilled) {
      setQSaved("incomplete");
      setTimeout(() => setQSaved(false), 3000);
      return;
    }
    setJourney({ ...journey, questionnaire: true });
    setOpenStep(null);
    setQSaved("done");
    setTimeout(() => setQSaved(false), 2500);
  };

  const submitCall = () => {
    if (!callDate) return;
    setJourney({ ...journey, strategy: true, callDate, callNote: callNoteText });

    setPosts(p => ({ ...p, [client.id]: [
      ...(p[client.id] || []).filter(x => x.sourceType !== "journey_step2_cal" && x.sourceType !== "journey_step2"),
      {
        id: Date.now(), title: "Strategy Review Call", date: callDate,
        format: "Event", status: "Posted",
        caption: callNoteText || "Strategy review call with client.",
        notes: "Auto-created from Journey: Strategy Call step",
        pillarTag: "", postedBy: "Cindy", isStory: false, sourceType: "journey_step2",
      }
    ] }));

    const autoNote = {
      id: Date.now() + 1,
      date: callDate,
      callType: "Strategy Session",
      attendees: "Cindy",
      summary: callNoteText || "Strategy review call completed.",
      actionItems: [],
      sourceType: "journey_step2",
    };
    setCallNotes(p => ({ ...p, [client.id]: [autoNote, ...(p[client.id] || [])] }));

    setOpenStep(null);
    setSaved("call");
    setTimeout(() => setSaved(false), 2500);
  };

  const submitCal = () => {
    if (!calDate) return;
    setJourney({ ...journey, calendar: true, calDate, calNote: calNoteText });

    setPosts(p => ({ ...p, [client.id]: [
      ...(p[client.id] || []).filter(x => x.sourceType !== "journey_step3_cal" && x.sourceType !== "journey_step3"),
      {
        id: Date.now(), title: "Content Calendar Approved", date: calDate,
        format: "Event", status: "Posted",
        caption: calNoteText || "Client approved first content calendar.",
        notes: "Auto-created from Journey: Calendar Approval step",
        pillarTag: "", postedBy: "Cindy", isStory: false, sourceType: "journey_step3",
      }
    ] }));

    const autoNote = {
      id: Date.now() + 1,
      date: calDate,
      callType: "Review Call",
      attendees: "Cindy",
      summary: calNoteText || "Client approved their first content calendar. Account is now fully active.",
      actionItems: [],
      sourceType: "journey_step3",
    };
    setCallNotes(p => ({ ...p, [client.id]: [autoNote, ...(p[client.id] || [])] }));

    setOpenStep(null);
    setSaved("cal");
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 800, color: dark, letterSpacing: -.4 }}>
            Client Journey
          </div>
          <div style={{ fontSize: 12, color: muted, marginTop: 4 }}>
            Onboarding progress for {client.name}
          </div>
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: pct === 100 ? success : pink, letterSpacing: -1 }}>
            {pct}%
          </div>
          <div style={{ fontSize: 10, color: muted, textTransform: "uppercase", letterSpacing: 1 }}>Complete</div>
        </div>
      </div>

      <div style={{ height: 5, background: border, borderRadius: 99, marginBottom: 24, overflow: "hidden" }}>
        <div style={{
          height: "100%", borderRadius: 99,
          width: `${pct}%`,
          background: `linear-gradient(90deg, ${pink}, ${gold})`,
          transition: "width .5s ease",
        }}/>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>

        <StepCard
          stepId="step1" index={1} done={step1Done}
          title="New Client Questionnaire"
          subtitle="Complete your brand questionnaire so we can build your strategy"
          openStep={openStep} setOpenStep={setOpenStep}
          isManager={isManager} colors={colors}
        >
          <div style={{ paddingTop: 14 }}>
            {Q_SECTIONS.map((section, si) => (
              <div key={si} style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: pink, textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>
                  {section.section}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {section.fields.map(field => (
                    <div key={field.id}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: dark, marginBottom: 4, lineHeight: 1.5 }}>
                        {field.label}
                      </div>
                      {field.hint && (
                        <div style={{ fontSize: 10, color: muted, marginBottom: 5, fontStyle: "italic" }}>
                          {field.hint}
                        </div>
                      )}
                      {field.type === "textarea" ? (
                        <textarea
                          value={questionnaire[field.id] || ""}
                          onChange={e => setQuestionnaire({ ...questionnaire, [field.id]: e.target.value })}
                          rows={3}
                          placeholder="Type your answer here..."
                          style={{ ...inpStyle, resize: "vertical", lineHeight: 1.6 }}
                        />
                      ) : (
                        <input
                          value={questionnaire[field.id] || ""}
                          onChange={e => setQuestionnaire({ ...questionnaire, [field.id]: e.target.value })}
                          placeholder="Type your answer here..."
                          style={inpStyle}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 14, borderTop: `1px solid ${border}` }}>
              {qSaved === "incomplete" && (
                <span style={{ fontSize: 11, color: "#C0392B", fontWeight: 600 }}>
                  Please answer all questions before submitting
                </span>
              )}
              {qSaved === "done" && (
                <span style={{ fontSize: 11, color: success, fontWeight: 600 }}>Questionnaire submitted</span>
              )}
              {!qSaved && <span/>}
              <div style={{ display: "flex", gap: 8 }}>
                {isManager && step1Done && (
                  <button
                    onClick={() => setJourney({ ...journey, questionnaire: false })}
                    style={{ background: border, color: muted, border: "none", borderRadius: 8, padding: "9px 20px", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}
                  >
                    Undo Submission
                  </button>
                )}
                {!step1Done && (
                  <button onClick={submitQuestionnaire} style={{
                    background: pink, color: "#fff", border: "none",
                    borderRadius: 8, padding: "9px 20px",
                    fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
                  }}>
                    Submit Questionnaire
                  </button>
                )}
              </div>
            </div>
          </div>
        </StepCard>

        <StepCard
          stepId="step2" index={2} done={step2Done}
          title="Strategy Review Call"
          subtitle="Cindy will schedule a call to review your custom strategy before anything goes live"
          clientMessage="Your strategy call will be scheduled by Cindy. You will be contacted directly to confirm the date and time. No action is needed from you in the portal for this step."
          locked={!isManager && !step2Done}
          openStep={openStep} setOpenStep={setOpenStep}
          isManager={isManager} colors={colors}
        >
          {isManager && (
            <div style={{ paddingTop: 14, display: "flex", flexDirection: "column", gap: 12 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>
                  Call Date <span style={{ fontSize: 10, color: gold, fontWeight: 400 }}>— will appear in Calendar tab</span>
                </div>
                <input type="date" value={callDate} onChange={e => setCallDate(e.target.value)} style={inpStyle} />
              </div>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>
                  Call Notes (Optional)
                </div>
                <textarea
                  value={callNoteText}
                  onChange={e => setCallNoteText(e.target.value)}
                  rows={3}
                  placeholder="Key points discussed, decisions made, next steps..."
                  style={{ ...inpStyle, resize: "vertical", lineHeight: 1.6 }}
                />
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 10, paddingTop: 8, borderTop: `1px solid ${border}` }}>
                {saved === "call" && <span style={{ fontSize: 11, color: success, fontWeight: 600 }}>Step marked complete · added to Calendar</span>}
                {saved === "call_cal" && <span style={{ fontSize: 11, color: gold, fontWeight: 600 }}>Date saved to Calendar</span>}
                {step2Done && (
                  <button onClick={() => setJourney({ ...journey, strategy: false })}
                    style={{ background: border, color: muted, border: "none", borderRadius: 8, padding: "9px 20px", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
                    Undo
                  </button>
                )}
                <button
                  onClick={() => {
                    if (!callDate) return;
                    setJourney({ ...journey, callDate });
                    setPosts(p => ({ ...p, [client.id]: [
                      ...(p[client.id] || []).filter(x => x.sourceType !== "journey_step2_cal"),
                      {
                        id: Date.now(), title: "Strategy Call (Scheduled)", date: callDate,
                        format: "Event", status: "Scheduled",
                        caption: callNoteText || "", notes: "Scheduled via Journey step",
                        pillarTag: "", postedBy: "Cindy", isStory: false, sourceType: "journey_step2_cal",
                      }
                    ] }));
                    setSaved("call_cal");
                    setTimeout(() => setSaved(false), 2500);
                  }}
                  disabled={!callDate}
                  style={{
                    background: callDate ? "#fff" : border, color: callDate ? gold : muted,
                    border: callDate ? `1px solid ${gold}` : "none", borderRadius: 8, padding: "9px 20px",
                    fontSize: 12, fontWeight: 700,
                    cursor: callDate ? "pointer" : "not-allowed", fontFamily: "inherit",
                  }}
                >
                  Save to Calendar
                </button>
                <button
                  onClick={submitCall}
                  disabled={!callDate}
                  style={{
                    background: callDate ? pink : border, color: callDate ? "#fff" : muted,
                    border: "none", borderRadius: 8, padding: "9px 20px",
                    fontSize: 12, fontWeight: 700,
                    cursor: callDate ? "pointer" : "not-allowed", fontFamily: "inherit",
                  }}
                >
                  Mark Call Complete
                </button>
              </div>
            </div>
          )}
          {!isManager && !step2Done && (
            <div style={{ paddingTop: 14, fontSize: 12, color: muted, lineHeight: 1.7 }}>
              Cindy will reach out to you directly to schedule this call. No action is required from you in the portal at this stage.
            </div>
          )}
          {step2Done && !isManager && (
            <div style={{ paddingTop: 14, fontSize: 12, color: success, fontWeight: 600 }}>
              Your strategy call has been completed. Cindy is now preparing your content calendar.
            </div>
          )}
        </StepCard>

        <StepCard
          stepId="step3" index={3} done={step3Done}
          title="Content Calendar Sent & Approved"
          subtitle="Cindy will send your first content calendar for review before anything is published"
          clientMessage="Your content calendar will be sent to you directly by Cindy for review. Once you confirm approval, Cindy will update this step and your account will be fully active."
          locked={!isManager && !step3Done}
          openStep={openStep} setOpenStep={setOpenStep}
          isManager={isManager} colors={colors}
        >
          {isManager && (
            <div style={{ paddingTop: 14, display: "flex", flexDirection: "column", gap: 12 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>
                  Approval Date <span style={{ fontSize: 10, color: gold, fontWeight: 400 }}>— will appear in Calendar tab</span>
                </div>
                <input type="date" value={calDate} onChange={e => setCalDate(e.target.value)} style={inpStyle} />
              </div>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>
                  Notes (Optional)
                </div>
                <textarea
                  value={calNoteText}
                  onChange={e => setCalNoteText(e.target.value)}
                  rows={3}
                  placeholder="How did the client approve? Any feedback or changes requested?"
                  style={{ ...inpStyle, resize: "vertical", lineHeight: 1.6 }}
                />
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 10, paddingTop: 8, borderTop: `1px solid ${border}` }}>
                {saved === "cal" && <span style={{ fontSize: 11, color: success, fontWeight: 600 }}>Step marked complete · added to Calendar</span>}
                {saved === "cal_cal" && <span style={{ fontSize: 11, color: gold, fontWeight: 600 }}>Date saved to Calendar</span>}
                {step3Done && (
                  <button onClick={() => setJourney({ ...journey, calendar: false })}
                    style={{ background: border, color: muted, border: "none", borderRadius: 8, padding: "9px 20px", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
                    Undo
                  </button>
                )}
                <button
                  onClick={() => {
                    if (!calDate) return;
                    setJourney({ ...journey, calDate });
                    setPosts(p => ({ ...p, [client.id]: [
                      ...(p[client.id] || []).filter(x => x.sourceType !== "journey_step3_cal"),
                      {
                        id: Date.now(), title: "Calendar Review (Scheduled)", date: calDate,
                        format: "Event", status: "Scheduled",
                        caption: calNoteText || "", notes: "Scheduled via Journey step",
                        pillarTag: "", postedBy: "Cindy", isStory: false, sourceType: "journey_step3_cal",
                      }
                    ] }));
                    setSaved("cal_cal");
                    setTimeout(() => setSaved(false), 2500);
                  }}
                  disabled={!calDate}
                  style={{
                    background: calDate ? "#fff" : border, color: calDate ? gold : muted,
                    border: calDate ? `1px solid ${gold}` : "none", borderRadius: 8, padding: "9px 20px",
                    fontSize: 12, fontWeight: 700,
                    cursor: calDate ? "pointer" : "not-allowed", fontFamily: "inherit",
                  }}
                >
                  Save to Calendar
                </button>
                <button
                  onClick={submitCal}
                  disabled={!calDate}
                  style={{
                    background: calDate ? pink : border, color: calDate ? "#fff" : muted,
                    border: "none", borderRadius: 8, padding: "9px 20px",
                    fontSize: 12, fontWeight: 700,
                    cursor: calDate ? "pointer" : "not-allowed", fontFamily: "inherit",
                  }}
                >
                  Mark Calendar Approved
                </button>
              </div>
            </div>
          )}
          {!isManager && !step3Done && (
            <div style={{ paddingTop: 14, fontSize: 12, color: muted, lineHeight: 1.7 }}>
              Cindy will send your content calendar directly for your review. No action is required from you in the portal at this stage.
            </div>
          )}
          {step3Done && !isManager && (
            <div style={{ paddingTop: 14, fontSize: 12, color: success, fontWeight: 600 }}>
              Your content calendar has been approved. Your account is now fully active.
            </div>
          )}
        </StepCard>

      </div>

      {!isManager && (
        <div style={{ marginTop: 16, fontSize: 11, color: muted, textAlign: "center", lineHeight: 1.6 }}>
          Questions about your onboarding? Contact Cindy directly at hello@casacreativeagency.com
        </div>
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// CALENDAR TAB
// ════════════════════════════════════════════════════════════════════════════

const STATUS_DOT = {
  "Not Started":   { dot: "#ccc",     label: "Not Started" },
  "In Progress":   { dot: "#7C3AED",  label: "In Progress" },
  "Drafted":       { dot: "#0F766E",  label: "Drafted" },
  "In Review":     { dot: "#B45309",  label: "In Review" },
  "Scheduled":     { dot: "#B45309",  label: "Scheduled" },
  "Posted":        { dot: "#16a34a",  label: "Posted" },
  "Needs Revision":{ dot: "#dc2626",  label: "Needs Revision" },
};

const PLATFORM_ICON = {
  Instagram: "IG",
  TikTok: "TikTok",
  Both: "IG+TikTok",
};

// ─── Calendar type filters ───────────────────────────────────────────────────
const CAL_TYPE_COLORS = {
  post:  { dot: null,      label: "Content",  bg: null },  // uses post status dot
  event: { dot: "#7C3AED", label: "Events",   bg: "#F5F3FF" },
  call:  { dot: "#0F766E", label: "Calls",    bg: "#F0FDF9" },
};

// FIX: accepts clientId as key prop so state resets when switching clients
function CalendarTab({ client, isManager, posts, setPosts, keyDates, hashtags, setHashtags, events, setEvents, callNotes }) {
  const today = new Date();
  const [year,  setYear]  = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [platformFilter, setPlatformFilter] = useState("All");
  const [typeFilter, setTypeFilter]         = useState("All");  // All | post | event | call
  const [showModal, setShowModal] = useState(false);
  const [editPost, setEditPost]   = useState(null);
  const [modalDate, setModalDate] = useState(null);
  const [showEventsModal, setShowEventsModal] = useState(false);
  const [hashtagExpanded, setHashtagExpanded] = useState(false);
  const [newSetName, setNewSetName] = useState("");
  const [newSetTags, setNewSetTags] = useState("");
  const [addingSet, setAddingSet]  = useState(false);
  const [listView, setListView]    = useState(false);

  // FIX: capture today as a stable value for useMemo deps
  const todaySnapshot = useMemo(() => new Date(), []);

  const clientPosts = posts[client.id] || [];
  const clientHashtags = hashtags?.[client.id] || [];

  // Events and calls scoped to this client
  const clientEvents = useMemo(() =>
    (events || []).filter(e => e.clientId === client.id),
  [events, client.id]);

  const clientCalls = useMemo(() => {
    const notes = callNotes?.[client.id] || [];
    return notes.filter(n => n.date);
  }, [callNotes, client.id]);

  const filteredPosts = useMemo(() => {
    if (typeFilter !== "All" && typeFilter !== "post") return [];
    if (platformFilter === "All") return clientPosts;
    return clientPosts.filter(p => {
      const plat = p.platform || "Both";
      return plat === platformFilter || plat === "Both";
    });
  }, [clientPosts, platformFilter, typeFilter]);

  const activeEvents = useMemo(() =>
    (typeFilter === "All" || typeFilter === "event") ? clientEvents : [],
  [clientEvents, typeFilter]);

  const activeCalls = useMemo(() =>
    (typeFilter === "All" || typeFilter === "call") ? clientCalls : [],
  [clientCalls, typeFilter]);

  const monthPosts = useMemo(() =>
    filteredPosts.filter(p => {
      if (!p.date) return false;
      const d = new Date(p.date + "T12:00:00");
      return d.getFullYear() === year && d.getMonth() === month;
    }),
  [filteredPosts, year, month]);

  const monthKeyDates = useMemo(() =>
    (keyDates || []).filter(kd => kd.month === month + 1),
  [keyDates, month]);

  const summary = useMemo(() => {
    const total    = monthPosts.length;
    const posted   = monthPosts.filter(p => p.status === "Posted").length;
    const scheduled= monthPosts.filter(p => p.status === "Scheduled").length;
    const revision = monthPosts.filter(p => p.status === "Needs Revision").length;
    const drafted  = monthPosts.filter(p => p.status === "Drafted" || p.status === "In Review").length;
    return { total, posted, scheduled, revision, drafted };
  }, [monthPosts]);

  // FIX: todaySnapshot in deps so this is correct and lint-clean
  const thisWeekPosts = useMemo(() => {
    const start = new Date(todaySnapshot); start.setHours(0,0,0,0);
    const end   = new Date(todaySnapshot); end.setDate(end.getDate() + 6); end.setHours(23,59,59,999);
    return filteredPosts.filter(p => {
      if (!p.date) return false;
      const d = new Date(p.date + "T12:00:00");
      return d >= start && d <= end;
    }).sort((a,b) => a.date.localeCompare(b.date));
  }, [filteredPosts, todaySnapshot]);

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayStr2 = `${year}-${String(month+1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`;

  const postsByDate = useMemo(() => {
    const map = {};
    monthPosts.forEach(p => {
      if (!p.date) return;
      if (!map[p.date]) map[p.date] = [];
      map[p.date].push(p);
    });
    return map;
  }, [monthPosts]);

  const eventsByDate = useMemo(() => {
    const map = {};
    activeEvents.forEach(ev => {
      if (!ev.date) return;
      const d = new Date(ev.date + "T12:00:00");
      if (d.getFullYear() === year && d.getMonth() === month) {
        if (!map[ev.date]) map[ev.date] = [];
        map[ev.date].push(ev);
      }
    });
    return map;
  }, [activeEvents, year, month]);

  const callsByDate = useMemo(() => {
    const map = {};
    activeCalls.forEach(c => {
      if (!c.date) return;
      const d = new Date(c.date + "T12:00:00");
      if (d.getFullYear() === year && d.getMonth() === month) {
        if (!map[c.date]) map[c.date] = [];
        map[c.date].push(c);
      }
    });
    return map;
  }, [activeCalls, year, month]);

  const keyDatesByDay = useMemo(() => {
    const map = {};
    monthKeyDates.forEach(kd => {
      const d = kd.day;
      if (!map[d]) map[d] = [];
      map[d].push(kd);
    });
    return map;
  }, [monthKeyDates]);

  function openDay(day) {
    const ds = `${year}-${String(month+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
    setModalDate(ds);
    setEditPost(null);
    setShowModal(true);
  }

  function openPost(post, e) {
    e.stopPropagation();
    if (!isManager) return;
    setEditPost(post);
    setModalDate(null);
    setShowModal(true);
  }

  function handleSave(data) {
    const isNew = !data.id;
    if (isNew) {
      const newPost = { ...data, id: Date.now() };
      setPosts(p => ({ ...p, [client.id]: [...(p[client.id] || []), newPost] }));
    } else {
      setPosts(p => ({ ...p, [client.id]: (p[client.id] || []).map(x => x.id === data.id ? data : x) }));
    }
    setShowModal(false); setEditPost(null); setModalDate(null);
  }

  function handleDelete(postId) {
    setPosts(p => ({ ...p, [client.id]: (p[client.id] || []).filter(x => x.id !== postId) }));
    setShowModal(false); setEditPost(null);
  }

  function saveHashtagSet() {
    if (!newSetName.trim() || !newSetTags.trim()) return;
    const set = { id: Date.now(), name: newSetName.trim(), tags: newSetTags.trim() };
    const updated = [...clientHashtags, set];
    setHashtags(p => ({ ...p, [client.id]: updated }));
    setNewSetName(""); setNewSetTags(""); setAddingSet(false);
  }

  function deleteHashtagSet(id) {
    setHashtags(p => ({ ...p, [client.id]: (p[client.id] || []).filter(h => h.id !== id) }));
  }

  const FilterPill = ({ label, active, onClick }) => (
    <button onClick={onClick} style={{
      borderRadius: 20, border: "none", padding: "4px 12px", fontSize: 11,
      fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
      background: active ? C.pink : C.border,
      color: active ? "#fff" : C.muted,
    }}>{label}</button>
  );

  const prevMonth = () => { if (month === 0) { setYear(y => y-1); setMonth(11); } else setMonth(m => m-1); };
  const nextMonth = () => { if (month === 11) { setYear(y => y+1); setMonth(0); } else setMonth(m => m+1); };

  function PostChip({ post }) {
    const s = STATUS_DOT[post.status] || STATUS_DOT["Not Started"];
    const plat = post.platform || "Both";
    return (
      <div
        onClick={e => openPost(post, e)}
        title={post.title}
        style={{
          display: "flex", alignItems: "center", gap: 4,
          background: s.dot + "18",
          border: `1px solid ${s.dot}40`,
          borderRadius: 5, padding: "2px 5px",
          cursor: isManager ? "pointer" : "default",
          marginBottom: 2,
        }}
      >
        <div style={{ width: 5, height: 5, borderRadius: "50%", background: s.dot, flexShrink: 0 }} />
        <span style={{ fontSize: 9, fontWeight: 600, color: C.dark, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 80 }}>
          {plat !== "Both" ? `${PLATFORM_ICON[plat]} ` : ""}{post.title}
        </span>
      </div>
    );
  }

  function EventChip({ event }) {
    return (
      <div
        title={event.name}
        style={{
          display: "flex", alignItems: "center", gap: 4,
          background: "#F5F3FF",
          border: "1px solid #7C3AED40",
          borderRadius: 5, padding: "2px 5px",
          marginBottom: 2,
        }}
      >
        <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#7C3AED", flexShrink: 0 }} />
        <span style={{ fontSize: 9, fontWeight: 600, color: "#4C1D95", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 80 }}>
          {event.name}
        </span>
      </div>
    );
  }

  function CallChip({ call }) {
    return (
      <div
        title={call.callType || "Call Note"}
        style={{
          display: "flex", alignItems: "center", gap: 4,
          background: "#F0FDF9",
          border: "1px solid #0F766E40",
          borderRadius: 5, padding: "2px 5px",
          marginBottom: 2,
        }}
      >
        <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#0F766E", flexShrink: 0 }} />
        <span style={{ fontSize: 9, fontWeight: 600, color: "#064E3B", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 80 }}>
          {call.callType || "Call"}
        </span>
      </div>
    );
  }

  function ListRow({ post }) {
    const s = STATUS_DOT[post.status] || STATUS_DOT["Not Started"];
    const plat = post.platform || "Both";
    const d = post.date ? new Date(post.date + "T12:00:00") : null;
    return (
      <div style={{
        ...card({ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", marginBottom: 6 }),
        borderLeft: `3px solid ${s.dot}`,
      }}>
        <div style={{ textAlign: "center", minWidth: 40, flexShrink: 0 }}>
          {d ? <>
            <div style={{ fontSize: 9, fontWeight: 700, color: C.pink, textTransform: "uppercase" }}>
              {d.toLocaleDateString("en-US", { month: "short" })}
            </div>
            <div style={{ fontSize: 16, fontWeight: 800, color: C.dark, lineHeight: 1.1 }}>{d.getDate()}</div>
          </> : <span style={{ color: C.muted, fontSize: 11 }}>—</span>}
        </div>

        <div style={{ fontSize: 10, fontWeight: 700, color: C.muted, flexShrink: 0 }}>{PLATFORM_ICON[plat] || "Both"}</div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.dark, marginBottom: 2 }}>{post.title}</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <span style={{ fontSize: 10, color: C.muted }}>{post.format}</span>
            {post.pillarTag && <span style={{ fontSize: 10, color: C.pink }}>#{post.pillarTag}</span>}
            {isManager && post.postedBy && <span style={{ fontSize: 10, color: C.muted }}>by {post.postedBy}</span>}
          </div>
          {!isManager && post.caption && (
            <div style={{ fontSize: 11, color: C.muted, marginTop: 3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 400 }}>
              {post.caption}
            </div>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          <span style={{
            fontSize: 10, fontWeight: 700, color: s.dot,
            background: s.dot + "15", borderRadius: 20, padding: "2px 8px",
          }}>{post.status}</span>
          {isManager && (
            <button onClick={e => openPost(post, e)} style={{ ...btn(false), padding: "4px 10px", fontSize: 10 }}>Edit</button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <SectionHeader
        title="Calendar"
        subtitle={`${MONTHS[month]} ${year}`}
        action={
          isManager && (
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => setShowEventsModal(true)} style={{ ...btn(false), padding: "8px 14px" }}>
                Manage Events
              </button>
              <AddButton onClick={() => { setEditPost(null); setModalDate(null); setShowModal(true); }} label="Add Post" />
            </div>
          )
        }
      />

      {/* ── Type filter pills ─────────────────────────────────────── */}
      <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 12 }}>
        <span style={{ fontSize: 10, color: C.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: .5, alignSelf: "center", marginRight: 4 }}>Show:</span>
        {[
          { key: "All",   label: "All" },
          { key: "post",  label: "Content" },
          { key: "event", label: "Events" },
          { key: "call",  label: "Calls" },
        ].map(({ key, label }) => (
          <FilterPill key={key} label={label} active={typeFilter === key} onClick={() => setTypeFilter(key)} />
        ))}
      </div>

      {summary.total > 0 && (typeFilter === "All" || typeFilter === "post") && (
        <div style={{
          display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16,
          background: C.pl, borderRadius: 10, padding: "10px 14px",
          fontSize: 11, fontWeight: 600,
        }}>
          <span style={{ color: C.dark }}>{summary.total} post{summary.total !== 1 ? "s" : ""} this month</span>
          <span style={{ color: C.muted }}>·</span>
          <span style={{ color: "#16a34a" }}>✓ {summary.posted} posted</span>
          {summary.scheduled > 0 && <><span style={{ color: C.muted }}>·</span><span style={{ color: "#B45309" }}>⏰ {summary.scheduled} scheduled</span></>}
          {summary.drafted > 0 && <><span style={{ color: C.muted }}>·</span><span style={{ color: "#0F766E" }}>{summary.drafted} in draft/review</span></>}
          {summary.revision > 0 && <><span style={{ color: C.muted }}>·</span><span style={{ color: "#dc2626" }}>{summary.revision} needs revision</span></>}
        </div>
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <button onClick={prevMonth} style={{ ...btn(false), padding: "5px 10px", fontSize: 13 }}>‹</button>
          <span style={{ fontSize: 13, fontWeight: 700, color: C.dark, minWidth: 130, textAlign: "center" }}>
            {MONTHS[month]} {year}
          </span>
          <button onClick={nextMonth} style={{ ...btn(false), padding: "5px 10px", fontSize: 13 }}>›</button>
          <button onClick={() => { setMonth(today.getMonth()); setYear(today.getFullYear()); }}
            style={{ ...btn(false), padding: "4px 10px", fontSize: 10, marginLeft: 4 }}>Today</button>
        </div>

        {(typeFilter === "All" || typeFilter === "post") && (
          <div style={{ display: "flex", gap: 4, alignItems: "center", marginLeft: "auto" }}>
            <span style={{ fontSize: 10, color: C.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: .5 }}>Platform:</span>
            {["All","Instagram","TikTok","Both"].map(p => (
              <FilterPill key={p} label={p === "Both" ? "Both" : p === "Instagram" ? "IG" : p === "TikTok" ? "TikTok" : p}
                active={platformFilter === p} onClick={() => setPlatformFilter(p)} />
            ))}
          </div>
        )}

        <div style={{ display: "flex", gap: 3, background: C.border, borderRadius: 8, padding: 3, marginLeft: (typeFilter === "All" || typeFilter === "post") ? 0 : "auto" }}>
          <button onClick={() => setListView(false)} style={{
            border: "none", borderRadius: 6, padding: "4px 10px", fontSize: 11, cursor: "pointer",
            fontFamily: "inherit", fontWeight: 600,
            background: !listView ? C.pink : "transparent", color: !listView ? "#fff" : C.muted,
          }}>Grid</button>
          <button onClick={() => setListView(true)} style={{
            border: "none", borderRadius: 6, padding: "4px 10px", fontSize: 11, cursor: "pointer",
            fontFamily: "inherit", fontWeight: 600,
            background: listView ? C.pink : "transparent", color: listView ? "#fff" : C.muted,
          }}>List</button>
        </div>
      </div>

      {thisWeekPosts.length > 0 && (
        <div style={{
          marginBottom: 16, background: "#FFFBF0",
          border: `1px solid ${C.gold}40`, borderRadius: 10, padding: "10px 14px",
        }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: C.gold, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>
            This Week — {thisWeekPosts.length} post{thisWeekPosts.length !== 1 ? "s" : ""} due
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {thisWeekPosts.map(p => {
              const s = STATUS_DOT[p.status] || STATUS_DOT["Not Started"];
              const d = new Date(p.date + "T12:00:00");
              return (
                <div key={p.id}
                  onClick={e => openPost(p, e)}
                  style={{
                    display: "flex", alignItems: "center", gap: 6,
                    background: "#fff", border: `1px solid ${s.dot}40`,
                    borderLeft: `3px solid ${s.dot}`,
                    borderRadius: 8, padding: "6px 10px", cursor: isManager ? "pointer" : "default",
                  }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: s.dot, flexShrink: 0 }} />
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: C.dark }}>{p.title}</div>
                    <div style={{ fontSize: 10, color: C.muted }}>
                      {d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })} · {p.format}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {!listView && (
        <div style={{ border: `1px solid ${C.border}`, borderRadius: 12, overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", background: C.pl }}>
            {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d => (
              <div key={d} style={{ padding: "8px 4px", textAlign: "center", fontSize: 10, fontWeight: 700, color: C.pink }}>
                {d}
              </div>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)" }}>
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} style={{ minHeight: 90, background: "#FAFAFA", borderRight: `1px solid ${C.border}`, borderBottom: `1px solid ${C.border}` }} />
            ))}

            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const ds = `${year}-${String(month+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
              const dayPosts = postsByDate[ds] || [];
              const dayEvents = eventsByDate[ds] || [];
              const dayCalls = callsByDate[ds] || [];
              const dayKeyDates = keyDatesByDay[day] || [];
              const isToday = ds === todayStr2;
              const totalItems = dayPosts.length + dayEvents.length + dayCalls.length;

              return (
                <div
                  key={day}
                  onClick={() => isManager && openDay(day)}
                  style={{
                    minHeight: 90, padding: "4px 4px 4px 4px",
                    borderRight: `1px solid ${C.border}`,
                    borderBottom: `1px solid ${C.border}`,
                    background: isToday ? "#FFF5FB" : "#fff",
                    cursor: isManager ? "pointer" : "default",
                    position: "relative",
                    transition: "background .1s",
                  }}
                >
                  <div style={{
                    fontSize: 11, fontWeight: isToday ? 800 : 500,
                    color: isToday ? C.pink : C.dark,
                    marginBottom: 3, paddingLeft: 2,
                    display: "flex", alignItems: "center", gap: 4,
                  }}>
                    {isToday && <div style={{ width: 18, height: 18, background: C.pink, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <span style={{ fontSize: 10, color: "#fff", fontWeight: 800 }}>{day}</span>
                    </div>}
                    {!isToday && day}
                  </div>

                  {dayKeyDates.map(kd => (
                    <div key={kd.id} title={kd.name} style={{
                      fontSize: 8, fontWeight: 700, color: "#8E1048",
                      background: "#FFF0F5", borderRadius: 3, padding: "1px 4px",
                      marginBottom: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                    }}>
                      {kd.name}
                    </div>
                  ))}

                  {dayEvents.map(ev => <EventChip key={ev.id} event={ev} />)}
                  {dayCalls.map(c => <CallChip key={c.id} call={c} />)}
                  {dayPosts.slice(0, Math.max(0, 3 - dayEvents.length - dayCalls.length)).map(p => <PostChip key={p.id} post={p} />)}
                  {totalItems > 3 && (
                    <div style={{ fontSize: 9, color: C.muted, paddingLeft: 2 }}>+{totalItems - 3} more</div>
                  )}

                  {isManager && totalItems === 0 && dayKeyDates.length === 0 && (
                    <div style={{ position: "absolute", bottom: 4, right: 4, fontSize: 13, color: C.border, userSelect: "none" }}>+</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {listView && (() => {
        // Build a unified sorted list of all visible items for the month
        const allItems = [];

        if (typeFilter === "All" || typeFilter === "post") {
          monthPosts.forEach(p => allItems.push({ type: "post", date: p.date, item: p }));
        }
        if (typeFilter === "All" || typeFilter === "event") {
          activeEvents.forEach(ev => {
            if (!ev.date) return;
            const d = new Date(ev.date + "T12:00:00");
            if (d.getFullYear() === year && d.getMonth() === month)
              allItems.push({ type: "event", date: ev.date, item: ev });
          });
        }
        if (typeFilter === "All" || typeFilter === "call") {
          activeCalls.forEach(c => {
            if (!c.date) return;
            const d = new Date(c.date + "T12:00:00");
            if (d.getFullYear() === year && d.getMonth() === month)
              allItems.push({ type: "call", date: c.date, item: c });
          });
        }
        allItems.sort((a, b) => (a.date || "").localeCompare(b.date || ""));

        if (allItems.length === 0) return (
          <EmptyState message="Nothing this month" sub={isManager ? "Add a post, event, or call to get started." : "Items from Cindy will appear here."} />
        );

        return allItems.map(({ type, item }) => {
          if (type === "post") return <ListRow key={"post-" + item.id} post={item} />;
          if (type === "event") {
            const d = item.date ? new Date(item.date + "T12:00:00") : null;
            return (
              <div key={"ev-" + item.id} style={{
                ...card({ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", marginBottom: 6 }),
                borderLeft: "3px solid #7C3AED",
              }}>
                <div style={{ textAlign: "center", minWidth: 40, flexShrink: 0 }}>
                  {d ? <>
                    <div style={{ fontSize: 9, fontWeight: 700, color: "#7C3AED", textTransform: "uppercase" }}>
                      {d.toLocaleDateString("en-US", { month: "short" })}
                    </div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: C.dark, lineHeight: 1.1 }}>{d.getDate()}</div>
                  </> : <span style={{ color: C.muted, fontSize: 11 }}>—</span>}
                </div>
                
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: C.dark }}>{item.name}</div>
                  {item.venue && <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{item.venue}</div>}
                </div>
                <span style={{ fontSize: 10, fontWeight: 700, color: "#7C3AED", background: "#F5F3FF", borderRadius: 20, padding: "2px 8px" }}>Event</span>
              </div>
            );
          }
          if (type === "call") {
            const d = item.date ? new Date(item.date + "T12:00:00") : null;
            return (
              <div key={"call-" + item.id} style={{
                ...card({ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", marginBottom: 6 }),
                borderLeft: "3px solid #0F766E",
              }}>
                <div style={{ textAlign: "center", minWidth: 40, flexShrink: 0 }}>
                  {d ? <>
                    <div style={{ fontSize: 9, fontWeight: 700, color: "#0F766E", textTransform: "uppercase" }}>
                      {d.toLocaleDateString("en-US", { month: "short" })}
                    </div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: C.dark, lineHeight: 1.1 }}>{d.getDate()}</div>
                  </> : <span style={{ color: C.muted, fontSize: 11 }}>—</span>}
                </div>
                
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: C.dark }}>{item.callType || "Call Note"}</div>
                  {item.attendees && <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>With: {item.attendees}</div>}
                  {item.summary && <div style={{ fontSize: 11, color: C.muted, marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 400 }}>{item.summary}</div>}
                </div>
                <span style={{ fontSize: 10, fontWeight: 700, color: "#0F766E", background: "#F0FDF9", borderRadius: 20, padding: "2px 8px" }}>Call</span>
              </div>
            );
          }
          return null;
        });
      })()}

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 12, paddingTop: 12, borderTop: `1px solid ${C.border}` }}>
        <span style={{ fontSize: 10, color: C.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: .5 }}>Legend:</span>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#7C3AED" }} />
          <span style={{ fontSize: 10, color: C.muted }}>Event</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#0F766E" }} />
          <span style={{ fontSize: 10, color: C.muted }}>Call / Meeting</span>
        </div>
        <span style={{ fontSize: 10, color: C.muted }}>·</span>
        {Object.entries(STATUS_DOT).map(([k, v]) => (
          <div key={k} style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: v.dot }} />
            <span style={{ fontSize: 10, color: C.muted }}>{k}</span>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 20 }}>
        <button
          onClick={() => setHashtagExpanded(h => !h)}
          style={{
            display: "flex", alignItems: "center", gap: 6, background: "none",
            border: `1px solid ${C.border}`, borderRadius: 8, padding: "7px 14px",
            fontSize: 12, fontWeight: 600, color: C.dark, cursor: "pointer",
            fontFamily: "inherit", width: "100%", justifyContent: "space-between",
          }}
        >
          <span># Hashtag Sets ({clientHashtags.length})</span>
          <span style={{ color: C.muted }}>{hashtagExpanded ? "▲" : "▼"}</span>
        </button>

        {hashtagExpanded && (
          <div style={{ border: `1px solid ${C.border}`, borderTop: "none", borderRadius: "0 0 8px 8px", padding: 14 }}>
            {clientHashtags.length === 0 && !addingSet && (
              <div style={{ fontSize: 12, color: C.muted, textAlign: "center", padding: "12px 0" }}>
                No hashtag sets yet. Save sets to copy quickly when drafting.
              </div>
            )}

            {clientHashtags.map(hs => (
              <div key={hs.id} style={{
                ...card({ marginBottom: 8, padding: "10px 12px" }),
                display: "flex", alignItems: "flex-start", gap: 10,
              }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: C.dark, marginBottom: 4 }}>{hs.name}</div>
                  <div style={{
                    fontSize: 11, color: "#555", background: "#f9f9f9",
                    borderRadius: 6, padding: "5px 8px", lineHeight: 1.7, wordBreak: "break-all",
                  }}>{hs.tags}</div>
                </div>
                <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                  <button
                    onClick={() => { navigator.clipboard?.writeText(hs.tags); }}
                    style={{ ...btn(true), padding: "4px 10px", fontSize: 10 }}
                  >Copy</button>
                  {isManager && (
                    <button onClick={() => deleteHashtagSet(hs.id)}
                      style={{ ...btn(false), padding: "4px 10px", fontSize: 10, color: C.urgent }}>✕</button>
                  )}
                </div>
              </div>
            ))}

            {isManager && !addingSet && (
              <button onClick={() => setAddingSet(true)} style={{ ...btn(true), marginTop: 4 }}>+ Add Hashtag Set</button>
            )}

            {addingSet && (
              <div style={{ ...card({ padding: 12, marginTop: 8 }) }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <input
                    placeholder="Set name (e.g. 'Nightlife')"
                    value={newSetName}
                    onChange={e => setNewSetName(e.target.value)}
                    style={inp}
                  />
                  <textarea
                    placeholder="#hashtag1 #hashtag2 #hashtag3..."
                    value={newSetTags}
                    onChange={e => setNewSetTags(e.target.value)}
                    rows={3}
                    style={{ ...inp, resize: "vertical", lineHeight: 1.6 }}
                  />
                  <div style={{ display: "flex", gap: 6 }}>
                    <button onClick={saveHashtagSet} style={btn(true)}>Save Set</button>
                    <button onClick={() => { setAddingSet(false); setNewSetName(""); setNewSetTags(""); }} style={btn(false)}>Cancel</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {showEventsModal && (
        <ManageEventsModal
          events={events || []}
          setEvents={setEvents}
          clients={[client]}
          clientId={client.id}
          onClose={() => setShowEventsModal(false)}
        />
      )}

      {showModal && (
        <PostModal
          client={client}
          existing={editPost ? editPost : (modalDate ? { title:"", date: modalDate, platform:"Both", caption:"", format:"Reel", status:"Not Started", pillarTag:"", postedBy:"Cindy", isStory:false, notes:"" } : undefined)}
          onSave={handleSave}
          onDelete={editPost ? () => handleDelete(editPost.id) : null}
          onClose={() => { setShowModal(false); setEditPost(null); setModalDate(null); }}
        />
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// EVENTS TAB
// ════════════════════════════════════════════════════════════════════════════
function EventsTab({ client, isManager, events, setEvents }) {
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch]       = useState("");
  const [filter, setFilter]       = useState("upcoming"); // upcoming | past | all

  const clientEvents = (events || [])
    .filter(e => e.clientId === client.id);

  const today = new Date().toISOString().slice(0, 10);

  const filtered = clientEvents
    .filter(e => {
      if (search && !e.name?.toLowerCase().includes(search.toLowerCase()) && !e.venue?.toLowerCase().includes(search.toLowerCase())) return false;
      if (filter === "upcoming") return !e.date || e.date >= today;
      if (filter === "past")     return e.date && e.date < today;
      return true;
    })
    .sort((a, b) => (a.date || "").localeCompare(b.date || ""));

  function saveEvent(ev) {
    if (ev.id) {
      setEvents(p => p.map(x => x.id === ev.id ? ev : x));
    } else {
      setEvents(p => [...p, { ...ev, id: Date.now(), clientId: client.id }]);
    }
    setShowModal(false);
  }

  function deleteEvent(id) {
    setEvents(p => p.filter(x => x.id !== id));
    setShowModal(false);
  }

  const upcoming = clientEvents.filter(e => e.date && e.date >= today).length;
  const past     = clientEvents.filter(e => e.date && e.date < today).length;

  const FilterPill = ({ label, value }) => (
    <button onClick={() => setFilter(value)} style={{
      borderRadius: 20, border: "none", padding: "4px 12px", fontSize: 11,
      fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
      background: filter === value ? C.pink : C.border,
      color: filter === value ? "#fff" : C.muted,
    }}>{label}</button>
  );

  return (
    <div>
      <SectionHeader
        title="Events"
        subtitle={`${upcoming} upcoming · ${past} past`}
        action={isManager && <AddButton onClick={() => setShowModal({ id: null, name: "", date: "", venue: "", clientId: client.id })} label="Add Event" />}
      />

      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 4 }}>
          <FilterPill label="Upcoming" value="upcoming" />
          <FilterPill label="Past"     value="past" />
          <FilterPill label="All"      value="all" />
        </div>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search events..."
          style={{ ...inp, width: 200 }}
        />
      </div>

      {filtered.length === 0 && (
        <EmptyState
          message={filter === "upcoming" ? "No upcoming events" : filter === "past" ? "No past events" : "No events yet"}
          sub={isManager ? "Click 'Add Event' to add one." : "Events added by Cindy will appear here."}
        />
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {filtered.map(ev => {
          const d = ev.date ? new Date(ev.date + "T12:00:00") : null;
          const isPast = ev.date && ev.date < today;
          const daysLeft = d ? Math.ceil((d - new Date()) / 86400000) : null;

          return (
            <div key={ev.id} style={card({
              display: "flex", alignItems: "center", gap: 14, padding: "14px 18px",
              borderLeft: `3px solid ${isPast ? C.muted : "#7C3AED"}`,
              opacity: isPast ? 0.7 : 1,
            })}>
              <div style={{
                minWidth: 48, textAlign: "center",
                background: isPast ? "#f5f5f5" : "#F5F3FF",
                borderRadius: 10, padding: "6px 8px", flexShrink: 0,
              }}>
                {d ? <>
                  <div style={{ fontSize: 11, fontWeight: 800, color: isPast ? C.muted : "#7C3AED", lineHeight: 1, textTransform: "uppercase" }}>
                    {d.toLocaleDateString("en-US", { month: "short" })}
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: isPast ? C.muted : C.dark, lineHeight: 1.1 }}>
                    {d.getDate()}
                  </div>
                  <div style={{ fontSize: 9, color: C.muted }}>
                    {d.getFullYear()}
                  </div>
                </> : <span style={{ color: C.muted, fontSize: 11 }}>TBD</span>}
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: C.dark, marginBottom: 4 }}>{ev.name}</div>
                {ev.venue && (
                  <div style={{ fontSize: 12, color: C.muted }}>{ev.venue}</div>
                )}
              </div>

              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6, flexShrink: 0 }}>
                {!isPast && daysLeft !== null && (
                  <span style={{
                    fontSize: 10, fontWeight: 700,
                    color: daysLeft <= 3 ? C.urgent : daysLeft <= 7 ? "#B45309" : "#7C3AED",
                    background: daysLeft <= 3 ? "#FEF2F2" : daysLeft <= 7 ? "#FFFBEB" : "#F5F3FF",
                    borderRadius: 20, padding: "2px 10px",
                  }}>
                    {daysLeft === 0 ? "Today" : daysLeft === 1 ? "Tomorrow" : `In ${daysLeft} days`}
                  </span>
                )}
                {isPast && (
                  <span style={{ fontSize: 10, fontWeight: 700, color: C.muted, background: "#f5f5f5", borderRadius: 20, padding: "2px 10px" }}>
                    Past
                  </span>
                )}
                {isManager && (
                  <button
                    onClick={() => setShowModal(ev)}
                    style={{ ...btn(false), padding: "4px 12px", fontSize: 11 }}
                  >Edit</button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <EventEditModal
          event={showModal}
          onSave={saveEvent}
          onDelete={showModal.id ? () => deleteEvent(showModal.id) : null}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}

// ─── EventEditModal (inline, no dependency on modals.jsx) ───────────────────
function EventEditModal({ event, onSave, onDelete, onClose }) {
  const [d, setD] = useState(event || { name: "", date: "", venue: "", clientId: "" });

  return (
    <div
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.5)", zIndex: 300, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}
    >
      <div style={{ background: "#fff", borderRadius: 14, padding: 24, width: "100%", maxWidth: 440, boxShadow: "0 8px 32px rgba(0,0,0,.15)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: C.pink }}>{d.id ? "Edit Event" : "Add Event"}</div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 20, color: C.muted }}>×</button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div>
            <div style={{ fontSize: 10, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: .8, marginBottom: 5 }}>Event Name *</div>
            <input value={d.name} onChange={e => setD(x => ({ ...x, name: e.target.value }))} placeholder="e.g. Baila Habibi Night" style={inp} />
          </div>
          <div>
            <div style={{ fontSize: 10, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: .8, marginBottom: 5 }}>Date *</div>
            <input type="date" value={d.date} onChange={e => setD(x => ({ ...x, date: e.target.value }))} style={inp} />
          </div>
          <div>
            <div style={{ fontSize: 10, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: .8, marginBottom: 5 }}>Venue</div>
            <input value={d.venue || ""} onChange={e => setD(x => ({ ...x, venue: e.target.value }))} placeholder="Venue name or TBD" style={inp} />
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, marginTop: 20, justifyContent: "space-between" }}>
          <div>
            {onDelete && (
              <button onClick={onDelete} style={{ ...btn(false), color: C.urgent, fontSize: 12 }}>Delete</button>
            )}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={onClose} style={{ ...btn(false), fontSize: 12 }}>Cancel</button>
            <button
              onClick={() => { if (!d.name?.trim() || !d.date) return; onSave(d); }}
              style={{ ...btn(true), fontSize: 12 }}
            >Save Event</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// CLIENT LAYOUT — main export
// ════════════════════════════════════════════════════════════════════════════
// ════════════════════════════════════════════════════════════════════════════
// AMBASSADORS TAB (Poderosa only — manager + Moni can edit)
// ════════════════════════════════════════════════════════════════════════════
function AmbassadorsTab({ ambassadors, setAmbassadors, canEdit }) {
  const [showModal, setShowModal] = useState(false);
  const [editAmb, setEditAmb] = useState(null);
  const [search, setSearch] = useState("");

  const list = (ambassadors || [])
    .filter(a => !search || a.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name));

  function handleSave(data) {
    const isNew = !data.id;
    if (isNew) {
      setAmbassadors(p => [...p, { ...data, id: Date.now() }]);
    } else {
      setAmbassadors(p => p.map(a => a.id === data.id ? data : a));
    }
    setShowModal(false);
    setEditAmb(null);
  }

  function handleDelete(id) {
    setAmbassadors(p => p.filter(a => a.id !== id));
    setShowModal(false);
    setEditAmb(null);
  }

  return (
    <div>
      <SectionHeader
        title="Ambassadors"
        subtitle={`${(ambassadors||[]).length} ambassador${(ambassadors||[]).length !== 1 ? "s" : ""}`}
        action={canEdit && <AddButton onClick={() => { setEditAmb(null); setShowModal(true); }} label="Add Ambassador" />}
      />

      <input
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="Search ambassadors..."
        style={{ ...inp, width: 240, marginBottom: 16 }}
      />

      {list.length === 0 && (
        <EmptyState message="No ambassadors yet" sub={canEdit ? "Click 'Add Ambassador' to get started." : "Ambassadors will appear here."}/>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 12 }}>
        {list.map(a => (
          <div key={a.id} style={card({ padding: "14px 16px" })}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: C.dark }}>{a.name}</div>
              <span style={pill(a.status === "Active" ? C.success : C.muted, a.status === "Active" ? C.successBg : "#f5f5f5")}>{a.status || "Active"}</span>
            </div>
            <div style={{ fontSize: 11, color: C.muted, lineHeight: 1.9 }}>
              {a.ig && <div>IG: {a.ig}</div>}
              {a.tiktok && <div>TikTok: {a.tiktok}</div>}
              {a.email && <div>{a.email}</div>}
              {a.birthday && <div>Birthday: {a.birthday}</div>}
              {a.notes && <div style={{ marginTop: 4, fontStyle: "italic" }}>{a.notes}</div>}
            </div>
            {canEdit && (
              <button onClick={() => { setEditAmb(a); setShowModal(true); }} style={{ ...btn(false), marginTop: 10, padding: "4px 12px", fontSize: 11 }}>Edit</button>
            )}
          </div>
        ))}
      </div>

      {showModal && (
        <AmbModal
          existing={editAmb || undefined}
          onSave={handleSave}
          onDelete={editAmb ? () => handleDelete(editAmb.id) : null}
          onClose={() => { setShowModal(false); setEditAmb(null); }}
        />
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// CREATORS TAB (master pool, filtered by clientIds — manager can view all)
// ════════════════════════════════════════════════════════════════════════════
function CreatorsTab({ client, creators, setCreators, clients, isManager, showAll, setShowAll }) {
  const [showModal, setShowModal] = useState(false);
  const [editCreator, setEditCreator] = useState(null);
  const [search, setSearch] = useState("");

  const scoped = showAll ? (creators || []) : (creators || []).filter(c => (c.clientIds || []).includes(client.id));
  const list = scoped
    .filter(c => !search || c.name.toLowerCase().includes(search.toLowerCase()) || (c.ig||"").toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name));

  function handleSave(data) {
    const isNew = !data.id;
    if (isNew) {
      setCreators(p => [...p, { ...data, id: Date.now() }]);
    } else {
      setCreators(p => p.map(c => c.id === data.id ? data : c));
    }
    setShowModal(false);
    setEditCreator(null);
  }

  function handleDelete(id) {
    setCreators(p => p.filter(c => c.id !== id));
    setShowModal(false);
    setEditCreator(null);
  }

  return (
    <div>
      <SectionHeader
        title="Creators"
        subtitle={`${list.length} creator${list.length !== 1 ? "s" : ""}${showAll ? " · showing full pool" : ""}`}
        action={isManager && <AddButton onClick={() => { setEditCreator(null); setShowModal(true); }} label="Add Creator" />}
      />

      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search creators..."
          style={{ ...inp, width: 240 }}
        />
        {isManager && (
          <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: C.muted, cursor: "pointer" }}>
            <input type="checkbox" checked={showAll} onChange={e => setShowAll(e.target.checked)}/>
            Show all clients' creators
          </label>
        )}
      </div>

      {list.length === 0 && (
        <EmptyState message="No creators yet" sub={isManager ? "Click 'Add Creator' to get started." : "Creators tagged to this client will appear here."}/>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 12 }}>
        {list.map(c => (
          <div key={c.id} style={card({ padding: "14px 16px" })}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: C.dark }}>{c.name}</div>
              <span style={pill(C.pink, C.pl)}>{c.tag || "Micro"}</span>
            </div>
            <div style={{ fontSize: 11, color: C.muted, lineHeight: 1.9 }}>
              {c.ig && <div>IG: {c.ig}</div>}
              {c.city && <div>{c.city}</div>}
              <div>{c.status || "Not Contacted"}</div>
              {showAll && (
                <div style={{ marginTop: 4 }}>
                  {(c.clientIds || []).map(cid => {
                    const cl = (clients || []).find(x => x.id === cid);
                    return cl ? <span key={cid} style={{ ...pill(C.muted, "#f5f5f5"), marginRight: 4 }}>{cl.name}</span> : null;
                  })}
                </div>
              )}
            </div>
            {isManager && (
              <button onClick={() => { setEditCreator(c); setShowModal(true); }} style={{ ...btn(false), marginTop: 10, padding: "4px 12px", fontSize: 11 }}>Edit</button>
            )}
          </div>
        ))}
      </div>

      {showModal && (
        <CreatorModal
          existing={editCreator || undefined}
          currentClientId={client.id}
          allClients={clients || []}
          onSave={handleSave}
          onDelete={editCreator ? () => handleDelete(editCreator.id) : null}
          onClose={() => { setShowModal(false); setEditCreator(null); }}
        />
      )}
    </div>
  );
}

function SettingsTab({ client, setClients, welcomeMsgs, setWelcomeMsgs }) {
  const [welcomeDraft, setWelcomeDraft] = useState(welcomeMsgs?.[client.id] ?? "");
  const [saved, setSaved] = useState(false);

  const currentTabs = (client.tabs && Object.keys(client.tabs).length > 0)
    ? client.tabs
    : DEFAULT_TABS[client.clientType] || DEFAULT_TABS.social;

  function saveWelcome() {
    setWelcomeMsgs(p => ({ ...p, [client.id]: welcomeDraft }));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  function resetWelcome() {
    setWelcomeDraft("");
    setWelcomeMsgs(p => { const n = { ...p }; delete n[client.id]; return n; });
  }

  return (
    <div>
      <SectionHeader title="Settings" subtitle="Manage this client's avatar, welcome message, and tab visibility" />

      {/* Avatar */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: C.dark, marginBottom: 10 }}>Client Avatar</div>
        <div style={card({ padding: "14px 16px" })}>
          <AvatarPicker client={client} value={client.avatar || { type: "initials", value: "" }}
            onChange={avatar => setClients(p => p.map(c => c.id === client.id ? { ...c, avatar } : c))}/>
        </div>
      </div>

      {/* Welcome message */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: C.dark }}>Welcome Message</div>
          {saved && <span style={{ fontSize: 11, color: C.success, fontWeight: 600 }}>Saved</span>}
        </div>
        <div style={card({ padding: "14px 16px" })}>
          <div style={{ fontSize: 11, color: C.muted, marginBottom: 8 }}>
            Shown the first time this client logs in. Leave blank to use the default message for every client.
          </div>
          <textarea
            value={welcomeDraft}
            onChange={e => setWelcomeDraft(e.target.value)}
            placeholder={WELCOME_DEFAULT}
            rows={6}
            style={{ ...inp, resize: "vertical", lineHeight: 1.6 }}
          />
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <button onClick={saveWelcome} style={btn(true)}>Save Message</button>
            <button onClick={resetWelcome} style={btn(false)}>Reset to Default</button>
          </div>
        </div>
      </div>

      {/* Tab visibility */}
      <div style={{ fontSize: 12, fontWeight: 700, color: C.dark, marginBottom: 10 }}>Tab Visibility</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {Object.entries(DEFAULT_TABS[client.clientType] || DEFAULT_TABS.social).map(([key]) => {
          const isOn = !!currentTabs[key];
          return (
            <div key={key} style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              background: "#fff", border: `1px solid ${C.border}`, borderRadius: 10,
              padding: "12px 16px",
            }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: C.dark }}>{TAB_LABELS[key] || key}</div>
                <div style={{ fontSize: 11, color: C.muted }}>
                  {isOn ? "Visible in sidebar" : "Hidden from sidebar"}
                </div>
              </div>
              <button
                onClick={() => {
                  const updated = { ...currentTabs, [key]: !isOn };
                  setClients(p => p.map(c => c.id === client.id ? { ...c, tabs: updated } : c));
                }}
                style={{
                  width: 44, height: 24, borderRadius: 12, border: "none",
                  cursor: "pointer", position: "relative", flexShrink: 0,
                  background: isOn ? C.pink : C.border,
                  transition: "background .2s",
                }}
              >
                <div style={{
                  position: "absolute", top: 3,
                  left: isOn ? 23 : 3,
                  width: 18, height: 18, borderRadius: "50%",
                  background: "#fff",
                  transition: "left .2s",
                  boxShadow: "0 1px 3px rgba(0,0,0,.2)",
                }} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function ClientLayout({
  client, roleClients, isManager, isMoni, isVicSerg,
  tab, setTab, sidebarOpen, setSidebarOpen,
  onSelect, onHome, ...sp
}) {
  const { modal, setModal, role } = sp;

  const tabs = (client.tabs && Object.keys(client.tabs).length > 0)
    ? client.tabs
    : DEFAULT_TABS[client.clientType] || DEFAULT_TABS.social;
  const visibleTabs = Object.entries(tabs).filter(([,v]) => v).map(([k]) => k);

  function renderTab() {
    switch (tab) {
      case "dashboard":
        return (
          <ClientDashboardTab
            client={client}
            isManager={isManager}
            journey={sp.journeys?.[client.id] || {}}
            posts={sp.posts}
            todos={sp.todos}
            events={sp.events || []}
            callNotes={sp.callNotes}
            welcomeMsgs={sp.welcomeMsgs}
          />
        );
      case "journey":
        return (
          <JourneyTab
            client={client}
            isManager={isManager}
            journey={sp.journeys?.[client.id] || {}}
            setJourney={j => sp.setJourneys(p => ({ ...p, [client.id]: j }))}
            questionnaire={sp.questionnaires?.[client.id] || {}}
            setQuestionnaire={q => sp.setQuestionnaires(p => ({ ...p, [client.id]: q }))}
            todos={sp.todos}
            setTodos={sp.setTodos}
            posts={sp.posts}
            setPosts={sp.setPosts}
            setCallNotes={sp.setCallNotes}
          />
        );
      case "calendar":
        return (
          // FIX: key={client.id} resets all local state (listView, month, etc.) when switching clients
          <CalendarTab
            key={client.id}
            client={client}
            isManager={isManager}
            posts={sp.posts}
            setPosts={sp.setPosts}
            keyDates={sp.keyDates || []}
            hashtags={sp.hashtags || {}}
            setHashtags={sp.setHashtags}
            events={sp.events || []}
            setEvents={sp.setEvents}
            callNotes={sp.callNotes}
          />
        );

      case "events":
        return (
          <EventsTab
            key={client.id}
            client={client}
            isManager={isManager}
            events={sp.events || []}
            setEvents={sp.setEvents}
          />
        );

      case "strategy":
        return (
          <StrategyTab client={client} isManager={isManager} clients={sp.clients} setClients={sp.setClients} questionnaire={sp.questionnaires?.[client.id] || {}} />
        );
      case "analytics":
        return (
          <AnalyticsTab
            client={client}
            analytics={sp.analytics}
            setAnalytics={sp.setAnalytics}
            isManager={isManager}
          />
        );

    case "logistics":
      return (
        <LogisticsTab
          client={client}
          isManager={isManager}
          outreach={sp.outreach}
          setOutreach={sp.setOutreach}
          hashtags={sp.hashtags}
          setHashtags={sp.setHashtags}
          setClients={sp.setClients}
        />
      );

      case "notes": 
        return (
          <NotesTab
            client={client}
            isManager={isManager}
            role={role}
            callNotes={sp.callNotes}
            setCallNotes={sp.setCallNotes}
            todos={sp.todos}
            setTodos={sp.setTodos}
            posts={sp.posts}
            setPosts={sp.setPosts}
          />
        );
      case "todos":
        return (
          <TodoTab
            client={client}
            isManager={isManager}
            isMoni={isMoni}
            role={role}
            todos={sp.todos}
            setTodos={sp.setTodos}
          />
        );

      case "ambassadors":
        return (
          <AmbassadorsTab
            ambassadors={sp.ambassadors}
            setAmbassadors={sp.setAmbassadors}
            canEdit={isManager || isMoni}
          />
        );

      case "creators":
        return (
          <CreatorsTab
            client={client}
            creators={sp.creators}
            setCreators={sp.setCreators}
            clients={sp.clients}
            isManager={isManager}
            showAll={sp.ambFilter === "All"}
            setShowAll={v => sp.setAmbFilter(v ? "All" : "Mine")}
          />
        );

      case "settings":
        return (
          <SettingsTab
            client={client}
            setClients={sp.setClients}
            welcomeMsgs={sp.welcomeMsgs}
            setWelcomeMsgs={sp.setWelcomeMsgs}
          />
        );

      case "sponsors":
  return (
    <SponsorTracker
      pipeline={(sp.pipeline || []).filter(p => p.clientId === client.id)}
      confirmed={(sp.confirmed || []).filter(c => c.clientId === client.id)}
      setPipeline={sp.setPipeline}
      setConfirmed={sp.setConfirmed}
      spTab={sp.spTab}
      setSpTab={sp.setSpTab}
      canEdit={isManager}
      modal={sp.modal}
      setModal={sp.setModal}
      clientId={client.id}
    />
  );
      default:
        return (
          <div style={{ color: "#aaa", fontSize: 13, textAlign: "center", paddingTop: 40 }}>
            Tab: <strong>{tab}</strong> — content coming soon
          </div>
        );
    }
  }

  return (
    <div style={{ display:"flex", minHeight:"calc(100vh - 44px)", background:"#F7F5F7" }}>
      {sidebarOpen && (
        <div style={{ width:220, flexShrink:0, background:"#fff", borderRight:"1px solid #F0ECF0", display:"flex", flexDirection:"column", padding:"16px 10px", position:"sticky", top:44, height:"calc(100vh - 44px)", overflowY:"auto" }}>
          <div>
            <div style={{
              display:"flex", alignItems:"center", gap:10,
              padding:"12px 10px 14px",
              borderBottom:"1px solid #F0ECF0", marginBottom:10,
            }}>
              <ClientAvatar client={client} size={36}/>
              <div style={{
                fontSize:12, color:"#2D1F2D", fontWeight:700,
                letterSpacing:.2, lineHeight:1.3,
              }}>
                {client.name}
              </div>
            </div>
            {["dashboard", ...visibleTabs, ...(isManager ? ["settings"] : [])].map(t => (
              <button key={t} onClick={() => setTab(t)} style={{
                width:"100%", display:"flex", alignItems:"center", gap:8,
                padding:"9px 12px", border:"none", cursor:"pointer", borderRadius:9,
                background: tab===t ? "#FFF0F5" : "transparent",
                color: tab===t ? "#B5195F" : "#6B5D6A",
                transition:"all .14s", textAlign:"left",
                fontFamily:"inherit", position:"relative",
              }}
                onMouseEnter={e => { if(tab!==t) e.currentTarget.style.background="#FDF5F9"; }}
                onMouseLeave={e => { if(tab!==t) e.currentTarget.style.background="transparent"; }}
              >
                <span style={{ fontSize:13, fontWeight: tab===t ? 700 : 400 }}>
                  {TAB_LABELS[t] || t}
                </span>
                {tab===t && (
                  <div style={{
                    position:"absolute", right:0, top:"50%", transform:"translateY(-50%)",
                    width:3, height:18, background:"#B5195F", borderRadius:"3px 0 0 3px",
                  }}/>
                )}
              </button>
            ))}
          </div>
          <div style={{ flex:1 }}/>
          {roleClients.length > 1 && (
            <button onClick={onHome} style={{ width:"100%", marginTop:8, background:"none", border:"1px solid #F0ECF0", borderRadius:8, padding:"7px 10px", fontSize:11, cursor:"pointer", color:"#A89AA8", fontWeight:600, fontFamily:"inherit" }}>
              ← All Clients
            </button>
          )}
        </div>
      )}
      <div style={{ flex:1, minWidth:0, padding:"28px 30px 48px", overflowY:"auto" }}>
        <div>
          {renderTab()}
        </div>
      </div>
    </div>
  );
}
