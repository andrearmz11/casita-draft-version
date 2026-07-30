import { B } from "../data/constants";
import { ClientAvatar } from "../ui";

export default function PortalGrid({ clients, onSelect }) {
  return (
    <div style={{ maxWidth:1100, margin:"0 auto", padding:"32px 16px" }}>
      <div style={{ fontSize:22, fontWeight:700, color:B.pink, marginBottom:4 }}>Your Clients</div>
      <div style={{ fontSize:13, color:"#aaa", marginBottom:24 }}>Select a client to get started</div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(240px, 1fr))", gap:14 }}>
        {clients.map(c => (
          <button key={c.id} onClick={() => onSelect(c)} style={{
            background:"#fff", border:"1px solid #eee", borderRadius:14,
            padding:"20px 18px", textAlign:"left", cursor:"pointer",
            transition:"box-shadow .15s",
          }}
            onMouseEnter={e => e.currentTarget.style.boxShadow="0 4px 16px rgba(0,0,0,.08)"}
            onMouseLeave={e => e.currentTarget.style.boxShadow="none"}
          >
            <div style={{ marginBottom:10 }}><ClientAvatar client={c} size={44}/></div>
            <div style={{ fontSize:15, fontWeight:700, color:"#222", marginBottom:3 }}>{c.name}</div>
            <div style={{ fontSize:11, color:"#bbb", marginBottom:8 }}>{c.handle}</div>
            <div style={{ fontSize:11, background:B.pl, color:B.pink, borderRadius:6, padding:"2px 8px", display:"inline-block", fontWeight:600 }}>
              {c.clientType}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}