import { useState, useMemo } from "react";

/* ─── Constants ─── */
const PLANTS     = ["Plant 1 – Dhaka","Plant 2 – Chittagong","Plant 3 – Sylhet","Plant 4 – Rajshahi","Plant 5 – Khulna"];
const FEED_TYPES = ["Broiler Starter","Broiler Grower","Broiler Finisher"];
const PARAMS     = [
  {id:1,name:"Moisture",unit:"%"},{id:2,name:"Crude Protein",unit:"%"},
  {id:3,name:"Crude Fat",unit:"%"},{id:4,name:"Crude Fiber",unit:"%"},
  {id:5,name:"Ash",unit:"%"},{id:6,name:"Calcium (Ca)",unit:"%"},
  {id:7,name:"Phosphorus (P)",unit:"%"},{id:8,name:"Salt (NaCl)",unit:"%"},
  {id:9,name:"Metabolizable Energy",unit:"Kcal/kg"},
];
const TARGETS = {
  "Broiler Starter" :{ 1:{min:0,max:12},2:{min:21,max:23},3:{min:3,max:5}, 4:{min:0,max:5},5:{min:5,max:8},6:{min:0.9,max:1.1}, 7:{min:0.6,max:0.8}, 8:{min:0.3,max:0.5},9:{min:2900,max:3050}},
  "Broiler Grower"  :{ 1:{min:0,max:12},2:{min:19,max:21},3:{min:3,max:5}, 4:{min:0,max:5},5:{min:5,max:8},6:{min:0.85,max:1.0},7:{min:0.55,max:0.75},8:{min:0.3,max:0.5},9:{min:3000,max:3150}},
  "Broiler Finisher":{ 1:{min:0,max:12},2:{min:17,max:19},3:{min:4,max:6}, 4:{min:0,max:5},5:{min:5,max:8},6:{min:0.8,max:1.0}, 7:{min:0.5,max:0.7}, 8:{min:0.3,max:0.5},9:{min:3050,max:3200}},
};
const WORKERS = ["Ahmed Rahman","Rahim Uddin","Kamal Hassan","Nusrat Jahan","Rafiq Islam","Bashir Ahmed","Mina Begum"];
const REPORT_TYPES = [
  {id:"batch",    icon:"🔍", label:"Batch Report",       desc:"Full details of a single batch"},
  {id:"period",   icon:"📅", label:"Period Summary",      desc:"All batches in a time range"},
  {id:"plant",    icon:"🏭", label:"Plant Performance",   desc:"All plants side-by-side"},
  {id:"feedtype", icon:"🌾", label:"Feed Type Report",    desc:"Performance by feed type"},
];

/* ─── Seeded mock data (same seed as dashboard) ─── */
const ALL_BATCHES = (() => {
  let s=54321;
  const rng=()=>{ s=(s*1664525+1013904223)%4294967296; return s/4294967296; };
  return Array.from({length:90},(_,i)=>{
    const dAgo=Math.floor(rng()*30);
    const d=new Date(); d.setDate(d.getDate()-dAgo);
    const ft=FEED_TYPES[Math.floor(rng()*3)];
    const pl=PLANTS[Math.floor(rng()*5)];
    const res=PARAMS.map(p=>{
      const t=TARGETS[ft][p.id];
      const ok=rng()>0.23;
      let v=ok?t.min+rng()*(t.max-t.min):rng()>0.5?t.max+rng()*(t.max-t.min)*0.25:Math.max(0,t.min-rng()*(t.max-t.min)*0.25);
      v=Math.round(v*100)/100;
      return {paramId:p.id,value:v,isPass:v>=t.min&&v<=t.max};
    });
    return {id:i+1,batchNo:`BT-2025-${String(i+1).padStart(3,"0")}`,date:d.toISOString().split("T")[0],feedType:ft,plant:pl,qty:Math.floor(rng()*5000)+1000,isPass:res.every(x=>x.isPass),submittedBy:WORKERS[Math.floor(rng()*7)],submittedAt:d.toISOString(),results:res};
  }).sort((a,b)=>b.submittedAt.localeCompare(a.submittedAt));
})();

/* ─── Shared styles ─── */
const CARD = {background:"white",borderRadius:14,padding:"16px 18px",boxShadow:"0 1px 6px rgba(0,0,0,.07)",marginBottom:12};
const SEL  = {padding:"7px 10px",border:"1.5px solid #e5e7eb",borderRadius:8,fontSize:12,color:"#374151",outline:"none",background:"white",cursor:"pointer"};
const TH   = {padding:"8px 12px",textAlign:"left",fontWeight:700,color:"#6b7280",fontSize:10,borderBottom:"1px solid #e5e7eb",textTransform:"uppercase",letterSpacing:.3,whiteSpace:"nowrap",background:"#f9fafb"};
const TD   = (highlight)=>({padding:"9px 12px",borderBottom:"1px solid #f3f4f6",fontSize:12,background:highlight?"#fff7f7":"transparent"});
const short = s => s.split(" – ")[0];
const fshort= s => s.replace("Broiler ","");
const cutoffDate=(days)=>{const d=new Date();d.setDate(d.getDate()-parseInt(days));return d;};

/* ─── Shared sub-components ─── */
const Badge = ({pass}) => (
  <span style={{background:pass?"#dcfce7":"#fee2e2",color:pass?"#15803d":"#dc2626",padding:"2px 8px",borderRadius:20,fontSize:11,fontWeight:700,whiteSpace:"nowrap"}}>
    {pass?"✅ PASS":"❌ FAIL"}
  </span>
);

const PassBar = ({rate}) => {
  const c=rate>=80?"#22c55e":rate>=60?"#f59e0b":"#ef4444";
  return (
    <div style={{display:"flex",alignItems:"center",gap:6}}>
      <div style={{flex:1,height:6,background:"#f3f4f6",borderRadius:3,overflow:"hidden",minWidth:50}}>
        <div style={{height:"100%",width:`${rate}%`,background:c,borderRadius:3}}/>
      </div>
      <span style={{fontSize:11,fontWeight:700,color:c,minWidth:32}}>{rate}%</span>
    </div>
  );
};

const MiniKPI = ({v,l,ic,c}) => (
  <div style={{...CARD,margin:0,borderTop:`3px solid ${c}`,padding:"11px 14px"}}>
    <div style={{fontSize:9,fontWeight:700,color:"#9ca3af",textTransform:"uppercase",letterSpacing:.5,marginBottom:5}}>{ic} {l}</div>
    <div style={{fontSize:20,fontWeight:800,color:"#111827"}}>{v}</div>
  </div>
);

const ExportBar = ({onPdf, onExcel}) => (
  <div style={{display:"flex",alignItems:"center",gap:8,marginTop:14,paddingTop:12,borderTop:"1px solid #f3f4f6"}}>
    <span style={{fontSize:11,color:"#6b7280",marginRight:4}}>Export as:</span>
    <button onClick={onPdf}   style={{padding:"7px 16px",background:"#dc2626",color:"white",border:"none",borderRadius:7,fontWeight:600,fontSize:12,cursor:"pointer"}}>📄 PDF</button>
    <button onClick={onExcel} style={{padding:"7px 16px",background:"#16a34a",color:"white",border:"none",borderRadius:7,fontWeight:600,fontSize:12,cursor:"pointer"}}>📊 Excel</button>
  </div>
);

const FilterBar = ({children}) => (
  <div style={CARD}><div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>{children}</div></div>
);

function Navbar() {
  return (
    <div style={{background:"white",borderBottom:"1px solid #e5e7eb",padding:"0 18px",display:"flex",alignItems:"center",justifyContent:"space-between",height:52,position:"sticky",top:0,zIndex:100,boxShadow:"0 1px 4px rgba(0,0,0,.05)"}}>
      <div style={{display:"flex",alignItems:"center",gap:14}}>
        <div style={{display:"flex",alignItems:"center",gap:7}}><span style={{fontSize:20}}>🐔</span><span style={{fontSize:14,fontWeight:800,color:"#166534",letterSpacing:-.3}}>FeedMill QMS</span></div>
        <div style={{width:1,height:18,background:"#e5e7eb"}}/>
        {[["Dashboard","#9ca3af","transparent"],["Reports","#16a34a","#16a34a"]].map(([t,col,bd])=>(
          <span key={t} style={{fontSize:12,fontWeight:700,color:col,borderBottom:`2px solid ${bd}`,paddingBottom:2,cursor:"pointer"}}>{t}</span>
        ))}
      </div>
      <div style={{display:"flex",alignItems:"center",gap:8}}>
        <div style={{textAlign:"right"}}><div style={{fontSize:12,fontWeight:700,color:"#111827"}}>Mr. Karim</div><div style={{fontSize:10,color:"#6b7280"}}>👔 Official · All Plants</div></div>
        <div style={{width:32,height:32,background:"#ede9fe",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:800,color:"#7c3aed"}}>K</div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   REPORT 1 — BATCH REPORT
═══════════════════════════════════════════ */
function BatchReport({toast}) {
  const [sel, setSel] = useState(ALL_BATCHES[0]?.batchNo || "");
  const batch = useMemo(()=>ALL_BATCHES.find(b=>b.batchNo===sel),[sel]);

  return (
    <div>
      <FilterBar>
        <label style={{fontSize:12,fontWeight:600,color:"#374151"}}>Select Batch:</label>
        <select value={sel} onChange={e=>setSel(e.target.value)} style={{...SEL,minWidth:240}}>
          {ALL_BATCHES.slice(0,30).map(b=>(
            <option key={b.batchNo} value={b.batchNo}>{b.batchNo} · {fshort(b.feedType)} · {b.date} · {short(b.plant)}</option>
          ))}
        </select>
      </FilterBar>

      {batch && (
        <div style={CARD}>
          {/* Report Header */}
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:16,paddingBottom:12,borderBottom:"1px solid #f3f4f6",flexWrap:"wrap",gap:8}}>
            <div>
              <div style={{fontSize:15,fontWeight:800,color:"#111827"}}>📋 Batch Quality Report</div>
              <div style={{fontSize:11,color:"#9ca3af",marginTop:2}}>FeedMill QMS · Generated {new Date().toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})}</div>
            </div>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <Badge pass={batch.isPass}/>
              <div style={{fontSize:11,color:"#9ca3af"}}>{batch.results.filter(r=>r.isPass).length}/{PARAMS.length} params passed</div>
            </div>
          </div>

          {/* Batch Info */}
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))",gap:"10px 20px",marginBottom:16}}>
            {[["Batch No.",batch.batchNo],["Date",batch.date],["Feed Type",batch.feedType],["Plant",batch.plant],["Quantity",`${batch.qty} kg`],["Submitted By",batch.submittedBy],["Submitted At",new Date(batch.submittedAt).toLocaleString()]].map(([l,v])=>(
              <div key={l}><div style={{fontSize:10,color:"#9ca3af",fontWeight:600,marginBottom:2,textTransform:"uppercase",letterSpacing:.4}}>{l}</div><div style={{fontSize:12,fontWeight:600,color:"#111827"}}>{v}</div></div>
            ))}
          </div>

          {/* Results Table */}
          <div style={{fontSize:12,fontWeight:700,color:"#374151",marginBottom:8}}>Quality Parameter Results</div>
          <div style={{overflowX:"auto"}}>
            <table style={{width:"100%",borderCollapse:"collapse"}}>
              <thead><tr>{["Parameter","Unit","Target Min","Target Max","Actual Value","Status"].map(h=><th key={h} style={TH}>{h}</th>)}</tr></thead>
              <tbody>
                {PARAMS.map((p,i)=>{
                  const r=batch.results.find(r=>r.paramId===p.id);
                  const t=TARGETS[batch.feedType][p.id];
                  return (
                    <tr key={p.id} style={{background:!r?.isPass?"#fff7f7":i%2===0?"white":"#fafafa"}}>
                      <td style={{...TD(false),fontWeight:600,color:"#111827"}}>{p.name}</td>
                      <td style={{...TD(false),color:"#6b7280"}}>{p.unit}</td>
                      <td style={{...TD(false),color:"#6b7280"}}>{t.min}</td>
                      <td style={{...TD(false),color:"#6b7280"}}>{t.max}</td>
                      <td style={{...TD(false),fontWeight:700,color:r?.isPass?"#15803d":"#dc2626"}}>{r?.value}</td>
                      <td style={TD(false)}><Badge pass={r?.isPass}/></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <ExportBar onPdf={()=>toast("📄 Batch Report PDF downloaded!")} onExcel={()=>toast("📊 Batch Report Excel downloaded!")}/>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════
   REPORT 2 — PERIOD SUMMARY
═══════════════════════════════════════════ */
function PeriodSummary({toast}) {
  const [plant,setPlant]=useState("All Plants");
  const [feedF,setFeedF]=useState("All Types");
  const [days, setDays] =useState("30");
  const [page, setPage] =useState(1);
  const PER=10;

  const data=useMemo(()=>ALL_BATCHES.filter(b=>{
    if(plant!=="All Plants"&&b.plant!==plant)return false;
    if(feedF!=="All Types"&&b.feedType!==feedF)return false;
    return new Date(b.date)>=cutoffDate(days);
  }),[plant,feedF,days]);

  const total=data.length, passed=data.filter(b=>b.isPass).length;
  const pages=Math.max(1,Math.ceil(total/PER));
  const paged=data.slice((page-1)*PER, page*PER);

  return (
    <div>
      <FilterBar>
        <select value={plant} onChange={e=>{setPlant(e.target.value);setPage(1);}} style={SEL}><option value="All Plants">🏭 All Plants</option>{PLANTS.map(p=><option key={p} value={p}>{p}</option>)}</select>
        <select value={feedF} onChange={e=>{setFeedF(e.target.value);setPage(1);}} style={SEL}><option value="All Types">🌾 All Feed Types</option>{FEED_TYPES.map(f=><option key={f} value={f}>{f}</option>)}</select>
        <select value={days}  onChange={e=>{setDays(e.target.value);setPage(1);}}  style={SEL}>
          <option value="7">Last 7 Days</option><option value="30">Last 30 Days</option>
          <option value="90">Last 90 Days</option><option value="365">This Year</option>
        </select>
      </FilterBar>

      {/* KPIs */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(110px,1fr))",gap:10,marginBottom:12}}>
        <MiniKPI v={total}                                    l="Batches"   ic="📦" c="#3b82f6"/>
        <MiniKPI v={passed}                                   l="Passed"    ic="✅" c="#16a34a"/>
        <MiniKPI v={total-passed}                             l="Failed"    ic="❌" c="#dc2626"/>
        <MiniKPI v={`${total>0?Math.round(passed/total*100):0}%`} l="Pass Rate" ic="📊" c="#7c3aed"/>
        <MiniKPI v={`${(data.reduce((s,b)=>s+b.qty,0)/1000).toFixed(1)}t`} l="Volume" ic="⚖️" c="#d97706"/>
      </div>

      <div style={CARD}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12,flexWrap:"wrap",gap:6}}>
          <div style={{fontSize:13,fontWeight:700,color:"#111827"}}>Batch List</div>
          <div style={{fontSize:11,color:"#6b7280"}}>Page {page}/{pages} · {total} total batches</div>
        </div>
        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse"}}>
            <thead><tr>{["Batch No.","Date","Feed Type","Plant","Quantity","Submitted By","Status"].map(h=><th key={h} style={TH}>{h}</th>)}</tr></thead>
            <tbody>
              {paged.length===0
                ? <tr><td colSpan={7} style={{...TD(false),textAlign:"center",color:"#9ca3af",padding:28}}>No batches found for selected filters</td></tr>
                : paged.map((b,i)=>(
                  <tr key={b.id} style={{background:!b.isPass?"#fff7f7":i%2===0?"white":"#fafafa"}}>
                    <td style={{...TD(false),fontWeight:700,color:"#111827"}}>{b.batchNo}</td>
                    <td style={{...TD(false)}}>{b.date}</td>
                    <td style={{...TD(false)}}>{fshort(b.feedType)}</td>
                    <td style={{...TD(false)}}>{short(b.plant)}</td>
                    <td style={{...TD(false)}}>{b.qty} kg</td>
                    <td style={{...TD(false)}}>{b.submittedBy}</td>
                    <td style={TD(false)}><Badge pass={b.isPass}/></td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        {pages>1&&(
          <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:6,marginTop:12}}>
            <button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1}
              style={{padding:"5px 12px",border:"1px solid #e5e7eb",borderRadius:6,background:page===1?"#f9fafb":"white",cursor:page===1?"not-allowed":"pointer",fontSize:12,color:page===1?"#9ca3af":"#374151"}}>← Prev</button>
            {Array.from({length:Math.min(pages,5)},(_,i)=>i+1).map(pg=>(
              <button key={pg} onClick={()=>setPage(pg)}
                style={{padding:"5px 10px",border:`1px solid ${page===pg?"#16a34a":"#e5e7eb"}`,borderRadius:6,background:page===pg?"#dcfce7":"white",cursor:"pointer",fontSize:12,fontWeight:page===pg?700:400,color:page===pg?"#166534":"#374151"}}>{pg}</button>
            ))}
            <button onClick={()=>setPage(p=>Math.min(pages,p+1))} disabled={page>=pages}
              style={{padding:"5px 12px",border:"1px solid #e5e7eb",borderRadius:6,background:page>=pages?"#f9fafb":"white",cursor:page>=pages?"not-allowed":"pointer",fontSize:12,color:page>=pages?"#9ca3af":"#374151"}}>Next →</button>
          </div>
        )}
        <ExportBar onPdf={()=>toast("📄 Period Summary PDF downloaded!")} onExcel={()=>toast("📊 Period Summary Excel downloaded!")}/>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   REPORT 3 — PLANT PERFORMANCE
═══════════════════════════════════════════ */
function PlantPerformance({toast}) {
  const [feedF,setFeedF]=useState("All Types");
  const [days, setDays] =useState("30");

  const rows=useMemo(()=>PLANTS.map(pl=>{
    const pb=ALL_BATCHES.filter(b=>b.plant===pl&&(feedF==="All Types"||b.feedType===feedF)&&new Date(b.date)>=cutoffDate(days));
    const ps=pb.filter(b=>b.isPass).length;
    const rt=pb.length>0?Math.round(ps/pb.length*100):0;
    const topFail=PARAMS.map(p=>{
      const res=pb.flatMap(b=>b.results.filter(r=>r.paramId===p.id));
      return {name:p.name,rate:res.length>0?Math.round(res.filter(r=>!r.isPass).length/res.length*100):0};
    }).sort((a,b)=>b.rate-a.rate)[0];
    return {pl,name:short(pl),total:pb.length,pass:ps,fail:pb.length-ps,rate:rt,vol:pb.reduce((s,b)=>s+b.qty,0),topFail};
  }),[feedF,days]);

  const tot=rows.reduce((s,r)=>s+r.total,0), pas=rows.reduce((s,r)=>s+r.pass,0);

  return (
    <div>
      <FilterBar>
        <select value={feedF} onChange={e=>setFeedF(e.target.value)} style={SEL}><option value="All Types">🌾 All Feed Types</option>{FEED_TYPES.map(f=><option key={f} value={f}>{f}</option>)}</select>
        <select value={days}  onChange={e=>setDays(e.target.value)}  style={SEL}><option value="7">Last 7 Days</option><option value="30">Last 30 Days</option><option value="90">Last 90 Days</option><option value="365">This Year</option></select>
      </FilterBar>

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(110px,1fr))",gap:10,marginBottom:12}}>
        <MiniKPI v={tot}   l="Total Batches" ic="📦" c="#3b82f6"/>
        <MiniKPI v={pas}   l="Passed"        ic="✅" c="#16a34a"/>
        <MiniKPI v={tot-pas} l="Failed"       ic="❌" c="#dc2626"/>
        <MiniKPI v={`${tot>0?Math.round(pas/tot*100):0}%`} l="Overall Rate" ic="📊" c="#7c3aed"/>
        <MiniKPI v={`${(rows.reduce((s,r)=>s+r.vol,0)/1000).toFixed(1)}t`} l="Volume" ic="⚖️" c="#d97706"/>
      </div>

      <div style={CARD}>
        <div style={{fontSize:13,fontWeight:700,color:"#111827",marginBottom:12}}>Plant Performance Overview</div>
        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse"}}>
            <thead><tr>{["Plant","Batches","✅ Passed","❌ Failed","Pass Rate","Volume (t)","Top Failing Parameter"].map(h=><th key={h} style={TH}>{h}</th>)}</tr></thead>
            <tbody>
              {rows.map((r,i)=>(
                <tr key={r.name} style={{borderBottom:"1px solid #f3f4f6",background:i%2===0?"white":"#fafafa"}}>
                  <td style={{...TD(false),fontWeight:600,color:"#111827",whiteSpace:"nowrap"}}>🏭 {r.pl}</td>
                  <td style={TD(false)}>{r.total}</td>
                  <td style={TD(false)}><span style={{color:"#15803d",fontWeight:700}}>{r.pass}</span></td>
                  <td style={TD(false)}><span style={{color:r.fail>0?"#dc2626":"#15803d",fontWeight:700}}>{r.fail}</span></td>
                  <td style={{...TD(false),minWidth:120}}><PassBar rate={r.rate}/></td>
                  <td style={{...TD(false),color:"#6b7280"}}>{(r.vol/1000).toFixed(1)}</td>
                  <td style={TD(false)}>
                    {r.topFail?.rate>0
                      ? <span style={{background:"#fef2f2",color:"#dc2626",padding:"2px 7px",borderRadius:5,fontSize:10,fontWeight:600}}>{r.topFail.name} ({r.topFail.rate}%)</span>
                      : <span style={{color:"#9ca3af",fontSize:11}}>None</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ExportBar onPdf={()=>toast("📄 Plant Performance PDF downloaded!")} onExcel={()=>toast("📊 Plant Performance Excel downloaded!")}/>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   REPORT 4 — FEED TYPE REPORT
═══════════════════════════════════════════ */
function FeedTypeReport({toast}) {
  const [ft,   setFt]   = useState("Broiler Starter");
  const [plant,setPlant]= useState("All Plants");
  const [days, setDays] = useState("30");

  const {base,byPlant,paramStats} = useMemo(()=>{
    const base=ALL_BATCHES.filter(b=>b.feedType===ft&&(plant==="All Plants"||b.plant===plant)&&new Date(b.date)>=cutoffDate(days));
    const byPlant=PLANTS.map(pl=>{
      const pb=base.filter(b=>b.plant===pl);
      const ps=pb.filter(b=>b.isPass).length;
      return {plant:pl,name:short(pl),total:pb.length,pass:ps,fail:pb.length-ps,rate:pb.length>0?Math.round(ps/pb.length*100):0};
    });
    const paramStats=PARAMS.map(p=>{
      const t=TARGETS[ft][p.id];
      const vals=base.flatMap(b=>b.results.filter(r=>r.paramId===p.id));
      const avg=vals.length>0?Math.round(vals.reduce((s,r)=>s+r.value,0)/vals.length*100)/100:"–";
      const fails=vals.filter(r=>!r.isPass).length;
      const failRate=vals.length>0?Math.round(fails/vals.length*100):0;
      return {name:p.name,unit:p.unit,min:t.min,max:t.max,avg,failRate};
    });
    return {base,byPlant,paramStats};
  },[ft,plant,days]);

  const total=base.length, passed=base.filter(b=>b.isPass).length;

  return (
    <div>
      <FilterBar>
        <select value={ft}    onChange={e=>setFt(e.target.value)}    style={{...SEL,fontWeight:600}}>{FEED_TYPES.map(f=><option key={f} value={f}>{f}</option>)}</select>
        <select value={plant} onChange={e=>setPlant(e.target.value)} style={SEL}><option value="All Plants">🏭 All Plants</option>{PLANTS.map(p=><option key={p} value={p}>{p}</option>)}</select>
        <select value={days}  onChange={e=>setDays(e.target.value)}  style={SEL}><option value="7">Last 7 Days</option><option value="30">Last 30 Days</option><option value="90">Last 90 Days</option><option value="365">This Year</option></select>
      </FilterBar>

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(110px,1fr))",gap:10,marginBottom:12}}>
        <MiniKPI v={total}   l="Batches"   ic="📦" c="#3b82f6"/>
        <MiniKPI v={passed}  l="Passed"    ic="✅" c="#16a34a"/>
        <MiniKPI v={total-passed} l="Failed" ic="❌" c="#dc2626"/>
        <MiniKPI v={`${total>0?Math.round(passed/total*100):0}%`} l="Pass Rate" ic="📊" c="#7c3aed"/>
        <MiniKPI v={`${(base.reduce((s,b)=>s+b.qty,0)/1000).toFixed(1)}t`} l="Volume" ic="⚖️" c="#d97706"/>
      </div>

      {/* Per-plant breakdown */}
      <div style={CARD}>
        <div style={{fontSize:13,fontWeight:700,color:"#111827",marginBottom:12}}>Per-Plant Breakdown — {ft}</div>
        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse"}}>
            <thead><tr>{["Plant","Batches","Passed","Failed","Pass Rate"].map(h=><th key={h} style={TH}>{h}</th>)}</tr></thead>
            <tbody>
              {byPlant.map((p,i)=>(
                <tr key={p.name} style={{borderBottom:"1px solid #f3f4f6",background:i%2===0?"white":"#fafafa"}}>
                  <td style={{...TD(false),fontWeight:600,color:"#111827"}}>🏭 {p.plant}</td>
                  <td style={TD(false)}>{p.total}</td>
                  <td style={TD(false)}><span style={{color:"#15803d",fontWeight:700}}>{p.pass}</span></td>
                  <td style={TD(false)}><span style={{color:p.fail>0?"#dc2626":"#15803d",fontWeight:700}}>{p.fail}</span></td>
                  <td style={{...TD(false),minWidth:110}}><PassBar rate={p.rate}/></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Parameter analysis */}
      <div style={CARD}>
        <div style={{fontSize:13,fontWeight:700,color:"#111827",marginBottom:12}}>Parameter Analysis — {ft}</div>
        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse"}}>
            <thead><tr>{["Parameter","Unit","Target Range","Avg Value","Fail Rate","Action"].map(h=><th key={h} style={TH}>{h}</th>)}</tr></thead>
            <tbody>
              {paramStats.map((p,i)=>(
                <tr key={p.name} style={{borderBottom:"1px solid #f3f4f6",background:p.failRate>20?"#fff7f7":i%2===0?"white":"#fafafa"}}>
                  <td style={{...TD(false),fontWeight:600,color:"#111827"}}>{p.name}</td>
                  <td style={{...TD(false),color:"#6b7280"}}>{p.unit}</td>
                  <td style={TD(false)}><span style={{background:"#f0fdf4",color:"#166534",padding:"2px 8px",borderRadius:5,fontSize:11,fontWeight:600}}>{p.min}–{p.max}</span></td>
                  <td style={{...TD(false),fontWeight:600,color:"#111827"}}>{p.avg}</td>
                  <td style={TD(false)}>
                    <span style={{background:p.failRate===0?"#dcfce7":p.failRate<20?"#fffbeb":"#fee2e2",color:p.failRate===0?"#15803d":p.failRate<20?"#d97706":"#dc2626",padding:"2px 8px",borderRadius:20,fontSize:11,fontWeight:700}}>
                      {p.failRate}%
                    </span>
                  </td>
                  <td style={TD(false)}>
                    {p.failRate===0 && <span style={{color:"#15803d",fontSize:11,fontWeight:600}}>✅ On Target</span>}
                    {p.failRate>0&&p.failRate<20 && <span style={{color:"#d97706",fontSize:11,fontWeight:600}}>⚠️ Monitor</span>}
                    {p.failRate>=20 && <span style={{color:"#dc2626",fontSize:11,fontWeight:600}}>🔴 Review</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ExportBar onPdf={()=>toast("📄 Feed Type Report PDF downloaded!")} onExcel={()=>toast("📊 Feed Type Report Excel downloaded!")}/>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   MAIN REPORTS PAGE
═══════════════════════════════════════════ */
export default function ReportsPage() {
  const [rType,  setRType]  = useState("batch");
  const [toastMsg, setToast]= useState("");

  const toast = msg => { setToast(msg); setTimeout(()=>setToast(""), 3000); };
  const active = REPORT_TYPES.find(r=>r.id===rType);

  return (
    <div style={{minHeight:"100vh",background:"#f3f4f6",fontFamily:"system-ui,sans-serif"}}>
      <Navbar/>

      <div style={{display:"flex",minHeight:"calc(100vh - 52px)"}}>

        {/* ── Sidebar ── */}
        <div style={{width:200,background:"white",borderRight:"1px solid #e5e7eb",padding:"14px 10px",flexShrink:0}}>
          <div style={{fontSize:10,fontWeight:700,color:"#9ca3af",textTransform:"uppercase",letterSpacing:.5,marginBottom:10,paddingLeft:4}}>Report Type</div>
          {REPORT_TYPES.map(rt=>(
            <button key={rt.id} onClick={()=>setRType(rt.id)}
              style={{width:"100%",padding:"10px 11px",border:`1.5px solid ${rType===rt.id?"#86efac":"transparent"}`,borderRadius:10,cursor:"pointer",background:rType===rt.id?"#f0fdf4":"transparent",textAlign:"left",marginBottom:4,display:"block"}}>
              <div style={{fontSize:13,marginBottom:2}}>{rt.icon} <span style={{fontSize:12,fontWeight:700,color:rType===rt.id?"#166534":"#374151"}}>{rt.label}</span></div>
              <div style={{fontSize:10,color:"#9ca3af",paddingLeft:20}}>{rt.desc}</div>
            </button>
          ))}
          {/* Info box */}
          <div style={{marginTop:20,padding:"12px 11px",background:"#eff6ff",borderRadius:10,border:"1px solid #bfdbfe"}}>
            <div style={{fontSize:11,fontWeight:700,color:"#1d4ed8",marginBottom:4}}>ℹ️ About Reports</div>
            <div style={{fontSize:10,color:"#3b82f6",lineHeight:1.6}}>All reports use live data and can be exported as PDF or Excel files.</div>
          </div>
        </div>

        {/* ── Main Content ── */}
        <div style={{flex:1,padding:"16px 14px",overflowY:"auto",maxHeight:"calc(100vh - 52px)"}}>
          <div style={{marginBottom:14}}>
            <h2 style={{fontSize:15,fontWeight:800,color:"#111827",margin:0}}>{active?.icon} {active?.label}</h2>
            <p style={{fontSize:11,color:"#6b7280",margin:"3px 0 0"}}>{active?.desc} · {new Date().toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"})}</p>
          </div>

          {rType==="batch"    && <BatchReport     toast={toast}/>}
          {rType==="period"   && <PeriodSummary   toast={toast}/>}
          {rType==="plant"    && <PlantPerformance toast={toast}/>}
          {rType==="feedtype" && <FeedTypeReport   toast={toast}/>}
        </div>
      </div>

      {/* ── Toast Notification ── */}
      {toastMsg && (
        <div style={{position:"fixed",bottom:24,left:"50%",transform:"translateX(-50%)",background:"#111827",color:"white",padding:"12px 24px",borderRadius:10,fontSize:13,fontWeight:600,boxShadow:"0 4px 20px rgba(0,0,0,.3)",zIndex:999,whiteSpace:"nowrap"}}>
          {toastMsg}
        </div>
      )}
    </div>
  );
}
