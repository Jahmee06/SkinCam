# SkinCam

React pages (`frontend/`), Flask API (`backend/skincam/`), MongoDB, Claude for photo analysis. Read `docs/HOW_IT_WORKS.md` first.

## Rules

- Never commit, push or deploy. Jay does that.
- Never read, print or edit `.env`.
- Jay is learning. Explain why, name the file, and keep changes small enough to read.
- Never store photos, or log photos or reports.
- Jay designs this app. Don't restyle it or choose colors, art or wording unasked. Ask about the idea first, then help build it.
- Never add code or art from Adopt-A-Pet.
- Never add made-up doctors, reviews, results or accuracy figures.
- Reports describe and suggest. They never diagnose, name prescription medicines or give doses.
- Every scan lookup must include `auth.owner()`.
- The symptom, area and duration lists in `Scan.jsx` and `scans.py` must match.

## Comments
- Write comments like Jay: lowercase, short and casual, no period at the end.
- Good examples: "initialize flask n sql", "build user model", "login route"
- Only comment when the code isn't obvious. Most lines don't need one.
- No dramatic headers, no all caps, no long explanations.
- Only touch comments in the parts you're already changing.

## Commands

- Tests: `cd backend && python -m pytest`
- Build the pages: `cd frontend && npm run build`
- Run everything: `docker compose up --build`

When a bug is found, add it to `docs/FINDINGS.md` with its cause and lesson.
