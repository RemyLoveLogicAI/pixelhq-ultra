# Nexus integration — PixelHQ ULTRA
This branch adds a local read-only office desk to the existing React office, not a separate SPA. The server-side NexusClient is the shared adapter for future CouncilOps, agents, memory and office capabilities. Nexus owns execution and permissions; A2A messages and animated avatars are not authorization.

## Run locally
1. Extract the supplied CouncilOps-Nexus-API-v1.zip separately. Follow its README, start API and worker, and create a read-scoped token for your chosen existing subject. Owner records are isolated by JWT subject.
2. In the PixelHQ shell set NEXUS_URL=http://127.0.0.1:8000 and NEXUS_READ_TOKEN to the read-scoped token. Never use a VITE_ prefix or commit tokens. Restart when token expires.
3. npm ci (or npm install if no lockfile), then npm run dev. Open the loopback URL and click PIXELHQ / Command Center. For local build: npm run build and npm run preview. No remote access is enabled by this integration.
4. Run npm test. For a real invocation use the Nexus package examples/smoke.py with its documented operator token and worker. The dashboard shows records for the same owner, including failed and pending jobs.

## Flagship navigation
Nexus shows Tools and Audit; CouncilOps shows Goals; Chronos shows Agents, Jobs and Schedules. These are projections of existing Nexus records, not independently implemented subsystems. DreamVault is labeled planned / not connected. See [flagship architecture](FLAGSHIP_ARCHITECTURE.md).

## Integration contract
- CouncilOps: server-side submit with registered agent_id, tool_id, arguments and a stable mission/round/step idempotency key; poll invocation(id); wait for approval or terminal state. Never auto-approve.
- Teams: register goals/agents using Nexus API and explicit tool grants. Separate agent credentials from operator credentials. v1 isolation is owner-level; a true multi-tenant delegated agent identity model is still required.
- Memory / 4D second brain: use registerAsset for **approved public/shareable content only**; Nexus stores a hash and metadata. Full vault sync, classification, redaction and memory access policy are not implemented here. Keep local private memory separate.
- Virtual office: projection reads goals, agents, tools, jobs, schedules, audit status from v1. It strips invocation arguments and results and does not claim the terminal simulation is real work. First page only.
- NFTs: use asset and ownership-check APIs, never treat ownership as a permission grant.
- MCP: configured tools appear in registry; actual protocol negotiation remains Nexus responsibility.

## Limits and next gates
No production BFF authentication, public hosting, signed receipts, distributed workers, full MCP SDK, cognitive scheduler, Obsidian access, or 24h soak proof in this branch. Vite middleware is local development/preview only. For production implement per-user OIDC BFF, principal delegation, CSRF controls and policy-scoped projections. Preserve static deployment (disconnected state), never proxy a shared operator token publicly. Separate persistent orchestration from UI. Add durable mission round state, checkpointed memory, outbox, leases and live runtime integration before declaring autonomous teams operational.
Rollback: revert branch/PR; Nexus state remains external and untouched.
