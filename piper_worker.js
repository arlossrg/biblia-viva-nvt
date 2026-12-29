/* Web Worker dedicado para Piper Neural TTS (ONNX/WASM + OPFS).
 * Roda 100% fora da thread principal da UI: zero travamento de tela/botoes
 * durante download de modelo ou sintese neural, com reset limpo de TtsSession._instance
 * ao trocar de voz, progresso real em porcentagem, sintese por segmentos reais,
 * concatenacao PCM 16-bit em 1 unico WAV continuo e exactTimings (startMs/endMs) no milissegundo.
 */
const PIPER_ESM_URL = "https://cdn.jsdelivr.net/npm/@mintplex-labs/piper-tts-web@1.0.4/+esm";

let piperMod = null;
let loadedModelId = "";
let queue = Promise.resolve();

async function getPiper() {
  if (!piperMod) {
    piperMod = await import(PIPER_ESM_URL);
  }
  return piperMod;
}

async function fetchWithProgress(url, onPct) {
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const total = Number(resp.headers.get("content-length") || 0);
  if (!resp.body || !total) {
    return await resp.blob();
  }
  const reader = resp.body.getReader();
  const chunks = [];
  let loaded = 0;
  let lastPct = -1;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.byteLength;
    const pct = Math.min(99, Math.round((loaded / total) * 100));
    if (pct !== lastPct && (pct - lastPct >= 4 || pct >= 99)) {
      lastPct = pct;
      if (onPct) onPct(pct);
    }
  }
  return new Blob(chunks);
}

async function ensureVoiceInOpfs(piper, meta, reqId) {
  if (!meta || !meta.modelId) return;
  if (meta.onnxUrl && meta.jsonUrl && piper.PATH_MAP) {
    piper.PATH_MAP[meta.modelId] = `${meta.modelId}.onnx`;
  }
  if (!meta.onnxUrl || !meta.jsonUrl) return;
  if (!self.navigator || !self.navigator.storage || !self.navigator.storage.getDirectory) {
    throw new Error("Armazenamento OPFS indisponível neste navegador");
  }
  const root = await self.navigator.storage.getDirectory();
  const dir = await root.getDirectoryHandle("piper", { create: true });
  const files = [
    { name: `${meta.modelId}.onnx.json`, url: meta.jsonUrl, track: false },
    { name: `${meta.modelId}.onnx`, url: meta.onnxUrl, track: true },
  ];
  for (const f of files) {
    let exists = false;
    try {
      const fh = await dir.getFileHandle(f.name);
      const fileObj = await fh.getFile();
      if (fileObj && fileObj.size > 256) exists = true;
    } catch (_) {}
    if (!exists) {
      const blob = await fetchWithProgress(f.url, f.track ? (pct) => {
        self.postMessage({ type: "progress", id: reqId, pct, shortName: meta.shortName || "" });
      } : null);
      const fh = await dir.getFileHandle(f.name, { create: true });
      const wr = await fh.createWritable();
      await wr.write(blob);
      await wr.close();
    }
  }
}

function parseWavPcm(arrayBuffer) {
  const raw = new Uint8Array(arrayBuffer);
  if (raw.length < 44 || raw[0] !== 0x52 || raw[1] !== 0x49 || raw[2] !== 0x46 || raw[3] !== 0x46) {
    throw new Error("WAV inválido retornado pelo motor neural");
  }
  const dv = new DataView(arrayBuffer);
  let numChannels = 1;
  let sampleRate = 22050;
  let bitsPerSample = 16;
  let dataOffset = 44;
  let dataSize = raw.length - 44;

  let pos = 12;
  while (pos + 8 <= raw.length) {
    const tag = String.fromCharCode(raw[pos], raw[pos + 1], raw[pos + 2], raw[pos + 3]);
    const sz = dv.getUint32(pos + 4, true);
    if (tag === "fmt " && pos + 24 <= raw.length) {
      const ch = dv.getUint16(pos + 10, true);
      const sr = dv.getUint32(pos + 12, true);
      const bps = dv.getUint16(pos + 22, true);
      if (ch >= 1 && ch <= 2) numChannels = ch;
      if (sr >= 8000 && sr <= 48000) sampleRate = sr;
      if (bps === 8 || bps === 16 || bps === 24) bitsPerSample = bps;
    } else if (tag === "data") {
      dataOffset = pos + 8;
      dataSize = (sz > 0 && dataOffset + sz <= raw.length) ? sz : (raw.length - dataOffset);
      break;
    }
    if (sz <= 0 || pos + 8 + sz > raw.length) break;
    pos += 8 + sz + (sz & 1);
  }

  const blockAlign = Math.max(1, numChannels * (bitsPerSample / 8));
  const alignedSize = Math.floor(Math.max(0, dataSize) / blockAlign) * blockAlign;
  return {
    sampleRate,
    numChannels,
    bitsPerSample,
    pcm: raw.subarray(dataOffset, dataOffset + alignedSize),
  };
}

function trimPcm16Silence(pcm, sampleRate, numChannels, bitsPerSample, keepHeadMs = 25, keepTailMs = 45) {
  if (!pcm || pcm.byteLength < 64 || bitsPerSample !== 16 || numChannels < 1 || numChannels > 2) {
    return pcm;
  }
  const frameBytes = numChannels * 2;
  const totalFrames = Math.floor(pcm.byteLength / frameBytes);
  const winFrames = Math.max(1, Math.floor(sampleRate / 200)); // janela de 5ms
  const dv = new DataView(pcm.buffer, pcm.byteOffset, pcm.byteLength);
  const threshold = 260;

  let firstActiveFrame = -1;
  for (let f = 0; f < totalFrames; f += winFrames) {
    const endF = Math.min(totalFrames, f + winFrames);
    let peak = 0;
    for (let k = f; k < endF; k++) {
      const a = Math.abs(dv.getInt16(k * frameBytes, true));
      if (a > peak) peak = a;
    }
    if (peak >= threshold) {
      firstActiveFrame = f;
      break;
    }
  }
  if (firstActiveFrame < 0) return pcm;

  let lastActiveFrame = totalFrames - 1;
  for (let f = totalFrames - winFrames; f >= firstActiveFrame; f -= winFrames) {
    const startF = Math.max(firstActiveFrame, f);
    const endF = Math.min(totalFrames, startF + winFrames);
    let peak = 0;
    for (let k = startF; k < endF; k++) {
      const a = Math.abs(dv.getInt16(k * frameBytes, true));
      if (a > peak) peak = a;
    }
    if (peak >= threshold) {
      lastActiveFrame = endF;
      break;
    }
  }

  const headPadFrames = Math.floor((sampleRate * keepHeadMs) / 1000);
  const tailPadFrames = Math.floor((sampleRate * keepTailMs) / 1000);
  const trimStartFrame = Math.max(0, firstActiveFrame - headPadFrames);
  const trimEndFrame = Math.min(totalFrames, lastActiveFrame + tailPadFrames);
  if (trimEndFrame <= trimStartFrame + Math.floor(sampleRate * 0.04)) {
    return pcm;
  }
  return pcm.subarray(trimStartFrame * frameBytes, trimEndFrame * frameBytes);
}

function buildConcatenatedWav(segResults, sampleRate, numChannels, bitsPerSample) {
  const blockAlign = numChannels * (bitsPerSample / 8);
  const bytesPerSec = sampleRate * blockAlign;
  const lastNonEmptyIdx = (() => {
    for (let i = segResults.length - 1; i >= 0; i--) {
      if (segResults[i].pcm && segResults[i].pcm.byteLength > 0) return i;
    }
    return -1;
  })();

  let totalPcmBytes = 0;
  const plan = segResults.map((sr, i) => {
    const pcmLen = sr.pcm ? sr.pcm.byteLength : 0;
    const rawPauseMs = (i < lastNonEmptyIdx && pcmLen > 0) ? Math.max(0, Math.min(600, Number(sr.pauseAfterMs) || 135)) : 0;
    const gapFrames = Math.round((sampleRate * rawPauseMs) / 1000);
    const gapBytes = gapFrames * blockAlign;
    const startByte = totalPcmBytes;
    const speechEndByte = startByte + pcmLen;
    totalPcmBytes = speechEndByte + gapBytes;
    return { sr, startByte, speechEndByte, gapBytes };
  });

  const outBuf = new ArrayBuffer(44 + totalPcmBytes);
  const dv = new DataView(outBuf);
  const writeStr = (off, s) => {
    for (let i = 0; i < s.length; i++) dv.setUint8(off + i, s.charCodeAt(i));
  };
  writeStr(0, "RIFF");
  dv.setUint32(4, 36 + totalPcmBytes, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  dv.setUint32(16, 16, true);
  dv.setUint16(20, 1, true);
  dv.setUint16(22, numChannels, true);
  dv.setUint32(24, sampleRate, true);
  dv.setUint32(28, bytesPerSec, true);
  dv.setUint16(32, blockAlign, true);
  dv.setUint16(34, bitsPerSample, true);
  writeStr(36, "data");
  dv.setUint32(40, totalPcmBytes, true);

  const outBytes = new Uint8Array(outBuf, 44);
  for (let i = 0; i < plan.length; i++) {
    const p = plan[i];
    if (p.sr.pcm && p.sr.pcm.byteLength > 0) {
      outBytes.set(p.sr.pcm, p.startByte);
    }
    // gapBytes ja sao zeros no ArrayBuffer recem-alocado
  }

  const totalDurationMs = Math.round((totalPcmBytes / Math.max(1, bytesPerSec)) * 1000);
  const exactTimings = plan.map((p, idx) => ({
    index: idx,
    startMs: Math.round((p.startByte / Math.max(1, bytesPerSec)) * 1000),
    speechEndMs: Math.round((p.speechEndByte / Math.max(1, bytesPerSec)) * 1000),
    endMs: 0,
  }));
  for (let i = 0; i < exactTimings.length; i++) {
    exactTimings[i].endMs = (i < exactTimings.length - 1)
      ? exactTimings[i + 1].startMs
      : totalDurationMs;
  }

  return { buffer: outBuf, exactTimings, durationMs: totalDurationMs };
}

async function handlePredict(msg) {
  const { id, text, segments, meta } = msg;
  const piper = await getPiper();
  const modelId = meta.modelId;

  // Corrige bug de singleton do piper-tts-web@1.0.4:
  // TtsSession._instance nunca recarregava o modelo ONNX quando voiceId mudava!
  if (loadedModelId && loadedModelId !== modelId) {
    if (piper.TtsSession) {
      try { piper.TtsSession._instance = null; } catch (_) {}
    }
    loadedModelId = "";
  }

  if (meta.onnxUrl) {
    await ensureVoiceInOpfs(piper, meta, id);
  }

  const segList = Array.isArray(segments) && segments.length
    ? segments.map((s) => (typeof s === "string"
        ? { text: s.trim(), pauseAfterMs: 135 }
        : { text: String((s && (s.spoken != null ? s.spoken : s.text)) || "").trim(), pauseAfterMs: Number(s && s.pauseAfterMs) || 135 }))
    : [{ text: String(text || "").trim(), pauseAfterMs: 0 }];

  const totalSegs = segList.length;
  self.postMessage({ type: "phase", id, phase: "synth", segDone: 0, segTotal: totalSegs, shortName: meta.shortName || "" });

  let wavFormat = null;
  const segResults = [];
  let nonEmptyCount = 0;

  for (let i = 0; i < segList.length; i++) {
    const seg = segList[i];
    const hasSpokenChars = /[A-Za-zÀ-ÿ0-9]/.test(seg.text);
    if (!hasSpokenChars) {
      segResults.push({ pcm: new Uint8Array(0), pauseAfterMs: 0 });
      continue;
    }
    const blob = await piper.predict(
      { text: seg.text, voiceId: modelId },
      (p) => {
        if (p && p.total > 0) {
          const pct = Math.min(99, Math.round((p.loaded / p.total) * 100));
          self.postMessage({ type: "progress", id, pct, shortName: meta.shortName || "" });
        }
      }
    );
    if (!blob || blob.size < 64) {
      segResults.push({ pcm: new Uint8Array(0), pauseAfterMs: 0 });
      continue;
    }
    loadedModelId = modelId;
    const ab = await blob.arrayBuffer();
    const parsed = parseWavPcm(ab);
    if (!wavFormat) {
      wavFormat = {
        sampleRate: parsed.sampleRate,
        numChannels: parsed.numChannels,
        bitsPerSample: parsed.bitsPerSample,
      };
    }
    const pcmClean = totalSegs > 1
      ? trimPcm16Silence(parsed.pcm, parsed.sampleRate, parsed.numChannels, parsed.bitsPerSample, 25, 45)
      : trimPcm16Silence(parsed.pcm, parsed.sampleRate, parsed.numChannels, parsed.bitsPerSample, 20, 60);
    segResults.push({ pcm: pcmClean, pauseAfterMs: seg.pauseAfterMs });
    nonEmptyCount += 1;
    if (totalSegs > 1) {
      self.postMessage({ type: "phase", id, phase: "synth", segDone: i + 1, segTotal: totalSegs, shortName: meta.shortName || "" });
    }
  }

  if (!wavFormat || nonEmptyCount === 0) {
    throw new Error("Áudio neural vazio");
  }

  const assembled = buildConcatenatedWav(
    segResults,
    wavFormat.sampleRate,
    wavFormat.numChannels,
    wavFormat.bitsPerSample
  );
  if (!assembled.buffer || assembled.buffer.byteLength < 128) {
    throw new Error("Áudio neural vazio");
  }

  self.postMessage(
    {
      type: "done",
      id,
      buffer: assembled.buffer,
      mimeType: "audio/wav",
      exactTimings: assembled.exactTimings,
      durationMs: assembled.durationMs,
    },
    [assembled.buffer]
  );
}

self.onmessage = (ev) => {
  const msg = ev.data || {};
  if (msg.type === "predict") {
    queue = queue.then(() => handlePredict(msg)).catch((err) => {
      self.postMessage({
        type: "error",
        id: msg.id,
        error: String((err && err.message) || err || "Erro na síntese neural"),
      });
    });
  }
};
