# SkinCam

Take a photo of a skin concern and get a plain-language report: what it looks like, what it could be, and how soon to have someone check it. Then find a real dermatologist near you.

SkinCam gives general information. It does not diagnose.

## Stack

| Part | Tool |
|---|---|
| Pages | React, Vite |
| Server | Python, Flask |
| Database | MongoDB |
| Photo analysis | Claude API, with structured outputs |
| Doctor listings | U.S. NPI registry |
| Packaging | Docker |

## Run it

1. Install [Docker Desktop](https://www.docker.com/products/docker-desktop/) and open it.
2. Copy `.env.example` to `.env`. Fill in `FLASK_SECRET_KEY` and `ANTHROPIC_API_KEY`.
3. Run `docker compose up --build`.
4. Open http://localhost:5173.

## Run the tests

```
cd backend
python -m venv venv
venv\Scripts\activate        # Mac or Linux: source venv/bin/activate
pip install -r requirements-dev.txt
python -m pytest
```

The tests use a stand-in database and a stand-in Claude, so they cost nothing.

## Learn more

- [Make the design yours](docs/DESIGN.md)
- [How it works](docs/HOW_IT_WORKS.md)
- [What was wrong and what it taught us](docs/FINDINGS.md)
- [Going live](docs/GO_LIVE.md)
- [Using the agents](docs/AGENTS.md)

## Credits

SkinCam began as a Knight Hacks project at [kateye31/SkinCam](https://github.com/kateye31/SkinCam). Its project structure follows [Adopt-A-Pet](https://github.com/jmags14/Adopt_A_Pet), a WEECS team project led by Jenna Maguire. This version is by [Jahmeelay Germinal](https://github.com/jahmee06).
