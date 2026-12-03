# Plugins

A plugin is a versioned package of agent resources that installs as one unit. The plugins here use the
[Agent Plugins 1.0](https://agent-plugins.org/specification) layout that [Forge](https://github.com/crucibledx/forge-cli)
validates and delivers to **Claude Code** and **Droid**. Loose resources in `skills/`, `rules/` and `workflows/` keep
syncing as before; plugins are a separate, opt-in delivery path.

| Plugin                       | Shows                                                           | Contents                                                                                      |
|------------------------------|-----------------------------------------------------------------|-----------------------------------------------------------------------------------------------|
| [`code-review`](code-review) | A portable skill, a subagent it delegates to, an always-on rule | skill `review-diff` (with a bundled checklist), agent `diff-reviewer`, rule `review-findings` |
| [`env-guard`](env-guard)     | A hook with a script, a path-scoped rule                        | `PreToolUse` hook that blocks edits to `.env` files, rule `env-files` (`**/.env*`)            |

## Layout

```
plugins/<name>/
├── plugin.json                  # $schema, name and a semver version (Forge requires version)
├── skills/<skill>/SKILL.md      # portable: Agent Skills format, plus any files the skill bundles
└── dev.crucibledx.forge/        # Forge namespace for parts the standard does not cover
    ├── agents/<agent>.md        #   subagents (Claude Code agent format)
    ├── commands/<command>.md    #   slash commands
    ├── rules/<rule>.md          #   rules; `paths` frontmatter scopes a rule to matching files
    └── hooks/hooks.json         #   hooks (Claude Code event names) and the scripts they run
```

Keep harness-specific parts under `dev.crucibledx.forge/`: an `agents/`, `rules/` or `hooks/` folder at the plugin
root is not portable, and Forge ignores it with a warning. Hook commands refer to the plugin's own files through
`${PLUGIN_ROOT}`, which Forge rewrites to the variable each harness provides.

Plugin skills follow the Agent Skills format (`name` and `description` frontmatter) and are versioned with their
plugin, so the per-skill `version` and `type` fields from the [skill specification](../docs/skill-spec.md) do not
apply here.

## What each harness gets

| Part                            | Claude Code                         | Droid                                                       |
|---------------------------------|-------------------------------------|-------------------------------------------------------------|
| Skills, agents, commands, hooks | Native                              | Native                                                      |
| Always-on rule                  | `.claude/rules/<plugin>--<rule>.md` | Printed into the session by a generated `SessionStart` hook |
| Path-scoped rule                | Same file, `paths` kept             | Always on (approximated)                                    |

`forge plugin validate` and `forge sync` both print these adaptations per harness.

## Validate

Plugin support needs a Forge build that has the `plugin` command and the `plugins:` config key (v0.8 or newer).

```bash
forge plugin validate plugins/code-review
forge plugin validate plugins/env-guard
```

Package tests live in a plugin's `tests/` folder, which Forge never delivers. Run them with Node.js (no dependencies):

```bash
node --test plugins/*/tests/*.test.cjs
```

## Install in a project

Add the plugins to the project's `.crucible/forge.config.yaml` and run `forge sync`. Point `url` at your fork:

```yaml
plugins:
  - name: code-review
    source: {type: git, url: https://github.com/crucibledx/forge-skills-starter.git, path: plugins/code-review, ref: main}
  - name: env-guard
    source: {type: git, url: https://github.com/crucibledx/forge-skills-starter.git, path: plugins/env-guard, ref: main}
```

While you work on a plugin, a local source skips the push, for example
`source: {type: local, path: ../forge-skills-starter/plugins/code-review}` (a relative path resolves from the project
root). Restart the harness after the sync; Claude Code installs project plugins once you trust the folder. Scopes, the lock
file and removal are covered in Forge's [plugin guide](https://github.com/crucibledx/forge-cli/blob/main/docs/plugins.md).

## Notes on the examples

- `env-guard`'s hook runs `node`, so Node.js must be on the `PATH`. It checks the `file_path` of `Edit`, `MultiEdit`,
  `Write` and `Create` calls; edits made through a shell command or a patch tool are not covered. `.env.example`,
  `.env.sample` and `.env.template` stay editable.
- `code-review`'s skill and agent only read the repository; neither changes files.
