// Run with: node --test plugins/*/tests/*.test.cjs
const assert = require('node:assert/strict')
const {spawnSync} = require('node:child_process')
const {join} = require('node:path')
const {test} = require('node:test')

const SCRIPT = join(__dirname, '..', 'dev.crucibledx.forge', 'hooks', 'protect-env.cjs')

function runHook(stdin) {
  const result = spawnSync(process.execPath, [SCRIPT], {input: stdin, encoding: 'utf8'})
  return {code: result.status, stderr: result.stderr}
}

const payload = (toolName, toolInput) => JSON.stringify({tool_name: toolName, tool_input: toolInput})

for (const [field, tool] of [
  ['file_path', 'Edit'],
  ['path', 'Create'],
]) {
  for (const name of ['.env', '.env.local', '.env.production']) {
    test(`blocks ${name} given as tool_input.${field}`, () => {
      const {code, stderr} = runHook(payload(tool, {[field]: `/repo/app/${name}`}))
      assert.equal(code, 2)
      assert.match(stderr, new RegExp(`^${name.replaceAll('.', '\\.')} holds local secrets`))
      assert.match(stderr, /edit \.env\.example instead/)
    })
  }

  for (const name of ['.env.example', '.env.sample', '.env.template']) {
    test(`allows the template ${name} given as tool_input.${field}`, () => {
      const {code, stderr} = runHook(payload(tool, {[field]: `/repo/${name}`}))
      assert.equal(code, 0)
      assert.equal(stderr, '')
    })
  }
}

for (const file of ['/repo/src/env.ts', '/repo/.envrc', '/repo/config/dev.env', '/repo/README.md']) {
  test(`allows the unrelated file ${file}`, () => {
    assert.equal(runHook(payload('Write', {file_path: file})).code, 0)
  })
}

for (const [label, stdin] of [
  ['empty input', ''],
  ['malformed JSON', '{not json'],
  ['a payload without tool_input', JSON.stringify({tool_name: 'Edit'})],
  ['a JSON value that is not an object', 'null'],
]) {
  test(`lets the harness decide on ${label}`, () => {
    assert.equal(runHook(stdin).code, 0)
  })
}
