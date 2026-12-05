# PixelHQ ULTRA engineering instructions

PixelHQ ULTRA is LoveLogicAI's flagship human-facing agent operating environment. Read docs/FLAGSHIP_ARCHITECTURE.md and docs/NEXUS_INTEGRATION.md before implementing cross-module work.

- Nexus is the capability kernel; CouncilOps is executive governance; Chronos is persistent workforce orchestration; DreamVault is evolving intelligence. PixelHQ is the common UI.
- Extend the existing interface instead of creating another standalone frontend. Keep service boundaries replaceable and use versioned contracts.
- Prefer real endpoints and observable execution. Mark simulations, planned functionality, stale data and unverified integration explicitly.
- Never ship browser service credentials or allow agent instructions to override local policy. Preserve authorization, budgets, cancellation and auditability.
- Preserve Git ownership and portable local operation independent of any paid host. Do not retire existing applications without verified migration and owner approval.
- For each change, state the module owner, acceptance tests, compatibility implications and rollback; run relevant tests/build before claiming success. Do not deploy or merge without the applicable authorization.
