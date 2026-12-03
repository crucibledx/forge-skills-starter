// PreToolUse hook: refuses file edits to .env files. Exit code 2 makes Claude Code and Droid block the tool call and
// show stderr to the agent. Template files (.env.example and similar) stay editable.
const {basename} = require('node:path')

const TEMPLATES = new Set(['.env.example', '.env.sample', '.env.template'])

let raw = ''
process.stdin.setEncoding('utf8')
process.stdin.on('data', (chunk) => (raw += chunk))
process.stdin.on('end', () => {
  let input
  try {
    input = JSON.parse(raw)
  } catch {
    // Not a hook payload this script understands; let the harness decide.
    process.exit(0)
  }
  const toolInput = (input && input.tool_input) || {}
  const name = basename(String(toolInput.file_path || toolInput.path || ''))
  if (/^\.env(\..+)?$/.test(name) && !TEMPLATES.has(name)) {
    process.stderr.write(
      name + ' holds local secrets, so env-guard blocks edits to it. Ask the user to change it, ' +
        'or edit .env.example instead.\n',
    )
    process.exit(2)
  }
  process.exit(0)
})
