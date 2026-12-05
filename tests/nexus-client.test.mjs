import test from "node:test";
import assert from "node:assert/strict";
import { NexusClient, invocationTelemetry, snapshot } from "../src/nexus/client.mjs";
const response=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json"}});
test("requires safe origin and a stable idempotency key",async()=>{
  assert.throws(()=>new NexusClient({baseUrl:"http://external.example",token:"x"}));
  const calls=[];
  const c=new NexusClient({baseUrl:"http://127.0.0.1:8000",token:"x",fetchImpl:async(u,o)=>{calls.push([u,o]);return response({id:"job"},202);}});
  assert.throws(()=>c.submit({agent_id:"a",tool_id:"t"}));
  await c.submit({agent_id:"a",tool_id:"t",arguments:{text:"proof"}},"mission:step:1");
  assert.equal(calls[0][0],"http://127.0.0.1:8000/v1/invocations");
  assert.equal(calls[0][1].headers["Idempotency-Key"],"mission:step:1");
  assert.equal(calls[0][1].redirect,"error");
});
test("failed authorization never becomes success",async()=>{
  const c=new NexusClient({baseUrl:"https://example.com",token:"x",fetchImpl:async()=>response({detail:"secret"},403)});
  await assert.rejects(c.goals(),e=>e.status===403&&!e.message.includes("secret"));
  assert.throws(()=>c.invocation("../audit"));
});
test("office telemetry excludes payloads and output",()=>{
  assert.deepEqual(invocationTelemetry({id:"j",status:"running",created_at:1,request:{agent_id:"a",tool_id:"t",arguments:{private:1},wallet:"x"},result:{secret:1}}),{id:"j",status:"running",created_at:1,agent_id:"a",tool_id:"t"});
});
test("snapshot reads actual contract shapes without inventing state",async()=>{
  const values={"/health":{status:"ok",version:"1.0.0"},"/v1/goals":[{goal:{id:"g",title:"Goal"},completed_runs:1,completion_ratio:0.5}],"/v1/agents":[],"/v1/tools":[{id:"t",kind:"mcp",approval_required:true,nft_requirement:{}}],"/v1/invocations":[],"/v1/schedules":[],"/v1/audit/verification":{valid:false,checked:2},"/v1/missions":[{id:"m",title:"Mission",goal_id:"g",status:"waiting",round:2,max_rounds:3,next_run:1,expires_at:2,step_count:4,private_payload:"hidden"}]};
  const c=new NexusClient({baseUrl:"https://example.com",token:"x",fetchImpl:async u=>response(values[new URL(u).pathname])});
  const s=await snapshot(c);assert.equal(s.contract,"nexus.v1");assert.equal(s.goals[0].completed_runs,1);assert.equal(s.tools[0].nft_required,true);assert.equal(s.audit.valid,false);assert.equal(s.chronos_available,true);assert.equal(s.missions[0].round,2);assert.equal("private_payload" in s.missions[0],false);
});

test("mission controls are server-side and reject unknown actions",async()=>{
 const calls=[];const c=new NexusClient({baseUrl:"https://example.com",token:"x",fetchImpl:async(u,o)=>{calls.push([u,o]);return response({id:"m"},201);}});
 assert.throws(()=>c.createMission({}));assert.throws(()=>c.controlMission("m","delete"));
 await c.createMission({goal_id:"g"},"stable");await c.controlMission("m","pause");assert.equal(calls[0][1].headers["Idempotency-Key"],"stable");assert.equal(calls[1][0],"https://example.com/v1/missions/m/pause");
});
