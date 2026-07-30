import { B } from "../data/constants";
import { WELCOME_DEFAULT } from "../data/defaults";

export default function WelcomeModal({ client, welcomeMsgs, onClose }) {
  const msg = welcomeMsgs?.[client.id] || WELCOME_DEFAULT;
  return (
    <div onClick={e => { if(e.target===e.currentTarget) onClose(); }}
      style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.5)", zIndex:300, display:"flex", alignItems:"center", justifyContent:"center", padding:"24px 12px" }}>
      <div style={{ background:"#fff", borderRadius:16, padding:"28px 28px", width:"100%", maxWidth:500, boxShadow:"0 8px 32px rgba(0,0,0,.15)" }}>
        <div style={{ fontSize:16, fontWeight:700, color:B.pink, textAlign:"center", marginBottom:16 }}>
          Welcome, {client.poc || client.name}!
        </div>
        <div style={{ fontSize:13, color:"#555", lineHeight:1.8, whiteSpace:"pre-wrap", background:"#f9f9f9", borderRadius:10, padding:"14px 16px", marginBottom:20 }}>
          {msg}
        </div>
        <button onClick={onClose} style={{ width:"100%", background:B.pink, color:"#fff", border:"none", borderRadius:10, padding:11, fontSize:14, fontWeight:600, cursor:"pointer" }}>
          Let's Go
        </button>
      </div>
    </div>
  );
}