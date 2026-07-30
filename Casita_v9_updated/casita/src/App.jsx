// ── App.jsx — Casita v9 ─────────────────────────────────────────────────────
// Root component. Manages all global state and routes between views.
// All localStorage keys use "c9_" prefix to avoid conflicts with older builds.
//
// KEY RULES (do not remove):
// 1. Moni's role is Poderosa-only — ROLES.moni.clients = ["poderosa"]
// 2. AssignedTo suggestions: clientSuggestions(client, role) — Moni only appears for Poderosa
// 3. No useState inside IIFEs or callbacks — all modals are named top-level components
// 4. DEFAULT_TABS drives which tabs are visible; manager can override per-client via SettingsTab

import { useState, useEffect } from "react";

// Screens / layouts
import LoginScreen from "./auth/LoginScreen";
import AppHeader from "./layout/AppHeader";
import ClientLayout from "./layout/ClientLayout";
import ManagerDash from "./views/ManagerDash";
import PortalGrid from "./layout/PortalGrid";
import SponsorTracker from "./views/SponsorTracker";
import WelcomeModal from "./modals/WelcomeModal";

// Data access layer
import { db } from "./data/db";

// Static configuration
import { ROLES, DEFAULT_TABS, JOURNEY_STEPS } from "./data/constants";

// Default / seed data
import {
  CLIENTS_DEFAULT,
  CREATORS_DEFAULT,
  AMBASSADORS_DEFAULT,
  EVENTS_DEFAULT,
  KEY_DATES_DEFAULT,
  PW_DEFAULT,
} from "./data/defaults";



// ── State initialization ──────────────────────────────────────────────────
export default function App() {
  // Session state — persisted so an accidental refresh doesn't log people out.
  // (Logging out on purpose still clears all three via onLogout below.)
  const [role,         setRole]         = useState(() => db.get("session_role", null));
  const [selClient,    setSelClient]    = useState(() => {
    const savedId = db.get("session_clientId", null);
    if (!savedId) return null;
    const savedClients = db.get("clients", CLIENTS_DEFAULT);
    return savedClients.find(c => c.id === savedId) || null;
  });
  const [tab,          setTab]          = useState(() => db.get("session_tab", null));
  const [modal,        setModal]        = useState(null);
  const [preview,      setPreview]      = useState(false);
  const [sidebarOpen,  setSidebarOpen]  = useState(true);
  const [pwsVisible,   setPwsVisible]   = useState(false);
  const [evExp,        setEvExp]        = useState(false);
  const [hdExp,        setHdExp]        = useState(false);
  const [calYear,      setCalYear]      = useState(2026);
  const [calMonth,     setCalMonth]     = useState(new Date().getMonth());
  const [calView,      setCalView]      = useState("calendar");
  const [ambFilter,    setAmbFilter]    = useState("All");
  const [spTab,        setSpTab]        = useState("pipeline");
  const [show2025,     setShow2025]     = useState(false);
  const [notifOpen,    setNotifOpen]    = useState(false);

  // Persisted state
  const [passwords,    setPasswords]    = useState(() => db.get("pw",         {...PW_DEFAULT}));
  const [sponsorLogins,setSponsorLogins]= useState(() => db.get("sponsorLogins", []));
  const [clients,      setClients]      = useState(() => db.get("clients",    CLIENTS_DEFAULT));
  const [posts,        setPosts]        = useState(() => { const s=db.get("posts",{}); CLIENTS_DEFAULT.forEach(c=>{if(!s[c.id])s[c.id]=[];}); return s; });
  const [analytics,    setAnalytics]    = useState(() => db.get("analytics",  {}));
  const [ambassadors,  setAmbassadors]  = useState(() => db.get("ambassadors",AMBASSADORS_DEFAULT));
  const [creators,     setCreators]     = useState(() => db.get("creators",   CREATORS_DEFAULT));
  const [pipeline,     setPipeline]     = useState(() => db.get("pipeline",   []));
  const [confirmed,    setConfirmed]    = useState(() => db.get("confirmed",  []));
  const [journeys,     setJourneys]     = useState(() => db.get("journeys",   {}));
  const [discoCalls,   setDiscoCalls]   = useState(() => db.get("discoCalls", []));
  const [outreach,     setOutreach]     = useState(() => db.get("outreach",   []));
  const [events,       setEvents]       = useState(() => db.get("events",     EVENTS_DEFAULT));
  const [hashtags,     setHashtags]     = useState(() => db.get("hashtags",   {}));
  const [actLog,       setActLog]       = useState(() => db.get("actLog",     {}));
  const [keyDates,     setKeyDates]     = useState(() => db.get("keyDates",   KEY_DATES_DEFAULT));
  const [welcomeMsgs,  setWelcomeMsgs]  = useState(() => db.get("welcomeMsgs",{}));
  const [questionnaires,setQuestionnaires]=useState(()=> db.get("questionnaires",{}));
  const [welcomeSeen,  setWelcomeSeen]  = useState(() => db.get("welcomeSeen",{}));
  const [callNotes,    setCallNotes]    = useState(() => db.get("callNotes",  {}));
  const [todos,        setTodos]        = useState(() => db.get("todos",      {}));

  // Persist the session — this is what keeps a refresh from logging someone out
  useEffect(()=>{ db.set("session_role", role); },                     [role]);
  useEffect(()=>{ db.set("session_clientId", selClient?.id || null); }, [selClient]);
  useEffect(()=>{ db.set("session_tab", tab); },                       [tab]);

  // Persist everything
  useEffect(()=>{ db.set("pw",passwords); },          [passwords]);
  useEffect(()=>{ db.set("sponsorLogins",sponsorLogins); },[sponsorLogins]);
  useEffect(()=>{ db.set("clients",clients); },        [clients]);
  useEffect(()=>{ db.set("posts",posts); },            [posts]);
  useEffect(()=>{ db.set("analytics",analytics); },   [analytics]);
  useEffect(()=>{ db.set("ambassadors",ambassadors); },[ambassadors]);
  useEffect(()=>{ db.set("creators",creators); },     [creators]);
  useEffect(()=>{ db.set("pipeline",pipeline); },     [pipeline]);
  useEffect(()=>{ db.set("confirmed",confirmed); },   [confirmed]);
  useEffect(()=>{ db.set("journeys",journeys); },     [journeys]);
  useEffect(()=>{ db.set("discoCalls",discoCalls); }, [discoCalls]);
  useEffect(()=>{ db.set("outreach",outreach); },     [outreach]);
  useEffect(()=>{ db.set("events",events); },         [events]);
  useEffect(()=>{ db.set("hashtags",hashtags); },     [hashtags]);
  useEffect(()=>{ db.set("actLog",actLog); },         [actLog]);
  useEffect(()=>{ db.set("keyDates",keyDates); },     [keyDates]);
  useEffect(()=>{ db.set("welcomeMsgs",welcomeMsgs); },[welcomeMsgs]);
  useEffect(()=>{ db.set("questionnaires",questionnaires); },[questionnaires]);
  useEffect(()=>{ db.set("welcomeSeen",welcomeSeen); },[welcomeSeen]);
  useEffect(()=>{ db.set("callNotes",callNotes); },   [callNotes]);
  useEffect(()=>{ db.set("todos",todos); },           [todos]);

  // ── Helpers ─────────────────────────────────────────────────────────────
  const addLog = (cid, action) => setActLog(p => ({...p, [cid]: [{id:Date.now(),action,time:new Date().toISOString()}, ...(p[cid]||[])].slice(0,30)}));
  const savePost = (cid, pd) => {
    const isNew = !pd.id;
    setPosts(p => { const list=p[cid]||[]; return {...p,[cid]:isNew?[...list,{...pd,id:Date.now()}]:list.map(x=>x.id===pd.id?pd:x)}; });
    if (isNew) addLog(cid, "Post added: "+pd.title);
  };
  const delPost     = (cid, pid) => setPosts(p => ({...p,[cid]:(p[cid]||[]).filter(x=>x.id!==pid)}));
  const addTodo     = (cid, task) => setTodos(p => ({...p,[cid]:[...(p[cid]||[]),{...task,id:Date.now(),createdAt:new Date().toISOString()}]}));
  const updateTodo  = (cid, tid, changes) => setTodos(p => ({...p,[cid]:(p[cid]||[]).map(t=>t.id===tid?{...t,...changes}:t)}));
  const deleteTodo  = (cid, tid) => setTodos(p => ({...p,[cid]:(p[cid]||[]).filter(t=>t.id!==tid)}));
  const getDefTab = c => "dashboard";

  function selectClient(c, r) {
    const rr = r || role;
    setSelClient(c); setTab(getDefTab(c)); setCalMonth(new Date().getMonth()); setSidebarOpen(true);
    if (rr !== "manager" && !welcomeSeen[rr+"_"+c.id])
      setTimeout(() => setModal({type:"welcome", client:c}), 400);
  }

  // ── Role flags ───────────────────────────────────────────────────────────
  const isManager    = role === "manager";
  const isMoni       = role === "moni";
  const isVicSerg    = role === "vicSerg";
  const dynamicSponsorLogin = sponsorLogins.find(l => l.id === role);
  const isSponsorOnly= role === "cneSponsorship" || !!dynamicSponsorLogin;
  const sponsorClientId = dynamicSponsorLogin?.clientId || null;
  const roleClients  = isManager ? clients : clients.filter(c => (ROLES[role]?.clients||[]).includes(c.id));

  // ── Shared props bundle ──────────────────────────────────────────────────
  const sp = {
    clients,setClients,posts,setPosts,analytics,setAnalytics,
    ambassadors,setAmbassadors,creators,setCreators,pipeline,setPipeline,
    confirmed,setConfirmed,show2025,setShow2025,
    journeys,setJourneys,discoCalls,setDiscoCalls,outreach,setOutreach,
    events,setEvents,hashtags,setHashtags,actLog,keyDates,setKeyDates,
    welcomeMsgs,setWelcomeMsgs,questionnaires,setQuestionnaires,
    callNotes,setCallNotes,todos,setTodos,
    calYear,setCalYear,calMonth,setCalMonth,calView,setCalView,
    ambFilter,setAmbFilter,spTab,setSpTab,modal,setModal,
    savePost,delPost,addLog,addTodo,updateTodo,deleteTodo,role,
  };

  if (!role) return <LoginScreen passwords={passwords} sponsorLogins={sponsorLogins} onLogin={r => { setRole(r); const rd=ROLES[r]; if(rd?.clients?.length===1){const c=clients.find(x=>x.id===rd.clients[0]);if(c)selectClient(c,r);} }}/>;

  return (
    <div style={{minHeight:"100vh", background:"#F7F7F7"}}>
      <AppHeader role={role} isManager={isManager} selClient={selClient} preview={preview}
        passwords={passwords} setPasswords={setPasswords} todos={todos} events={events} keyDates={keyDates}
        notifOpen={notifOpen} setNotifOpen={setNotifOpen}
        onBack={()=>{setSelClient(null);setPreview(false);setTab(null);setNotifOpen(false);}}
        onLogout={()=>{setRole(null);setSelClient(null);setPreview(false);setTab(null);setNotifOpen(false);}}
        onPreview={()=>setPreview(!preview)}/>
{preview && (
  <div style={{
    background: "#FEF3E2", borderBottom: "1px solid #F5C97A",
    padding: "8px 24px", display: "flex", alignItems: "center",
    justifyContent: "space-between",
  }}>
    <div style={{ display:"flex", alignItems:"center", gap:8, fontSize:12, color:"#B45309", fontWeight:600 }}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
      Preview Mode — You are viewing this portal as {selClient?.name} sees it. No changes made here will be saved.
    </div>
    <button onClick={() => setPreview(false)} style={{
      background:"none", border:"1px solid #F5C97A", borderRadius:7,
      padding:"4px 12px", fontSize:11, fontWeight:600,
      color:"#B45309", cursor:"pointer",
    }}>
      Exit Preview
    </button>
  </div>
)}
      {isSponsorOnly ? (
        <div style={{maxWidth:1100,margin:"0 auto",padding:"20px 16px"}}>
          <SponsorTracker
            pipeline={sponsorClientId ? pipeline.filter(p => p.clientId === sponsorClientId) : pipeline}
            confirmed={sponsorClientId ? confirmed.filter(c => c.clientId === sponsorClientId) : confirmed}
            setPipeline={setPipeline} setConfirmed={setConfirmed}
            spTab={spTab} setSpTab={setSpTab} canEdit
            modal={modal} setModal={setModal}
            clientId={sponsorClientId}
            clients={clients}
          />
        </div>
      ) : selClient ? (
        <ClientLayout client={selClient} roleClients={roleClients} isManager={isManager&&!preview} isMoni={isMoni} isVicSerg={isVicSerg}
          tab={tab} setTab={setTab} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen}
          onSelect={selectClient} onHome={()=>{setSelClient(null);setTab(null);setPreview(false);}} {...sp}/>
      ) : isManager ? (
<ManagerDash roleClients={roleClients} evExp={evExp} setEvExp={setEvExp} hdExp={hdExp} setHdExp={setHdExp}
  onSelect={selectClient} pwsVisible={pwsVisible} setPwsVisible={setPwsVisible} passwords={passwords}
  setPasswords={setPasswords} todos={todos} sponsorLogins={sponsorLogins} setSponsorLogins={setSponsorLogins} {...sp}/>
      ) : (
        <div style={{maxWidth:1100,margin:"0 auto",padding:"20px 16px"}}>
          {roleClients.length === 1
            ? <ClientLayout client={roleClients[0]} roleClients={roleClients} isManager={false} isMoni={isMoni} isVicSerg={isVicSerg}
                tab={tab||getDefTab(roleClients[0])} setTab={setTab} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen}
                onSelect={selectClient} onHome={()=>{}} {...sp}/>
            : <PortalGrid clients={roleClients} onSelect={selectClient}/>}
        </div>
      )}

      {modal?.type === "welcome" && (
        <WelcomeModal client={modal.client} welcomeMsgs={welcomeMsgs}
          onClose={()=>{setWelcomeSeen(p=>({...p,[role+"_"+modal.client.id]:true}));setModal(null);}}/>
      )}
    </div>
  );
}
