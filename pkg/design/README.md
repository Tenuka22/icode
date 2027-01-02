# design

icode's components, on Blood's `pkg/ui`. How it should look is in [DESIGN.md](DESIGN.md). See all of it
running with `blood run showcase.main`.

## Use it

```blood
fn draw(s: App, t: design.Theme, mut v: ui.View<Msg>) {
    design.button(mut v, t, "save", "Save", design.ButtonSpec { kind: .Primary, status: s.saving }, .Save)
}

pub fn main() -> u8 {
    provide { ui.WindowHost } {
        design.run("My app", design.WindowSize { w: 1280.0, h: 820.0 }, App {}, |s: App| s.mode, draw, on)
    }
}
```

An app depends on `design`, and on `ui` and `ui.app` with `allow_ffi: true` (see `apps/showcase/package.blood`).

Calls read the same way: view, theme, key, words, spec, message. The app owns all state, including which
menu is open. Keys must be unique among siblings. Every `*Spec` has defaults; its fields are documented where
it is declared.

## Themes, icons and motion

- `run` hands `draw` a `Theme` that follows the app's `Mode`. Colors are `t.c.*`. A change of mode blends the
  whole palette, so everything moves together and icons fade between outline and filled.
- `icon`, `icon_posed`, `icon_morph` (one into another), `animated_icon` (plays a `Gesture` each time a count goes up), `icon_art`, `bloom`.
- `on_off(v, name, on, token)` gives 0 to 1 and the way between. `pulse(v, name, count, token)` runs 1 to 0 once per count.
  Tokens in `design.tempo`: `FEEDBACK`, `PRESS`, `STATE`, `PANEL`, `MODAL`, `EMPHASIS`, `THEME`, `HINT`.
- The system's reduced-motion setting is followed: springs land at once.

## States

| State | Means | Looks |
|---|---|---|
| Default | At rest | |
| Hover | Pointer over it | A veil, or a lift on cards; icons lead a little |
| Focus | Has the keyboard | pkg/ui's ring; fields darken their edge |
| Pressed | Held down | 97% size, springs back |
| Selected, active | Chosen | The pill travels here; ink replaces gray |
| Disabled | Cannot be used | Faded; takes no click and no focus |
| Loading | Working | Spinner in place of the label, same width, ignores clicks |
| Success, Error | How it went | Check or cross grows in on green or red |

`t.posed(.Hover)` draws controls held in a state, for the showcase.

## Components

| Group | |
|---|---|
| Foundation | `text`, `heading`, `surface`, `backdrop`, `container`, `divider`, `divider_v`, `pressable`, `float`, `tooltip` |
| Inputs | `button`, `icon_button`, `checkbox`, `check_mark`, `radio`, `switch`, `slider`, `text_input`, `search_input`, `text_area`, `input_group`, `select` |
| Navigation | `sidebar`, `sidebar_item`, `sidebar_label`, `tabs`, `tab_item`, `tab_panel`, `breadcrumbs`, `navigation_menu`, `top_bar`, `dropdown_menu`, `context_menu` |
| Layout | `app_shell`, `main_content`, `split_panel`, `panel`, `card`, `action_card`, `grid` |
| Feedback | `dialog`, `modal`, `actions`, `toasts`, `notification`, `progress_bar`, `loading_indicator`, `spinner`, `skeleton`, `empty_state` |
| Data | `avatar`, `avatar_group`, `badge`, `count`, `tag`, `removable_tag`, `list`, `list_item`, `table`, `data_row`, `stat_card` |
| Workspace | `prompt_composer`, `prompt_input`, `send_button`, `attachment_button`, `tool_pill`, `model_selector`, `message_bubble`, `ai_response`, `generation_status`, `tool_action_card`, `conversation_list`, `chat_history_item`, `profile_card` |

Stack, flex container, spacer and scroll area are `v.col`, `v.row`, `v.spacer` and `v.scroll`. Wrapping them would add nothing.

Dialogs, context menus and toasts go after `app_shell` in the same container. Always declare a dialog, open or
not: it has to exist while closed to animate. Pass `menu_open` to `app_shell` so a click elsewhere closes a menu.

## Limits in Blood 0.0.25

- Blur behind glass works only on macOS. Elsewhere glass is a tint, a lit rim and a sheen.
- `pkg/ui` has no SVG paths, so icons are triangulated ahead of time. Windows draws 4096 triangles a window and drops the rest.
- A view cannot ask what is pressed, so `run` tells it. Under `ui.app.run`, press animations do not play.
- `text_area` has no selection, undo or clipboard: pkg/ui has no desktop multi-line field that edits by itself. Single-line fields have all three.
- Menus are walked with Tab, Enter and Escape, not the arrow keys.
