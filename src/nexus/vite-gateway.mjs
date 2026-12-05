import { NexusClient, snapshot } from "./client.mjs";
// Local-only read projection. Public deployment needs authenticated per-user BFF.
export function nexusGateway() {
  function attach(server) {
    server.middlewares.use("/api/nexus/v1/snapshot", async (req,res)=>{
      res.setHeader("Content-Type","application/json");
      res.setHeader("Cache-Control","no-store");
      const finish=(status,body)=>{res.statusCode=status;res.end(JSON.stringify(body));};
      const host=req.headers.host||"";
      if (!/^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(host) ||
          !["127.0.0.1","::1","::ffff:127.0.0.1"].includes(req.socket.remoteAddress) ||
          (req.headers.origin && !["http://"+host,"https://"+host].includes(req.headers.origin)) ||
          req.headers["sec-fetch-site"]==="cross-site") return finish(403,{error:"Local office access only"});
      if (req.method!=="GET") return finish(405,{error:"Read-only projection"});
      if (req.url!=="/" && req.url!=="") return finish(404,{error:"Unknown route"});
      if (!process.env.NEXUS_URL || !process.env.NEXUS_READ_TOKEN) return finish(503,{error:"Nexus not configured"});
      try {
        const client=new NexusClient({baseUrl:process.env.NEXUS_URL,token:process.env.NEXUS_READ_TOKEN});
        return finish(200,await snapshot(client));
      } catch {
        return finish(503,{error:"Nexus unavailable or authorization expired"});
      }
    });
  }
  return {name:"pixelhq-nexus-local",configureServer:attach,configurePreviewServer:attach};
}
