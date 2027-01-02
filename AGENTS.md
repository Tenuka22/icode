# Working in icode

- Blood 0.0.25. Run `blood check` and `blood test` after edits. `docs/architecture.md` has the package rules.
- Each package has its own `AGENTS.md`; read it before editing there.

## Anything a user will see

Read [pkg/design/DESIGN.md](pkg/design/DESIGN.md) before building or changing a screen. It says what
icode looks like, which references that comes from, and how to find new ones.

1. Build from `pkg/design`. If a component is missing, add it there, not in the app.
2. No literal colors, radii, durations or font sizes outside `pkg/design/tokens` and `pkg/design/theme`.
3. For a screen unlike any we have, look at references first (DESIGN.md, "Finding references"). Do not
   design from memory or from a written description: that is how this project got a generic first draft.
4. Look at what you made, in both themes, before calling it done: `showcase page=NAME dark out=FILE.png`.
