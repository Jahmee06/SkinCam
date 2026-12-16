# Findings

What we found in the original SkinCam, what changed, and the lesson in each. The first three were confirmed by running the old code. The rest came from reading it.

## Broken features

| Found | Why it happened | Now | Lesson |
|---|---|---|---|
| A fresh install wouldn't start | `flask-login` was used but missing from `requirements.txt` | Every package is listed | Test installs in an empty environment |
| The dashboard always crashed | `selectarr` was a typo for `selectattr` | Rebuilt as the Saved page, with a test | Open every page before you ship |
| Guests never saw their results | The line that shows results sat inside `if current_user.is_authenticated` | Guests get a report that lasts 24 hours | In Python, indentation changes what the code does |
| "View sample report" had no report | It opened the results page with no data | There's a real sample report | Check every button, including minor ones |
| Symptoms were ignored | The choices were buttons that never joined the form | They're sent to Claude with the photo | A form only sends named inputs |
| Dropped photos weren't sent | The preview changed, but the file input didn't | Dropped photos are kept and sent | A preview doesn't prove the upload works |

## Trust and safety

| Found | Now | Lesson |
|---|---|---|
| The dermatologists, ratings and distances were made up | Listings come from the NPI registry, with no ratings | Placeholder data must go before launch, above all in a health app |
| "Matched symptoms" showed the same four for everyone | Only what the person chose is shown | Never present sample content as a result |
| Results showed a number like "85%" | Weak, possible or strong match | An AI's confidence number isn't a measured accuracy |
| Results gave a condition but not how soon to act | Each report has an urgency level | Ask what the person needs to do next |
| Page text said photos were "processed privately" | The page says the photo goes to Anthropic, and asks first | Say plainly where data goes |

## Security and cost

| Found | Now | Lesson |
|---|---|---|
| Anyone could scan without limit, on your API bill | 10 scans an hour per visitor, plus a daily limit for the whole site | Any public page that costs money needs a cap |
| Full AI replies were printed to the server log | Only errors are logged | Logs are stored data too |
| No limit on password guesses | 10 tries per 15 minutes for each email | Assume someone will automate it |
| The photo type was always labeled JPEG | Every photo is checked and converted | Don't trust a file's name |
| Code asked for JSON in the prompt, then cleaned up the reply | Structured outputs fix the shape | Use a guarantee where one exists |

## Decisions

- **MongoDB replaced Supabase**, to match Adopt-A-Pet. Accounts and scans in the old database do not carry over.
- **SkinCam follows Adopt-A-Pet's structure, not its design or code.** Those belong to Jenna and the WEECS team.
- **Photos aren't stored.** The old app didn't store them either. That means a report has no photo when you reopen it later.
- **The model is `claude-haiku-5-5`.** It costs less than the older `claude-haiku-4-5`. Change `ANTHROPIC_MODEL` to try another.

## Still open

- Nobody has measured how accurate the reports are. Don't claim an accuracy figure.
- Accuracy may differ across skin tones. Test with a varied set of photos that you have permission to use.
- There's no password reset yet, because that needs an email service.
- "Closest" doctors are sorted by ZIP number, which is only a rough guide to distance.

## My notes

Add what you learn here as you go.

| Date | What I tried | What happened | What I learned |
|---|---|---|---|
| | | | |
