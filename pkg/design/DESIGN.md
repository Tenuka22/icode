# How icode looks

Calm gray daylight in the light theme, warm charcoal in the dark one. Controls are black and white.
Color is only ever light: a horizon behind the window, a band across the top, the artwork.

## References

Open these before designing. They are other people's work: take the decisions, not the drawings, and
do not commit their images.

| Reference | What we take from it |
|---|---|
| [Seto, AI workspace](https://dribbble.com/shots/26957747-AI-Workspace-Dashboard-UI-Design-Seto), HALO LAB | The light theme. One sheet over a gray sky that turns peach and coral at the foot. White pill on the selected item. Centered artwork and welcome. White chat history card. Outlined composer with pill tools. Slate profile card. |
| [AI Workspace Dashboard](https://dribbble.com/shots/27094081-AI-Workspace-Dashboard), Stephen Sowunmi | The dark theme. Warm charcoal, not blue-black. A red to orange band that fades out within a third of the page. Tighter corners. Near-invisible hairlines. |
| [AI team management](https://www.pinterest.com/pin/618963542566675186/), HALO LAB | For dashboards: headings sit straight on the sheet, one card in a row carries color, the rest stay white. |
| [Health dashboard](https://www.pinterest.com/pin/1005991635540544303/) | For figures: a large number, a small unit, a one-word verdict, and a soft wash of color only where it means something. |
| [Chatbot interface](https://www.pinterest.com/pin/1128714725398616003/) | For chat: a plain text history grouped by day, one black button, suggestions with no boxes around them. |
| [Nexa AI](https://www.pinterest.com/pin/281404676713498178/) | For a top navigation instead of a sidebar: one black pill among plain words; prompts as chips over the composer. |

## Patterns

**Structure**
- One sheet with a hairline between sidebar and page. Not separate floating panels.
- At most one raised card region per screen. Group everything else with space and hairlines.
- Headings sit on the sheet. A box needs a reason: it can be clicked, or it scrolls on its own.

**Color**
- Neutrals do the work. The strongest action is ink (black in light, white in dark), one per view.
- Green, amber and red mean success, warning and danger, and nothing else.
- `art_cool`, `art_warm` and `art_core` are for artwork, progress, the caret and the working glyph.
  Never text, never a button.
- All text passes 4.5:1. The references often do not; ours has to. A test checks it.

**Shape**
- Light: controls are capsules. Dark: the same controls with tighter corners. Use `t.c.corner(height)`.
- Cards 18, panels 22, the sheet 28.
- Light separates with soft wide shadows, dark with hairlines.

**Type**
- One family, the system's. Hierarchy comes from size and weight: 42 for a welcome, then a long drop to 20, 15, 14.
- Secondary text is gray and regular. Titles over it are ink and medium.
- Sentence case. No all-caps labels.

**Icons**
- ReIcon only. Outline in light, filled in dark; `icon` decides.
- Inactive gray, active ink. Gradient icons (`icon_art`) only on action cards and empty pages.

**Motion**
- It answers something the user did, or says something changed. Nothing loops except real waiting.
- The selection travels, it does not blink. Icons swell or turn once as a state arrives.
- Nothing changes width while it loads.

## What makes a screen look generated

The first version of this system did most of these, and was rightly rejected:

- A blue or purple accent, chosen by nobody. Blue and peach glows on near-black.
- An icon in a tinted rounded square at the top of each card.
- Every section in its own frosted card, all the same radius.
- The same card grid on every page, whatever the page is for.
- Gradient text, emoji as icons, sparkles on things that are not AI.
- Copy that sells ("Supercharge your workflow"). Say what the thing does.

Test: cover the logo. If it could be any other product, it is not finished.

## Finding references

For a kind of screen not covered above:

1. Name the screen by what people do on it ("review a diff beside a chat"), not by style ("glass dashboard").
2. Search Dribbble and Pinterest in a browser: `https://dribbble.com/search/<words>`,
   `https://www.pinterest.com/search/pins/?q=<words>`. An agent with omp uses the user's own browser:
   `browser.open({ name, app: "relay", url })`. Plain fetches are refused.
3. If a site asks to confirm you are human, stop and ask the user to do it. Do not try to get past it.
4. Open the two or three closest at full size and measure: colors by sampling pixels, then spacing,
   radii, text sizes. Write down what each one decides that the others do not.
5. Prefer shots of real work, with real content, over neon mockups on a laptop.
6. Check every idea against the patterns above. Where they disagree, these win, unless the user says otherwise.
7. Add a row to the table for each reference you used: link, maker, what was taken. Remove rows nothing uses.
