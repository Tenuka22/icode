# icode architecture

icode is a coding agent harness. It has a desktop app, native mobile apps (remote control only), a web app (WebAssembly), an API server (cloud), a local server, and a CLI.

## Layout

- apps/: cli, desktop, mobile, web, cloud, local, showcase (every design component, for looking at)
- pkg/: core, protocol, ports, kernel, harness, runner, server, client, views
- modules/: model_*, store_*, tool_*, auth_*, secrets_*
- docs/: architecture, decisions

## Dependency rules

1. ports defines services. modules implement them. Only apps wire implementations with provide.
2. pkg never depends on modules or apps. Modules never depend on each other.
3. protocol depends only on std and core.
4. Caps are set on every package. core, protocol, ports and harness need no host access.
5. CI fails on a forbidden dependency (scripts/check-deps.sh).

## Hot swapping

Three tiers. Tier 1: runtime swap via separate process JSON-RPC over stdio (default). Tier 2: in-process native reload (dev convenience only, ELF/Mach-O). Tier 3: build-time swap for web/mobile. Kernel, supervisor and protocol are not hot swappable.

## Security

Local server binds 127.0.0.1 by default. Clients pair with tokens. Origin checked for browsers. Secrets in OS keychain. Use crypto.awslc and tls.awslc for real traffic. Local mode sends nothing to cloud.
