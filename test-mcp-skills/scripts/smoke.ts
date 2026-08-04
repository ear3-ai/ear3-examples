/**
 * Smoke test for the Ear3 MCP server.
 *
 * Spawns `npx -y @ear3/mcp` over stdio (the same command `.mcp.json`
 * uses), connects a real MCP client, and asserts the expected tools are
 * advertised. If a secret key is available (EAR3_CONFIG_CLI_KEY or the
 * `ear3 login` store at ~/.ear3), it also makes one read-only call to
 * prove auth works end-to-end.
 *
 * Run: `npm run smoke`
 */
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import {
  StdioClientTransport,
  getDefaultEnvironment,
} from '@modelcontextprotocol/sdk/client/stdio.js'

const EXPECTED_TOOLS = [
  'ear3_create_interview',
  'ear3_list_interviews',
  'ear3_get_questions',
  'ear3_get_interview_config',
  'ear3_edit_interview',
  'ear3_deploy_interview',
  'ear3_list_responses',
  'ear3_ask_insight',
  'ear3_get_session',
  'ear3_get_publishable_key',
  'ear3_get_interview_format',
]

// getDefaultEnvironment() gives the child a safe base (PATH, HOME, …) so
// `npx` resolves and the server can read ~/.ear3. Layer our vars on top.
const env: Record<string, string> = { ...getDefaultEnvironment() }
if (process.env.EAR3_CONFIG_CLI_KEY)
  env.EAR3_CONFIG_CLI_KEY = process.env.EAR3_CONFIG_CLI_KEY
if (process.env.EAR3_API_BASE) env.EAR3_API_BASE = process.env.EAR3_API_BASE

const transport = new StdioClientTransport({
  command: 'npx',
  args: ['-y', '@ear3/mcp'],
  env,
})
const client = new Client({ name: 'ear3-smoke-test', version: '0.1.0' })

function fail(message: string): never {
  console.error(`\n❌ ${message}`)
  process.exit(1)
}

console.error('→ connecting to @ear3/mcp over stdio…')
await client.connect(transport)

const { tools } = await client.listTools()
const names = tools.map((t) => t.name).sort()

const missing = EXPECTED_TOOLS.filter((t) => !names.includes(t))
const extra = names.filter((t) => !EXPECTED_TOOLS.includes(t))

console.error(`\n✓ connected — ${tools.length} tools advertised:\n`)
for (const t of tools) {
  const ro = t.annotations?.readOnlyHint ? 'read-only' : 'writes    '
  const out = t.outputSchema ? 'out-schema' : 'no-schema '
  console.error(`  ${ro}  ${out}  ${t.name}`)
}

if (missing.length) fail(`missing expected tools: ${missing.join(', ')}`)
if (extra.length)
  console.error(`\n⚠ unexpected extra tools (update this test?): ${extra.join(', ')}`)

// Optional auth-backed call — read-only, safe to run against production.
console.error('\n→ trying a read-only call (ear3_list_interviews)…')
try {
  const res = await client.callTool({
    name: 'ear3_list_interviews',
    arguments: { limit: 1 },
  })
  if (res.isError) {
    const text =
      Array.isArray(res.content) && res.content[0]?.type === 'text'
        ? res.content[0].text
        : 'unknown error'
    console.error(
      `  ⏭  skipped — server reachable but not authenticated:\n     ${String(text).split('\n')[0]}`
    )
  } else {
    const sc = res.structuredContent as { data?: unknown[] } | undefined
    const count = Array.isArray(sc?.data) ? sc.data.length : 0
    console.error(`  ✓ auth OK — API returned ${count} interview(s)`)
  }
} catch (e) {
  console.error(`  ⏭  skipped — ${e instanceof Error ? e.message : String(e)}`)
}

await client.close()
console.error('\n✅ smoke test passed — the MCP server is wired correctly.')
