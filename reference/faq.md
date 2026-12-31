# Troubleshooting

Markflow 0.2.0-rc.0 · Unpublished source · npm starters use 0.1.0 · [Reference](index.md)

[Render formatted Markdown without React](dom.md) using the unpublished candidate.

Reproduce a problem with a short synthetic message and the exact event sequence. Avoid sharing real prompts, credentials or private IDs.

## Why is the page blank?

Check the working directory, index.html script path and browser console. Run `npm ls @markflowjs/core` and check that the renderer shares the matching Core version.

## Why does my reply repeat or freeze?

Use snapshot for cumulative updates. Inspect phase, seq and diagnostic. A gap or conflict needs an authoritative snapshot. For a finished or cancelled reply, create a new generation.

## Why is the fence plain?

Use a streaming document for unfinished input, verify the language and install the [optional peer](highlight.md). Check the network panel for failed grammar chunks. Clear any active code selection. For diagrams, validate node references and JSON fields.

## Where is Copy?

Enable copy on the full renderer without headless. Delegate the block to its default view and use HTTPS or localhost. If the browser denies access, focus the read-only snapshot and copy manually.

## Why is there no toolbar?

Check the entry and the block. Basic does not run semantic diagrams. D2 needs a valid closed fence with steps. A static diagram, a text fallback and disabled steps have no player. Reduced motion keeps manual navigation. [Check an example](diagram.md#step-diagrams).

## Can I use a framework adapter?

Use [Vanilla](vanilla.md) to own the DOM or follow the [Vue and Svelte examples](hosts.md). These examples render text with host code. They do not install native Markflow adapters, React controls or Shiki.
