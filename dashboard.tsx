import { useState, useMemo } from "react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from "recharts";

/* ─── Constants ─── */
const PLANTS     = ["Plant 1 – Dhaka","Plant 2 – Chittagong","Plant 3 – Sylhet","Plant 4 – Rajshahi","Plant 5 – Khulna"];
const FEED_TYPES = ["Broiler Starter","Broiler Grower","Broiler Finisher"];
const PARAMS     = [
  {id:1,name:"Moisture",          unit:"%"},
  {id:2,name:"Crude Protein",     unit:"%"},
  {id:3,name:"Crude Fat",         unit:"%"},
  {id:4,name:"Crude Fiber",       unit:"%"},
  {id:5,name:"Ash",               unit:"%"},
  {id:6,name:"Calcium (Ca)",      unit:"%"},
  {id:7,name:"Phosphorus (P)",    unit:"%"},
  {id:8,name:"Salt (NaCl)",       unit:"%"},
  {id:9,name:"Metab. Energy",     unit:"Kcal/kg"},
];
const TARGETS = {
  "Broiler Starter" :{ 1:{min:0,max:12},2:{min:21,max:23},3:{min:3,max:5}, 4:{min:0,max:5},5:{min:5,max:8},6:{min:0.9,max:1.1}, 7:{min:0.6,max:0.8}, 8:{min:0.3,max:0.5},9:{min:2900,max:3050}},
  "Broiler Grower"  :{ 1:{min:0,max:12},2:{min:19,max:21},3:{min:3,max:5}, 4:{min:0,max:5},5:{min:5,max:8},6:{min:0.85,max:1.0},7:{min:0.55,max:0.75},8:{min:0.3,max:0.5},9:{min:3000,max:3150}},
  "Broiler Finisher":{ 1:{min:0,max:12},2:{min:17,max:19},3:{min:4,max:6}, 4:{min:0,max:5},5:{min:5,max:8},6:{min:0.8,max:1.0}, 7:{min:0.5,max:0.7}, 8:{min:0.3,max:0.5},9:{min:3050,max:3200}},
};
const WORKERS = ["Ahmed Rahman","Rahim Uddin","Kamal Hassan","Nusrat Jahan","Rafiq Islam","Bashir Ahmed","Mina Begum"];

/* ─── Seeded mock data (stable per session) ─── */
const ALL_BATCHES = (() => {
  let s=54321;
  const rng=()=>{ s=(s*1664525+1013904223)%4294967296; return s/4294967296; };
  return Array.from({length:90},(_,i)=>{
    const dAgo=Math.floor(rng()*30);
    const d=new Date(); d.setDate(d.getDate()-dAgo);
    const ft  = FEED_TYPES[Math.floor(rng()*3)];
    const pl  = PLANTS[Math.floor(rng()*5)];
    const res = PARAMS.map(p=>{
      const t=TARGETS[ft][p.id];
      const ok=rng()>0.23;
      let v = ok
        ? t.min + rng()*(t.max-t.min)
        : rng()>0.5 ? t.max+rng()*(t.max-t.min)*0.25
                    : Math.max(0,t.min-rng()*(t.max-t.min)*0.25);
      v=Math.round(v*100)/100;
      return {paramId:p.id, value:v, isPass:v>=t.min&&v<=t.max};
    });
    return {
      id:i+1,
      batchNo:`BT-2025-${String(i+1).padStart(3,"0")}`,
      date:d.toISOString().split("T")[0],
      feedType:ft, plant:pl,
      qty:Math.floor(rng()*5000)+1000,
      isPass:res.every(x=>x.isPass),
      submittedBy:WORKERS[Math.floor(rng()*7)],
      submittedAt:d.toISOString(),
      results:res,
    };
  }).sort((a,b)=>b.submittedAt.localeCompare(a.submittedAt));
})();

/* ─── Shared styles ─── */
const CARD  = {background:"white",borderRadius:14,padding:"16px 18px",boxShadow:"0 1px 6px rgba(0,0,0,.07)"};
const SEL   = {padding:"7px 10px",border:"1.5px solid #e5e7eb",borderRadius:8,fontSize:12,color:"#374151",outline:"none",background:"white",cursor:"pointer"};
const short = (plant) => plant.split(" – ")[0];
const fshort= (ft)    => ft.replace("Broiler ","");

/* ─── Sub-components ─── */
function Navbar({ tab, setTab }) {
  return (
    <div style={{background:"white",borderBottom:"1px solid #e5e7eb",padding:"0 18px",display:"flex",alignItems:"center",justifyContent:"space-between",height:52,position:"sticky",top:0,zIndex:100,boxShadow:"0 1px 4px rgba(0,0,0,.05)"}}>
      <div style={{display:"flex",alignItems:"center",gap:14}}>
        <div style={{display:"flex",alignItems:"center",gap:7}}>
          <span style={{fontSize:20}}>🐔</span>
          <span style={{fontSize:14,fontWeight:800,color:"#166534",letterSpacing:-.3}}>FeedMill QMS</span>
        </div>
        <div style={{width:1,height:18,background:"#e5e7eb"}}/>
        {["Dashboard","Reports"].map(t=>(
          <button key={t} onClick={()=>setTab(t)}
            style={{padding:"4px 10px",border:"none",background:"none",cursor:"pointer",fontSize:12,fontWeight:700,
              color:tab===t?"#16a34a":"#9ca3af",
              borderBottom:`2px solid ${tab===t?"#16a34a":"transparent"}`,paddingBottom:3}}>
            {t}
          </button>
        ))}
      </div>
      <div style={{display:"flex",alignItems:"center",gap:8}}>
        <div style={{textAlign:"right"}}>
          <div style={{fontSize:12,fontWeight:700,color:"#111827"}}>Mr. Karim</div>
          <div style={{fontSize:10,color:"#6b7280"}}>👔 Official · All Plants</div>
        </div>
        <div style={{width:32,height:32,background:"#ede9fe",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:800,color:"#7c3aed"}}>K</div>
      </div>
    </div>
  );
}

function KPI({ label, value, sub, icon, color, bg }) {
  return (
    <div style={{...CARD, borderTop:`3px solid ${color}`, padding:"14px 16px"}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8}}>
        <span style={{fontSize:10,fontWeight:700,color:"#9ca3af",textTransform:"uppercase",letterSpacing:.5}}>{label}</span>
        <div style={{width:26,height:26,background:bg,borderRadius:7,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13}}>{icon}</div>
      </div>
      <div style={{fontSize:24,fontWeight:800,color:"#111827",letterSpacing:-.5}}>{value}</div>
      {sub&&<div style={{fontSize:10,color:"#9ca3af",marginTop:2}}>{sub}</div>}
    </div>
  );
}

function PassBar({ rate }) {
  const col = rate>=80?"#22c55e":rate>=60?"#f59e0b":"#ef4444";
  return (
    <div style={{display:"flex",alignItems:"center",gap:7}}>
      <div style={{flex:1,height:6,background:"#f3f4f6",borderRadius:3,overflow:"hidden",minWidth:50}}>
        <div style={{height:"100%",width:`${rate}%`,background:col,borderRadius:3}}/>
      </div>
      <span style={{fontSize:11,fontWeight:700,color:col,minWidth:32}}>{rate}%</span>
    </div>
  );
}

/* ─── Main Dashboard ─── */
export default function Dashboard() {
  const [tab,    setTab]    = useState("Dashboard");
  const [plantF, setPlantF] = useState("All Plants");
  const [feedF,  setFeedF]  = useState("All Types");
  const [days,   setDays]   = useState("30");
  const [barBy,  setBarBy]  = useState("plant");
  const [tFeed,  setTFeed]  = useState("Broiler Starter");
  const [tParam, setTParam] = useState(2);

  /* filters */
  const cutoff = useMemo(()=>{ const d=new Date(); d.setDate(d.getDate()-parseInt(days)); return d; },[days]);

  const filtered = useMemo(()=>ALL_BATCHES.filter(b=>{
    if(plantF!=="All Plants" && b.plant!==plantF) return false;
    if(feedF!=="All Types"   && b.feedType!==feedF) return false;
    return new Date(b.date)>=cutoff;
  }),[plantF,feedF,cutoff]);

  /* KPIs */
  const total    = filtered.length;
  const passed   = filtered.filter(b=>b.isPass).length;
  const failed   = total-passed;
  const passRate = total>0?Math.round(passed/total*100):0;
  const vol      = filtered.reduce((s,b)=>s+b.qty,0);

  /* Bar chart */
  const barData = useMemo(()=>{
    const grps = barBy==="plant" ? PLANTS : FEED_TYPES;
    return grps.map(g=>({
      name: barBy==="plant"?short(g):fshort(g),
      Pass: filtered.filter(b=>(barBy==="plant"?b.plant:b.feedType)===g &&  b.isPass).length,
      Fail: filtered.filter(b=>(barBy==="plant"?b.plant:b.feedType)===g && !b.isPass).length,
    }));
  },[filtered,barBy]);

  /* Trend chart */
  const selP   = PARAMS.find(p=>p.id===tParam);
  const selT   = TARGETS[tFeed]?.[tParam];
  const trendData = useMemo(()=>{
    return ALL_BATCHES
      .filter(b=>b.feedType===tFeed && (plantF==="All Plants"||b.plant===plantF) && new Date(b.date)>=cutoff)
      .map(b=>{ const r=b.results.find(r=>r.paramId===tParam); return{date:b.date.slice(5),value:r?.value}; })
      .sort((a,b)=>a.date.localeCompare(b.date));
  },[tFeed,tParam,plantF,cutoff]);

  /* Alerts */
  const alerts = useMemo(()=>filtered.filter(b=>!b.isPass).slice(0,7).map(b=>({
    ...b,
    failedParams: b.results.filter(r=>!r.isPass).map(r=>{
      const p=PARAMS.find(p=>p.id===r.paramId);
      const t=TARGETS[b.feedType][r.paramId];
      return{name:p.name,value:r.value,min:t.min,max:t.max,unit:p.unit};
    })
  })),[filtered]);

  /* Plant comparison (ignores plant filter so all 5 always show) */
  const plantComp = useMemo(()=>PLANTS.map(pl=>{
    const pb=ALL_BATCHES.filter(b=>b.plant===pl&&(feedF==="All Types"||b.feedType===feedF)&&new Date(b.date)>=cutoff);
    const ps=pb.filter(b=>b.isPass).length;
    const rt=pb.length>0?Math.round(ps/pb.length*100):0;
    return{name:short(pl),full:pl,total:pb.length,pass:ps,fail:pb.length-ps,rate:rt,vol:pb.reduce((s,b)=>s+b.qty,0)};
  }),[feedF,cutoff]);

  /* ── Reports placeholder ── */
  if(tab==="Reports") return (
    <div style={{minHeight:"100vh",background:"#f3f4f6",fontFamily:"system-ui,sans-serif"}}>
      <Navbar tab={tab} setTab={setTab}/>
      <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",height:"calc(100vh - 52px)",color:"#9ca3af",gap:10}}>
        <div style={{fontSize:48}}>📄</div>
        <div style={{fontSize:16,fontWeight:700,color:"#374151"}}>Reports Page</div>
        <div style={{fontSize:13}}>Coming next — Screen 4</div>
        <button onClick={()=>setTab("Dashboard")} style={{marginTop:8,padding:"8px 20px",background:"#16a34a",color:"white",border:"none",borderRadius:8,cursor:"pointer",fontWeight:700,fontSize:13}}>← Back to Dashboard</button>
      </div>
    </div>
  );

  /* ── Dashboard ── */
  return (
    <div style={{minHeight:"100vh",background:"#f3f4f6",fontFamily:"system-ui,sans-serif"}}>
      <Navbar tab={tab} setTab={setTab}/>

      {/* ── Filter Bar ── */}
      <div style={{background:"white",borderBottom:"1px solid #e5e7eb",padding:"9px 18px",display:"flex",alignItems:"center",gap:8,flexWrap:"wrap",position:"sticky",top:52,zIndex:99,boxShadow:"0 1px 3px rgba(0,0,0,.04)"}}>
        <select value={plantF} onChange={e=>setPlantF(e.target.value)} style={SEL}>
          <option value="All Plants">🏭 All Plants</option>
          {PLANTS.map(p=><option key={p} value={p}>{p}</option>)}
        </select>
        <select value={feedF} onChange={e=>setFeedF(e.target.value)} style={SEL}>
          <option value="All Types">🌾 All Feed Types</option>
          {FEED_TYPES.map(f=><option key={f} value={f}>{f}</option>)}
        </select>
        <select value={days} onChange={e=>setDays(e.target.value)} style={SEL}>
          <option value="7">📅 Last 7 Days</option>
          <option value="30">📅 Last 30 Days</option>
          <option value="90">📅 Last 90 Days</option>
          <option value="365">📅 This Year</option>
        </select>
        <div style={{marginLeft:"auto",fontSize:11,color:"#6b7280"}}>
          Showing <strong style={{color:"#111827"}}>{total}</strong> batches · {new Date().toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})}
        </div>
      </div>

      <div style={{maxWidth:1200,margin:"0 auto",padding:"16px 14px 40px"}}>

        {/* ── KPI Cards ── */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:10,marginBottom:16}}>
          <KPI label="Total Batches" value={total}         icon="📦" color="#3b82f6" bg="#eff6ff" sub={`Last ${days} days`}/>
          <KPI label="Passed"        value={passed}        icon="✅" color="#16a34a" bg="#f0fdf4"/>
          <KPI label="Failed"        value={failed}        icon="❌" color="#dc2626" bg="#fef2f2"/>
          <KPI label="Pass Rate"     value={`${passRate}%`} icon="📊" color="#7c3aed" bg="#f5f3ff" sub={`${passed}/${total} batches`}/>
          <KPI label="Total Volume"  value={`${(vol/1000).toFixed(1)}t`} icon="⚖️" color="#d97706" bg="#fffbeb" sub="Total produced"/>
        </div>

        {/* ── Charts Row ── */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(340px,1fr))",gap:14,marginBottom:14}}>

          {/* Bar Chart */}
          <div style={CARD}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12,flexWrap:"wrap",gap:6}}>
              <h3 style={{fontSize:13,fontWeight:700,color:"#111827",margin:0}}>📊 Pass / Fail Summary</h3>
              <div style={{display:"flex",gap:5}}>
                {[["plant","By Plant"],["feedType","By Feed Type"]].map(([k,lbl])=>(
                  <button key={k} onClick={()=>setBarBy(k)}
                    style={{padding:"3px 9px",border:`1.5px solid ${barBy===k?"#16a34a":"#e5e7eb"}`,borderRadius:6,fontSize:10,fontWeight:700,cursor:"pointer",background:barBy===k?"#dcfce7":"white",color:barBy===k?"#166534":"#9ca3af"}}>
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
            {total===0
              ? <div style={{height:210,display:"flex",alignItems:"center",justifyContent:"center",color:"#9ca3af",fontSize:12}}>No data for selected filters</div>
              : <ResponsiveContainer width="100%" height={210}>
                  <BarChart data={barData} margin={{top:4,right:6,bottom:4,left:-14}}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6"/>
                    <XAxis dataKey="name" tick={{fontSize:10}}/>
                    <YAxis tick={{fontSize:10}}/>
                    <Tooltip contentStyle={{fontSize:12,borderRadius:8}}/>
                    <Legend wrapperStyle={{fontSize:11}}/>
                    <Bar dataKey="Pass" fill="#22c55e" radius={[4,4,0,0]}/>
                    <Bar dataKey="Fail" fill="#ef4444" radius={[4,4,0,0]}/>
                  </BarChart>
                </ResponsiveContainer>
            }
          </div>

          {/* Trend Chart */}
          <div style={CARD}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:6,flexWrap:"wrap",gap:6}}>
              <h3 style={{fontSize:13,fontWeight:700,color:"#111827",margin:0}}>📈 Parameter Trend</h3>
              <div style={{display:"flex",gap:5}}>
                <select value={tFeed}  onChange={e=>setTFeed(e.target.value)}            style={{...SEL,padding:"3px 7px",fontSize:10}}>
                  {FEED_TYPES.map(f=><option key={f} value={f}>{fshort(f)}</option>)}
                </select>
                <select value={tParam} onChange={e=>setTParam(Number(e.target.value))}   style={{...SEL,padding:"3px 7px",fontSize:10}}>
                  {PARAMS.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
            </div>
            {selT&&(
              <div style={{fontSize:10,color:"#6b7280",marginBottom:8,display:"flex",gap:12}}>
                <span>Target: <strong style={{color:"#166534"}}>{selT.min}–{selT.max} {selP?.unit}</strong></span>
                <span style={{color:"#ef4444",fontWeight:600}}>— Max</span>
                <span style={{color:"#f97316",fontWeight:600}}>— Min</span>
              </div>
            )}
            {trendData.length===0
              ? <div style={{height:195,display:"flex",alignItems:"center",justifyContent:"center",color:"#9ca3af",fontSize:12}}>No data for this selection</div>
              : <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={trendData} margin={{top:4,right:44,bottom:4,left:-14}}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6"/>
                    <XAxis dataKey="date" tick={{fontSize:9}}/>
                    <YAxis tick={{fontSize:9}} domain={["auto","auto"]}/>
                    <Tooltip contentStyle={{fontSize:11,borderRadius:8}} formatter={(v)=>[`${v} ${selP?.unit}`,selP?.name]}/>
                    <ReferenceLine y={selT?.max} stroke="#ef4444" strokeDasharray="5 5" label={{value:"Max",position:"insideTopRight",fontSize:9,fill:"#ef4444"}}/>
                    <ReferenceLine y={selT?.min} stroke="#f97316" strokeDasharray="5 5" label={{value:"Min",position:"insideBottomRight",fontSize:9,fill:"#f97316"}}/>
                    <Line type="monotone" dataKey="value" stroke="#16a34a" strokeWidth={2} dot={{r:2.5,fill:"#16a34a"}} activeDot={{r:4}} connectNulls/>
                  </LineChart>
                </ResponsiveContainer>
            }
          </div>
        </div>

        {/* ── Alerts + Recent ── */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(340px,1fr))",gap:14,marginBottom:14}}>

          {/* Alerts */}
          <div style={CARD}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
              <h3 style={{fontSize:13,fontWeight:700,color:"#111827",margin:0}}>⚠️ Out-of-Spec Alerts</h3>
              {alerts.length>0&&<span style={{background:"#fee2e2",color:"#dc2626",padding:"2px 9px",borderRadius:20,fontSize:11,fontWeight:700}}>{alerts.length} batches</span>}
            </div>
            {alerts.length===0
              ? <div style={{textAlign:"center",padding:"28px 0",color:"#9ca3af"}}>
                  <div style={{fontSize:34,marginBottom:8}}>✅</div>
                  <p style={{fontSize:12,margin:0}}>No out-of-spec batches in this period!</p>
                </div>
              : <div style={{display:"flex",flexDirection:"column",gap:7,maxHeight:290,overflowY:"auto"}}>
                  {alerts.map(a=>(
                    <div key={a.id} style={{background:"#fff7f7",border:"1px solid #fecaca",borderRadius:10,padding:"9px 11px"}}>
                      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:4}}>
                        <span style={{fontSize:12,fontWeight:700,color:"#111827"}}>{a.batchNo}</span>
                        <span style={{fontSize:10,color:"#6b7280"}}>{short(a.plant)} · {a.date}</span>
                      </div>
                      <div style={{fontSize:11,color:"#6b7280",marginBottom:5}}>{a.feedType} · {a.submittedBy}</div>
                      <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
                        {a.failedParams.map(fp=>(
                          <span key={fp.name} style={{background:"#fee2e2",color:"#dc2626",padding:"2px 7px",borderRadius:5,fontSize:10,fontWeight:600}}>
                            {fp.name}: {fp.value} {fp.unit} (target {fp.min}–{fp.max})
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
            }
          </div>

          {/* Recent Submissions */}
          <div style={CARD}>
            <h3 style={{fontSize:13,fontWeight:700,color:"#111827",marginBottom:12}}>🕐 Recent Submissions</h3>
            <div style={{display:"flex",flexDirection:"column",gap:5,maxHeight:290,overflowY:"auto"}}>
              {filtered.length===0
                ? <div style={{textAlign:"center",padding:"28px 0",color:"#9ca3af",fontSize:12}}>No submissions found</div>
                : filtered.slice(0,12).map(b=>(
                    <div key={b.id} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"7px 10px",background:"#fafafa",borderRadius:8,borderLeft:`3px solid ${b.isPass?"#22c55e":"#ef4444"}`}}>
                      <div>
                        <div style={{fontSize:12,fontWeight:700,color:"#111827"}}>{b.batchNo}</div>
                        <div style={{fontSize:10,color:"#6b7280"}}>{fshort(b.feedType)} · {short(b.plant)} · {b.submittedBy}</div>
                      </div>
                      <div style={{textAlign:"right",flexShrink:0}}>
                        <span style={{background:b.isPass?"#dcfce7":"#fee2e2",color:b.isPass?"#15803d":"#dc2626",padding:"2px 7px",borderRadius:20,fontSize:10,fontWeight:700,display:"block",marginBottom:2}}>
                          {b.isPass?"✅ PASS":"❌ FAIL"}
                        </span>
                        <span style={{fontSize:10,color:"#9ca3af"}}>{b.date}</span>
                      </div>
                    </div>
                  ))
              }
            </div>
          </div>
        </div>

        {/* ── Plant Comparison ── */}
        <div style={CARD}>
          <h3 style={{fontSize:13,fontWeight:700,color:"#111827",marginBottom:14}}>🏭 Plant Comparison</h3>
          <div style={{overflowX:"auto"}}>
            <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
              <thead>
                <tr style={{background:"#f9fafb"}}>
                  {["Plant Location","Batches","✅ Passed","❌ Failed","Pass Rate","Volume (tons)"].map(h=>(
                    <th key={h} style={{padding:"8px 12px",textAlign:"left",fontWeight:700,color:"#6b7280",fontSize:10,borderBottom:"1px solid #e5e7eb",whiteSpace:"nowrap",textTransform:"uppercase",letterSpacing:.3}}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {plantComp.map((p,i)=>(
                  <tr key={p.name} style={{borderBottom:"1px solid #f3f4f6",background:i%2===0?"white":"#fafafa"}}>
                    <td style={{padding:"10px 12px",fontWeight:600,color:"#111827",whiteSpace:"nowrap"}}>🏭 {p.full}</td>
                    <td style={{padding:"10px 12px",color:"#374151",fontWeight:500}}>{p.total}</td>
                    <td style={{padding:"10px 12px"}}><span style={{color:"#15803d",fontWeight:700}}>{p.pass}</span></td>
                    <td style={{padding:"10px 12px"}}><span style={{color:p.fail>0?"#dc2626":"#15803d",fontWeight:700}}>{p.fail}</span></td>
                    <td style={{padding:"10px 12px",minWidth:130}}><PassBar rate={p.rate}/></td>
                    <td style={{padding:"10px 12px",color:"#6b7280"}}>{(p.vol/1000).toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
