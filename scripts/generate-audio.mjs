
// OpenAI Codex assisted with this build-time generator. See SUBMISSION.md.
import assert from 'node:assert/strict';
import {execFileSync, spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {createWriteStream} from 'node:fs';
import {copyFile, mkdir, mkdtemp, open, readFile, rename, stat, unlink, writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {basename, dirname, join, sep} from 'node:path';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import {fileURLToPath} from 'node:url';
import {audioStories} from '../src/audioStories.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const work = join(root, '.audio-work');
const output = join(root, 'public', 'audio');
const manifestPath = join(root, 'scripts', 'audio-manifest.json');
const production = {
  model: 'Kokoro-82M v1.0',
  repository: 'onnx-community/Kokoro-82M-v1.0-ONNX',
  revision: '1939ad2a8e416c0acfeecc08a694d14ef25f2231',
  voice: 'af_heart',
  runtime: 'kokoro-js 1.2.1',
  method: 'Local ONNX Runtime CPU, q8, paragraph pacing, FFmpeg two-pass loudness normalization',
};
const modelFiles = ['config.json', 'tokenizer.json', 'tokenizer_config.json', 'onnx/model_quantized.onnx'];
const pronunciation = new Map([
  ['NEAR Shoemaker', 'Near Shoemaker'],
  ['TRAPPIST One', 'Trappist One'],
  ['InSight', 'Insight'],
  ['Chryse Planitia', 'Crysee Plenishia'],
  ['Utopia Planitia', 'Utopia Plenishia'],
  ['Meridiani Planum', 'Meridee-ahnee Playnum'],
  ['Occator Crater', 'Ockah-tor Crater'],
  ['anorthosite', 'unorthosite'],
]);
const pacing = [0.90, 0.94, 0.93, 0.89];
const sampleRate = 24_000;
const loudnessTarget = 'I=-18:TP=-2:LRA=7';
const hash = value => createHash('sha256').update(value).digest('hex');

function ffmpeg(args) {
  return execFileSync('ffmpeg', ['-hide_banner', '-nostdin', ...args], {
    stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true,
  });
}

async function fetchModel() {
  const base = 'https://huggingface.co/' + production.repository + '/resolve/' + production.revision + '/';
  const local = join(work, 'models', production.repository);
  await Promise.all(modelFiles.map(async file => {
    const destination = join(local, file);
    const response = await fetch(base + file, {signal: AbortSignal.timeout(180_000)});
    if (!response.ok) throw new Error('Could not download ' + file + ' (' + response.status + ')');
    await mkdir(dirname(destination), {recursive: true});
    await pipeline(Readable.fromWeb(response.body), createWriteStream(destination + '.download'));
    await rename(destination + '.download', destination);
    console.log('Cached ' + file);
  }));
}

function speechSamples(samples) {
  let first = samples.findIndex(sample => Math.abs(sample) > .004);
  assert.ok(first >= 0, 'Kokoro returned silent audio');
  let last = samples.length - 1;
  while (last > first && Math.abs(samples[last]) <= .004) last--;
  first = Math.max(0, first - Math.round(sampleRate * .075));
  return samples.subarray(first, Math.min(samples.length, last + Math.round(sampleRate * .11)));
}

function makeWave(paragraphs) {
  const frames = [new Float32Array(4_320)];
  for (const [index, samples] of paragraphs.entries()) {
    frames.push(samples, new Float32Array(index === paragraphs.length - 1 ? 7_200 : 6_960));
  }
  const bytes = frames.reduce((total, frame) => total + frame.length * 4, 0);
  const wave = Buffer.alloc(44 + bytes);
  wave.write('RIFF', 0);
  wave.writeUInt32LE(36 + bytes, 4);
  wave.write('WAVEfmt ', 8);
  wave.writeUInt32LE(16, 16);
  wave.writeUInt16LE(3, 20); // IEEE float PCM, with headroom until normalization.
  wave.writeUInt16LE(1, 22);
  wave.writeUInt32LE(sampleRate, 24);
  wave.writeUInt32LE(sampleRate * 4, 28);
  wave.writeUInt16LE(4, 32);
  wave.writeUInt16LE(32, 34);
  wave.write('data', 36);
  wave.writeUInt32LE(bytes, 40);
  let offset = 44;
  for (const frame of frames) {
    Buffer.from(frame.buffer, frame.byteOffset, frame.byteLength).copy(wave, offset);
    offset += frame.byteLength;
  }
  return wave;
}


function measure(file) {
  const report = spawnSync('ffmpeg', [
    '-hide_banner', '-nostdin', '-i', file, '-af', 'loudnorm=' + loudnessTarget + ':print_format=json', '-f', 'null', '-',
  ], {encoding: 'utf8', windowsHide: true});
  if (report.error) throw report.error;
  if (report.status !== 0) throw new Error(report.stderr);
  return JSON.parse(report.stderr.match(/\{[^{}]*"input_i"[^{}]*\}/s)?.[0] ?? '{}');
}

function encode(wave, mp3, id, textHash) {
  const measured = measure(wave);
  const filter = [
    loudnessTarget,
    'measured_I=' + measured.input_i,
    'measured_TP=' + measured.input_tp,
    'measured_LRA=' + measured.input_lra,
    'measured_thresh=' + measured.input_thresh,
    'offset=' + measured.target_offset,
    'linear=true',
  ].join(':');
  ffmpeg([
    '-y', '-i', wave, '-af', 'loudnorm=' + filter, '-c:a', 'libmp3lame', '-ar', '24000', '-ac', '1', '-b:a', '48k',
    '-id3v2_version', '3', '-metadata', 'title=ECHOES · ' + id,
    '-metadata', 'comment=AI-generated narration. ' + production.model + ' / ' + production.voice + '. ' + production.method,
    '-metadata', 'tts_model=' + production.model, '-metadata', 'tts_voice=' + production.voice,
    '-metadata', 'tts_revision=' + production.revision, '-metadata', 'transcript_sha256=' + textHash, mp3,
  ]);
}

async function verify(mp3, text) {
  const metadata = JSON.parse(execFileSync('ffprobe', [
    '-v', 'error', '-show_streams', '-show_format', '-of', 'json', mp3,
  ], {encoding: 'utf8', windowsHide: true}));
  const info = metadata.format;
  const tags = Object.fromEntries(Object.entries(info.tags ?? {}).map(([key, value]) => [key.toLowerCase(), value]));
  const seconds = Number(info.duration);
  const bytes = Number(info.size);
  const audio = metadata.streams[0];
  const recordedText = hash(text);
  const {input_i: lufs, input_tp: peak} = measure(mp3);
  assert.ok(seconds >= 55 && seconds <= 102, 'Unexpected length for ' + mp3 + ': ' + seconds);
  assert.ok(bytes < 640_000, 'MP3 exceeds mobile download budget: ' + mp3);
  assert.equal(audio.codec_name, 'mp3');
  assert.equal(audio.channels, 1);
  assert.equal(audio.sample_rate, String(sampleRate));
  assert.equal(tags.transcript_sha256, recordedText);
  assert.equal(tags.tts_model, production.model);
  assert.equal(tags.tts_voice, production.voice);
  assert.equal(tags.tts_revision, production.revision);
  assert.ok(tags.comment.startsWith('AI-generated narration.'));
  assert.ok(Math.abs(Number(lufs) + 18) <= 1, 'Unexpected loudness: ' + lufs + ' LUFS for ' + mp3);
  assert.ok(Number(peak) <= -1, 'True peak above -1 dBTP: ' + peak + ' for ' + mp3);
  return {
    seconds: Number(seconds.toFixed(2)), bytes, lufs: Number(lufs), truePeak: Number(peak),
    transcriptSha256: recordedText, audioSha256: hash(await readFile(mp3)),
  };
}

async function loadNarrator() {
  const require = createRequire(join(work, 'package.json'));
  const {KokoroTTS} = require('kokoro-js');
  const {AutoTokenizer, StyleTextToSpeech2Model, env} = require('@huggingface/transformers');
  env.allowRemoteModels = false;
  env.localModelPath = join(work, 'models') + sep;
  const [model, tokenizer] = await Promise.all([
    StyleTextToSpeech2Model.from_pretrained(production.repository, {
      dtype: 'q8', device: 'cpu', session_options: {intraOpNumThreads: 4, interOpNumThreads: 1},
    }),
    AutoTokenizer.from_pretrained(production.repository),
  ]);
  return new KokoroTTS(model, tokenizer);
}

async function generate(storyIds, staging) {
  let tts;
  const tracks = {};
  for (const id of storyIds) {
    const text = audioStories[id];
    const mp3 = join(staging, id + '.mp3');
    if (await stat(mp3, {throwIfNoEntry: false})) {
      tracks[id] = await verify(mp3, text);
      console.log(id + ': reused validated recording');
      continue;
    }
    tts ??= await loadNarrator();
    const paragraphs = [];
    for (const [index, paragraph] of text.split('\n\n').entries()) {
      let spoken = paragraph;
      for (const [term, alias] of pronunciation) spoken = spoken.replaceAll(term, alias);
      const take = await tts.generate(spoken, {voice: production.voice, speed: pacing[index] ?? .93});
      assert.equal(take.sampling_rate, sampleRate);
      paragraphs.push(speechSamples(take.audio));
    }
    const wave = join(staging, id + '.wav');
    await writeFile(wave, makeWave(paragraphs));
    encode(wave, mp3, id, hash(text));
    tracks[id] = await verify(mp3, text);
    console.log(id + ': ' + tracks[id].seconds + ' s, ' + tracks[id].lufs + ' LUFS');
  }
  await writeFile(join(staging, 'manifest.json'), JSON.stringify({production, tracks}, null, 2) + '\n');
  if (storyIds.length === Object.keys(audioStories).length) {
    await writeFile(join(work, 'latest.txt'), basename(staging));
  }
  console.log('Validated staging directory ' + staging);
}

async function publish() {
  const name = (await readFile(join(work, 'latest.txt'), 'utf8')).trim();
  assert.match(name, /^render-[a-zA-Z0-9]+$/);
  const staging = join(work, name);
  const manifest = JSON.parse(await readFile(join(staging, 'manifest.json'), 'utf8'));
  assert.deepEqual(manifest.production, production);
  const ids = Object.keys(audioStories);
  assert.deepEqual(Object.keys(manifest.tracks).sort(), [...ids].sort());
  for (const id of ids) {
    assert.deepEqual(await verify(join(staging, id + '.mp3'), audioStories[id]), manifest.tracks[id]);
  }

  const lockPath = join(work, 'publish.lock');
  const lock = await open(lockPath, 'wx');
  try {
    const backup = await mkdtemp(join(work, 'originals-'));
    const newManifest = join(backup, 'manifest.json');
    await writeFile(newManifest, JSON.stringify({...manifest, scriptAndCodeAssistance: 'OpenAI Codex'}, null, 2) + '\n');
    const replaced = [];
    for (const id of ids) {
      await copyFile(join(output, id + '.mp3'), join(backup, id + '.mp3'));
    }
    try {
      for (const id of ids) {
        replaced.push(id);
        await copyFile(join(staging, id + '.mp3'), join(output, id + '.mp3'));
      }
      await rename(newManifest, manifestPath);
    } catch (error) {
      for (const id of replaced) {
        await copyFile(join(backup, id + '.mp3'), join(output, id + '.mp3'));
      }
      throw error;
    }
    console.log('Published ' + ids.length + ' MP3s. Originals saved at ' + backup);
  } finally {
    await lock.close();
    await unlink(lockPath);
  }
}

const args = process.argv.slice(2);
await mkdir(work, {recursive: true});
if (args.length === 1 && args[0] === '--fetch-model') {
  await fetchModel();
} else if (args.length === 1 && args[0] === '--publish') {
  await publish();
} else {
  let staging;
  if (args[0] === '--resume') {
    const [, name] = args.splice(0, 2);
    assert.match(name ?? '', /^render-[a-zA-Z0-9]+$/);
    staging = join(work, name);
    assert.ok((await stat(staging)).isDirectory(), 'The staging directory does not exist');
  }
  const ids = args.length ? args : Object.keys(audioStories);
  for (const id of ids) assert.ok(Object.hasOwn(audioStories, id), 'Unknown mission: ' + id);
  assert.equal(new Set(ids).size, ids.length, 'Pass each mission only once');
  await generate(ids, staging ?? await mkdtemp(join(work, 'render-')));
}
