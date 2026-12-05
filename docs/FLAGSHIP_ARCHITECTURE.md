# PixelHQ ULTRA — flagship architecture decision

Status: product direction accepted by owner; implementation incremental on integration/nexus-v1. This is an architectural decision, not a claim that every module is operational.

## One product, four replaceable subsystems

| Module | Owns | Must not own |
| --- | --- | --- |
| Nexus | Capability registry, identity and policy enforcement, invocation admission, execution records, optional NFT entitlements | Strategic goals, model judgment, private memory |
| CouncilOps | Goals and their outcome measures, deliberation, decision records, proposed orders and approval requests | Cryptographic authority or execution bypasses |
| Chronos | Mission graphs, team delegation, leases, checkpoints, retry budgets, cancellation, scheduling and recovery | Independent permission grants or silent goal expansion |
| DreamVault | Local Obsidian-compatible memory, provenance, consolidation, pattern discovery and dream hypotheses | Automatic authorization of new goals or tool calls |
| PixelHQ ULTRA | One human interface, office visualization, navigation, accessibility, status and control requests | Browser-held service tokens, durable job scheduling or authoritative runtime state |

Nexus v1 currently also persists goals, agents and schedules; do not create duplicate tables simply to match this target ownership map. Extract responsibilities using migration and compatibility contracts once operational evidence warrants it. CouncilOps governs intent; Nexus policy enforces authority; Chronos coordinates execution; DreamVault preserves evidence and proposes insights.

## Contract rules

- Keep the existing Nexus /v1 API stable. Add compatible fields or separately version new contracts; publish OpenAPI and contract tests.
- Use stable IDs for goals, missions, rounds, agents, invocations, artifacts and trace correlation. A durable mission step supplies a stable idempotency key. Persist the returned invocation ID before moving to dependent work.
- Server-side adapters only. No service bearer credentials, raw private context, wallet secrets or execution payloads in the frontend. NFT ownership is an extra entitlement condition, never a privilege grant.
- Target event envelope (not yet a live API): event_id, event_type, schema_version, occurred_at, trace_id, goal_id, mission_id, producer, data_classification, payload. Use at-least-once delivery with deduplication, durable outbox and replay checkpoints.
- Preserve the existing A2A and terminal bridge as observability inputs. Simulation and verified runtime activity must be distinctly labeled.
- Memory updates are provenance-linked, classification-aware and reviewable. Dreams produce hypotheses, not automatic execution authority. Keep sensitive vault contents local.
- Operator can pause, revoke, cancel or bound all long-running objectives. External side effects require appropriate authorization, and unknown outcomes must be reconciled before retry.
- Fail closed when a service is unavailable. A disconnected or planned module must never display invented health, audit, cost or completion figures.

## Integration and migration order

1. Existing draft PR: mount the Nexus projection inside PixelHQ and organize navigation under four subsystem names. Verify build, browser behavior and local real API compatibility.
2. Production boundary: OIDC/BFF, delegated agent principals, tenant isolation, revocation, security tests; preserve local standalone mode.
3. Chronos: durable goal-linked mission graph, worker leases/fencing, checkpoints and per-mission budgets; crash/restart and 24h soak tests. Reuse existing Nexus job records.
4. CouncilOps: multi-round decision records, team fan-out/fan-in, independent validation and policy-authorized invocation proposals; no direct provider-to-executor bypass.
5. DreamVault: approved vault access, provenance, bounded consolidation and scheduled dream reports; no silent promotion of speculative memories or goals.
6. Replaceable provider adapters (Hermes, OpenClaw, Ollama, LM Studio, OpenHuman, MCP SDK), signed audit receipts with external checkpoints, and functional office objects mapped to real authorized capabilities.
7. Portability: reproduce on the Mac mini without Replit, backup and restore data, rotate credentials and verify operation after losing hosted access.

## Product gate

No new independent frontend for a feature already belonging to the flagship. A new UI surface lives inside PixelHQ unless a documented accessibility, security, or deployment constraint requires an exception. Existing apps stay available until their data and behavior are migrated and tested; do not delete, shut down, or merge repositories automatically. Separate deployable services remain allowed. Every PR identifies module ownership, contract changes, migration/rollback, and evidence of real execution. No proof, no claim.

Current scope: module navigation and local Nexus read projection only. Full integration of CouncilOps, Chronos and DreamVault is not completed by this decision.
