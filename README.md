# Last Light community workflows

Workflows for [Last Light](https://lastlight.dev) that you can copy into your deployment's
overlay. Each folder is one workflow, laid out exactly as it sits in an overlay, with a README
that says what it does, what it needs and how to install it.

| Workflow | What it does | Prerequisites |
| --- | --- | --- |
| [fling](fling/) | Publishes a page about an issue, PR or request to a per-repo [Fling](https://infinitesoftwarefactory.com) site and replies with the link | Last Light v0.54.1+; a Fling server; the Fling MCP server configured on the instance and enabled for `fling`; the bot signed in (`lastlight mcp login fling`) |

## Using one

Check the workflow's **Prerequisites** first: most need something set up on your instance
(an MCP server, a sign-in, a sandbox profile) before they can do anything.

1. Copy the folder's `workflows/` files into your overlay at the same paths.
2. Merge its `config.yaml` (if it has one) into your overlay's `config.yaml`.
3. Deploy. `lastlight server update` checks the overlay first, typechecking every workflow,
   and refuses a broken one without changing what's running.

See [Fork or add a workflow](https://lastlight.dev/docs/workflows/authoring) for how overlay
workflows work, and the [community workflows page](https://lastlight.dev/docs/workflows/community).

## Adding one

Open a pull request with a new folder:

```text
<name>/
  README.md            what it does, prerequisites, triggers, install, customise
  workflow.json        name, summary, Last Light version, prerequisites, triggers, files
  workflows/<name>.ts  the workflow (defineWorkflow)
  workflows/prompts/   any prompts it declares
  config.yaml          any config it needs (optional)
```

Check it before you open the PR: copy it into an overlay and run
`lastlight-workflows check <overlay>` (in the agent image), or deploy it to a test instance.
Add a row to the table above.

To list it on [lastlight.dev's community workflows page](https://lastlight.dev/docs/workflows/community),
open a pull request on [nearform/lastlight](https://github.com/nearform/lastlight) adding one
entry to `apps/www/src/data/community-workflows.ts`. The workflow itself can live here or in
your own public repo.

## License

MIT
