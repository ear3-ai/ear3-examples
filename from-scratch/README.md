# from-scratch

An **empty** React app — the starting point for building a live voice
interview from zero using the **Ear3 Claude Code plugin** (agent skills +
the bundled MCP server). You don't write the integration by hand; you ask
Claude Code and the skills do it.

**What this shows:** using Ear3's skills and MCP tools inside Claude Code
— create an interview, wire it into this app, then edit / analyze /
export — all from plain-language prompts.

**What this does *not* show:** hand-written SDK integration (see
[`../simple-react`](../simple-react)) or the MCP tools in isolation (see
[`../test-mcp-skills`](../test-mcp-skills)).

## Prerequisites

- [Claude Code](https://claude.com/claude-code)
- An [Ear3](https://ear3.ai) account (a workspace to create interviews in)
- Node **>=20**

## Walkthrough

### 1. Open this folder in Claude Code

```bash
cd from-scratch
claude
```

### 2. Install the Ear3 plugin

In the Claude Code session:

```
/plugin marketplace add https://www.ear3.ai/claude/marketplace.json
/plugin install ear3@ear3
```

This adds the skills **and** starts the bundled `ear3` MCP server
(`npx -y @ear3/mcp`) — check `/mcp`. One install, both layers.

### 3. Authenticate once

```
npx @ear3/voice-config-cli login
```

Approve the link in your browser. The MCP server and the CLI share this
login — the secret key never appears in the chat.

### 4. Create an interview — just ask

> "Create an interview about what developers want from a voice SDK."

The `create-interview` skill confirms the details, generates the
questions via the MCP tools, deploys it, and gives you a live shareable
URL.

### 5. Add it to this app — just ask

> "Add that interview to this app."

The `integrate-interview` skill installs `@ear3/voice-interviewer`, drops
`<Ear3VoiceInterview />` into `src/App.tsx`, and writes the ids into
`.env.local` (`VITE_EAR3_INTERVIEW_ID`, `VITE_EAR3_VOICE_INTERVIEWER_KEY`).

### 6. Run it

```bash
npm install
npm run dev
# open the printed localhost URL and talk to your interviewer
```

### 7. Deploy it — go live

Don't stop at localhost. Ship it and share a real URL:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fear3-ai%2Fear3-examples&project-name=ear3-from-scratch&repository-name=ear3-from-scratch&root-directory=from-scratch&env=VITE_EAR3_INTERVIEW_ID,VITE_EAR3_VOICE_INTERVIEWER_KEY&envDescription=Grab%20both%20via%20the%20Ear3%20Claude%20Code%20plugin%20or%20app.ear3.ai)

Vercel auto-detects Vite; set the two `VITE_EAR3_*` env vars when
prompted. Or just ask Claude Code — *"deploy this app to Vercel"* — and
let it run the deploy for you.

## Keep going — the other skills

- **Edit:** *"Change question 3 to ask about pricing"* or *"translate the
  interview to Spanish"* → `edit-interview`. Want to edit it all by hand
  instead? *"Give me the dashboard link"* hands over the visual editor.
- **Analyze:** *"Summarize the responses so far"* → `analyze-interview`.
- **Export:** *"Export the responses to a CSV"* → `export-responses`.

## Notes

- Node **>=20**. No real keys in git — `.env.local` is gitignored; only
  `.env.example` is committed.
- Prefer a different agent (Cursor, Codex)? The MCP server works there
  too via `.mcp.json`; the skills can be copied into `.claude/skills/`.
  See [`../test-mcp-skills`](../test-mcp-skills).
