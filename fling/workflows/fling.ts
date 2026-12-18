/**
 * `fling` — publish something as a static site with Fling
 * (https://infinitesoftwarefactory.com), from a GitHub comment or Slack.
 *
 *   @<your-bot> fling a one-page summary of this issue
 *   (Slack) fling a status page for acme/widgets' open PRs
 *
 * One Fling site per repo, `repo-<repoName>`: each issue or PR is a page under
 * it (`/<number>/`), a Slack request without one under `/notes/<slug>/`, and
 * the root `index.html` lists them — so the repo gets one site, never a site
 * per issue. Every publish builds on what is live (Fling's `base`), keeping
 * the other pages.
 *
 * One agent step on the Fling MCP server (`pi.mcp.servers.fling`, listed for
 * this workflow only in config.yaml's `pi.workflows.fling`). The harness signs
 * Fling in once (dashboard → Config → Connections, or `lastlight mcp login
 * fling`); a turn only ever gets a current access token. The agent builds the
 * page, publishes it with the `mcp__fling__*` tools, and its final message —
 * the live URL — is posted back where the request came from.
 *
 * Read-only on GitHub: the reply reaches the issue through the harness.
 * Bump `version` on every edit: boot refuses an edit under the same version.
 */

import { z } from "zod";
import { defineWorkflow } from "lastlight-workflow-engine/durable";
import type { WorkflowContext, WorkflowOutcome } from "lastlight-workflow-engine/durable";
import { slackRepoTarget, modelFor, variantFor, type DurableConfigView } from "lastlight-core/workflows";

export const options = z.object({
  /** The `fling` turn's model; empty = the executor's default (`models.default`). */
  model: z.string().default(""),
  /** The `fling` turn's reasoning effort; empty = no `--thinking` flag. */
  variant: z.string().default(""),
});

export type FlingOptions = z.output<typeof options>;

export function configLayer(cfg: DurableConfigView): Partial<FlingOptions> {
  return {
    model: modelFor(cfg, "fling", "fling"),
    variant: variantFor(cfg, undefined, "fling"),
  };
}

export const START_NOTE = "Building it and flinging it...";
export const FAILURE_NOTE = "I couldn't publish that with Fling — see the logs for details.";

export async function run(ctx: WorkflowContext<FlingOptions>, opts: FlingOptions = ctx.options): Promise<WorkflowOutcome> {
  await ctx.notify("start-note", START_NOTE);
  const result = await ctx.agent("fling", {
    prompt: "prompts/fling.md",
    model: opts.model || undefined,
    variant: opts.variant || undefined,
    access: "read",
  });
  if (!result.success || !result.output.trim()) {
    await ctx.notify("failure-note", FAILURE_NOTE);
    return { success: false, summary: result.error || (result.success ? "empty reply" : `fling failed (${result.stopReason ?? "unknown"})`) };
  }
  // Passed as a var, never as the template: `{{…}}` in the reply must be posted as written.
  await ctx.notify("post-reply", "{{reply}}", { reply: result.output.trim() });
  return { success: true, summary: "Flung" };
}

export const definition = defineWorkflow({
  name: "fling",
  version: "1",
  description:
    "Publish a page about an issue, a PR or a request to the repo's one Fling site (repo-<repoName>, infinitesoftwarefactory.com) as a sub-page, keep the site's index of pages current, and reply with the live URL. Read-only on GitHub.",
  options,
  policy: { gitAccess: "read", workspace: "per-run" },
  classification: {
    intent: "fling",
    description:
      'FLING — The user wants something PUBLISHED as a web page or static site and shared as a link: "fling …", "publish a page with …", "put … online", "make a shareable page of …". The deliverable is a live URL, not a comment, code change or spec.\n',
    examples: [
      '"fling a one-page summary of acme/widgets\' open issues" → INTENT: FLING, REPO: acme/widgets, ISSUE: NONE, REASON: NONE',
      '"publish a shareable page explaining the new setup flow in acme/widgets" → INTENT: FLING, REPO: acme/widgets, ISSUE: NONE, REASON: NONE',
      '"fling this" with ISSUE TITLE "Release notes draft for 2.0" → INTENT: FLING, REPO: NONE, ISSUE: NONE, REASON: NONE',
    ],
  },
  on: [
    // `@<your-bot> fling <what>` on an issue or PR…
    { command: "fling", in: ["issue", "pr"] },
    // …or any mention there the classifier reads as FLING ("can you fling a
    // summary of this?"). The repo is the issue's own, so no guard.
    { intent: "fling", in: ["issue", "pr"] },
    // A Slack request the classifier reads as FLING. It must name a managed
    // repo: the page goes on that repo's site.
    {
      intent: "fling",
      in: ["slack"],
      guard: slackRepoTarget({
        missing: "Which repo? Fling publishes to one site per repo (repo-<name>), so name it — e.g. \"fling a summary of the open bugs in acme/widgets\".",
      }),
    },
  ],
  assets: { prompts: ["prompts/fling.md"], skills: [] },
  run: (ctx) => run(ctx),
});
