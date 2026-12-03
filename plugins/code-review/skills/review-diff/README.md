# review-diff

Portable skill from the `code-review` example plugin. It reviews the current branch's diff against its base and
reports findings grouped by severity.

- **Format:** [Agent Skills](https://agentskills.io/specification) (`name` and `description` frontmatter). It is
  versioned with its plugin (`plugin.json`), not with the starter's per-skill `version` field.
- **Delegates to:** the `diff-reviewer` subagent from the same plugin, when the harness has it.
- **Reads:** [`references/checklist.md`](references/checklist.md), bundled with the skill.
- **Changes nothing:** the skill only reads the repository and reports.
