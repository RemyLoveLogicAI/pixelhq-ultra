// Product boundaries, not runtime health claims.
export const modules = Object.freeze([
  {id:'nexus',name:'Nexus',role:'Capability kernel',state:'partial',views:['Tools','Audit'],detail:'Identity, tool permissions, MCP, optional NFT entitlements and execution evidence.'},
  {id:'councilops',name:'CouncilOps',role:'Executive governance',state:'partial',views:['Goals'],detail:'Goal projection available. Multi-round deliberation and policy-backed approvals require integration.'},
  {id:'chronos',name:'Chronos',role:'Persistent workforce',state:'partial',views:['Missions','Agents','Jobs','Schedules'],detail:'Mission, job and schedule records come from Nexus. Chronos missions require Nexus 1.1; autonomous planning is not yet connected.'},
  {id:'dreamvault',name:'DreamVault',role:'Evolving intelligence',state:'planned',views:[],detail:'Not connected. Obsidian memory, subconscious analysis and dreaming will appear here only after a real service is integrated.'},
].map(m=>Object.freeze({...m,views:Object.freeze(m.views)})));
export const moduleForView = view => modules.find(m=>m.views.includes(view)) ?? null;
export function viewsForModule(id) {
  const m=modules.find(m=>m.id===id);
  if(!m) throw new RangeError('Unknown flagship module');
  return m.views;
}
