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

### Previews in pull requests

A pull request that adds or changes anything visible shows it in a "Previews" section: each changed part,
in light and dark, plus any menu, dialog or state that changed. For a change, put before beside after.

1. Render the changed parts from the code being submitted, with the steps in `apps/showcase/capture.blood`.
2. Look at every image. The repository is public: no real names, paths, keys or conversations.
3. Commit them to `pr-NUMBER/` on the `pr-previews` branch. It is never merged, so `main` stays small.
4. Link them as `https://raw.githubusercontent.com/Tenuka22/icode/pr-previews/pr-NUMBER/FILE.png`.
5. Update them when a later push changes how something looks.
