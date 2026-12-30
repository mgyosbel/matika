import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const OUT_DIR = join(ROOT, 'static', 'audio', 'narration');
const MANIFEST_PATH = join(ROOT, 'src', 'lib', 'theme', 'narration-manifest.json');
const PIPER_BIN = process.env.PIPER_BIN ?? '/tmp/piper-venv/bin/piper';
const MODEL_PATH = process.env.PIPER_MODEL ?? '/tmp/piper-models/es_ES-sharvard-medium.onnx';
const SPEAKER = process.env.PIPER_SPEAKER ?? '1';
const LENGTH_SCALE = process.env.PIPER_LENGTH_SCALE ?? '1.15';

// Fixed, unchanging phrases used across Reto and Lessons.
const FIXED_PHRASES = [
	'¡Lo dominas! Has ganado una pegatina.',
	'Casi. Repasa un poco y vuelve a intentarlo mañana.',
	'Hola, esta es mi voz para leer las lecciones.'
];

function collectCheckInTexts() {
	const texts = new Set(FIXED_PHRASES);
	const scanDirs = [join(ROOT, 'src', 'lib', 'activities'), join(ROOT, 'src', 'lib', 'content')];

	function walk(dir) {
		for (const entry of readdirSync(dir, { withFileTypes: true })) {
			const full = join(dir, entry.name);
			if (entry.isDirectory()) walk(full);
			else if (entry.name.endsWith('.ts') && !entry.name.endsWith('.test.ts')) {
				const content = readFileSync(full, 'utf8');
				for (const match of content.matchAll(/checkInText:\s*'([^']+)'/g)) {
					texts.add(match[1]);
				}
			}
		}
	}

	for (const d of scanDirs) {
		if (existsSync(d)) walk(d);
	}
	return [...texts].sort((a, b) => a.localeCompare(b, 'es'));
}

function clipName(text) {
	return `${createHash('sha1').update(text).digest('hex').slice(0, 12)}.mp3`;
}

function main() {
	if (!existsSync(PIPER_BIN)) throw new Error(`Piper binary not found at ${PIPER_BIN}`);
	if (!existsSync(MODEL_PATH)) throw new Error(`Piper model not found at ${MODEL_PATH}`);

	mkdirSync(OUT_DIR, { recursive: true });
	const phrases = collectCheckInTexts();
	const manifest = {};

	console.log(`Generating ${phrases.length} narration clips with speaker ${SPEAKER}, length_scale ${LENGTH_SCALE}...`);
	for (const text of phrases) {
		const file = clipName(text);
		const wavPath = `/tmp/matika-${file}.wav`;
		const mp3Path = join(OUT_DIR, file);
		// Shape math symbols for Piper pronunciation without mutating the manifest key
		const spoken = text.replace(/\u2212/g, 'menos').replace(/\+/g, 'más');

		execFileSync(PIPER_BIN, ['--model', MODEL_PATH, '--speaker', SPEAKER, '--length_scale', LENGTH_SCALE, '--output_file', wavPath], {
			input: `${spoken}\n`,
			stdio: ['pipe', 'ignore', 'inherit']
		});
		execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wavPath, '-ac', '1', '-ar', '22050', '-b:a', '32k', mp3Path]);
		rmSync(wavPath, { force: true });
		manifest[text] = file;
	}

	writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`);
	console.log(`Wrote ${phrases.length} clips to ${OUT_DIR} and manifest to ${MANIFEST_PATH}`);
}

main();
