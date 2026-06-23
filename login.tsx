import { useState } from "react";

const MOCK_USERS = [
  { username:"admin",      password:"Admin@123",  role:"admin",      name:"System Admin", plant:null,               mustChange:false },
  { username:"labworker1", password:"Temp@1234",  role:"lab_worker", name:"Ahmed Rahman", plant:"Plant 1 – Dhaka",  mustChange:true  },
  { username:"official1",  password:"Official@1", role:"official",   name:"Mr. Karim",    plant:null,               mustChange:false },
];

const ROLE_REDIRECT = { admin:"Admin Panel", official:"Dashboard", lab_worker:"Data Entry Form" };
const ROLE_ICON     = { admin:"⚙️", official:"👔", lab_worker:"🧪" };

function PasswordInput({ label, value, onChange, placeholder }) {
  const [show, setShow] = useState(false);
  return (
    <div style={{ marginBottom:18 }}>
      <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#374151", marginBottom:6 }}>{label}</label>
      <div style={{ position:"relative" }}>
        <input type={show ? "text" : "password"} value={value} onChange={onChange} placeholder={placeholder}
          style={{ width:"100%", padding:"11px 44px 11px 14px", border:"1.5px solid #d1d5db",
            borderRadius:8, fontSize:14, outline:"none", background:"white", boxSizing:"border-box", color:"#111827" }}
          onFocus={e => e.target.style.borderColor="#16a34a"}
          onBlur={e  => e.target.style.borderColor="#d1d5db"} />
        <button type="button" onClick={() => setShow(s => !s)}
          style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)",
            background:"none", border:"none", cursor:"pointer", fontSize:15, color:"#9ca3af" }}>
          {show ? "🙈" : "👁️"}
        </button>
      </div>
    </div>
  );
}

function TextInput({ label, value, onChange, placeholder }) {
  return (
    <div style={{ marginBottom:18 }}>
      <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#374151", marginBottom:6 }}>{label}</label>
      <input type="text" value={value} onChange={onChange} placeholder={placeholder}
        style={{ width:"100%", padding:"11px 14px", border:"1.5px solid #d1d5db",
          borderRadius:8, fontSize:14, outline:"none", background:"white", boxSizing:"border-box", color:"#111827" }}
        onFocus={e => e.target.style.borderColor="#16a34a"}
        onBlur={e  => e.target.style.borderColor="#d1d5db"} />
    </div>
  );
}

function Alert({ msg }) {
  return (
    <div style={{ background:"#fef2f2", border:"1px solid #fca5a5", borderRadius:8,
      padding:"10px 14px", marginBottom:14, fontSize:13, color:"#dc2626" }}>
      ⚠️ {msg}
    </div>
  );
}

export default function App() {
  const [u, setU]         = useState("");
  const [p, setP]         = useState("");
  const [loading, setLd]  = useState(false);
  const [error, setErr]   = useState("");
  const [modal, setModal] = useState(false);
  const [np, setNp]       = useState("");
  const [cp, setCp]       = useState("");
  const [mErr, setMErr]   = useState("");
  const [user, setUser]   = useState(null);
  const [done, setDone]   = useState(false);

  const login = () => {
    setErr("");
    if (!u || !p) { setErr("Please enter both username and password."); return; }
    setLd(true);
    setTimeout(() => {
      setLd(false);
      const found = MOCK_USERS.find(x => x.username === u && x.password === p);
      if (!found) { setErr("Invalid username or password. Contact your administrator for access."); return; }
      setUser(found);
      found.mustChange ? setModal(true) : setDone(true);
    }, 1400);
  };

  const changePass = () => {
    setMErr("");
    if (!np || !cp)    { setMErr("Please fill in all fields."); return; }
    if (np.length < 8) { setMErr("Password must be at least 8 characters."); return; }
    if (np !== cp)     { setMErr("Passwords do not match."); return; }
    setLd(true);
    setTimeout(() => { setLd(false); setModal(false); setDone(true); }, 1000);
  };

  /* ─── Success screen ─── */
  if (done && user) return (
    <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center",
      background:"linear-gradient(135deg,#f0fdf4,#dcfce7)", fontFamily:"system-ui,sans-serif" }}>
      <div style={{ background:"white", borderRadius:20, padding:44, textAlign:"center",
        boxShadow:"0 8px 40px rgba(22,163,74,.15)", maxWidth:380, width:"100%" }}>
        <div style={{ fontSize:56, marginBottom:14 }}>✅</div>
        <h2 style={{ fontSize:22, fontWeight:800, color:"#15803d", marginBottom:8 }}>Login Successful!</h2>
        <p style={{ color:"#6b7280", marginBottom:20, fontSize:14, lineHeight:1.7 }}>
          Welcome, <strong>{user.name}</strong>.<br/>
          Redirecting you to the <strong>{ROLE_REDIRECT[user.role]}</strong>.
        </p>
        <div style={{ background:"#f0fdf4", borderRadius:10, padding:"12px 16px", fontSize:13, color:"#166534", marginBottom:20 }}>
          {ROLE_ICON[user.role]} Role: <strong style={{ textTransform:"capitalize" }}>{user.role.replace("_"," ")}</strong>
          {user.plant && <span> &nbsp;|&nbsp; 🏭 {user.plant}</span>}
        </div>
        <button onClick={() => { setDone(false); setUser(null); setU(""); setP(""); setNp(""); setCp(""); }}
          style={{ padding:"10px 24px", background:"#16a34a", color:"white", border:"none",
            borderRadius:8, cursor:"pointer", fontWeight:600, fontSize:14 }}>
          ← Back to Login
        </button>
      </div>
    </div>
  );

  /* ─── Main layout ─── */
  return (
    <div style={{ minHeight:"100vh", display:"flex", fontFamily:"system-ui,sans-serif" }}>

      {/* Left branding panel */}
      <div style={{
        background:"linear-gradient(160deg,#14532d 0%,#166534 45%,#15803d 100%)",
        flex:"0 0 42%", display:"flex", flexDirection:"column",
        justifyContent:"center", alignItems:"center",
        padding:"40px 36px", color:"white"
      }}>
        <div style={{ width:80, height:80, background:"rgba(255,255,255,.18)", borderRadius:"50%",
          display:"flex", alignItems:"center", justifyContent:"center",
          fontSize:38, marginBottom:20, boxShadow:"0 4px 20px rgba(0,0,0,.2)" }}>🐔</div>
        <h1 style={{ fontSize:26, fontWeight:900, letterSpacing:-.5, marginBottom:4, textAlign:"center" }}>FeedMill QMS</h1>
        <p style={{ fontSize:11, opacity:.65, letterSpacing:2, textTransform:"uppercase", marginBottom:28, textAlign:"center" }}>
          Quality Management System
        </p>
        <p style={{ fontSize:13, opacity:.75, textAlign:"center", maxWidth:260, lineHeight:1.7, marginBottom:36 }}>
          Centralized quality control for poultry feed production across all plant locations.
        </p>
        <div style={{ width:"100%", maxWidth:280 }}>
          <div style={{ background:"rgba(255,255,255,.1)", borderRadius:12, padding:"14px 18px", marginBottom:10 }}>
            <div style={{ fontSize:11, opacity:.7, marginBottom:4, letterSpacing:.5 }}>🏭 ACTIVE PLANTS</div>
            <div style={{ fontSize:26, fontWeight:800 }}>5 Locations</div>
          </div>
          <div style={{ display:"flex", gap:10 }}>
            {[["🧪","LAB WORKERS","30"],["👔","OFFICIALS","20"]].map(([ic,lbl,val]) => (
              <div key={lbl} style={{ background:"rgba(255,255,255,.1)", borderRadius:12, padding:"14px 18px", flex:1 }}>
                <div style={{ fontSize:11, opacity:.7, marginBottom:4, letterSpacing:.5 }}>{ic} {lbl}</div>
                <div style={{ fontSize:26, fontWeight:800 }}>{val}</div>
              </div>
            ))}
          </div>
        </div>
        <p style={{ marginTop:40, fontSize:11, opacity:.35 }}>© 2025 FeedMill QMS · All rights reserved</p>
      </div>

      {/* Right login panel */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", justifyContent:"center",
        alignItems:"center", padding:"40px 32px", background:"#f9fafb" }}>
        <div style={{ width:"100%", maxWidth:400 }}>
          <h2 style={{ fontSize:24, fontWeight:800, color:"#111827", marginBottom:6 }}>Welcome back 👋</h2>
          <p style={{ fontSize:14, color:"#6b7280", marginBottom:28 }}>Sign in to your account to continue.</p>

          <TextInput label="Username" value={u} onChange={e => setU(e.target.value)} placeholder="Enter your username" />
          <PasswordInput label="Password" value={p} onChange={e => setP(e.target.value)} placeholder="Enter your password" />

          {error && <Alert msg={error} />}

          <button onClick={login} disabled={loading}
            style={{ width:"100%", padding:13, background: loading ? "#86efac" : "#16a34a",
              color:"white", border:"none", borderRadius:8, fontSize:15, fontWeight:700,
              cursor: loading ? "not-allowed" : "pointer", transition:"background .2s" }}>
            {loading ? "Signing in…" : "Sign In →"}
          </button>

          <div style={{ marginTop:18, padding:"11px 15px", background:"#fffbeb",
            border:"1px solid #fde68a", borderRadius:8, fontSize:12.5, color:"#92400e", textAlign:"center" }}>
            🔒 Accounts are created by the administrator only. No public registration.
          </div>

          <div style={{ marginTop:14, padding:"14px 16px", background:"#eff6ff",
            border:"1px solid #bfdbfe", borderRadius:8, fontSize:12, color:"#1e40af", lineHeight:2 }}>
            <div style={{ fontWeight:700, marginBottom:2 }}>🧪 Demo Credentials</div>
            <div>⚙️ Admin &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;→ <code>admin</code> / <code>Admin@123</code></div>
            <div>👔 Official &nbsp;&nbsp;&nbsp;→ <code>official1</code> / <code>Official@1</code></div>
            <div>🧪 Lab Worker → <code>labworker1</code> / <code>Temp@1234</code> <em>(first login)</em></div>
          </div>
        </div>
      </div>

      {/* Change Password Modal */}
      {modal && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.55)",
          display:"flex", alignItems:"center", justifyContent:"center", zIndex:999 }}>
          <div style={{ background:"white", borderRadius:18, padding:36, width:"100%",
            maxWidth:420, boxShadow:"0 24px 60px rgba(0,0,0,.3)", fontFamily:"system-ui,sans-serif" }}>
            <div style={{ textAlign:"center", marginBottom:24 }}>
              <div style={{ fontSize:44, marginBottom:10 }}>🔑</div>
              <h3 style={{ fontSize:20, fontWeight:800, color:"#111827", marginBottom:6 }}>Set a New Password</h3>
              <p style={{ fontSize:13, color:"#6b7280", lineHeight:1.7 }}>
                Welcome, <strong>{user?.name}</strong>. This is your first login.<br/>
                Please set a secure password to continue.
              </p>
            </div>
            <PasswordInput label="New Password" value={np} onChange={e => setNp(e.target.value)} placeholder="Min. 8 characters" />
            <PasswordInput label="Confirm New Password" value={cp} onChange={e => setCp(e.target.value)} placeholder="Re-enter new password" />
            <p style={{ fontSize:12, color:"#9ca3af", marginBottom:14, marginTop:-8 }}>
              Password must be at least 8 characters long.
            </p>
            {mErr && <Alert msg={mErr} />}
            <button onClick={changePass} disabled={loading}
              style={{ width:"100%", padding:13, background: loading ? "#86efac" : "#16a34a",
                color:"white", border:"none", borderRadius:8, fontSize:14, fontWeight:700,
                cursor: loading ? "not-allowed" : "pointer" }}>
              {loading ? "Saving…" : "Set Password & Continue →"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}