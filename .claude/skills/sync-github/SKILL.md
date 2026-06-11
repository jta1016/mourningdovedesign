---
name: sync-github
description: Full GitHub sync — pull, commit everything, push. Trigger when the user says "i hate github", "sync github", "push everything", or similar phrases asking to get the repo synced without dealing with git.
---

# Sync GitHub

Run the full sync cycle. Always work from the repository root — find it with
`git rev-parse --show-toplevel` and run everything there, never from the home
directory.

1. Note the current branch (`git branch --show-current`).
2. `git pull --rebase origin <branch>` to pick up anything remote.
3. If `git status --porcelain` shows changes: `git add -A`, then commit with a
   short message that describes what actually changed (look at the diff —
   don't write "sync" or "update").
4. `git push -u origin <branch>`.

Then tell the user what happened in one or two sentences: what was pulled,
what was committed, what was pushed — or that everything was already in sync.

If any step fails (conflict, rejected push, auth), show the user the error and
stop. Do not retry silently and do not hide failures.
