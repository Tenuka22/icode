# Decision 0001: Platform proof (Phase 0)

Date: 2027-01-01. Blood version pinned: 0.0.25.

## Results

| Probe | Result | Notes |
|---|---|---|
| ui window on Windows | Partial | `ui.app.run` compiles and links on Windows (`blood build` ok). Runtime window not opened/verified in this agent session (no interactive display). Blood marks Windows experimental. |
| ui.web WebAssembly page | Not verified | `wasm32-wasip1` toolchain works for a stdio hello world. A `ui.web` surface app was not compiled in this run; needs a dedicated web host glue. |
| Android build with ui.android | Untested | No Android SDK / NDK / Java installed in this environment. |
| iOS build | Untested | No macOS / Xcode available. |
| Child process + JSON-RPC, kill and replace | Not yet probed | `std.sys.Process` / `std.sys.spawn_io` available; jsonrpc package present. Will be exercised in Phase 2 supervisor. |
| bsqlite write and read | Partial | `bsqlite` package added, `blood check` passes on a write/read program. Run timed out on first native build; API surface confirmed (`Database.open_rw`, `exec`, `query`). |

## Conclusion

Native Windows builds work with Clang 16+. WebAssembly target works for stdio programs. Android and iOS cannot be verified here and are marked untested. No platform blocker found for the Windows/Linux server and CLI parts. Proceed to Phase 1.
