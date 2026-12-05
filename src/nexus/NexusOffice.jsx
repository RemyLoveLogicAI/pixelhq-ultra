import {useEffect,useState} from "react";

import { modules, viewsForModule } from "../flagship/modules.mjs";
export default function NexusOffice() {
  const [open,setOpen]=useState(false),[tab,setTab]=useState("Goals");
  const [data,setData]=useState(null),[status,setStatus]=useState("Not connected");
  const [moduleId,setModuleId]=useState("councilops");
  const activeModule=modules.find(m=>m.id===moduleId);
  const sections=viewsForModule(moduleId);
  function selectModule(id){setModuleId(id);setTab(viewsForModule(id)[0]??"");}
  useEffect(()=>{
    if (!open) return;
    let stopped=false,timer,controller;
    async function poll(){
      controller=new AbortController();
      const timeout=setTimeout(()=>controller.abort(),15000);
      try {
        const r=await fetch("/api/nexus/v1/snapshot",{cache:"no-store",signal:controller.signal});
        if (!r.ok) throw new Error("Unavailable");
        const s=await r.json();
        if(s.contract!=="nexus.v1") throw new Error("Wrong contract");
        if(!stopped){setData(s);setStatus("Connected");}
      }catch{if(!stopped){setStatus("Disconnected / stale");}}
      finally{clearTimeout(timeout);if(!stopped)timer=setTimeout(poll,10000);}
    }
    setStatus("Connecting");poll();
    return()=>{stopped=true;clearTimeout(timer);controller?.abort();};
  },[open]);
  const panel={position:"fixed",bottom:16,left:16,zIndex:9000,color:"#d6f3ed",fontFamily:"monospace"};
  const btn={background:"#172b32",color:"#b5fff1",border:"1px solid #467d78",borderRadius:6,padding:"8px 12px",cursor:"pointer"};
  const rows=data?({Missions:(data.missions??[]).map(m=>[m.title,`${m.status} · round ${m.round}/${m.max_rounds} · ${m.step_count} steps · deadline ${new Date(m.expires_at*1000).toLocaleString()}`]),Goals:data.goals.map(g=>[g.title,g.completed_runs+" completed runs"]),Agents:data.agents.map(a=>[a.name,a.tools.join(", ")]),Tools:data.tools.map(t=>[t.id,t.kind+(t.approval_required?" / approval":"")+(t.nft_required?" / NFT entitlement":"")]),Jobs:data.invocations.map(j=>[j.tool_id,j.status]),Schedules:data.schedules.map(s=>[s.tool_id,s.active?"Next "+new Date(s.next_run*1000).toLocaleString():"Inactive"]),Audit:[["Hash chain",data.audit.checked===0?"Empty: no evidence yet":data.audit.valid?"Consistent (unsigned)":"Invalid"],["Records checked",String(data.audit.checked)]]}[tab]||[]):[];
  return <aside style={panel}>
    <button type="button" style={btn} aria-expanded={open} onClick={()=>setOpen(!open)}>PIXELHQ / Command Center {open?"−":"+"}</button>
    {open&&<section aria-label="PixelHQ flagship command center" style={{background:"#0d161d",border:"1px solid #467d78",padding:14,borderRadius:8,width:"min(560px,calc(100vw - 64px))",maxHeight:"60vh",overflow:"auto",boxShadow:"0 10px 45px #0009"}}>
      <h2 style={{fontSize:18,margin:"0 0 8px"}}>PixelHQ ULTRA · Sovereign office</h2>
      <p role="status">{status} {data&&" · observed "+new Date(data.observed_at).toLocaleTimeString()}</p>
      <p style={{color:"#9bb9ba",fontSize:12}}>Real Nexus records only. Office simulation remains separate. Read-only local projection; no browser credentials.</p>
      <nav aria-label="Flagship subsystems" style={{display:"flex",flexWrap:"wrap",gap:5}}>{modules.map(m=><button type="button" key={m.id} aria-pressed={m.id===moduleId} style={{...btn,background:m.id===moduleId?"#285a56":"#172b32"}} onClick={()=>selectModule(m.id)}>{m.name}</button>)}</nav>
      <h3 style={{marginBottom:4}}>{activeModule.name} · {activeModule.role}</h3>
      <p style={{fontSize:12,color:"#9bb9ba"}}>{activeModule.state==="planned"?"Planned / not connected":"Partial integration"} — {activeModule.detail}</p>
      {!!sections.length&&<nav aria-label="Subsystem views" style={{display:"flex",flexWrap:"wrap",gap:5}}>{sections.map(s=><button type="button" key={s} aria-pressed={s===tab} style={{...btn,background:s===tab?"#285a56":"#172b32"}} onClick={()=>setTab(s)}>{s}</button>)}</nav>}
      {rows.map(([label,value],i)=><div key={i} style={{padding:"10px 0",borderBottom:"1px solid #293940",overflowWrap:"anywhere"}}><strong>{label}</strong><div style={{color:"#a7c8c4",fontSize:12}}>{value}</div></div>)}
      {!!sections.length&&!rows.length&&<p>{data?(tab==="Missions"&&!data.chronos_available?"Chronos unavailable: upgrade Nexus to 1.1.":"No records in this view."):"Start Nexus and configure the local gateway."}</p>}
      {data&&sections.length>0&&<p style={{fontSize:11,color:"#9bb9ba"}}>First page only. Goal run counts are activity proxies, not verified business outcomes.</p>}
    </section>}
  </aside>;
}
