---
name: field-journal
description: Make an illustrated field-journal page or small visual story with Pollinations image models and optional narration. Use for creative nature notes, imaginary travel postcards, or a short illustrated observation; not for identifying real species or factual research.
---

# Field Journal

Turn a small observation into an illustrated page worth keeping. The output is a self-contained, printable HTML page, its original illustration and editable copy, plus optional audio. Use Pollinations for the creative media and `scripts/compose.mjs` for the layout. No API keys belong in the artifact.

## Find the small story

Use the user's subject, language and mood. If these are absent, pick a modest subject and say what you chose. Look for one concrete detail: light through a leaf, rain on a windowsill, a seed crossing a city. Build a short scene around that detail rather than adding generic inspirational copy.

Distinguish imagination from evidence. Label invented scenes as imagined. Never invent observed facts, field measurements, locations or species identifications. For educational facts, check a source or clearly frame them as questions to investigate. Do not turn this into medical, foraging or safety advice.

Choose a visual direction that fits the scene: ink and wash, cut-paper collage, a quiet photograph, or another coherent treatment. Keep room for the typography; do not ask the image model to draw words. Avoid imitating a living artist.

## Generate through Pollinations

Use an installed official `polli` CLI. If it is missing, install `@pollinations/cli` from npm only when permitted. Read `polli gen image --help` and `polli models --type image` before choosing a current model; model names and pricing can change. Do not assume a model is free. The example below uses the inexpensive `black-forest-labs/flux.1-schnell` model when it is available.

Authenticate with `polli auth login` if needed. Let the user approve the exact access and budget in the consent screen. Do not request account-management access, read login files, print tokens or place credentials in prompts, filenames or URLs. Use the user's authorized spending limit. A CLI estimate is advisory, not a hard spending cap; set the authorization budget accordingly.

Estimate the selected image before generating:

```sh
polli gen image "A small seedling catching morning light on a worn windowsill, ink and translucent green watercolor, paper grain, observational journal illustration, no writing or labels" --model black-forest-labs/flux.1-schnell --width 1024 --height 768 --estimate
```

Generate only after checking that the estimate fits the user's approved balance and budget. Choose a fresh output directory; keep the result's actual extension because the CLI infers it from the response.

```sh
polli gen image "A small seedling catching morning light on a worn windowsill, ink and translucent green watercolor, paper grain, observational journal illustration, no writing or labels" --model black-forest-labs/flux.1-schnell --width 1024 --height 768 --output illustration.jpg
```

Inspect the actual image before composing the page. If the result fails the brief, state the defect and revise the prompt. Count retries against the same budget. Do not keep generating when the budget is exhausted.

For an audio edition, use a current speech model from `polli models --type audio`, check its price against the remaining budget, and narrate the actual final copy. Example, if available:

```sh
polli gen audio "A little green finds the light. On the windowsill, one new leaf opens toward the morning." --model openai/tts-1 --voice nova --output narration.mp3
```

Do not autoplay audio. Include a transcript in the page. An image-only edition is complete without narration.

## Write and compose

Create a UTF-8 JSON document with these fields (all strings except `paragraphs`):

```json
{
  "title": "Borrowed light",
  "subtitle": "An imagined windowsill note",
  "language": "en",
  "paragraphs": ["A thin stem bends toward the bright side of the room.", "Tomorrow's question: how much does the leaf turn between morning and evening?"],
  "caption": "Imagined scene. Illustration generated with Pollinations.",
  "alt": "A small green seedling in soft morning light",
  "imageModel": "black-forest-labs/flux.1-schnell",
  "imagePrompt": "The exact prompt used for the illustration",
  "audioTranscript": ""
}
```

Keep the title short and paragraphs concrete. Save the exact prompt and model used, not the example values. For another language, translate the prose naturally and set its language tag. Do not fabricate a generation date, price, or provider result.

Run the bundled helper with absolute paths or paths relative to the current working directory:

```sh
node /path/to/field-journal/scripts/compose.mjs --copy note.json --image illustration.jpg --out journal
```

Add `--audio narration.mp3` only when supplying an actual generated audio file and a nonempty `audioTranscript`. The helper copies media into a new directory and creates `index.html` and `note.json`; it makes no network requests and refuses to replace existing output. It escapes text as content and never executes model-generated code.

Open the generated page in the available browser, inspect the illustration and line lengths, and check the print layout if the user intends to print it. Check that the image alt text describes the actual result and that any audio matches the transcript. Make a targeted correction if needed. Return the page and original media, state which model produced them, and report actual known cost or that billing was not measured. Do not claim an estimate as a measured charge.
