// Server-side only. Do not import into browser code.
export class NexusError extends Error {
  constructor(status) { super("Nexus request failed (" + status + ")"); this.name = "NexusError"; this.status = status; }
}
export class NexusClient {
  constructor({baseUrl, token, fetchImpl = globalThis.fetch}) {
    const u = new URL(baseUrl);
    if (u.username || u.password || u.search || u.hash || u.pathname !== "/") throw new Error("Use a Nexus origin without credentials or path");
    if (u.protocol !== "https:" && !(u.protocol === "http:" && ["localhost","127.0.0.1","[::1]"].includes(u.hostname))) throw new Error("Nexus requires HTTPS or loopback HTTP");
    if (!token || typeof token !== "string") throw new Error("Nexus bearer token required");
    this.origin = u.origin; this.token = token; this.fetchImpl = fetchImpl;
  }
  async #request(path, {method="GET", body, key}={}) {
    const headers = {Authorization: "Bearer " + this.token, Accept:"application/json"};
    if (body !== undefined) headers["Content-Type"]="application/json";
    if (key) headers["Idempotency-Key"]=key;
    const response = await this.fetchImpl(this.origin+path,{method, headers, body:body===undefined?undefined:JSON.stringify(body), redirect:"error", signal:AbortSignal.timeout(10000)});
    if (!response.ok) throw new NexusError(response.status);
    if (response.status===204) return null;
    return response.json();
  }
  health(){ return this.#request("/health"); }
  goals(){ return this.#request("/v1/goals"); }
  agents(){ return this.#request("/v1/agents"); }
  tools(){ return this.#request("/v1/tools"); }
  plugins(){ return this.#request("/v1/plugins"); }
  mcpTools(){ return this.#request("/v1/mcp/tools"); }
  invocations(){ return this.#request("/v1/invocations"); }
  invocation(id){ return this.#request("/v1/invocations/"+segment(id)); }
  schedules(){ return this.#request("/v1/schedules"); }
  missions(){ return this.#request("/v1/missions"); }
  mission(id){ return this.#request("/v1/missions/"+segment(id)); }
  createMission(body,key){
    if(typeof key!=="string" || !key || key.length>128) throw new Error("Stable mission idempotency key required");
    return this.#request("/v1/missions",{method:"POST",body,key});
  }
  controlMission(id,action){
    if(!["pause","resume","cancel"].includes(action)) throw new Error("Invalid mission action");
    return this.#request("/v1/missions/"+segment(id)+"/"+action,{method:"POST"});
  }
  grantAgent(body){return this.#request("/v1/agent-grants",{method:"POST",body});}
  revokeGrant(id){return this.#request("/v1/agent-grants/"+segment(id),{method:"DELETE"});}
  asset(id){ return this.#request("/v1/assets/"+segment(id)); }
  auditVerification(){ return this.#request("/v1/audit/verification"); }
  submit({agent_id,tool_id,arguments:args={}}, idempotencyKey) {
    if (typeof idempotencyKey!=="string" || !idempotencyKey || idempotencyKey.length>128) throw new Error("Stable idempotency key required");
    return this.#request("/v1/invocations",{method:"POST",body:{agent_id,tool_id,arguments:args},key:idempotencyKey});
  }
  schedule(body){ return this.#request("/v1/schedules",{method:"POST",body}); }
  registerAsset(body){return this.#request("/v1/assets",{method:"POST",body});}
  checkOwnership(id){return this.#request("/v1/assets/"+segment(id)+"/ownership-checks",{method:"POST"});}
}
function segment(id) {
  if (typeof id!=="string" || !/^[a-zA-Z0-9_-]{1,128}$/.test(id)) throw new Error("Invalid resource ID");
  return encodeURIComponent(id);
}
// Never expose arguments, output, wallet addresses, schemas or credentials to office telemetry.
export function invocationTelemetry(job) {
  return {id:job.id,status:job.status,agent_id:job.request?.agent_id,tool_id:job.request?.tool_id,created_at:job.created_at};
}
export async function snapshot(client) {
  const [health,goals,agents,tools,invocations,schedules,audit,missions] = await Promise.all([
    client.health(),client.goals(),client.agents(),client.tools(),client.invocations(),client.schedules(),client.auditVerification(), client.missions().catch(e=>{if(e.status===404)return null;throw e;})
  ]);
  return {contract:"nexus.v1", observed_at:new Date().toISOString(), health:{status:health.status,version:health.version},
    goals:goals.map(g=>({id:g.goal.id,title:g.goal.title,completed_runs:g.completed_runs,completion_ratio:g.completion_ratio})),
    agents:agents.map(a=>({id:a.id,name:a.name,goal_id:a.goal_id,tools:a.tools})),
    tools:tools.map(t=>({id:t.id,kind:t.kind,approval_required:t.approval_required,nft_required:!!t.nft_requirement})),
    invocations:invocations.map(invocationTelemetry),
    schedules:schedules.map(s=>({id:s.id,tool_id:s.tool_id,active:s.active,next_run:s.next_run,remaining:s.remaining})),
    chronos_available:missions!==null,
    missions:missions===null?[]:missions.map(m=>({id:m.id,title:m.title,goal_id:m.goal_id,status:m.status,round:m.round,max_rounds:m.max_rounds,next_run:m.next_run,expires_at:m.expires_at,step_count:m.step_count})),
    audit:{valid:audit.valid,checked:audit.checked}};
}
