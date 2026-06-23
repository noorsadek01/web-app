import { useState, useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

/* ═══ CONSTANTS ═══ */
const PLANT_NAMES = ["Plant 1 – Dhaka","Plant 2 – Chittagong","Plant 3 – Sylhet","Plant 4 – Rajshahi","Plant 5 – Khulna"];
const FEED_NAMES  = ["Broiler Starter","Broiler Grower","Broiler Finisher"];
const SHIFTS      = ["Morning (06:00–14:00)","Afternoon (14:00–22:00)","Night (22:00–06:00)"];
const WORKERS     = ["Ahmed Rahman","Rahim Uddin","Kamal Hassan","Nusrat Jahan","Rafiq Islam","Bashir Ahmed"];
const ROLE_META   = {
  admin:      { ic:"⚙️", lbl:"Admin",      bg:"#f5f3ff", c:"#7c3aed" },
  official:   { ic:"👔", lbl:"Official",    bg:"#eff6ff", c:"#1d4ed8" },
  lab_worker: { ic:"🧪", lbl:"Lab Worker",  bg:"#f0fdf4", c:"#15803d" },
};

/* ═══ INITIAL DATA ═══ */
const INIT_PARAMS = [
  { id:1, name:"Moisture",             unit:"%",       isActive:true },
  { id:2, name:"Crude Protein",        unit:"%",       isActive:true },
  { id:3, name:"Crude Fat",            unit:"%",       isActive:true },
  { id:4, name:"Crude Fiber",          unit:"%",       isActive:true },
  { id:5, name:"Ash",                  unit:"%",       isActive:true },
  { id:6, name:"Calcium (Ca)",         unit:"%",       isActive:true },
  { id:7, name:"Phosphorus (P)",       unit:"%",       isActive:true },
  { id:8, name:"Salt (NaCl)",          unit:"%",       isActive:true },
  { id:9, name:"Metabolizable Energy", unit:"Kcal/kg", isActive:true },
];
const INIT_FEEDS = [
  { id:1, name:"Broiler Starter",  description:"0–14 days",  isActive:true },
  { id:2, name:"Broiler Grower",   description:"14–28 days", isActive:true },
  { id:3, name:"Broiler Finisher", description:"28+ days",   isActive:true },
];
const INIT_PLANTS = PLANT_NAMES.map((name, i) => ({
  id: i+1, name, location: `${name.split(" – ")[1]}, Bangladesh`, isActive: true,
}));
const INIT_USERS = [
  { id:1, name:"System Admin", username:"admin",     password:"Admin@123",  role:"admin",      plant:null,                   isActive:true, mustChange:false },
  { id:2, name:"Ahmed Rahman", username:"labworker1",password:"Temp@1234",  role:"lab_worker", plant:"Plant 1 – Dhaka",      isActive:true, mustChange:true  },
  { id:3, name:"Rahim Uddin",  username:"labworker2",password:"Lab@1234",   role:"lab_worker", plant:"Plant 2 – Chittagong", isActive:true, mustChange:false },
  { id:4, name:"Kamal Hassan", username:"labworker3",password:"Lab@1234",   role:"lab_worker", plant:"Plant 3 – Sylhet",     isActive:true, mustChange:false },
  { id:5, name:"Nusrat Jahan", username:"labworker4",password:"Lab@1234",   role:"lab_worker", plant:"Plant 4 – Rajshahi",   isActive:true, mustChange:false },
  { id:6, name:"Mr. Karim",    username:"official1", password:"Official@1", role:"official",   plant:null,                   isActive:true, mustChange:false },
  { id:7, name:"Ms. Fatema",   username:"official2", password:"Official@1", role:"official",   plant:null,                   isActive:true, mustChange:false },
];
const BASE_TARGETS = {
  "Broiler Starter":  { 1:{min:0,max:12},2:{min:21,max:23},3:{min:3,max:5}, 4:{min:0,max:5},5:{min:5,max:8},6:{min:0.9,max:1.1}, 7:{min:0.6,max:0.8}, 8:{min:0.3,max:0.5},9:{min:2900,max:3050} },
  "Broiler Grower":   { 1:{min:0,max:12},2:{min:19,max:21},3:{min:3,max:5}, 4:{min:0,max:5},5:{min:5,max:8},6:{min:0.85,max:1.0},7:{min:0.55,max:0.75},8:{min:0.3,max:0.5},9:{min:3000,max:3150} },
  "Broiler Finisher": { 1:{min:0,max:12},2:{min:17,max:19},3:{min:4,max:6}, 4:{min:0,max:5},5:{min:5,max:8},6:{min:0.8,max:1.0}, 7:{min:0.5,max:0.7}, 8:{min:0.3,max:0.5},9:{min:3050,max:3200} },
};

const buildTargets = () => {
  const result = {};
  FEED_NAMES.forEach(ft => {
    result[ft] = {};
    PLANT_NAMES.forEach(pl => { result[ft][pl] = JSON.parse(JSON.stringify(BASE_TARGETS[ft])); });
  });
  return result;
};

const generateBatches = () => {
  let s = 54321;
  const rng = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  return Array.from({ length: 80 }, (_, i) => {
    const dAgo = Math.floor(rng() * 30);
    const d = new Date(); d.setDate(d.getDate() - dAgo);
    const ft = FEED_NAMES[Math.floor(rng() * 3)];
    const pl = PLANT_NAMES[Math.floor(rng() * 5)];
    const results = INIT_PARAMS.map(p => {
      const t = BASE_TARGETS[ft][p.id];
      const ok = rng() > 0.23;
      let v = ok
        ? t.min + rng() * (t.max - t.min)
        : rng() > 0.5
          ? t.max + rng() * (t.max - t.min) * 0.25
          : Math.max(0, t.min - rng() * (t.max - t.min) * 0.25);
      v = Math.round(v * 100) / 100;
      return { paramId: p.id, value: v, isPass: v >= t.min && v <= t.max };
    });
    return {
      id: i + 1,
      batchNo: `BT-2025-${String(i + 1).padStart(3, "0")}`,
      date: d.toISOString().split("T")[0],
      feedType: ft, plant: pl,
      qty: Math.floor(rng() * 5000) + 1000,
      isPass: results.every(r => r.isPass),
      submittedBy: WORKERS[Math.floor(rng() * 6)],
      submittedAt: d.toISOString(),
      results,
    };
  }).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
};

/* ═══ HELPERS ═══ */
const shortPlant = s => s.split(" – ")[0];
const shortFeed  = s => s.replace("Broiler ", "");
const getCutoff  = days => { const d = new Date(); d.setDate(d.getDate() - parseInt(days)); return d; };
const nextId     = arr => Math.max(...arr.map(x => x.id), 0) + 1;

/* ═══ STYLES ═══ */
const CARD = { background:"white", borderRadius:14, padding:"16px 18px", boxShadow:"0 1px 6px rgba(0,0,0,.07)" };
const INP  = { width:"100%", padding:"9px 12px", border:"1.5px solid #e5e7eb", borderRadius:8, fontSize:13, color:"#111827", outline:"none", boxSizing:"border-box", background:"white" };
const SEL  = { padding:"7px 10px", border:"1.5px solid #e5e7eb", borderRadius:8, fontSize:12, color:"#374151", outline:"none", background:"white", cursor:"pointer" };
const TH   = { padding:"8px 12px", textAlign:"left", fontWeight:700, color:"#6b7280", fontSize:10, borderBottom:"1px solid #e5e7eb", background:"#f9fafb", textTransform:"uppercase", letterSpacing:0.3, whiteSpace:"nowrap" };
const TD   = { padding:"9px 12px", borderBottom:"1px solid #f3f4f6", fontSize:12 };

/* ═══ SHARED COMPONENTS ═══ */
function Badge({ pass }) {
  return <span style={{ background:pass?"#dcfce7":"#fee2e2", color:pass?"#15803d":"#dc2626", padding:"2px 8px", borderRadius:20, fontSize:11, fontWeight:700, whiteSpace:"nowrap" }}>{pass ? "✅ PASS" : "❌ FAIL"}</span>;
}
function StatusBadge({ on }) {
  return <span style={{ background:on?"#dcfce7":"#f3f4f6", color:on?"#15803d":"#9ca3af", padding:"2px 8px", borderRadius:20, fontSize:11, fontWeight:600 }}>{on ? "● Active" : "○ Inactive"}</span>;
}
function PassBar({ rate }) {
  const c = rate >= 80 ? "#22c55e" : rate >= 60 ? "#f59e0b" : "#ef4444";
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6 }}>
      <div style={{ flex:1, height:6, background:"#f3f4f6", borderRadius:3, overflow:"hidden", minWidth:50 }}>
        <div style={{ height:"100%", width:`${rate}%`, background:c, borderRadius:3 }} />
      </div>
      <span style={{ fontSize:11, fontWeight:700, color:c, minWidth:32 }}>{rate}%</span>
    </div>
  );
}
function KpiCard({ label, value, icon, color, bg, sub }) {
  return (
    <div style={{ ...CARD, borderTop:`3px solid ${color}`, padding:"13px 15px" }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:7 }}>
        <span style={{ fontSize:9, fontWeight:700, color:"#9ca3af", textTransform:"uppercase", letterSpacing:0.5 }}>{label}</span>
        <div style={{ width:24, height:24, background:bg, borderRadius:7, display:"flex", alignItems:"center", justifyContent:"center", fontSize:12 }}>{icon}</div>
      </div>
      <div style={{ fontSize:22, fontWeight:800, color:"#111827" }}>{value}</div>
      {sub && <div style={{ fontSize:10, color:"#9ca3af", marginTop:2 }}>{sub}</div>}
    </div>
  );
}
function AppModal({ title, onClose, children }) {
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.5)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:999, padding:16 }}>
      <div style={{ background:"white", borderRadius:16, width:"100%", maxWidth:440, boxShadow:"0 24px 60px rgba(0,0,0,.25)", maxHeight:"92vh", overflowY:"auto" }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"13px 18px", borderBottom:"1px solid #f3f4f6", position:"sticky", top:0, background:"white", borderRadius:"16px 16px 0 0" }}>
          <div style={{ fontSize:14, fontWeight:700, color:"#111827" }}>{title}</div>
          <button onClick={onClose} style={{ background:"#f3f4f6", border:"none", cursor:"pointer", fontSize:14, color:"#6b7280", width:28, height:28, borderRadius:6, display:"flex", alignItems:"center", justifyContent:"center" }}>✕</button>
        </div>
        <div style={{ padding:18 }}>{children}</div>
      </div>
    </div>
  );
}
function ConfirmDlg({ msg, detail, onConfirm, onCancel }) {
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.55)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000, padding:16 }}>
      <div style={{ background:"white", borderRadius:14, padding:28, maxWidth:340, width:"100%", textAlign:"center", boxShadow:"0 20px 50px rgba(0,0,0,.25)" }}>
        <div style={{ fontSize:40, marginBottom:10 }}>⚠️</div>
        <div style={{ fontSize:14, fontWeight:700, color:"#111827", marginBottom:6 }}>{msg}</div>
        {detail && <div style={{ fontSize:12, color:"#6b7280", marginBottom:14, lineHeight:1.6 }}>{detail}</div>}
        <div style={{ display:"flex", gap:10, marginTop:14 }}>
          <button onClick={onCancel}  style={{ flex:1, padding:10, border:"1.5px solid #e5e7eb", borderRadius:8, fontWeight:600, fontSize:13, cursor:"pointer", background:"white", color:"#374151" }}>Cancel</button>
          <button onClick={onConfirm} style={{ flex:1, padding:10, background:"#dc2626", color:"white", border:"none", borderRadius:8, fontWeight:700, fontSize:13, cursor:"pointer" }}>Delete</button>
        </div>
      </div>
    </div>
  );
}
function FF({ label, error, optional, children }) {
  return (
    <div style={{ marginBottom:13 }}>
      <label style={{ display:"block", fontSize:11, fontWeight:700, color:"#374151", marginBottom:5, textTransform:"uppercase", letterSpacing:0.5 }}>
        {label}{!optional && <span style={{ color:"#dc2626" }}> *</span>}
      </label>
      {children}
      {error && <p style={{ fontSize:11, color:"#dc2626", marginTop:3 }}>⚠ {error}</p>}
    </div>
  );
}
function ExportBar({ onExport }) {
  return (
    <div style={{ display:"flex", gap:8, marginTop:12, paddingTop:10, borderTop:"1px solid #f3f4f6" }}>
      <span style={{ fontSize:11, color:"#6b7280" }}>Export:</span>
      <button onClick={() => onExport("PDF")}   style={{ padding:"6px 14px", background:"#dc2626", color:"white", border:"none", borderRadius:7, fontWeight:600, fontSize:11, cursor:"pointer" }}>📄 PDF</button>
      <button onClick={() => onExport("Excel")} style={{ padding:"6px 14px", background:"#16a34a", color:"white", border:"none", borderRadius:7, fontWeight:600, fontSize:11, cursor:"pointer" }}>📊 Excel</button>
    </div>
  );
}
function ABtn({ onClick, title, bg, color, children }) {
  return <button onClick={onClick} title={title} style={{ padding:"5px 8px", background:bg, border:"none", borderRadius:6, cursor:"pointer", fontSize:13, lineHeight:1, color }}>{children}</button>;
}
function AppToast({ msg }) {
  if (!msg) return null;
  return <div style={{ position:"fixed", bottom:20, left:"50%", transform:"translateX(-50%)", background:"#111827", color:"white", padding:"10px 20px", borderRadius:9, fontSize:12, fontWeight:600, boxShadow:"0 4px 20px rgba(0,0,0,.3)", zIndex:9999, whiteSpace:"nowrap" }}>{msg}</div>;
}
function SectionHdr({ title, btnLabel, onBtn }) {
  return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
      <div style={{ fontSize:13, fontWeight:700, color:"#111827" }}>{title}</div>
      {btnLabel && <button onClick={onBtn} style={{ padding:"7px 14px", background:"#16a34a", color:"white", border:"none", borderRadius:7, fontWeight:700, fontSize:12, cursor:"pointer" }}>+ {btnLabel}</button>}
    </div>
  );
}
function ModalBtns({ onCancel, onSave, saveLabel }) {
  return (
    <div style={{ display:"flex", gap:8, marginTop:14 }}>
      <button onClick={onCancel} style={{ flex:1, padding:10, border:"1.5px solid #e5e7eb", borderRadius:7, fontWeight:600, fontSize:13, cursor:"pointer", background:"white", color:"#374151" }}>Cancel</button>
      <button onClick={onSave}   style={{ flex:2, padding:10, background:"#16a34a", color:"white", border:"none", borderRadius:7, fontWeight:700, fontSize:13, cursor:"pointer" }}>{saveLabel}</button>
    </div>
  );
}
function DataTable({ headers, children }) {
  return (
    <div style={{ ...CARD }}>
      <div style={{ overflowX:"auto" }}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead><tr>{headers.map(h => <th key={h} style={TH}>{h}</th>)}</tr></thead>
          <tbody>{children}</tbody>
        </table>
      </div>
    </div>
  );
}

/* ═══ NAVBAR ═══ */
const NAV = {
  admin:      [{ id:"dashboard",l:"Dashboard"},{ id:"reports",l:"Reports"},{ id:"admin",l:"Admin Panel"}],
  official:   [{ id:"dashboard",l:"Dashboard"},{ id:"reports",l:"Reports"}],
  lab_worker: [{ id:"dataEntry",l:"Data Entry"}],
};
function Navbar({ user, page, onNav, onLogout }) {
  const m = ROLE_META[user.role];
  return (
    <div style={{ background:"white", borderBottom:"1px solid #e5e7eb", padding:"0 18px", display:"flex", alignItems:"center", justifyContent:"space-between", height:52, position:"sticky", top:0, zIndex:100, boxShadow:"0 1px 4px rgba(0,0,0,.05)" }}>
      <div style={{ display:"flex", alignItems:"center", gap:14 }}>
        <div style={{ display:"flex", alignItems:"center", gap:7 }}>
          <span style={{ fontSize:20 }}>🐔</span>
          <span style={{ fontSize:14, fontWeight:800, color:"#166534" }}>FeedMill QMS</span>
        </div>
        <div style={{ width:1, height:18, background:"#e5e7eb" }} />
        {(NAV[user.role] || []).map(({ id, l }) => (
          <button key={id} onClick={() => onNav(id)} style={{ padding:"4px 10px", border:"none", background:"none", cursor:"pointer", fontSize:12, fontWeight:700, color:page===id?"#16a34a":"#9ca3af", borderBottom:`2px solid ${page===id?"#16a34a":"transparent"}`, paddingBottom:3 }}>{l}</button>
        ))}
      </div>
      <div style={{ display:"flex", alignItems:"center", gap:10 }}>
        <div style={{ textAlign:"right" }}>
          <div style={{ fontSize:12, fontWeight:700, color:"#111827" }}>{user.name}</div>
          <div style={{ fontSize:10, color:"#6b7280" }}>{m?.ic} {m?.lbl}{user.plant ? ` · ${shortPlant(user.plant)}` : ""}</div>
        </div>
        <div style={{ width:32, height:32, background:m?.bg||"#f0fdf4", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:800, color:m?.c||"#166534", fontSize:13 }}>{user.name[0]}</div>
        <button onClick={onLogout} style={{ padding:"5px 11px", background:"#fef2f2", border:"1px solid #fca5a5", borderRadius:7, cursor:"pointer", fontSize:11, fontWeight:700, color:"#dc2626" }}>Logout</button>
      </div>
    </div>
  );
}

/* ═══ LOGIN ═══ */
function LoginScreen({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw,   setShowPw]   = useState(false);
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);
  const DEMOS = [
    ["⚙️ Admin","admin","Admin@123"],
    ["👔 Official","official1","Official@1"],
    ["🧪 Lab Worker (1st login)","labworker1","Temp@1234"],
    ["🧪 Lab Worker","labworker2","Lab@1234"],
  ];
  const fill = (u, p) => { setUsername(u); setPassword(p); setError(""); };
  const submit = () => {
    if (!username || !password) { setError("Please enter both fields."); return; }
    setLoading(true);
    setTimeout(() => { setLoading(false); const e = onLogin(username, password); if (e) setError(e); }, 900);
  };
  return (
    <div style={{ minHeight:"100vh", display:"flex", fontFamily:"system-ui,sans-serif" }}>
      <div style={{ background:"linear-gradient(160deg,#14532d,#15803d)", flex:"0 0 40%", display:"flex", flexDirection:"column", justifyContent:"center", alignItems:"center", padding:"40px 32px", color:"white" }}>
        <div style={{ fontSize:44, marginBottom:12 }}>🐔</div>
        <h1 style={{ fontSize:22, fontWeight:900, marginBottom:4, textAlign:"center" }}>FeedMill QMS</h1>
        <p style={{ fontSize:10, opacity:0.6, letterSpacing:2, textTransform:"uppercase", marginBottom:20 }}>Quality Management System</p>
        <p style={{ fontSize:12, opacity:0.75, textAlign:"center", maxWidth:240, lineHeight:1.7, marginBottom:28 }}>Centralized quality control for poultry feed production across all plant locations.</p>
        {[["🏭","Plants","5"],["🧪","Lab Workers","30+"],["👔","Officials","20+"]].map(([ic,l,v]) => (
          <div key={l} style={{ width:"100%", maxWidth:260, display:"flex", alignItems:"center", justifyContent:"space-between", background:"rgba(255,255,255,.1)", borderRadius:10, padding:"10px 14px", marginBottom:8 }}>
            <span style={{ fontSize:12, opacity:0.8 }}>{ic} {l}</span>
            <strong style={{ fontSize:16 }}>{v}</strong>
          </div>
        ))}
      </div>
      <div style={{ flex:1, display:"flex", flexDirection:"column", justifyContent:"center", alignItems:"center", padding:"40px 32px", background:"#f9fafb" }}>
        <div style={{ width:"100%", maxWidth:370 }}>
          <h2 style={{ fontSize:22, fontWeight:800, color:"#111827", marginBottom:4 }}>Welcome back 👋</h2>
          <p style={{ fontSize:13, color:"#6b7280", marginBottom:22 }}>Sign in to your account to continue.</p>
          <FF label="Username">
            <input value={username} onChange={e => setUsername(e.target.value)} placeholder="Enter your username" style={INP} onFocus={e => { e.target.style.borderColor="#16a34a"; }} onBlur={e => { e.target.style.borderColor="#e5e7eb"; }} />
          </FF>
          <div style={{ marginBottom:18 }}>
            <label style={{ display:"block", fontSize:11, fontWeight:700, color:"#374151", marginBottom:5, textTransform:"uppercase", letterSpacing:0.5 }}>Password <span style={{ color:"#dc2626" }}>*</span></label>
            <div style={{ position:"relative" }}>
              <input type={showPw?"text":"password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" style={{ ...INP, paddingRight:44 }} onKeyDown={e => { if (e.key==="Enter") submit(); }} />
              <button onClick={() => setShowPw(s => !s)} style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", cursor:"pointer", fontSize:14, color:"#9ca3af" }}>{showPw ? "🙈" : "👁️"}</button>
            </div>
          </div>
          {error && <div style={{ background:"#fef2f2", border:"1px solid #fca5a5", borderRadius:8, padding:"9px 13px", marginBottom:12, fontSize:13, color:"#dc2626" }}>⚠️ {error}</div>}
          <button onClick={submit} disabled={loading} style={{ width:"100%", padding:13, background:loading?"#86efac":"#16a34a", color:"white", border:"none", borderRadius:8, fontSize:14, fontWeight:700, cursor:loading?"not-allowed":"pointer", marginBottom:14 }}>
            {loading ? "Signing in…" : "Sign In →"}
          </button>
          <div style={{ padding:"11px 14px", background:"#fffbeb", border:"1px solid #fde68a", borderRadius:8, fontSize:12, color:"#92400e", textAlign:"center", marginBottom:12 }}>
            🔒 Accounts are created by the administrator only.
          </div>
          <div style={{ padding:"13px 14px", background:"#eff6ff", border:"1px solid #bfdbfe", borderRadius:8, fontSize:11, color:"#1e40af", lineHeight:2 }}>
            <div style={{ fontWeight:700, marginBottom:4 }}>🧪 Demo Credentials — click to fill:</div>
            {DEMOS.map(([label, un, pw]) => (
              <div key={un}>
                {label}:{" "}
                <button onClick={() => fill(un, pw)} style={{ background:"none", border:"none", cursor:"pointer", color:"#2563eb", fontWeight:700, fontSize:11, padding:0, textDecoration:"underline" }}>{un}</button>
                {" / "}<code>{pw}</code>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══ CHANGE PASSWORD ═══ */
function ChangePwScreen({ user, onDone }) {
  const [np, setNp]   = useState("");
  const [cp, setCp]   = useState("");
  const [err, setErr] = useState("");
  const [sv,  setSv]  = useState(false);
  const save = () => {
    if (np.length < 8)  { setErr("Min. 8 characters."); return; }
    if (np !== cp)      { setErr("Passwords do not match."); return; }
    setSv(true);
    setTimeout(() => { setSv(false); onDone(); }, 800);
  };
  return (
    <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", background:"#f3f4f6", fontFamily:"system-ui,sans-serif" }}>
      <div style={{ background:"white", borderRadius:18, padding:36, maxWidth:400, width:"100%", boxShadow:"0 8px 40px rgba(0,0,0,.12)" }}>
        <div style={{ textAlign:"center", marginBottom:22 }}>
          <div style={{ fontSize:44, marginBottom:10 }}>🔑</div>
          <h3 style={{ fontSize:20, fontWeight:800, color:"#111827", marginBottom:6 }}>Set New Password</h3>
          <p style={{ fontSize:13, color:"#6b7280", lineHeight:1.7 }}>Welcome, <strong>{user.name}</strong>! This is your first login. Please set a new secure password.</p>
        </div>
        <FF label="New Password"><input type="password" value={np} onChange={e => setNp(e.target.value)} placeholder="Min. 8 characters" style={INP} /></FF>
        <FF label="Confirm Password"><input type="password" value={cp} onChange={e => setCp(e.target.value)} placeholder="Re-enter new password" style={INP} /></FF>
        {err && <div style={{ background:"#fef2f2", border:"1px solid #fca5a5", borderRadius:8, padding:"9px 13px", marginBottom:12, fontSize:13, color:"#dc2626" }}>⚠️ {err}</div>}
        <button onClick={save} disabled={sv} style={{ width:"100%", padding:13, background:sv?"#86efac":"#16a34a", color:"white", border:"none", borderRadius:8, fontSize:14, fontWeight:700, cursor:sv?"not-allowed":"pointer" }}>
          {sv ? "Saving…" : "Set Password & Continue →"}
        </button>
      </div>
    </div>
  );
}

/* ═══ DATA ENTRY ═══ */
function SuccessScreen({ result, user, onReset, onDash }) {
  const ok = result.failCount === 0;
  return (
    <div style={{ maxWidth:740, margin:"0 auto", padding:"22px 16px" }}>
      <div style={{ background:ok?"#f0fdf4":"#fef2f2", border:`2px solid ${ok?"#86efac":"#fca5a5"}`, borderRadius:16, padding:"28px 24px", textAlign:"center", marginBottom:18 }}>
        <div style={{ fontSize:50, marginBottom:10 }}>{ok ? "✅" : "⚠️"}</div>
        <h2 style={{ fontSize:20, fontWeight:800, color:ok?"#15803d":"#dc2626", marginBottom:6 }}>Batch {ok?"Passed":"Failed"} Quality Check</h2>
        <p style={{ fontSize:13, color:"#6b7280", marginBottom:14 }}>Submitted by <strong>{user.name}</strong> · {result.batch.plant}</p>
        <div style={{ display:"flex", gap:10, justifyContent:"center", flexWrap:"wrap" }}>
          <span style={{ background:"#dcfce7", color:"#15803d", padding:"5px 14px", borderRadius:20, fontSize:12, fontWeight:700 }}>✅ {result.passCount} Passed</span>
          {result.failCount > 0 && <span style={{ background:"#fee2e2", color:"#dc2626", padding:"5px 14px", borderRadius:20, fontSize:12, fontWeight:700 }}>❌ {result.failCount} Failed</span>}
        </div>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:18 }}>
        {[["Batch No.", result.batch.batchNo],["Feed Type", result.batch.feedType],["Plant", result.batch.plant],["Quantity", `${result.batch.qty} kg`]].map(([l, v]) => (
          <div key={l} style={CARD}>
            <div style={{ fontSize:10, color:"#9ca3af", fontWeight:600, marginBottom:3, textTransform:"uppercase" }}>{l}</div>
            <div style={{ fontSize:13, fontWeight:700, color:"#111827" }}>{v}</div>
          </div>
        ))}
      </div>
      <div style={{ display:"flex", gap:10, justifyContent:"center", flexWrap:"wrap" }}>
        <button onClick={onReset} style={{ padding:"11px 24px", background:"#16a34a", color:"white", border:"none", borderRadius:8, fontWeight:700, fontSize:13, cursor:"pointer" }}>+ Submit Another Batch</button>
        {user.role !== "lab_worker" && <button onClick={onDash} style={{ padding:"11px 24px", background:"#3b82f6", color:"white", border:"none", borderRadius:8, fontWeight:700, fontSize:13, cursor:"pointer" }}>View Dashboard →</button>}
      </div>
    </div>
  );
}

function DataEntryScreen({ user, feeds, params, targets, onSubmit, onNav }) {
  const TODAY = new Date().toISOString().split("T")[0];
  const [batchNo,  setBatchNo]  = useState("");
  const [date,     setDate]     = useState(TODAY);
  const [feedType, setFeedType] = useState("");
  const [qty,      setQty]      = useState("");
  const [qtyUnit,  setQtyUnit]  = useState("kg");
  const [shift,    setShift]    = useState("");
  const [operator, setOperator] = useState("");
  const [machine,  setMachine]  = useState("");
  const [values,   setValues]   = useState({});
  const [errors,   setErrors]   = useState({});
  const [showConf, setShowConf] = useState(false);
  const [result,   setResult]   = useState(null);

  const activeParams = params.filter(p => p.isActive);

  const getStatus = id => {
    const v = values[id];
    if ((v === undefined || v === "") || !feedType) return "pending";
    const t = (targets[feedType]?.[user.plant] || {})[id];
    if (!t) return "pending";
    const n = parseFloat(v);
    if (isNaN(n)) return "pending";
    return n >= t.min && n <= t.max ? "pass" : "fail";
  };

  const passCount  = activeParams.filter(p => getStatus(p.id) === "pass").length;
  const failCount  = activeParams.filter(p => getStatus(p.id) === "fail").length;
  const filledCount = activeParams.filter(p => values[p.id] !== undefined && values[p.id] !== "").length;

  const validate = () => {
    const e = {};
    if (!batchNo.trim())  e.batchNo   = "Required";
    if (!feedType)        e.feedType  = "Required";
    if (!qty)             e.qty       = "Required";
    if (!shift)           e.shift     = "Required";
    if (!operator.trim()) e.operator  = "Required";
    if (!machine.trim())  e.machine   = "Required";
    activeParams.forEach(p => { if (values[p.id] === undefined || values[p.id] === "") e[`p_${p.id}`] = true; });
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const confirmSubmit = () => {
    const results = activeParams.map(p => {
      const t = (targets[feedType]?.[user.plant] || {})[p.id];
      const v = parseFloat(values[p.id]);
      return { paramId:p.id, value:values[p.id], isPass: t ? v >= t.min && v <= t.max : true };
    });
    const batch = {
      id:Date.now(), batchNo, date, feedType, plant:user.plant,
      qty:Number(qty), qtyUnit, shift, operator, machine,
      submittedBy:user.name, submittedAt:new Date().toISOString(),
      isPass:results.every(r => r.isPass), results,
    };
    onSubmit(batch);
    setShowConf(false);
    setResult({ batch, passCount, failCount: results.filter(r => !r.isPass).length });
  };

  const reset = () => {
    setBatchNo(""); setDate(TODAY); setFeedType(""); setQty(""); setQtyUnit("kg");
    setShift(""); setOperator(""); setMachine(""); setValues({}); setErrors({}); setResult(null);
  };

  if (result) {
    return (
      <div style={{ minHeight:"100vh", background:"#f3f4f6", fontFamily:"system-ui,sans-serif" }}>
        <Navbar user={user} page="dataEntry" onNav={onNav} onLogout={() => onNav("__logout__")} />
        <SuccessScreen result={result} user={user} onReset={reset} onDash={() => onNav("dashboard")} />
      </div>
    );
  }

  const inpStyle = (key) => ({ ...INP, borderColor: errors[key] ? "#fca5a5" : "#e5e7eb", background: errors[key] ? "#fef2f2" : "white" });

  return (
    <div style={{ minHeight:"100vh", background:"#f3f4f6", fontFamily:"system-ui,sans-serif" }}>
      <Navbar user={user} page="dataEntry" onNav={onNav} onLogout={() => onNav("__logout__")} />
      <div style={{ maxWidth:860, margin:"0 auto", padding:"18px 14px 90px" }}>
        <div style={{ marginBottom:16 }}>
          <h1 style={{ fontSize:20, fontWeight:800, color:"#111827", margin:0 }}>New Batch Entry 🧪</h1>
          <p style={{ fontSize:12, color:"#6b7280", marginTop:3 }}>🏭 {user.plant} · 👤 {user.name}</p>
        </div>

        {/* Section A */}
        <div style={{ ...CARD, marginBottom:14 }}>
          <div style={{ fontSize:13, fontWeight:700, color:"#111827", marginBottom:14, paddingBottom:10, borderBottom:"1px solid #f3f4f6" }}>📋 Section A — Batch & Production Information</div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(220px, 1fr))", gap:12 }}>
            <FF label="Batch Number" error={errors.batchNo}><input value={batchNo} onChange={e => setBatchNo(e.target.value)} placeholder="e.g. BT-2025-091" style={inpStyle("batchNo")} /></FF>
            <FF label="Production Date"><input type="date" value={date} onChange={e => setDate(e.target.value)} style={INP} /></FF>
            <FF label="Feed Type" error={errors.feedType}>
              <select value={feedType} onChange={e => { setFeedType(e.target.value); setValues({}); }} style={inpStyle("feedType")}>
                <option value="">Select feed type…</option>
                {feeds.filter(f => f.isActive).map(f => <option key={f.id} value={f.name}>{f.name}</option>)}
              </select>
            </FF>
            <div>
              <label style={{ display:"block", fontSize:11, fontWeight:700, color:"#374151", marginBottom:5, textTransform:"uppercase", letterSpacing:0.5 }}>Plant Location</label>
              <input value={user.plant || "–"} readOnly style={{ ...INP, background:"#f9fafb", color:"#6b7280", cursor:"not-allowed" }} />
              <p style={{ fontSize:10, color:"#9ca3af", marginTop:2 }}>Auto-assigned to your plant</p>
            </div>
            <FF label="Quantity" error={errors.qty}>
              <div style={{ display:"flex", gap:8 }}>
                <input type="number" value={qty} onChange={e => setQty(e.target.value)} placeholder="e.g. 5000" style={{ ...inpStyle("qty"), flex:1 }} />
                <select value={qtyUnit} onChange={e => setQtyUnit(e.target.value)} style={{ width:70, padding:"9px 6px", border:"1.5px solid #e5e7eb", borderRadius:8, fontSize:13, outline:"none", cursor:"pointer" }}>
                  <option value="kg">kg</option>
                  <option value="tons">tons</option>
                </select>
              </div>
            </FF>
            <FF label="Shift" error={errors.shift}>
              <select value={shift} onChange={e => setShift(e.target.value)} style={inpStyle("shift")}>
                <option value="">Select shift…</option>
                {SHIFTS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </FF>
            <FF label="Operator Name" error={errors.operator}><input value={operator} onChange={e => setOperator(e.target.value)} placeholder="Operator on duty" style={inpStyle("operator")} /></FF>
            <FF label="Machine Line"  error={errors.machine}> <input value={machine}  onChange={e => setMachine(e.target.value)}  placeholder="e.g. Line A" style={inpStyle("machine")} /></FF>
          </div>
        </div>

        {/* Section B */}
        <div style={{ ...CARD, marginBottom:14 }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12, paddingBottom:10, borderBottom:"1px solid #f3f4f6", flexWrap:"wrap", gap:6 }}>
            <div style={{ fontSize:13, fontWeight:700, color:"#111827" }}>🔬 Section B — Quality Parameters</div>
            {feedType && (
              <div style={{ display:"flex", gap:6 }}>
                <span style={{ background:"#dcfce7", color:"#15803d", padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:700 }}>✅ {passCount}</span>
                <span style={{ background:failCount>0?"#fee2e2":"#f3f4f6", color:failCount>0?"#dc2626":"#9ca3af", padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:700 }}>❌ {failCount}</span>
                <span style={{ background:"#f3f4f6", color:"#6b7280", padding:"3px 10px", borderRadius:20, fontSize:11 }}>{filledCount}/{activeParams.length}</span>
              </div>
            )}
          </div>
          {!feedType ? (
            <div style={{ textAlign:"center", padding:"32px 0", color:"#9ca3af" }}>
              <div style={{ fontSize:36, marginBottom:8 }}>☝️</div>
              <p style={{ fontSize:13 }}>Select a Feed Type in Section A to load quality parameters.</p>
            </div>
          ) : (
            <div style={{ overflowX:"auto" }}>
              <table style={{ width:"100%", borderCollapse:"collapse" }}>
                <thead><tr>{["#","Parameter","Unit","Target Range","Actual Value","Status"].map(h => <th key={h} style={TH}>{h}</th>)}</tr></thead>
                <tbody>
                  {activeParams.map((p, i) => {
                    const t  = (targets[feedType]?.[user.plant] || {})[p.id];
                    const st = getStatus(p.id);
                    const hasErr = !!errors[`p_${p.id}`];
                    const bdr = st==="pass" ? "#86efac" : (st==="fail"||hasErr) ? "#fca5a5" : "#e5e7eb";
                    const bg  = st==="pass" ? "#f0fdf4" : st==="fail" ? "#fef2f2" : "white";
                    return (
                      <tr key={p.id} style={{ background:st==="fail"?"#fff7f7":i%2===0?"white":"#fafafa", borderBottom:"1px solid #f3f4f6" }}>
                        <td style={{ ...TD, color:"#9ca3af", width:32 }}>{i+1}</td>
                        <td style={{ ...TD, fontWeight:600, color:"#111827" }}>{p.name}</td>
                        <td style={{ ...TD, color:"#6b7280" }}>{p.unit}</td>
                        <td style={TD}>{t ? <span style={{ background:"#f0fdf4", color:"#166534", padding:"2px 8px", borderRadius:6, fontSize:11, fontWeight:600 }}>{t.min}–{t.max}</span> : "–"}</td>
                        <td style={{ ...TD, width:120 }}>
                          <input type="number" step="any" value={values[p.id] ?? ""} onChange={e => { setValues(v => ({ ...v, [p.id]:e.target.value })); setErrors(r => ({ ...r, [`p_${p.id}`]:false })); }} style={{ width:100, padding:"6px 9px", border:`1.5px solid ${bdr}`, borderRadius:7, fontSize:12, outline:"none", background:bg, color:"#111827" }} placeholder="Enter…" />
                        </td>
                        <td style={{ ...TD, width:100 }}>
                          {st==="pass"    && <span style={{ background:"#dcfce7", color:"#15803d", padding:"2px 9px", borderRadius:20, fontSize:11, fontWeight:700 }}>✅ PASS</span>}
                          {st==="fail"    && <span style={{ background:"#fee2e2", color:"#dc2626", padding:"2px 9px", borderRadius:20, fontSize:11, fontWeight:700 }}>❌ FAIL</span>}
                          {st==="pending" && <span style={{ background:"#f3f4f6", color:"#9ca3af", padding:"2px 9px", borderRadius:20, fontSize:11 }}>– –</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {Object.keys(errors).some(k => k.startsWith("p_")) && <p style={{ fontSize:11, color:"#dc2626", marginTop:8 }}>⚠ All quality parameter values are required.</p>}
            </div>
          )}
        </div>
      </div>

      {/* Submit bar */}
      <div style={{ position:"fixed", bottom:0, left:0, right:0, background:"white", borderTop:"1px solid #e5e7eb", padding:"12px 18px", display:"flex", alignItems:"center", justifyContent:"space-between", boxShadow:"0 -4px 12px rgba(0,0,0,.06)", zIndex:50 }}>
        <div style={{ fontSize:12, color:"#6b7280" }}>
          {feedType
            ? <span>📊 <strong style={{ color:failCount>0?"#dc2626":"#15803d" }}>{passCount} pass · {failCount} fail</strong> · {filledCount}/{activeParams.length} filled</span>
            : <span style={{ color:"#9ca3af" }}>Select a feed type to begin</span>}
        </div>
        <button onClick={() => { if (validate()) setShowConf(true); }} style={{ padding:"10px 26px", background:"#16a34a", color:"white", border:"none", borderRadius:8, fontWeight:700, fontSize:13, cursor:"pointer" }}>Submit Batch →</button>
      </div>

      {/* Confirm modal */}
      {showConf && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.5)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:999, padding:16 }}>
          <div style={{ background:"white", borderRadius:16, padding:"28px 24px", maxWidth:400, width:"100%", boxShadow:"0 24px 60px rgba(0,0,0,.25)" }}>
            <div style={{ textAlign:"center", marginBottom:16 }}>
              <div style={{ fontSize:44, marginBottom:8 }}>📤</div>
              <h3 style={{ fontSize:17, fontWeight:800, color:"#111827", marginBottom:6 }}>Confirm Submission</h3>
              <p style={{ fontSize:13, color:"#6b7280", lineHeight:1.7 }}>Submitting <strong>Batch {batchNo}</strong> for <strong>{feedType}</strong>.<br />Once submitted, you <u>cannot edit</u> this record.</p>
            </div>
            <div style={{ display:"flex", gap:10 }}>
              <button onClick={() => setShowConf(false)} style={{ flex:1, padding:11, border:"1.5px solid #e5e7eb", borderRadius:8, fontWeight:600, fontSize:13, cursor:"pointer", background:"white", color:"#374151" }}>← Back</button>
              <button onClick={confirmSubmit} style={{ flex:2, padding:11, background:"#16a34a", color:"white", border:"none", borderRadius:8, fontWeight:700, fontSize:13, cursor:"pointer" }}>✅ Confirm & Submit</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══ DASHBOARD ═══ */
function DashboardScreen({ user, batches, onNav }) {
  const [pf,  setPf]  = useState("All Plants");
  const [ff,  setFf]  = useState("All Types");
  const [days,setDays]= useState("30");
  const [barBy,setBarBy]=useState("plant");

  const filtered = useMemo(() => {
    const cutoff = getCutoff(days);
    return batches.filter(b => {
      if (pf !== "All Plants" && b.plant    !== pf) return false;
      if (ff !== "All Types"  && b.feedType !== ff) return false;
      return new Date(b.date) >= cutoff;
    });
  }, [batches, pf, ff, days]);

  const total  = filtered.length;
  const passed = filtered.filter(b => b.isPass).length;
  const failed = total - passed;
  const rate   = total > 0 ? Math.round(passed / total * 100) : 0;
  const vol    = filtered.reduce((s, b) => s + b.qty, 0);

  const barData = useMemo(() => {
    const groups = barBy === "plant" ? PLANT_NAMES : FEED_NAMES;
    return groups.map(g => ({
      name: barBy === "plant" ? shortPlant(g) : shortFeed(g),
      Pass: filtered.filter(b => (barBy==="plant" ? b.plant : b.feedType) === g &&  b.isPass).length,
      Fail: filtered.filter(b => (barBy==="plant" ? b.plant : b.feedType) === g && !b.isPass).length,
    }));
  }, [filtered, barBy]);

  const alerts = useMemo(() =>
    filtered.filter(b => !b.isPass).slice(0, 6).map(b => ({
      ...b,
      failedParams: b.results.filter(r => !r.isPass).map(r => {
        const p = INIT_PARAMS.find(p => p.id === r.paramId);
        const t = BASE_TARGETS[b.feedType]?.[r.paramId];
        return { name:p?.name, value:r.value, min:t?.min, max:t?.max };
      }),
    })),
  [filtered]);

  const plantComp = useMemo(() => {
    const cutoff = getCutoff(days);
    return PLANT_NAMES.map(pl => {
      const pb = batches.filter(b => b.plant === pl && (ff==="All Types"||b.feedType===ff) && new Date(b.date) >= cutoff);
      const ps = pb.filter(b => b.isPass).length;
      return { pl, name:shortPlant(pl), total:pb.length, pass:ps, fail:pb.length-ps, rate:pb.length>0?Math.round(ps/pb.length*100):0 };
    });
  }, [batches, ff, days]);

  return (
    <div style={{ minHeight:"100vh", background:"#f3f4f6", fontFamily:"system-ui,sans-serif" }}>
      <Navbar user={user} page="dashboard" onNav={onNav} onLogout={() => onNav("__logout__")} />
      <div style={{ background:"white", borderBottom:"1px solid #e5e7eb", padding:"9px 18px", display:"flex", alignItems:"center", gap:8, flexWrap:"wrap", position:"sticky", top:52, zIndex:99 }}>
        <select value={pf}   onChange={e => setPf(e.target.value)}   style={SEL}><option value="All Plants">🏭 All Plants</option>{PLANT_NAMES.map(p => <option key={p} value={p}>{p}</option>)}</select>
        <select value={ff}   onChange={e => setFf(e.target.value)}   style={SEL}><option value="All Types">🌾 All Types</option>{FEED_NAMES.map(f => <option key={f} value={f}>{f}</option>)}</select>
        <select value={days} onChange={e => setDays(e.target.value)} style={SEL}>
          <option value="7">Last 7 Days</option><option value="30">Last 30 Days</option>
          <option value="90">Last 90 Days</option><option value="365">This Year</option>
        </select>
        <div style={{ marginLeft:"auto", fontSize:11, color:"#6b7280" }}>Showing <strong style={{ color:"#111827" }}>{total}</strong> batches</div>
      </div>
      <div style={{ maxWidth:1200, margin:"0 auto", padding:"16px 14px 30px" }}>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))", gap:10, marginBottom:14 }}>
          <KpiCard label="Total Batches" value={total}          icon="📦" color="#3b82f6" bg="#eff6ff" sub={`Last ${days} days`} />
          <KpiCard label="Passed"        value={passed}         icon="✅" color="#16a34a" bg="#f0fdf4" />
          <KpiCard label="Failed"        value={failed}         icon="❌" color="#dc2626" bg="#fef2f2" />
          <KpiCard label="Pass Rate"     value={`${rate}%`}     icon="📊" color="#7c3aed" bg="#f5f3ff" sub={`${passed}/${total}`} />
          <KpiCard label="Total Volume"  value={`${(vol/1000).toFixed(1)}t`} icon="⚖️" color="#d97706" bg="#fffbeb" sub="produced" />
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(340px,1fr))", gap:14, marginBottom:14 }}>
          {/* Bar Chart */}
          <div style={CARD}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12, flexWrap:"wrap", gap:6 }}>
              <div style={{ fontSize:13, fontWeight:700, color:"#111827" }}>📊 Pass / Fail Summary</div>
              <div style={{ display:"flex", gap:5 }}>
                {[["plant","By Plant"],["feedType","By Feed"]].map(([k,l]) => (
                  <button key={k} onClick={() => setBarBy(k)} style={{ padding:"3px 9px", border:`1.5px solid ${barBy===k?"#16a34a":"#e5e7eb"}`, borderRadius:6, fontSize:10, fontWeight:700, cursor:"pointer", background:barBy===k?"#dcfce7":"white", color:barBy===k?"#166534":"#9ca3af" }}>{l}</button>
                ))}
              </div>
            </div>
            {total===0
              ? <div style={{ height:200, display:"flex", alignItems:"center", justifyContent:"center", color:"#9ca3af", fontSize:12 }}>No data for selected filters</div>
              : <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={barData} margin={{ top:4, right:6, bottom:4, left:-14 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                    <XAxis dataKey="name" tick={{ fontSize:10 }} />
                    <YAxis tick={{ fontSize:10 }} />
                    <Tooltip contentStyle={{ fontSize:11, borderRadius:8 }} />
                    <Legend wrapperStyle={{ fontSize:11 }} />
                    <Bar dataKey="Pass" fill="#22c55e" radius={[3,3,0,0]} />
                    <Bar dataKey="Fail" fill="#ef4444" radius={[3,3,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
            }
          </div>
          {/* Alerts */}
          <div style={CARD}>
            <div style={{ fontSize:13, fontWeight:700, color:"#111827", marginBottom:12 }}>
              ⚠️ Out-of-Spec Alerts
              {alerts.length > 0 && <span style={{ background:"#fee2e2", color:"#dc2626", padding:"2px 8px", borderRadius:20, fontSize:11, fontWeight:700, marginLeft:8 }}>{alerts.length}</span>}
            </div>
            {alerts.length === 0
              ? <div style={{ textAlign:"center", padding:"30px 0", color:"#9ca3af" }}><div style={{ fontSize:32, marginBottom:6 }}>✅</div><p style={{ fontSize:12 }}>No out-of-spec batches!</p></div>
              : <div style={{ display:"flex", flexDirection:"column", gap:6, maxHeight:200, overflowY:"auto" }}>
                  {alerts.map(a => (
                    <div key={a.id} style={{ background:"#fff7f7", border:"1px solid #fecaca", borderRadius:9, padding:"8px 10px" }}>
                      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:3 }}>
                        <span style={{ fontSize:12, fontWeight:700, color:"#111827" }}>{a.batchNo}</span>
                        <span style={{ fontSize:10, color:"#6b7280" }}>{shortPlant(a.plant)} · {a.date}</span>
                      </div>
                      <div style={{ fontSize:11, color:"#6b7280", marginBottom:4 }}>{a.feedType}</div>
                      <div style={{ display:"flex", gap:3, flexWrap:"wrap" }}>
                        {a.failedParams.map(fp => (
                          <span key={fp.name} style={{ background:"#fee2e2", color:"#dc2626", padding:"1px 6px", borderRadius:5, fontSize:10, fontWeight:600 }}>{fp.name}: {fp.value} (tgt {fp.min}–{fp.max})</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
            }
          </div>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(340px,1fr))", gap:14 }}>
          {/* Recent */}
          <div style={CARD}>
            <div style={{ fontSize:13, fontWeight:700, color:"#111827", marginBottom:12 }}>🕐 Recent Submissions</div>
            <div style={{ display:"flex", flexDirection:"column", gap:5, maxHeight:250, overflowY:"auto" }}>
              {filtered.length === 0
                ? <div style={{ textAlign:"center", padding:"28px 0", color:"#9ca3af", fontSize:12 }}>No data</div>
                : filtered.slice(0, 10).map(b => (
                    <div key={b.id} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"7px 9px", background:"#fafafa", borderRadius:7, borderLeft:`3px solid ${b.isPass?"#22c55e":"#ef4444"}` }}>
                      <div>
                        <div style={{ fontSize:12, fontWeight:700, color:"#111827" }}>{b.batchNo}</div>
                        <div style={{ fontSize:10, color:"#6b7280" }}>{shortFeed(b.feedType)} · {shortPlant(b.plant)} · {b.submittedBy}</div>
                      </div>
                      <div style={{ textAlign:"right" }}>
                        <Badge pass={b.isPass} />
                        <div style={{ fontSize:10, color:"#9ca3af", marginTop:2 }}>{b.date}</div>
                      </div>
                    </div>
                  ))
              }
            </div>
          </div>
          {/* Plant Comparison */}
          <div style={CARD}>
            <div style={{ fontSize:13, fontWeight:700, color:"#111827", marginBottom:12 }}>🏭 Plant Comparison</div>
            <div style={{ overflowX:"auto" }}>
              <table style={{ width:"100%", borderCollapse:"collapse" }}>
                <thead><tr>{["Plant","Batches","Pass","Fail","Rate"].map(h => <th key={h} style={TH}>{h}</th>)}</tr></thead>
                <tbody>
                  {plantComp.map((p, i) => (
                    <tr key={p.name} style={{ borderBottom:"1px solid #f3f4f6", background:i%2===0?"white":"#fafafa" }}>
                      <td style={{ ...TD, fontWeight:600, color:"#111827", whiteSpace:"nowrap" }}>🏭 {p.name}</td>
                      <td style={TD}>{p.total}</td>
                      <td style={TD}><span style={{ color:"#15803d", fontWeight:700 }}>{p.pass}</span></td>
                      <td style={TD}><span style={{ color:p.fail>0?"#dc2626":"#15803d", fontWeight:700 }}>{p.fail}</span></td>
                      <td style={{ ...TD, minWidth:100 }}><PassBar rate={p.rate} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══ REPORTS ═══ */
const REPORT_TYPES = [
  { id:"period",   ic:"📅", label:"Period Summary",   desc:"Batches in a time range" },
  { id:"batch",    ic:"🔍", label:"Batch Report",      desc:"Single batch details" },
  { id:"plant",    ic:"🏭", label:"Plant Performance", desc:"Compare all plants" },
  { id:"feedtype", ic:"🌾", label:"Feed Type Report",  desc:"Performance by feed" },
];

function ReportsScreen({ user, batches, onNav }) {
  const [rt,    setRt]    = useState("period");
  const [toast, setToast] = useState("");
  const [pf,    setPf]    = useState("All Plants");
  const [ff,    setFf]    = useState("All Types");
  const [days,  setDays]  = useState("30");
  const [page,  setPage]  = useState(1);
  const [selB,  setSelB]  = useState(batches[0]?.batchNo || "");
  const [ftSel, setFtSel] = useState("Broiler Starter");
  const PER = 8;

  const showToast = msg => { setToast(msg); setTimeout(() => setToast(""), 3000); };
  const handleExport = fmt => showToast(`${fmt==="PDF"?"📄":"📊"} ${fmt} report downloaded!`);

  const filtered = useMemo(() => {
    const cutoff = getCutoff(days);
    return batches.filter(b => {
      if (pf !== "All Plants" && b.plant    !== pf) return false;
      if (ff !== "All Types"  && b.feedType !== ff) return false;
      return new Date(b.date) >= cutoff;
    });
  }, [batches, pf, ff, days]);

  const total  = filtered.length;
  const passed = filtered.filter(b => b.isPass).length;
  const pages  = Math.max(1, Math.ceil(total / PER));
  const paged  = filtered.slice((page-1)*PER, page*PER);

  const batchDetail = useMemo(() => batches.find(b => b.batchNo === selB), [batches, selB]);

  const plantRows = useMemo(() => {
    const cutoff = getCutoff(days);
    return PLANT_NAMES.map(pl => {
      const pb = batches.filter(b => b.plant===pl && (ff==="All Types"||b.feedType===ff) && new Date(b.date)>=cutoff);
      const ps = pb.filter(b => b.isPass).length;
      const topFail = INIT_PARAMS.map(p => {
        const res = pb.flatMap(b => b.results.filter(r => r.paramId===p.id));
        return { name:p.name, fr: res.length>0 ? Math.round(res.filter(r=>!r.isPass).length/res.length*100) : 0 };
      }).sort((x,y) => y.fr - x.fr)[0];
      return { pl, name:shortPlant(pl), total:pb.length, pass:ps, fail:pb.length-ps, rate:pb.length>0?Math.round(ps/pb.length*100):0, topFail };
    });
  }, [batches, ff, days]);

  const ftData = useMemo(() => {
    const cutoff = getCutoff(days);
    const base = batches.filter(b => b.feedType===ftSel && (pf==="All Plants"||b.plant===pf) && new Date(b.date)>=cutoff);
    const tot  = base.length;
    const pas  = base.filter(b => b.isPass).length;
    const byPl = PLANT_NAMES.map(pl => {
      const pb = base.filter(b => b.plant===pl);
      const ps = pb.filter(b => b.isPass).length;
      return { pl, name:shortPlant(pl), total:pb.length, pass:ps, fail:pb.length-ps, rate:pb.length>0?Math.round(ps/pb.length*100):0 };
    });
    const pStats = INIT_PARAMS.map(p => {
      const t    = BASE_TARGETS[ftSel][p.id];
      const vals = base.flatMap(b => b.results.filter(r => r.paramId===p.id));
      const avg  = vals.length>0 ? Math.round(vals.reduce((s,r)=>s+r.value,0)/vals.length*100)/100 : "–";
      const fr   = vals.length>0 ? Math.round(vals.filter(r=>!r.isPass).length/vals.length*100) : 0;
      return { name:p.name, unit:p.unit, min:t.min, max:t.max, avg, fr };
    });
    return { tot, pas, byPl, pStats };
  }, [batches, ftSel, pf, days]);

  const FilterRow = ({ children }) => (
    <div style={{ ...CARD, marginBottom:10 }}>
      <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>{children}</div>
    </div>
  );

  const MiniKpi = ({ v, l, ic, c }) => (
    <div style={{ ...CARD, margin:0, borderTop:`3px solid ${c}`, padding:"11px 14px" }}>
      <div style={{ fontSize:9, fontWeight:700, color:"#9ca3af", textTransform:"uppercase", letterSpacing:0.5, marginBottom:4 }}>{ic} {l}</div>
      <div style={{ fontSize:20, fontWeight:800, color:"#111827" }}>{v}</div>
    </div>
  );

  return (
    <div style={{ minHeight:"100vh", background:"#f3f4f6", fontFamily:"system-ui,sans-serif" }}>
      <Navbar user={user} page="reports" onNav={onNav} onLogout={() => onNav("__logout__")} />
      <div style={{ display:"flex", minHeight:"calc(100vh - 52px)" }}>
        {/* Sidebar */}
        <div style={{ width:185, background:"white", borderRight:"1px solid #e5e7eb", padding:"12px 8px", flexShrink:0 }}>
          <div style={{ fontSize:10, fontWeight:700, color:"#9ca3af", textTransform:"uppercase", letterSpacing:0.5, marginBottom:8, paddingLeft:4 }}>Report Type</div>
          {REPORT_TYPES.map(r => (
            <button key={r.id} onClick={() => setRt(r.id)} style={{ width:"100%", padding:"9px 10px", border:`1.5px solid ${rt===r.id?"#86efac":"transparent"}`, borderRadius:9, cursor:"pointer", background:rt===r.id?"#f0fdf4":"transparent", textAlign:"left", marginBottom:3, display:"block" }}>
              <div style={{ fontSize:12, fontWeight:700, color:rt===r.id?"#166534":"#374151" }}>{r.ic} {r.label}</div>
              <div style={{ fontSize:10, color:"#9ca3af", marginTop:1 }}>{r.desc}</div>
            </button>
          ))}
        </div>
        {/* Content */}
        <div style={{ flex:1, padding:"14px", overflowY:"auto", maxHeight:"calc(100vh - 52px)" }}>
          <div style={{ marginBottom:12 }}>
            <h2 style={{ fontSize:14, fontWeight:800, color:"#111827", margin:0 }}>{REPORT_TYPES.find(r=>r.id===rt)?.ic} {REPORT_TYPES.find(r=>r.id===rt)?.label}</h2>
          </div>

          {/* Period Summary */}
          {rt === "period" && (
            <div>
              <FilterRow>
                <select value={pf}   onChange={e=>{setPf(e.target.value);setPage(1);}} style={SEL}><option value="All Plants">🏭 All Plants</option>{PLANT_NAMES.map(p=><option key={p} value={p}>{p}</option>)}</select>
                <select value={ff}   onChange={e=>{setFf(e.target.value);setPage(1);}} style={SEL}><option value="All Types">🌾 All Types</option>{FEED_NAMES.map(f=><option key={f} value={f}>{f}</option>)}</select>
                <select value={days} onChange={e=>{setDays(e.target.value);setPage(1);}} style={SEL}>
                  <option value="7">Last 7 Days</option><option value="30">Last 30 Days</option>
                  <option value="90">Last 90 Days</option><option value="365">This Year</option>
                </select>
              </FilterRow>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(110px,1fr))", gap:8, marginBottom:10 }}>
                <MiniKpi v={total}  l="Total"     ic="📦" c="#3b82f6" />
                <MiniKpi v={passed} l="Passed"    ic="✅" c="#16a34a" />
                <MiniKpi v={total-passed} l="Failed" ic="❌" c="#dc2626" />
                <MiniKpi v={`${total>0?Math.round(passed/total*100):0}%`} l="Pass Rate" ic="📊" c="#7c3aed" />
              </div>
              <div style={CARD}>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:10 }}>
                  <div style={{ fontSize:12, fontWeight:700, color:"#111827" }}>Batch List</div>
                  <div style={{ fontSize:11, color:"#6b7280" }}>Page {page}/{pages} · {total} total</div>
                </div>
                <div style={{ overflowX:"auto" }}>
                  <table style={{ width:"100%", borderCollapse:"collapse" }}>
                    <thead><tr>{["Batch No.","Date","Feed Type","Plant","Qty","Submitted By","Status"].map(h=><th key={h} style={TH}>{h}</th>)}</tr></thead>
                    <tbody>
                      {paged.length===0
                        ? <tr><td colSpan={7} style={{ ...TD, textAlign:"center", color:"#9ca3af", padding:24 }}>No batches found</td></tr>
                        : paged.map((b,i) => (
                            <tr key={b.id} style={{ background:!b.isPass?"#fff7f7":i%2===0?"white":"#fafafa" }}>
                              <td style={{ ...TD, fontWeight:700, color:"#111827" }}>{b.batchNo}</td>
                              <td style={TD}>{b.date}</td>
                              <td style={TD}>{shortFeed(b.feedType)}</td>
                              <td style={TD}>{shortPlant(b.plant)}</td>
                              <td style={TD}>{b.qty} kg</td>
                              <td style={TD}>{b.submittedBy}</td>
                              <td style={TD}><Badge pass={b.isPass} /></td>
                            </tr>
                          ))
                      }
                    </tbody>
                  </table>
                </div>
                {pages > 1 && (
                  <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:5, marginTop:10 }}>
                    <button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1} style={{ padding:"5px 10px", border:"1px solid #e5e7eb", borderRadius:6, background:page===1?"#f9fafb":"white", cursor:page===1?"not-allowed":"pointer", fontSize:11, color:page===1?"#9ca3af":"#374151" }}>← Prev</button>
                    {Array.from({length:Math.min(pages,5)},(_,i)=>i+1).map(pg=>(
                      <button key={pg} onClick={()=>setPage(pg)} style={{ padding:"5px 9px", border:`1px solid ${page===pg?"#16a34a":"#e5e7eb"}`, borderRadius:6, background:page===pg?"#dcfce7":"white", cursor:"pointer", fontSize:11, fontWeight:page===pg?700:400, color:page===pg?"#166534":"#374151" }}>{pg}</button>
                    ))}
                    <button onClick={()=>setPage(p=>Math.min(pages,p+1))} disabled={page>=pages} style={{ padding:"5px 10px", border:"1px solid #e5e7eb", borderRadius:6, background:page>=pages?"#f9fafb":"white", cursor:page>=pages?"not-allowed":"pointer", fontSize:11, color:page>=pages?"#9ca3af":"#374151" }}>Next →</button>
                  </div>
                )}
                <ExportBar onExport={handleExport} />
              </div>
            </div>
          )}

          {/* Batch Report */}
          {rt === "batch" && (
            <div>
              <div style={{ ...CARD, marginBottom:10 }}>
                <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                  <label style={{ fontSize:12, fontWeight:600, color:"#374151" }}>Select Batch:</label>
                  <select value={selB} onChange={e=>setSelB(e.target.value)} style={{ ...SEL, minWidth:220 }}>
                    {batches.slice(0,30).map(b=><option key={b.batchNo} value={b.batchNo}>{b.batchNo} · {shortFeed(b.feedType)} · {b.date}</option>)}
                  </select>
                </div>
              </div>
              {batchDetail && (
                <div style={CARD}>
                  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12, paddingBottom:10, borderBottom:"1px solid #f3f4f6", flexWrap:"wrap", gap:6 }}>
                    <div>
                      <div style={{ fontSize:14, fontWeight:800, color:"#111827" }}>Batch Quality Report</div>
                      <div style={{ fontSize:10, color:"#9ca3af" }}>Generated {new Date().toLocaleDateString()}</div>
                    </div>
                    <Badge pass={batchDetail.isPass} />
                  </div>
                  <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))", gap:"8px 16px", marginBottom:14 }}>
                    {[["Batch No.",batchDetail.batchNo],["Date",batchDetail.date],["Feed Type",batchDetail.feedType],["Plant",batchDetail.plant],["Quantity",`${batchDetail.qty} kg`],["Submitted By",batchDetail.submittedBy]].map(([l,v])=>(
                      <div key={l}><div style={{ fontSize:10, color:"#9ca3af", fontWeight:600, marginBottom:2 }}>{l}</div><div style={{ fontSize:12, fontWeight:600, color:"#111827" }}>{v}</div></div>
                    ))}
                  </div>
                  <div style={{ overflowX:"auto", marginBottom:10 }}>
                    <table style={{ width:"100%", borderCollapse:"collapse" }}>
                      <thead><tr>{["Parameter","Unit","Min","Max","Actual","Status"].map(h=><th key={h} style={TH}>{h}</th>)}</tr></thead>
                      <tbody>
                        {INIT_PARAMS.map((p,i) => {
                          const r = batchDetail.results.find(r=>r.paramId===p.id);
                          const t = BASE_TARGETS[batchDetail.feedType]?.[p.id];
                          return (
                            <tr key={p.id} style={{ background:!r?.isPass?"#fff7f7":i%2===0?"white":"#fafafa" }}>
                              <td style={{ ...TD, fontWeight:600, color:"#111827" }}>{p.name}</td>
                              <td style={TD}>{p.unit}</td>
                              <td style={TD}>{t?.min}</td>
                              <td style={TD}>{t?.max}</td>
                              <td style={{ ...TD, fontWeight:700, color:r?.isPass?"#15803d":"#dc2626" }}>{r?.value}</td>
                              <td style={TD}><Badge pass={r?.isPass} /></td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <ExportBar onExport={handleExport} />
                </div>
              )}
            </div>
          )}

          {/* Plant Performance */}
          {rt === "plant" && (
            <div>
              <div style={{ ...CARD, marginBottom:10 }}>
                <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                  <select value={ff}   onChange={e=>setFf(e.target.value)}   style={SEL}><option value="All Types">🌾 All Types</option>{FEED_NAMES.map(f=><option key={f} value={f}>{f}</option>)}</select>
                  <select value={days} onChange={e=>setDays(e.target.value)} style={SEL}><option value="7">Last 7 Days</option><option value="30">Last 30 Days</option><option value="90">Last 90 Days</option><option value="365">This Year</option></select>
                </div>
              </div>
              <div style={CARD}>
                <div style={{ fontSize:12, fontWeight:700, color:"#111827", marginBottom:10 }}>Plant Performance Overview</div>
                <div style={{ overflowX:"auto" }}>
                  <table style={{ width:"100%", borderCollapse:"collapse" }}>
                    <thead><tr>{["Plant","Batches","✅ Passed","❌ Failed","Pass Rate","Top Failing Param"].map(h=><th key={h} style={TH}>{h}</th>)}</tr></thead>
                    <tbody>
                      {plantRows.map((r,i) => (
                        <tr key={r.name} style={{ borderBottom:"1px solid #f3f4f6", background:i%2===0?"white":"#fafafa" }}>
                          <td style={{ ...TD, fontWeight:600, color:"#111827", whiteSpace:"nowrap" }}>🏭 {r.pl}</td>
                          <td style={TD}>{r.total}</td>
                          <td style={TD}><span style={{ color:"#15803d", fontWeight:700 }}>{r.pass}</span></td>
                          <td style={TD}><span style={{ color:r.fail>0?"#dc2626":"#15803d", fontWeight:700 }}>{r.fail}</span></td>
                          <td style={{ ...TD, minWidth:110 }}><PassBar rate={r.rate} /></td>
                          <td style={TD}>{r.topFail?.fr>0 ? <span style={{ background:"#fef2f2", color:"#dc2626", padding:"2px 7px", borderRadius:5, fontSize:10, fontWeight:600 }}>{r.topFail.name} ({r.topFail.fr}%)</span> : <span style={{ color:"#9ca3af", fontSize:11 }}>None</span>}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <ExportBar onExport={handleExport} />
              </div>
            </div>
          )}

          {/* Feed Type Report */}
          {rt === "feedtype" && (
            <div>
              <div style={{ ...CARD, marginBottom:10 }}>
                <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                  <select value={ftSel} onChange={e=>setFtSel(e.target.value)} style={{ ...SEL, fontWeight:600 }}>{FEED_NAMES.map(f=><option key={f} value={f}>{f}</option>)}</select>
                  <select value={pf}    onChange={e=>setPf(e.target.value)}    style={SEL}><option value="All Plants">🏭 All Plants</option>{PLANT_NAMES.map(p=><option key={p} value={p}>{p}</option>)}</select>
                  <select value={days}  onChange={e=>setDays(e.target.value)}  style={SEL}><option value="7">Last 7 Days</option><option value="30">Last 30 Days</option><option value="90">Last 90 Days</option><option value="365">This Year</option></select>
                </div>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(110px,1fr))", gap:8, marginBottom:10 }}>
                <MiniKpi v={ftData.tot}  l="Total"     ic="📦" c="#3b82f6" />
                <MiniKpi v={ftData.pas}  l="Passed"    ic="✅" c="#16a34a" />
                <MiniKpi v={ftData.tot-ftData.pas} l="Failed" ic="❌" c="#dc2626" />
                <MiniKpi v={`${ftData.tot>0?Math.round(ftData.pas/ftData.tot*100):0}%`} l="Pass Rate" ic="📊" c="#7c3aed" />
              </div>
              <div style={{ ...CARD, marginBottom:10 }}>
                <div style={{ fontSize:12, fontWeight:700, color:"#111827", marginBottom:10 }}>Per-Plant Breakdown — {ftSel}</div>
                <div style={{ overflowX:"auto" }}>
                  <table style={{ width:"100%", borderCollapse:"collapse" }}>
                    <thead><tr>{["Plant","Batches","Passed","Failed","Pass Rate"].map(h=><th key={h} style={TH}>{h}</th>)}</tr></thead>
                    <tbody>
                      {ftData.byPl.map((p,i) => (
                        <tr key={p.name} style={{ borderBottom:"1px solid #f3f4f6", background:i%2===0?"white":"#fafafa" }}>
                          <td style={{ ...TD, fontWeight:600, color:"#111827" }}>🏭 {p.pl}</td>
                          <td style={TD}>{p.total}</td>
                          <td style={TD}><span style={{ color:"#15803d", fontWeight:700 }}>{p.pass}</span></td>
                          <td style={TD}><span style={{ color:p.fail>0?"#dc2626":"#15803d", fontWeight:700 }}>{p.fail}</span></td>
                          <td style={{ ...TD, minWidth:110 }}><PassBar rate={p.rate} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div style={CARD}>
                <div style={{ fontSize:12, fontWeight:700, color:"#111827", marginBottom:10 }}>Parameter Analysis — {ftSel}</div>
                <div style={{ overflowX:"auto" }}>
                  <table style={{ width:"100%", borderCollapse:"collapse" }}>
                    <thead><tr>{["Parameter","Unit","Target","Avg","Fail Rate","Action"].map(h=><th key={h} style={TH}>{h}</th>)}</tr></thead>
                    <tbody>
                      {ftData.pStats.map((p,i) => (
                        <tr key={p.name} style={{ borderBottom:"1px solid #f3f4f6", background:p.fr>20?"#fff7f7":i%2===0?"white":"#fafafa" }}>
                          <td style={{ ...TD, fontWeight:600, color:"#111827" }}>{p.name}</td>
                          <td style={TD}>{p.unit}</td>
                          <td style={TD}><span style={{ background:"#f0fdf4", color:"#166534", padding:"2px 7px", borderRadius:5, fontSize:10, fontWeight:600 }}>{p.min}–{p.max}</span></td>
                          <td style={{ ...TD, fontWeight:600 }}>{p.avg}</td>
                          <td style={TD}><span style={{ background:p.fr===0?"#dcfce7":p.fr<20?"#fffbeb":"#fee2e2", color:p.fr===0?"#15803d":p.fr<20?"#d97706":"#dc2626", padding:"2px 8px", borderRadius:20, fontSize:10, fontWeight:700 }}>{p.fr}%</span></td>
                          <td style={TD}>
                            {p.fr===0   && <span style={{ color:"#15803d", fontSize:10, fontWeight:600 }}>✅ On Target</span>}
                            {p.fr>0&&p.fr<20 && <span style={{ color:"#d97706", fontSize:10, fontWeight:600 }}>⚠️ Monitor</span>}
                            {p.fr>=20   && <span style={{ color:"#dc2626", fontSize:10, fontWeight:600 }}>🔴 Review</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <ExportBar onExport={handleExport} />
              </div>
            </div>
          )}
        </div>
      </div>
      <AppToast msg={toast} />
    </div>
  );
}

/* ═══ ADMIN ═══ */
const ADMIN_SECS = [
  { id:"users",   ic:"👥", label:"Users" },
  { id:"feeds",   ic:"🌾", label:"Feed Types" },
  { id:"params",  ic:"🔬", label:"Parameters" },
  { id:"targets", ic:"🎯", label:"Target Values" },
  { id:"plants",  ic:"🏭", label:"Plants" },
];

function AdminScreen({ user, users, setUsers, feeds, setFeeds, params, setParams, plants, setPlants, targets, setTargets, onNav }) {
  const [sec,    setSec]    = useState("users");
  const [toast,  setToast]  = useState("");
  const [modal,  setModal]  = useState(null);
  const [form,   setForm]   = useState({});
  const [ferrs,  setFerrs]  = useState({});
  const [conf,   setConf]   = useState(null);
  const [selFeed,setSelFeed]= useState(feeds[0]?.name||"");
  const [selPl,  setSelPl]  = useState(plants[0]?.name||"");
  const [localT, setLocalT] = useState(null);
  const [tSaved, setTSaved] = useState(false);
  const [uSearch,setUS]     = useState("");
  const [uRole,  setUR]     = useState("All");

  const showToast = msg => { setToast(msg); setTimeout(()=>setToast(""),3000); };
  const openM = (type, data={}) => { setForm(data); setFerrs({}); setModal(type); };
  const closeM = () => setModal(null);
  const sf = k => v => setForm(f => ({ ...f, [k]:v }));

  const uList = users.filter(u => {
    if (uRole!=="All" && u.role!==uRole) return false;
    const q = uSearch.toLowerCase();
    return !q || u.name.toLowerCase().includes(q) || u.username.toLowerCase().includes(q);
  });

  const saveUser = () => {
    const e = {};
    if (!form.name?.trim())     e.name     = "Required";
    if (!form.username?.trim()) e.username = "Required";
    if (!form.role)             e.role     = "Required";
    if (form.role==="lab_worker" && !form.plant) e.plant = "Required";
    if (modal==="addUser" && (!form.password || form.password.length<6)) e.password = "Min 6 chars";
    if (users.find(u=>u.username===form.username && u.id!==form.id)) e.username = "Already taken";
    if (Object.keys(e).length) { setFerrs(e); return; }
    if (modal==="addUser") { setUsers(p=>[...p,{...form,id:nextId(users),isActive:true}]); showToast("✅ User created!"); }
    else                   { setUsers(p=>p.map(u=>u.id===form.id?{...u,...form}:u));       showToast("✅ User updated!"); }
    closeM();
  };

  const savePw = () => {
    if (!form.password || form.password.length<6) { setFerrs({password:"Min 6 chars"}); return; }
    showToast(`✅ Password reset for ${form.who}!`); closeM();
  };

  const toggleUser = u => { setUsers(p=>p.map(x=>x.id===u.id?{...x,isActive:!x.isActive}:x)); showToast(`✅ User ${u.isActive?"deactivated":"activated"}!`); };
  const delUser    = () => { setUsers(p=>p.filter(u=>u.id!==conf.id)); showToast("✅ User deleted!"); setConf(null); };

  const saveFeed = () => {
    if (!form.name?.trim()) { setFerrs({name:"Required"}); return; }
    if (modal==="addFeed") {
      setFeeds(p=>[...p,{...form,id:nextId(feeds),isActive:true}]);
      const nt={};plants.forEach(pl=>{nt[pl.name]=JSON.parse(JSON.stringify(BASE_TARGETS["Broiler Starter"]));});
      setTargets(t=>({...t,[form.name]:nt}));
      showToast("✅ Feed type added!");
    } else { setFeeds(p=>p.map(f=>f.id===form.id?{...f,...form}:f)); showToast("✅ Updated!"); }
    closeM();
  };
  const toggleFeed = f => { setFeeds(p=>p.map(x=>x.id===f.id?{...x,isActive:!x.isActive}:x)); showToast(`✅ "${f.name}" ${f.isActive?"deactivated":"activated"}!`); };
  const delFeed    = () => { setFeeds(p=>p.filter(f=>f.id!==conf.id)); setTargets(t=>{const n={...t};delete n[conf.name];return n;}); showToast("✅ Feed deleted!"); setConf(null); };

  const saveParam = () => {
    if (!form.name?.trim()) { setFerrs({name:"Required"}); return; }
    if (modal==="addParam") { setParams(p=>[...p,{...form,id:nextId(params),isActive:true}]); showToast("✅ Parameter added!"); }
    else                    { setParams(p=>p.map(x=>x.id===form.id?{...x,...form}:x));        showToast("✅ Updated!"); }
    closeM();
  };
  const toggleParam = p => { setParams(prev=>prev.map(x=>x.id===p.id?{...x,isActive:!x.isActive}:x)); showToast(`✅ "${p.name}" ${p.isActive?"deactivated":"activated"}!`); };
  const delParam    = () => { setParams(p=>p.filter(x=>x.id!==conf.id)); showToast("✅ Deleted!"); setConf(null); };

  const loadTargets = () => {
    const t = targets[selFeed]?.[selPl] || {};
    const copy = {};
    params.filter(p=>p.isActive).forEach(p => { copy[p.id] = { min:t[p.id]?.min??"", max:t[p.id]?.max??"" }; });
    setLocalT(copy); setTSaved(false);
  };
  const saveTargets = () => {
    setTargets(prev => {
      const n = JSON.parse(JSON.stringify(prev));
      if (!n[selFeed]) n[selFeed]={};
      if (!n[selFeed][selPl]) n[selFeed][selPl]={};
      Object.entries(localT).forEach(([id,{min,max}]) => { n[selFeed][selPl][Number(id)]={min:Number(min),max:Number(max)}; });
      return n;
    });
    setTSaved(true); showToast(`✅ Targets saved for ${selFeed} @ ${shortPlant(selPl)}!`);
  };

  const savePlant = () => {
    if (!form.name?.trim()||!form.location?.trim()) { setFerrs({name:!form.name?.trim()?"Required":undefined,location:!form.location?.trim()?"Required":undefined}); return; }
    if (modal==="addPlant") { setPlants(p=>[...p,{...form,id:nextId(plants),isActive:true}]); showToast("✅ Plant added!"); }
    else                    { setPlants(p=>p.map(x=>x.id===form.id?{...x,...form}:x));         showToast("✅ Updated!"); }
    closeM();
  };
  const togglePlant = p => { setPlants(prev=>prev.map(x=>x.id===p.id?{...x,isActive:!x.isActive}:x)); showToast(`✅ "${p.name}" ${p.isActive?"deactivated":"activated"}!`); };

  const ROW = ({ bg, children }) => <tr style={{ background:bg }}>{children}</tr>;

  return (
    <div style={{ minHeight:"100vh", background:"#f3f4f6", fontFamily:"system-ui,sans-serif" }}>
      <Navbar user={user} page="admin" onNav={onNav} onLogout={()=>onNav("__logout__")} />
      <div style={{ display:"flex", minHeight:"calc(100vh - 52px)" }}>
        {/* Sidebar */}
        <div style={{ width:170, background:"white", borderRight:"1px solid #e5e7eb", padding:"12px 8px", flexShrink:0 }}>
          <div style={{ fontSize:10, fontWeight:700, color:"#9ca3af", textTransform:"uppercase", letterSpacing:0.5, marginBottom:8, paddingLeft:4 }}>Admin Sections</div>
          {ADMIN_SECS.map(s => (
            <button key={s.id} onClick={()=>setSec(s.id)} style={{ width:"100%", padding:"9px 10px", border:`1.5px solid ${sec===s.id?"#86efac":"transparent"}`, borderRadius:8, cursor:"pointer", background:sec===s.id?"#f0fdf4":"transparent", textAlign:"left", marginBottom:3, display:"block", fontSize:12, fontWeight:700, color:sec===s.id?"#166534":"#374151" }}>
              {s.ic} {s.label}
            </button>
          ))}
          <div style={{ marginTop:16, padding:"10px", background:"#f9fafb", borderRadius:8 }}>
            {[["👥","Users",users.length],["🌾","Feeds",feeds.length],["🔬","Params",params.length],["🏭","Plants",plants.length]].map(([ic,l,v])=>(
              <div key={l} style={{ display:"flex", justifyContent:"space-between", fontSize:10, color:"#6b7280", marginBottom:3 }}>
                <span>{ic} {l}</span><strong style={{ color:"#111827" }}>{v}</strong>
              </div>
            ))}
          </div>
        </div>
        {/* Content */}
        <div style={{ flex:1, padding:"14px", overflowY:"auto", maxHeight:"calc(100vh - 52px)" }}>

          {/* USERS */}
          {sec==="users" && (
            <div>
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12, flexWrap:"wrap", gap:8 }}>
                <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
                  <input value={uSearch} onChange={e=>setUS(e.target.value)} placeholder="🔍 Search…" style={{ ...SEL, minWidth:160 }} />
                  <select value={uRole} onChange={e=>setUR(e.target.value)} style={SEL}>
                    <option value="All">All Roles</option><option value="admin">⚙️ Admin</option><option value="official">👔 Official</option><option value="lab_worker">🧪 Lab Worker</option>
                  </select>
                </div>
                <button onClick={()=>openM("addUser",{name:"",username:"",role:"lab_worker",plant:"",password:""})} style={{ padding:"7px 14px", background:"#16a34a", color:"white", border:"none", borderRadius:7, fontWeight:700, fontSize:12, cursor:"pointer" }}>+ Add User</button>
              </div>
              <DataTable headers={["#","Name","Username","Role","Plant","Status","Actions"]}>
                {uList.length===0
                  ? <tr><td colSpan={7} style={{ ...TD, textAlign:"center", color:"#9ca3af", padding:24 }}>No users found</td></tr>
                  : uList.map((u,i) => {
                      const m = ROLE_META[u.role];
                      return (
                        <tr key={u.id} style={{ background:i%2===0?"white":"#fafafa", opacity:u.isActive?1:0.65 }}>
                          <td style={{ ...TD, color:"#9ca3af" }}>{i+1}</td>
                          <td style={{ ...TD, fontWeight:600, color:"#111827" }}>{u.name}</td>
                          <td style={{ ...TD, fontFamily:"monospace", fontSize:11, color:"#6b7280" }}>{u.username}</td>
                          <td style={TD}><span style={{ background:m?.bg, color:m?.c, padding:"2px 7px", borderRadius:20, fontSize:10, fontWeight:600 }}>{m?.ic} {m?.lbl}</span></td>
                          <td style={{ ...TD, fontSize:11, color:"#6b7280" }}>{u.plant ? shortPlant(u.plant) : "–"}</td>
                          <td style={TD}><StatusBadge on={u.isActive} /></td>
                          <td style={TD}>
                            <div style={{ display:"flex", gap:3 }}>
                              <ABtn onClick={()=>openM("editUser",{...u,password:""})} title="Edit" bg="#eff6ff" color="#1d4ed8">✏️</ABtn>
                              <ABtn onClick={()=>openM("resetPw",{id:u.id,who:u.name,password:""})} title="Reset PW" bg="#fffbeb" color="#d97706">🔑</ABtn>
                              <ABtn onClick={()=>toggleUser(u)} title={u.isActive?"Deactivate":"Activate"} bg={u.isActive?"#fff7f7":"#f0fdf4"} color={u.isActive?"#dc2626":"#16a34a"}>{u.isActive?"🚫":"✅"}</ABtn>
                              {u.role!=="admin" && <ABtn onClick={()=>setConf({...u,_t:"user"})} title="Delete" bg="#fff7f7" color="#dc2626">🗑️</ABtn>}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                }
              </DataTable>
            </div>
          )}

          {/* FEEDS */}
          {sec==="feeds" && (
            <div>
              <SectionHdr title="Feed Types" btnLabel="Add Feed Type" onBtn={()=>openM("addFeed",{name:"",description:""})} />
              <DataTable headers={["#","Feed Type","Description","Status","Actions"]}>
                {feeds.map((f,i) => (
                  <tr key={f.id} style={{ background:i%2===0?"white":"#fafafa", opacity:f.isActive?1:0.65 }}>
                    <td style={{ ...TD, color:"#9ca3af" }}>{i+1}</td>
                    <td style={{ ...TD, fontWeight:700, color:"#111827" }}>🌾 {f.name}</td>
                    <td style={{ ...TD, color:"#6b7280" }}>{f.description||"–"}</td>
                    <td style={TD}><StatusBadge on={f.isActive} /></td>
                    <td style={TD}><div style={{ display:"flex", gap:3 }}>
                      <ABtn onClick={()=>openM("editFeed",{...f})} bg="#eff6ff" color="#1d4ed8">✏️</ABtn>
                      <ABtn onClick={()=>toggleFeed(f)} bg={f.isActive?"#fff7f7":"#f0fdf4"} color={f.isActive?"#dc2626":"#16a34a"}>{f.isActive?"🚫":"✅"}</ABtn>
                      <ABtn onClick={()=>setConf({...f,_t:"feed"})} bg="#fff7f7" color="#dc2626">🗑️</ABtn>
                    </div></td>
                  </tr>
                ))}
              </DataTable>
            </div>
          )}

          {/* PARAMS */}
          {sec==="params" && (
            <div>
              <SectionHdr title="Quality Parameters" btnLabel="Add Parameter" onBtn={()=>openM("addParam",{name:"",unit:"%"})} />
              <DataTable headers={["#","Parameter","Unit","Status","Actions"]}>
                {params.map((p,i) => (
                  <tr key={p.id} style={{ background:i%2===0?"white":"#fafafa", opacity:p.isActive?1:0.65 }}>
                    <td style={{ ...TD, color:"#9ca3af" }}>{i+1}</td>
                    <td style={{ ...TD, fontWeight:600, color:"#111827" }}>🔬 {p.name}</td>
                    <td style={TD}><span style={{ background:"#f0fdf4", color:"#166534", padding:"2px 8px", borderRadius:6, fontSize:11, fontWeight:600 }}>{p.unit}</span></td>
                    <td style={TD}><StatusBadge on={p.isActive} /></td>
                    <td style={TD}><div style={{ display:"flex", gap:3 }}>
                      <ABtn onClick={()=>openM("editParam",{...p})} bg="#eff6ff" color="#1d4ed8">✏️</ABtn>
                      <ABtn onClick={()=>toggleParam(p)} bg={p.isActive?"#fff7f7":"#f0fdf4"} color={p.isActive?"#dc2626":"#16a34a"}>{p.isActive?"🚫":"✅"}</ABtn>
                      <ABtn onClick={()=>setConf({...p,_t:"param"})} bg="#fff7f7" color="#dc2626">🗑️</ABtn>
                    </div></td>
                  </tr>
                ))}
              </DataTable>
            </div>
          )}

          {/* TARGETS */}
          {sec==="targets" && (
            <div>
              <div style={{ fontSize:13, fontWeight:700, color:"#111827", marginBottom:12 }}>Target Values</div>
              <div style={{ ...CARD, marginBottom:10 }}>
                <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                  <div>
                    <div style={{ fontSize:10, fontWeight:700, color:"#6b7280", marginBottom:4, textTransform:"uppercase" }}>Feed Type</div>
                    <select value={selFeed} onChange={e=>{setSelFeed(e.target.value);setLocalT(null);}} style={{ ...SEL, minWidth:150 }}>
                      {feeds.filter(f=>f.isActive).map(f=><option key={f.id} value={f.name}>{f.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <div style={{ fontSize:10, fontWeight:700, color:"#6b7280", marginBottom:4, textTransform:"uppercase" }}>Plant</div>
                    <select value={selPl} onChange={e=>{setSelPl(e.target.value);setLocalT(null);}} style={{ ...SEL, minWidth:160 }}>
                      {plants.filter(p=>p.isActive).map(p=><option key={p.id} value={p.name}>{p.name}</option>)}
                    </select>
                  </div>
                  <div style={{ alignSelf:"flex-end" }}>
                    <button onClick={loadTargets} style={{ padding:"8px 14px", background:"#3b82f6", color:"white", border:"none", borderRadius:8, fontWeight:700, fontSize:12, cursor:"pointer" }}>Load Targets →</button>
                  </div>
                </div>
              </div>
              {!localT
                ? <div style={{ ...CARD, textAlign:"center", padding:"36px 0", color:"#9ca3af" }}><div style={{ fontSize:36, marginBottom:8 }}>🎯</div><p style={{ fontSize:12 }}>Select Feed Type and Plant, then click Load Targets.</p></div>
                : <div style={CARD}>
                    <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12, flexWrap:"wrap", gap:6 }}>
                      <div style={{ fontSize:12, fontWeight:700, color:"#111827" }}>🎯 {selFeed} @ {shortPlant(selPl)}</div>
                      {tSaved && <span style={{ background:"#dcfce7", color:"#15803d", padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:700 }}>✅ Saved</span>}
                    </div>
                    <div style={{ overflowX:"auto" }}>
                      <table style={{ width:"100%", borderCollapse:"collapse" }}>
                        <thead><tr>{["#","Parameter","Unit","Min Value","Max Value"].map(h=><th key={h} style={TH}>{h}</th>)}</tr></thead>
                        <tbody>
                          {params.filter(p=>p.isActive).map((p,i)=>(
                            <tr key={p.id} style={{ background:i%2===0?"white":"#fafafa", borderBottom:"1px solid #f3f4f6" }}>
                              <td style={{ ...TD, color:"#9ca3af", width:32 }}>{i+1}</td>
                              <td style={{ ...TD, fontWeight:600, color:"#111827" }}>{p.name}</td>
                              <td style={TD}><span style={{ background:"#f0fdf4", color:"#166634", padding:"2px 7px", borderRadius:5, fontSize:11, fontWeight:600 }}>{p.unit}</span></td>
                              <td style={{ ...TD, width:130 }}><input type="number" step="any" value={localT[p.id]?.min??""} onChange={e=>setLocalT(lv=>({...lv,[p.id]:{...lv[p.id],min:e.target.value}}))} style={{ ...INP, padding:"6px 9px", fontSize:12, width:100 }} /></td>
                              <td style={{ ...TD, width:130 }}><input type="number" step="any" value={localT[p.id]?.max??""} onChange={e=>setLocalT(lv=>({...lv,[p.id]:{...lv[p.id],max:e.target.value}}))} style={{ ...INP, padding:"6px 9px", fontSize:12, width:100 }} /></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div style={{ display:"flex", justifyContent:"flex-end", marginTop:12, paddingTop:10, borderTop:"1px solid #f3f4f6" }}>
                      <button onClick={saveTargets} style={{ padding:"9px 20px", background:"#16a34a", color:"white", border:"none", borderRadius:8, fontWeight:700, fontSize:12, cursor:"pointer" }}>💾 Save Target Values</button>
                    </div>
                  </div>
              }
            </div>
          )}

          {/* PLANTS */}
          {sec==="plants" && (
            <div>
              <SectionHdr title="Plant Locations" btnLabel="Add Plant" onBtn={()=>openM("addPlant",{name:"",location:""})} />
              <DataTable headers={["#","Plant Name","Location","Status","Actions"]}>
                {plants.map((p,i)=>(
                  <tr key={p.id} style={{ background:i%2===0?"white":"#fafafa", opacity:p.isActive?1:0.65 }}>
                    <td style={{ ...TD, color:"#9ca3af" }}>{i+1}</td>
                    <td style={{ ...TD, fontWeight:700, color:"#111827" }}>🏭 {p.name}</td>
                    <td style={{ ...TD, color:"#6b7280" }}>📍 {p.location}</td>
                    <td style={TD}><StatusBadge on={p.isActive} /></td>
                    <td style={TD}><div style={{ display:"flex", gap:3 }}>
                      <ABtn onClick={()=>openM("editPlant",{...p})} bg="#eff6ff" color="#1d4ed8">✏️</ABtn>
                      <ABtn onClick={()=>togglePlant(p)} bg={p.isActive?"#fff7f7":"#f0fdf4"} color={p.isActive?"#dc2626":"#16a34a"}>{p.isActive?"🚫":"✅"}</ABtn>
                    </div></td>
                  </tr>
                ))}
              </DataTable>
            </div>
          )}
        </div>
      </div>

      {/* ── Modals ── */}
      {(modal==="addUser"||modal==="editUser") && (
        <AppModal title={modal==="addUser"?"➕ Add User":"✏️ Edit User"} onClose={closeM}>
          <FF label="Full Name"  error={ferrs.name}>    <input value={form.name||""}     onChange={e=>sf("name")(e.target.value)}     placeholder="Full name"  style={INP}/></FF>
          <FF label="Username"   error={ferrs.username}><input value={form.username||""} onChange={e=>sf("username")(e.target.value)} placeholder="Username"   style={INP}/></FF>
          <FF label="Role" error={ferrs.role}>
            <select value={form.role||""} onChange={e=>setForm(f=>({...f,role:e.target.value,plant:""}))} style={{ ...INP, cursor:"pointer" }}>
              <option value="">Select…</option><option value="admin">⚙️ Admin</option><option value="official">👔 Official</option><option value="lab_worker">🧪 Lab Worker</option>
            </select>
          </FF>
          {form.role==="lab_worker" && (
            <FF label="Assigned Plant" error={ferrs.plant}>
              <select value={form.plant||""} onChange={e=>sf("plant")(e.target.value)} style={{ ...INP, cursor:"pointer" }}>
                <option value="">Select plant…</option>
                {plants.filter(p=>p.isActive).map(p=><option key={p.id} value={p.name}>{p.name}</option>)}
              </select>
            </FF>
          )}
          {modal==="addUser" && (
            <FF label="Temporary Password" error={ferrs.password}>
              <input type="password" value={form.password||""} onChange={e=>sf("password")(e.target.value)} placeholder="Min 6 chars" style={INP}/>
              <p style={{ fontSize:10, color:"#9ca3af", marginTop:2 }}>User will change this on first login.</p>
            </FF>
          )}
          <ModalBtns onCancel={closeM} onSave={saveUser} saveLabel={modal==="addUser"?"Create User →":"Save Changes"} />
        </AppModal>
      )}
      {modal==="resetPw" && (
        <AppModal title="🔑 Reset Password" onClose={closeM}>
          <p style={{ fontSize:13, color:"#6b7280", marginBottom:14, lineHeight:1.7 }}>Set a new temporary password for <strong>{form.who}</strong>.</p>
          <FF label="New Password" error={ferrs.password}><input type="password" value={form.password||""} onChange={e=>sf("password")(e.target.value)} placeholder="Min 6 chars" style={INP}/></FF>
          <div style={{ display:"flex", gap:8, marginTop:14 }}>
            <button onClick={closeM} style={{ flex:1, padding:10, border:"1.5px solid #e5e7eb", borderRadius:7, fontWeight:600, fontSize:13, cursor:"pointer", background:"white" }}>Cancel</button>
            <button onClick={savePw} style={{ flex:2, padding:10, background:"#d97706", color:"white", border:"none", borderRadius:7, fontWeight:700, fontSize:13, cursor:"pointer" }}>Reset Password 🔑</button>
          </div>
        </AppModal>
      )}
      {(modal==="addFeed"||modal==="editFeed") && (
        <AppModal title={modal==="addFeed"?"➕ Add Feed Type":"✏️ Edit Feed Type"} onClose={closeM}>
          <FF label="Feed Type Name" error={ferrs.name}><input value={form.name||""} onChange={e=>sf("name")(e.target.value)} placeholder="e.g. Layer Mash" style={INP}/></FF>
          <FF label="Description" optional><textarea value={form.description||""} onChange={e=>sf("description")(e.target.value)} rows={2} placeholder="Brief description" style={{ ...INP, resize:"vertical" }}/></FF>
          <ModalBtns onCancel={closeM} onSave={saveFeed} saveLabel={modal==="addFeed"?"Add Feed →":"Save"} />
        </AppModal>
      )}
      {(modal==="addParam"||modal==="editParam") && (
        <AppModal title={modal==="addParam"?"➕ Add Parameter":"✏️ Edit Parameter"} onClose={closeM}>
          <FF label="Parameter Name" error={ferrs.name}><input value={form.name||""} onChange={e=>sf("name")(e.target.value)} placeholder="e.g. Lysine" style={INP}/></FF>
          <FF label="Unit">
            <select value={form.unit||"%"} onChange={e=>sf("unit")(e.target.value)} style={{ ...INP, cursor:"pointer" }}>
              {["%","Kcal/kg","g/kg","mg/kg","IU/kg","ppm"].map(u=><option key={u} value={u}>{u}</option>)}
            </select>
          </FF>
          <ModalBtns onCancel={closeM} onSave={saveParam} saveLabel={modal==="addParam"?"Add →":"Save"} />
        </AppModal>
      )}
      {(modal==="addPlant"||modal==="editPlant") && (
        <AppModal title={modal==="addPlant"?"➕ Add Plant":"✏️ Edit Plant"} onClose={closeM}>
          <FF label="Plant Name" error={ferrs.name}><input value={form.name||""} onChange={e=>sf("name")(e.target.value)} placeholder="e.g. Plant 6 – Comilla" style={INP}/></FF>
          <FF label="Location"   error={ferrs.location}><input value={form.location||""} onChange={e=>sf("location")(e.target.value)} placeholder="e.g. Comilla, Bangladesh" style={INP}/></FF>
          <ModalBtns onCancel={closeM} onSave={savePlant} saveLabel={modal==="addPlant"?"Add Plant →":"Save"} />
        </AppModal>
      )}
      {conf && (
        <ConfirmDlg
          msg={`Delete "${conf.name}"?`}
          detail="This action cannot be undone."
          onConfirm={conf._t==="user" ? delUser : conf._t==="feed" ? delFeed : delParam}
          onCancel={()=>setConf(null)}
        />
      )}
      <AppToast msg={toast} />
    </div>
  );
}

/* ═══ APP ═══ */
export default function App() {
  const [user,    setUser]    = useState(null);
  const [page,    setPage]    = useState("login");
  const [changePw,setChangePw]= useState(false);
  const [users,   setUsers]   = useState(INIT_USERS);
  const [feeds,   setFeeds]   = useState(INIT_FEEDS);
  const [params,  setParams]  = useState(INIT_PARAMS);
  const [plants,  setPlants]  = useState(INIT_PLANTS);
  const [targets, setTargets] = useState(buildTargets);
  const [batches, setBatches] = useState(generateBatches);

  const login = (username, password) => {
    const u = users.find(x => x.username===username && x.password===password && x.isActive);
    if (!u) return "Invalid username or password. Please contact your administrator.";
    setUser(u);
    if (u.mustChange) { setChangePw(true); return null; }
    setPage(u.role==="lab_worker" ? "dataEntry" : "dashboard");
    return null;
  };

  const navigate = p => {
    if (p==="__logout__") { setUser(null); setPage("login"); setChangePw(false); return; }
    if (p==="admin"     && user?.role!=="admin")      return;
    if ((p==="dashboard"||p==="reports") && user?.role==="lab_worker") return;
    setPage(p);
  };

  const addBatch    = batch => setBatches(prev => [batch, ...prev]);
  const finishChPw  = () => {
    setUsers(prev => prev.map(u => u.id===user.id ? { ...u, mustChange:false } : u));
    setChangePw(false);
    setPage(user.role==="lab_worker" ? "dataEntry" : "dashboard");
  };

  if (!user)    return <LoginScreen onLogin={login} />;
  if (changePw) return <ChangePwScreen user={user} onDone={finishChPw} />;

  const shared = { user, onNav:navigate };
  return (
    <>
      {page==="dataEntry" && <DataEntryScreen {...shared} feeds={feeds} params={params} targets={targets} onSubmit={addBatch} />}
      {page==="dashboard" && <DashboardScreen {...shared} batches={batches} />}
      {page==="reports"   && <ReportsScreen   {...shared} batches={batches} />}
      {page==="admin" && user.role==="admin" && (
        <AdminScreen {...shared}
          users={users}   setUsers={setUsers}
          feeds={feeds}   setFeeds={setFeeds}
          params={params} setParams={setParams}
          plants={plants} setPlants={setPlants}
          targets={targets} setTargets={setTargets}
        />
      )}
    </>
  );
}