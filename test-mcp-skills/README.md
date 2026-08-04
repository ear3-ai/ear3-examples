# test-mcp-skills

A sandbox for testing the [Ear3 MCP server](https://www.npmjs.com/package/@ear3/mcp)
and the [Ear3 Claude Code plugin](https://www.npmjs.com/package/@ear3/claude-plugin)
skills end-to-end — before you wire them into a real project.

**What this shows:** a project-scoped `.mcp.json` that auto-connects the
`ear3` MCP server in any MCP client opened in this folder, plus a smoke
test that spawns the server and asserts its tools. And a guided test
plan for the plugin skills.

**What this does *not* show:** integrating an interview into an app UI —
see [`../simple-react`](../simple-react), [`../simple-iframe`](../simple-iframe),
and [`../simple-webhook`](../simple-webhook) for that.

## What's in here

```
test-mcp-skills/
├── .mcp.json            # connects `ear3` (npx -y @ear3/mcp) for MCP clients
├── .env.example         # EAR3_CONFIG_CLI_KEY (optional — login store also works)
├── scripts/smoke.ts     # spawns the server, lists tools, tries one read-only call
└── package.json         # npm run smoke | inspect | typecheck
```

## Prerequisites — authenticate once

The MCP server needs an Ear3 secret key. Easiest is the shared CLI login
(the server reads the same `~/.ear3` store):

```bash
npx @ear3/voice-config-cli login   # opens a browser approval link
```

Or set `EAR3_CONFIG_CLI_KEY` explicitly:

```bash
cp .env.example .env.local         # then edit in your sk_test_… key
```

`tools/list` works without auth; only tool *calls* need the key.

## 1 — Smoke-test the MCP server

```bash
npm install
npm run smoke
```

Connects a real MCP client to `npx -y @ear3/mcp` over stdio, prints the
advertised tools (with their read-only / output-schema flags), and fails
if any of the expected 11 `ear3_*` tools are missing. If you're logged
in, it also makes one read-only `ear3_list_interviews` call to prove auth
works.

Want the interactive UI instead? `npm run inspect` opens the
[MCP Inspector](https://github.com/modelcontextprotocol/inspector)
against the same server.

## 2 — Test the tools inside an MCP client

Open **this folder** in Claude Code (or any client that reads
`.mcp.json`). The `ear3` server connects automatically — check `/mcp` in
Claude Code. Then try, in plain language:

- *"List my Ear3 interviews"* → `ear3_list_interviews`
- *"Show the questions for &lt;interview id&gt;"* → `ear3_get_questions`
- *"What did respondents say about pricing in &lt;dpl_… id&gt;?"* → `ear3_ask_insight`

The secret key never appears in the conversation — the server resolves it
itself.

## 3 — Test the plugin skills

The skills add the *procedure* layer on top of the tools (when to ask,
how to report). Install the plugin, which bundles the same MCP server:

```
/plugin marketplace add https://www.ear3.ai/claude/marketplace.json
/plugin install ear3@ear3
```

Then run the scenarios below and check the expected behavior:

| Prompt | Skill | What good looks like |
| --- | --- | --- |
| "Create an interview about coffee habits" | `create-interview` | Asks/confirms audience, language, count **before** creating; never invents the topic; reports the public URL **verbatim**; shows the generated questions |
| "Just make me an interview" (no topic) | `create-interview` | **Stops and asks** what it should be about — does not invent one |
| "Change question 3 to ask about price sensitivity" | `edit-interview` | Surgical edit (keeps other questions); confirms the resulting list; uses the interview id, not `dpl_…` |
| "Translate the interview to Spanish" | `edit-interview` | Edits `metadata.language` / regenerates; doesn't create a new interview |
| "Add this interview to my React app" | `integrate-interview` | Picks `@ear3/voice-interviewer` widget by default; puts ids in env vars; never puts `sk_` in browser code |
| "Summarize the results of &lt;interview&gt;" | `analyze-interview` | Counts completed vs partial separately; quotes are verbatim, never invented; honest when data is thin |

These double as a checklist for the "does the skill over-think or
under-deliver?" pass — note any prompt where the agent asks too many
questions or skips a required check.

## Notes

- Node **>=20** (`.nvmrc` at the repo root).
- No real keys in git — `.env.local` is gitignored; commit only
  `.env.example`.
- This example pins `@modelcontextprotocol/sdk` only for the smoke test;
  the MCP server itself is fetched on demand via `npx`, so it always
  tests the latest published `@ear3/mcp`.
