# Field Journal

[![Made with pollinations.ai](https://raw.githubusercontent.com/pollinations/pollinations/main/packages/ui/src/brand/badge-made-with.svg)](https://pollinations.ai/?ref=badge)

An Agent Skills-format creative skill for making an illustrated observation, imagined postcard, or small visual story with Pollinations images and optional speech. The final piece is a printable HTML edition with its original media, editable copy, and generation provenance.

[Read the skill](SKILL.md) · [Quest #20020](https://github.com/pollinations/pollinations/issues/20020)

## Use with an agent

Clone this repository into a skill location supported by your coding agent, or point the agent at `SKILL.md`. For Codex, name the installed directory `field-journal`. Example request: “Use Field Journal to make a quiet illustrated note about a seedling finding morning light, in Vietnamese, with a budget of 0.02 USD.”

The agent uses the official `@pollinations/cli` and the visitor’s own authorization. This repository includes no credentials and does not inspect authentication files. The skill checks current models and estimates before generation; set a real authorization budget because an estimate cannot enforce a spending limit.

## Compose without network access

Requires Node 22+. No npm dependencies or build step.

```sh
node scripts/compose.mjs --copy note.json --image illustration.jpg --out my-new-edition
```

The copy schema and generation commands are in `SKILL.md`. Optional narration requires `--audio narration.mp3` and its transcript. The composer never calls an API, executes model output, or overwrites an existing edition.

## Example and tests

`examples/borrowed-light/` contains a complete illustrated page using an image generated with Pollinations during the account’s earlier basic quest. Its provenance explicitly identifies that reused image; it is not presented as a new request from this skill. Open `index.html` directly in a browser.

```sh
npm test
```

Tests cover text escaping, incomplete input, media copying and refusing existing output. The agent still has to inspect the creative result; those checks do not assess artistic quality or scientific accuracy.

## License

MIT. Source by MrBRolz. The sample illustration is AI-generated with Pollinations.
