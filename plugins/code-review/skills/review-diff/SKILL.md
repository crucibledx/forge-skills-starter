---
name: review-diff
description: Review the current branch's changes against their base for correctness, tests and risky edits, and report findings by severity. Use when asked to review local changes before opening or updating a pull request.
---

# Review the diff

1. Find the base. Use the branch the user names; otherwise run `git merge-base HEAD origin/main` (fall back to
   `origin/master` when `main` does not exist).
2. Collect the change with `git diff --stat <base>...HEAD`, then the full `git diff <base>...HEAD`. When the user
   asks to include uncommitted work, also collect `git diff HEAD` (staged and unstaged edits to tracked files) and
   `git ls-files --others --exclude-standard` (new files git does not track yet). Read each untracked file in full
   and review it as an addition. Every file from these lists is in scope, including the list you hand to a subagent.
3. If the `diff-reviewer` subagent is available, hand it the base, the file list and the user's focus, and wait for
   its findings. Otherwise review the diff yourself.
4. Check every changed file against [the checklist](references/checklist.md). Read surrounding code before you
   report a finding; a finding needs evidence from the code, not a guess.
5. Report findings grouped as **Blocking**, **Should fix** and **Nit**. Each finding names the file and line, what is
   wrong, and a concrete fix. If there are no findings, say so and list what you checked.
