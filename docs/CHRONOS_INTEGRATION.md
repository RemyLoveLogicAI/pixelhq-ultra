# Chronos and Nexus 1.1

Chronos is the durable workforce subsystem of PixelHQ, not a new frontend. The accompanying source release, PixelHQ-Nexus-Chronos-v1.1.zip, is an additive upgrade to the previously delivered Nexus Python service. SHA-256: 9d2cc67da1dd3dd8260e38d3db33acb24a5d8dbcd3cc7579f0138de78a8ffe74. The backend archive is delivered separately and is not vendored in this branch.

## Integration

Stop API and workers, back up the existing Nexus database using its CLI, extract the upgraded source, install requirements, and preserve existing DB path, signing key and registry configuration. Start the API and an independent worker using the release CHRONOS.md instructions. Set NEXUS_URL and a separate NEXUS_READ_TOKEN on the local PixelHQ server; select Chronos > Missions. The office is read-only, displays actual mission summaries, and explicitly labels an older Nexus server as unavailable. Never expose the local proxy or service tokens publicly.

## Contracts

- POST /v1/missions: operator schedule + invoke scopes, stable Idempotency-Key. Goal-linked DAG, bounded duration and rounds. Steps reference registered agents and tools.
- GET /v1/missions: owner-scoped list, no raw arguments or results in office projection.
- GET /v1/missions/{id}: checkpoints with round, step key, invocation ID, status and canonical result hash.
- POST /v1/missions/{id}/pause, /resume, /cancel: operator controls; running work may finish.
- POST /v1/agent-grants: operator write + invoke creates a short-lived token for one agent and tool subset. Delegates can submit, read and cancel only their own grant's invocations, cannot approve, schedule or read owner-wide data.
- GET /v1/agent-grants and DELETE /v1/agent-grants/{id}: metadata and revocation; pending/queued work is cancelled. Already dispatched calls may finish.

The Python service owns durable mission state and uses the existing Nexus queue and policy checks. No duplicate executor in PixelHQ. Unknown remote outcomes fail closed instead of blind replay. Mission output hashes are not signed receipts. Existing v1 clients remain compatible; missing mission route (404) is a supported older-service case, not simulated data.

## Evidence and open gates

18 Python tests passed on the delivered source. Local actual HTTP API and independent worker executed two goal-linked agent steps in dependency order, validated result hashes and audit consistency, and preserved terminal state after worker restart. No real 24-hour soak or multi-host test. Local HS256 delegated identity is not enterprise OIDC. Full browser/build verification, authenticated BFF, signed receipts, dynamic model planning, actual Obsidian synchronization and provider integration remain open. Keep main untouched until reviewed.
