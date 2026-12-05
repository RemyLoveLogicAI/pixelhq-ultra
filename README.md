# PixelHQ ULTRA — LoveLogicAI flagship

One sovereign agent operating environment. PixelHQ is the common human-facing interface; Nexus is its capability kernel, CouncilOps its executive governance system, Chronos its persistent workforce coordinator, and DreamVault its evolving intelligence.

Read the [flagship architecture decision](docs/FLAGSHIP_ARCHITECTURE.md) and [Nexus integration runbook](docs/NEXUS_INTEGRATION.md). The four-module office navigation is an incremental integration: actual Nexus records are available when configured locally; full CouncilOps, Chronos and DreamVault services are not yet connected.

## Existing office and observability

The React office, A2A engine, terminal bridge and knowledge graph remain in place. Existing static demo (not verified as the current branch): https://dist-zzexctvg.devinapps.com

Do not create separate frontends for flagship capabilities. Keep service boundaries portable, versioned and independently replaceable. See [engineering instructions](AGENTS.md).
