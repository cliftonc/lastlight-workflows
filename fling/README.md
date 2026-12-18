# fling

Publish a page about an issue, a PR or a Slack request to a [Fling](https://infinitesoftwarefactory.com)
static site, and reply with the link.

```text
@<your-bot> can you fling a summary and design for this issue?
@<your-bot> fling a one-page summary of this issue
(Slack) fling a status page for acme/widgets' open PRs
```

## What it does

- **One site per repo**, named `repo-<repoName>`, created the first time and open to all
  signed-in Fling members.
- **Each issue or PR is a page** at `/<number>/`; flinging the same issue again replaces its
  page. A Slack request with no issue goes under `/notes/<slug>/`.
- **The site's `index.html` lists every page**, newest first. Each publish builds on the live
  site (Fling's `base`) and keeps the other pages.
- **Read-only on GitHub.** The reply is posted by Last Light, not by the agent.

It is one agent step on the Fling MCP server. The agent decides the page and calls the Fling
tools itself; the workflow only fixes which server it can reach (this one, in this workflow
only) and the credential.

## Prerequisites

- [ ] **Last Light v0.54.1 or later.** MCP servers in the `pi:` block, opt-in per workflow.
- [ ] **A Fling server**, such as [infinitesoftwarefactory.com](https://infinitesoftwarefactory.com),
      with an account for the bot to publish as. Use a service account: every run acts as
      whoever signed in, and the sites it creates are open to all signed-in members of that
      Fling server.
- [ ] **The Fling MCP server configured on your Last Light instance and enabled for this
      workflow:** `pi.mcp.servers.fling` with `oauth: {}`, listed under `pi.workflows.fling`
      (the [`config.yaml`](config.yaml) snippet does both). The instance must be able to reach
      the server on HTTPS (port 443); the deploy adds its host to the sandbox egress allowlist.
- [ ] **The bot signed in to Fling** (`lastlight mcp login fling`, step 4 below). Until then the
      workflow runs without Fling and says it couldn't publish.

## Install

1. Copy the files into your overlay, keeping the paths:

   ```text
   workflows/fling.ts
   workflows/prompts/fling.md
   ```

2. Merge [`config.yaml`](config.yaml) into your overlay's `config.yaml`, pointing `url` at your
   Fling server's MCP endpoint.
3. Commit and deploy (`lastlight server update`, or push if your overlay auto-deploys). The
   deploy's overlay check typechecks the workflow first.
4. Sign the bot in to Fling once:

   ```bash
   lastlight mcp login fling
   ```

   (or the dashboard: Config → Connections → Connect). Fling only accepts a loopback redirect
   when a client registers, so use the CLI if the dashboard's Connect fails.

## Triggers

| Where | What |
| --- | --- |
| Issue or PR comment | `@<your-bot> fling …`, or any mention the classifier reads as a fling request |
| Slack | a message the classifier reads as a fling request; it must name a managed repo |

## Customise

- **Where pages go, the index, the site's access:** edit `workflows/prompts/fling.md`.
- **Which model:** `models.fling` (and `variants.fling`) in `config.yaml`.
- After editing `workflows/fling.ts`, bump its `version`: the boot refuses an edited workflow
  that keeps the same version.
