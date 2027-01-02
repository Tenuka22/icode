This is a Blood library package (package.blood + .blood files).
Purpose: design system shared by the graphical apps. Components draw; they hold no app state.
May depend on: Blood's ui packages. Never on core, protocol, modules or apps.
Caps: none.

Read DESIGN.md before changing how anything looks, and README.md for the API.

- Every clickable thing is a `pressable`. Do not write hover or press handling again.
- Motion: pick a category from tokens/tempo.blood. Use `on_off` for a state, `pulse` for an event.
- A new component shows in apps/showcase in every state it has, in both themes.
- icons/data.blood is generated. To add an icon, edit icons/generate.mjs and run it with Bun.
- Windows draws at most 4096 triangles a window and drops the rest silently. An icon is about 65, twice
  that while the theme changes. Keep a screen under 25 icons or so, plus one piece of artwork.

Run `blood check` and `blood test design` after edits.
