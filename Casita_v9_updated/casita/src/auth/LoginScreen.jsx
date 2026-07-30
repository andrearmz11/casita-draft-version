import { useState } from "react";
import { B, ROLES } from "../data/constants";

export default function LoginScreen({ passwords, sponsorLogins = [], onLogin }) {
  const [pw, setPw] = useState("");
  const [error, setError] = useState(false);

  function handleLogin() {
    // Check hardcoded role passwords first
    const match = Object.entries(passwords).find(([, v]) => v === pw);
    if (match) {
      setError(false);
      onLogin(match[0]);
      return;
    }
    // Check dynamic sponsor logins
    const dynMatch = sponsorLogins.find(l => l.password === pw);
    if (dynMatch) {
      setError(false);
      onLogin(dynMatch.id);
      return;
    }
    setError(true);
  }

  return (
    <div style={{ minHeight:"100vh", background:"#F7F7F7", display:"flex", alignItems:"center", justifyContent:"center" }}>
      <div style={{ background:"#fff", borderRadius:20, padding:"40px 36px", width:340, boxShadow:"0 4px 24px rgba(0,0,0,.08)", textAlign:"center" }}>
        <img src="/casa-creative-logo.png" alt="Casa Creative" style={{ height:64, width:"auto", margin:"0 auto 18px", display:"block" }}/>
        <div style={{ fontSize:13, color:"#aaa", marginBottom:28 }}>Enter your password to continue</div>

        <input
          type="password"
          value={pw}
          onChange={e => { setPw(e.target.value); setError(false); }}
          onKeyDown={e => e.key === "Enter" && handleLogin()}
          placeholder="Password"
          style={{
            width:"100%", border:`1px solid ${error ? "#dc2626" : "#ddd"}`,
            borderRadius:10, padding:"10px 14px", fontSize:14,
            outline:"none", marginBottom:10, boxSizing:"border-box",
            background: error ? "#fff5f5" : "#fff",
          }}
        />

        {error && <div style={{ color:"#dc2626", fontSize:12, marginBottom:10 }}>Incorrect password. Try again.</div>}

        <button onClick={handleLogin} style={{
          width:"100%", background:B.pink, color:"#fff", border:"none",
          borderRadius:10, padding:"11px", fontSize:14, fontWeight:600,
          cursor:"pointer",
        }}>Login</button>

        <div style={{ marginTop:20, fontSize:11, color:"#ccc" }}>Client Portal</div>
      </div>
    </div>
  );
}