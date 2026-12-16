# How SkinCam works

## The big picture

```
Browser (React)  -->  Flask server  -->  Claude      writes the report
                           |--------->  MongoDB     keeps accounts and reports
                           |--------->  NPI registry  lists real dermatologists
```

The browser never talks to Claude directly. If it did, your API key would be in the page for anyone to copy.

## Follow one scan

Open these files side by side and trace a photo through them.

1. **`frontend/src/pages/Scan.jsx`** collects the photo and the choices, then calls `api('/scans', ...)`.
2. **`frontend/src/api.js`** sends it to Flask. Every request goes through this one file.
3. **`backend/skincam/scans.py`**, `create()`, receives it. It checks the photo, then the limits, then the choices.
4. **`backend/skincam/analysis.py`**, `prepare()`, opens the photo and saves a fresh copy in memory. This proves it's really an image and removes hidden data such as GPS location.
5. **`analyze()`** in the same file sends it to Claude with two things: `SYSTEM`, which sets the rules, and `SCHEMA`, which fixes the shape of the answer.
6. **`scans.py`** saves the report to MongoDB. The photo is dropped.
7. **`frontend/src/pages/Result.jsx`** loads the report by its id and displays it.

The end of the report uses `frontend/src/parts/DoctorSearch.jsx`. The Doctors page uses the same file, so a fix in one place fixes both.

## How it compares to Adopt-A-Pet

The two apps have the same shape, which makes them good to study together.

| Step | Adopt-A-Pet | SkinCam |
|---|---|---|
| Add a photo | A dog | A skin concern |
| Work out what it shows | Your team's fine-tuned ResNet50 | Claude, through its API |
| Find listings near a ZIP code | RescueGroups API | NPI registry |
| Open details, then save | Saved pets | Saved doctors |
| Stay signed in | A JWT token that the page stores | A signed cookie that the page's code can't read |
| Run it | React, Flask, MongoDB, Docker Compose | The same |

SkinCam follows that skeleton: a `backend` folder, a `frontend` folder, and a `docker-compose.yml` that starts three parts (`mongo`, `backend` and `frontend`). The code, design and artwork are SkinCam's own.

## Three Dockerfiles

- `backend/Dockerfile` and `frontend/Dockerfile` are for working on the app. `docker compose up` uses them, and your edits show up without a rebuild.
- The `Dockerfile` in the main folder is for the live site. It packs everything into one image.

## Ideas worth knowing

**Components and state.** A React page is a function that returns what to show. `useState` holds values that change. When one changes, React redraws the page.

**Documents instead of tables.** The old version used SQL tables with fixed columns. MongoDB stores each scan as one document, with the whole report nested inside it.

**Sessions.** After you log in, the server gives your browser a cookie holding your user id. The cookie is signed with `FLASK_SECRET_KEY`, so it can't be edited without the server noticing.

**Guests.** A guest gets a random id in that same cookie. Their reports carry an `expires_at` date, and MongoDB deletes them once it passes. Signing up moves the reports to the new account.

**Two-stage Docker build.** This is the main folder's Dockerfile. Stage 1 uses Node to turn React into plain files. Stage 2 is Python only and copies those files in, so the image you ship doesn't contain Node.

## Try these to learn

1. Add "Bumps" as a symptom. You'll need to change `Scan.jsx` and `scans.py`. What happens if you change only one?
2. Read `test_other_people_cannot_read_or_delete_a_scan`, then remove `**auth.owner()` from `find()` in `scans.py`. Run the tests and see what breaks. Put it back.
3. Change one sentence in `SYSTEM` and scan the same photo twice. What changed?
