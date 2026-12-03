# Review checklist

- **Correctness:** the change does what its description says, including edge cases (empty input, missing files,
  errors from calls it makes).
- **Tests:** new behavior has a test that fails without the change; changed behavior updates its tests.
- **Errors:** failures tell the user what happened and what to do next; nothing is silently swallowed.
- **Safety:** no secrets, credentials or personal data in code, logs or fixtures; destructive operations are guarded.
- **Compatibility:** public interfaces, file formats and config keys keep working for existing users, or the change
  says how they migrate.
- **Scope:** the diff contains only what the change needs; unrelated edits are called out.
