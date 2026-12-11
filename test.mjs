import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile, readFile, rm, mkdir } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { compose, validate, page } from "./scripts/compose.mjs";
const note = {
	title: "A <small> note",
	subtitle: "Imagined",
	paragraphs: ["Rain & light."],
	alt: "A leaf",
	imageModel: "test-model",
	imagePrompt: "<script>bad()</script>",
};
test("untrusted copy stays text in printable output", () => {
	const html = page(validate(note), "illustration.jpg", "");
	assert.ok(html.includes("A &lt;small&gt; note"));
	assert.ok(!html.includes("<script>"));
	assert.ok(html.includes("Rain &amp; light."));
	assert.ok(!html.includes("<audio"));
});
test("incomplete creative work and unsupported language tags are rejected", () => {
	assert.throws(() => validate({ ...note, paragraphs: [] }));
	assert.throws(() => validate({ ...note, alt: "" }));
	assert.throws(() => validate({ ...note, language: 'en" onclick="x' }));
});
test("composition copies media, preserves provenance and refuses existing output", async () => {
	const dir = await mkdtemp(path.join(os.tmpdir(), "field-journal-"));
	try {
		const image = path.join(dir, "source.jpg"),
			copy = path.join(dir, "copy.json"),
			out = path.join(dir, "edition");
		await writeFile(image, Buffer.from([255, 216, 255, 217]));
		await writeFile(copy, JSON.stringify(note));
		await compose({ copy, image, out });
		assert.deepEqual(
			await readFile(path.join(out, "illustration.jpg")),
			await readFile(image),
		);
		assert.equal(
			JSON.parse(await readFile(path.join(out, "note.json"), "utf8"))
				.imagePrompt,
			note.imagePrompt,
		);
		await assert.rejects(compose({ copy, image, out }));
		assert.ok(
			(await readFile(path.join(out, "index.html"), "utf8")).includes(
				"FIELD JOURNAL",
			),
		);
		await assert.rejects(
			compose({ copy, image, audio: image, out: path.join(dir, "bad") }),
		);
	} finally {
		await rm(dir, { recursive: true, force: true });
	}
});
