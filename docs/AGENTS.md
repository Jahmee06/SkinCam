# Using the agents

An agent is a helper with its own instructions and its own limits. These live in `.claude/agents/`, and each one is a short text file you can read and change.

| Agent | Ask it to | Can change files? |
|---|---|---|
| `tutor` | Explain code and quiz you | No |
| `reviewer` | Find bugs and security problems | No |
| `tester` | Write and run tests | Yes |
| `launch-checker` | Say whether you're ready to deploy | No |

## Start

1. Install Claude Code, then open a terminal in your SkinCam folder.
2. Run `claude`.
3. Try one of these:

```
Use the tutor agent to walk me through what happens when I log in
Use the tester agent to add a test for an empty ZIP code
Use the reviewer agent to check my changes
Use the launch-checker agent before I deploy
```

## A good order for new features

1. Ask `tutor` how that part works today.
2. Make the change yourself, or with Claude.
3. Ask `tester` to cover it.
4. Ask `reviewer` to check it.
5. Read the changes, then commit and push them yourself.

## They can't push

`.claude/settings.json` blocks `git push`, and `CLAUDE.md` tells every agent not to commit, push or deploy. Pushing stays with you.

## What to learn from these files

- **`description`** is how Claude decides which agent fits your request.
- **`tools`** is the limit on what an agent can use. The tutor has no Edit tool, so it can't change your code by accident.
- **The text below** is the agent's job. Change a line, start Claude again, and compare the results.
