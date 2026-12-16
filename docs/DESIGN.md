# Make it yours

Everything works, and the look is plain on purpose. The design is your part.

Run `docker compose up --build` and keep http://localhost:5173 open. Each time you save a file, the page updates by itself.

## Where to change things

| To change | Open |
|---|---|
| Colors, fonts, how round things are | `frontend/src/theme.css` |
| Spacing and layout | `frontend/src/styles.css` |
| The homepage | `frontend/src/pages/Home.jsx` |
| The top menu and footer | `frontend/src/App.jsx` |
| Doctor cards | `frontend/src/parts/DoctorCards.jsx` |
| The browser tab icon | `frontend/public/icon.svg` |

## Start with three small changes

1. In `theme.css`, change `--purple` to a color you like. Change `--purple-dark` to a darker version of it.
2. Set `--button-corner` to `0`, then to `1rem`. Which one feels like SkinCam?
3. Rewrite the headline in `Home.jsx` in your own words.

## Questions to decide your look

- How should someone feel when they open this: calm, cared for, or confident?
- If SkinCam were a place, what would it be? A clinic, a bathroom shelf, a friend's room?
- What's the one thing people should remember about the homepage?

Sketch it on paper before you code it. It's faster to change.

## Add your own picture

1. Put the file in `frontend/public/`, for example `logo.png`.
2. Use it in a page: `<img src="/logo.png" alt="SkinCam" />`

Use art that you made or have permission to use.

## Keep these whatever you design

- Text is easy to read against its background.
- "Get care today" stands out more than anything else on a report.
- The notes saying this isn't a diagnosis stay visible.
- It works on a phone.

## Getting help without giving up your ideas

Tell Claude your idea and ask for help building it:

```
I want the homepage to feel like a bathroom mirror. Ask me questions about my idea before you write any code.
Use the tutor agent to show me how to center this
```
