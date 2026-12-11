import { readFile, writeFile, mkdir, copyFile, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const escape = (s) =>
	s
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;")
		.replaceAll("'", "&#39;");
export function validate(value) {
	if (!value || typeof value !== "object" || Array.isArray(value))
		throw new Error("Copy must be a JSON object.");
	const result = {};
	for (const [name, limit] of Object.entries({
		title: 100,
		subtitle: 240,
		language: 35,
		caption: 600,
		alt: 600,
		imageModel: 150,
		imagePrompt: 6000,
		audioTranscript: 6000,
	})) {
		const item = value[name] ?? "";
		if (typeof item !== "string" || item.length > limit)
			throw new Error(`Invalid ${name}.`);
		result[name] = item.trim();
	}
	for (const key of ["title", "alt", "imageModel", "imagePrompt"])
		if (!result[key]) throw new Error(`Missing ${key}.`);
	result.language ||= "en";
	if (!/^[a-z]{2,8}(?:-[a-z0-9]{1,8})*$/i.test(result.language))
		throw new Error("Invalid language tag.");
	if (
		!Array.isArray(value.paragraphs) ||
		!value.paragraphs.length ||
		value.paragraphs.length > 12 ||
		value.paragraphs.some(
			(p) => typeof p !== "string" || !p.trim() || p.length > 3000,
		)
	)
		throw new Error("Provide 1–12 nonempty paragraphs.");
	result.paragraphs = value.paragraphs.map((p) => p.trim());
	return result;
}
export function page(note, imageName, audioName) {
	const e = escape;
	return `<!doctype html><html lang="${e(note.language)}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(note.title)} — Field Journal</title>
<style>*{box-sizing:border-box}body{margin:0;background:#e9ece5;color:#273c33;font:18px/1.65 Georgia,serif}main{max-width:1080px;margin:45px auto;background:#faf7ee;box-shadow:0 15px 65px #283b3312}.folio{padding:26px 45px;border-bottom:1px solid #cdd1bf;display:flex;justify-content:space-between;font:13px/1.5 system-ui,sans-serif;letter-spacing:.06em}.spread{display:grid;grid-template-columns:1.05fr 1fr;gap:42px;padding:45px}figure{margin:0}img{width:100%;display:block;aspect-ratio:4/5;object-fit:contain;background:#e6e8da}figcaption{font:13px/1.6 system-ui,sans-serif;margin-top:14px;color:#59665c}h1{font-size:clamp(40px,6vw,68px);line-height:1.05;letter-spacing:-.04em;font-weight:500;margin:15px 0 20px}.subtitle{font-style:italic;color:#65705c}.story{border-top:1px solid #b9c4b0;margin-top:30px;padding-top:10px}.mark{font-size:34px;color:#8d9a70}audio{width:100%;margin-top:20px}details{font:13px/1.6 system-ui,sans-serif;margin-top:28px;overflow-wrap:anywhere}summary{cursor:pointer}footer{padding:22px 45px;border-top:1px solid #cdd1bf;font:13px/1.6 system-ui,sans-serif}a{color:inherit}@media(max-width:720px){main{margin:0}.spread{grid-template-columns:1fr;padding:25px;gap:25px}.folio,footer{padding:20px 25px}img{aspect-ratio:4/3}}@media print{body{background:white}main{margin:0;box-shadow:none;max-width:none}audio,details{display:none}.spread{gap:28px;padding:30px}a{text-decoration:none}}</style>
<main><div class="folio"><span>FIELD JOURNAL</span><span>✳ An illustrated note</span></div><div class="spread"><figure><img src="${e(imageName)}" alt="${e(note.alt)}"><figcaption>${e(note.caption)}</figcaption></figure><article><span class="mark" aria-hidden="true">✳</span><h1>${e(note.title)}</h1><p class="subtitle">${e(note.subtitle)}</p><div class="story">${note.paragraphs.map((p) => `<p>${e(p)}</p>`).join("")}</div>${audioName ? `<audio controls preload="none" src="${e(audioName)}"></audio><details><summary>Narration transcript</summary><p>${e(note.audioTranscript)}</p></details>` : ""}<details><summary>How this page was made</summary><p>Illustration model: ${e(note.imageModel)}</p><p>Prompt: ${e(note.imagePrompt)}</p><p>Creative output may contain invented details. See the caption for context.</p></details></article></div><footer>Made with <a href="https://pollinations.ai/?ref=badge">pollinations.ai</a> · Field Journal by <a href="https://github.com/MrBRolz/pollinations-field-journal">MrBRolz</a></footer></main></html>`;
}
export async function compose({ copy, image, audio, out }) {
	const note = validate(JSON.parse(await readFile(copy, "utf8")));
	const extension = path.extname(image).toLowerCase();
	if (![".png", ".jpg", ".jpeg", ".webp"].includes(extension))
		throw new Error("Use a PNG, JPEG or WebP illustration.");
	const audioExt = audio ? path.extname(audio).toLowerCase() : "";
	if (
		audio &&
		(![".mp3", ".wav", ".m4a", ".ogg", ".webm"].includes(audioExt) ||
			!note.audioTranscript)
	)
		throw new Error("Audio needs a supported extension and its transcript.");
	await readFile(image); // Validate inputs before creating output.
	if (audio) await readFile(audio);
	await mkdir(out, { recursive: false });
	try {
		const imageName = "illustration" + extension,
			audioName = audio ? "narration" + audioExt : "";
		await copyFile(image, path.join(out, imageName));
		if (audio) await copyFile(audio, path.join(out, audioName));
		await writeFile(
			path.join(out, "note.json"),
			JSON.stringify(note, null, 2) + "\n",
		);
		await writeFile(
			path.join(out, "index.html"),
			page(note, imageName, audioName),
		);
	} catch (error) {
		await rm(out, { recursive: true, force: true });
		throw error;
	}
	return path.resolve(out, "index.html");
}
if (
	process.argv[1] &&
	fileURLToPath(import.meta.url) === path.resolve(process.argv[1])
) {
	try {
		const args = process.argv.slice(2),
			opts = {};
		for (let i = 0; i < args.length; i += 2) {
			const name = args[i].replace(/^--/, "");
			if (
				!["copy", "image", "audio", "out"].includes(name) ||
				!args[i + 1] ||
				opts[name]
			)
				throw new Error(
					"Usage: compose.mjs --copy note.json --image illustration.jpg --out NEW_DIRECTORY [--audio narration.mp3]",
				);
			opts[name] = args[i + 1];
		}
		if (!opts.copy || !opts.image || !opts.out)
			throw new Error("Required: --copy, --image and --out.");
		console.log(await compose(opts));
	} catch (error) {
		console.error(error.message);
		process.exitCode = 1;
	}
}
