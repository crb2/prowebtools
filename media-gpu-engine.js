(function () {
  function getScriptBaseUrl() {
    try {
      const src = document.currentScript?.src;
      if (src) return new URL("./", src);
    } catch (_) {}
    try {
      const tag = document.querySelector('script[src$="media-gpu-engine.js"], script[src*="/media-gpu-engine.js"]');
      const src = tag?.getAttribute("src");
      if (src) return new URL("./", new URL(src, window.location.href));
    } catch (_) {}
    return new URL("./", window.location.href);
  }

  const BUNDLE_URL = new URL("vendor/mediabunny/mediabunny.min.mjs", getScriptBaseUrl()).href;
  let mbPromise = null;

  function isSupported() {
    return (
      typeof window !== "undefined" &&
      typeof window.VideoEncoder === "function" &&
      typeof window.VideoDecoder === "function" &&
      typeof window.VideoFrame === "function"
    );
  }

  function isAudioSupported() {
    return (
      typeof window !== "undefined" &&
      typeof window.AudioEncoder === "function" &&
      typeof window.AudioDecoder === "function"
    );
  }

  async function loadMediabunny() {
    if (!isSupported()) throw new Error("WebCodecs not supported in this browser.");
    if (!mbPromise) {
      mbPromise = import(BUNDLE_URL).catch((err) => {
        mbPromise = null;
        throw err;
      });
    }
    return mbPromise;
  }

  function makeAbortError() {
    const err = new Error("Processing cancelled.");
    err.name = "AbortError";
    return err;
  }

  function attachAbort(conversion, signal) {
    if (!signal) return () => {};
    if (signal.aborted) {
      void conversion.cancel();
      return () => {};
    }
    const onAbort = () => {
      try { void conversion.cancel(); } catch (_) {}
    };
    signal.addEventListener("abort", onAbort, { once: true });
    return () => signal.removeEventListener("abort", onAbort);
  }

  function softLimit(sample) {
    const a = Math.abs(sample);
    if (a <= 0.85) return sample;
    const sign = sample < 0 ? -1 : 1;
    // Smooth saturation above 0.85 approaching 0.98 without harsh clipping
    return sign * (0.85 + 0.13 * Math.tanh((a - 0.85) / 0.25));
  }

  async function runConversion({ file, outputFormat = "mp4", buildOptions, onProgress, signal }) {
    if (signal?.aborted) throw makeAbortError();
    const mb = await loadMediabunny();
    if (signal?.aborted) throw makeAbortError();

    const input = new mb.Input({
      source: new mb.BlobSource(file),
      formats: mb.ALL_FORMATS
    });
    const target = new mb.BufferTarget();
    const format = outputFormat === "mp4"
      ? new mb.Mp4OutputFormat({ fastStart: "in-memory" })
      : new mb.WebMOutputFormat();
    const output = new mb.Output({ format, target });

    const opts = await buildOptions(mb, input);
    const conversion = await mb.Conversion.init({
      input,
      output,
      showWarnings: false,
      ...opts
    });

    if (!conversion.isValid) {
      try { input.dispose?.(); } catch (_) {}
      const reasons = (conversion.discardedTracks || []).map((d) => `${d.track?.type}:${d.reason}`).join(", ");
      throw new Error(`GPU pipeline unsupported for this file (${reasons || "invalid"})`);
    }

    const detachAbort = attachAbort(conversion, signal);
    if (typeof onProgress === "function") {
      conversion.onProgress = (progress, processedSec) => {
        if (!signal?.aborted) onProgress(Math.max(0, Math.min(1, Number(progress) || 0)), Number(processedSec) || 0);
      };
    }

    try {
      await conversion.execute();
      if (signal?.aborted) throw makeAbortError();
      if (!target.buffer || target.buffer.byteLength < 64) {
        throw new Error("GPU output buffer was empty.");
      }
      return {
        blob: new Blob([target.buffer], { type: outputFormat === "mp4" ? "video/mp4" : "video/webm" }),
        buffer: target.buffer,
        utilizedTracks: conversion.utilizedTracks || []
      };
    } catch (err) {
      if (signal?.aborted || (err && (err.name === "ConversionCanceledError" || err.name === "AbortError"))) {
        throw makeAbortError();
      }
      throw err;
    } finally {
      detachAbort();
      try { input.dispose?.(); } catch (_) {}
    }
  }

  /** Fast GPU/packet audio stripping (Remove Audio from Video) */
  async function removeAudio(file, { onProgress, signal } = {}) {
    return runConversion({
      file,
      outputFormat: "mp4",
      onProgress,
      signal,
      buildOptions: () => ({
        audio: { discard: true },
        video: {
          codec: "avc",
          hardwareAcceleration: "prefer-hardware"
        },
        copy: {}
      })
    });
  }

  /** Fast video copy + live PCM gain boost with soft limiter (Media Volume Booster) */
  async function boostVolume(file, gainMultiplier, { onProgress, signal } = {}) {
    if (!isAudioSupported()) throw new Error("WebCodecs AudioEncoder unavailable.");
    const gain = Math.max(0, Number(gainMultiplier) || 0);
    return runConversion({
      file,
      outputFormat: "mp4",
      onProgress,
      signal,
      buildOptions: (mb) => ({
        copy: {},
        video: {
          codec: "avc",
          hardwareAcceleration: "prefer-hardware"
        },
        audio: {
          codec: "aac",
          quality: mb.QUALITY_HIGH,
          forceTranscode: true,
          process: (sample) => {
            const ch = sample.numberOfChannels || 1;
            const frames = sample.numberOfFrames || 0;
            const sr = sample.sampleRate || 48000;
            const ts = sample.timestamp || 0;
            const out = new Float32Array(ch * frames);
            for (let c = 0; c < ch; c += 1) {
              const plane = new Float32Array(frames);
              sample.copyTo(plane, { planeIndex: c, format: "f32-planar" });
              const offset = c * frames;
              for (let i = 0; i < frames; i += 1) {
                out[offset + i] = gain === 0 ? 0 : softLimit(plane[i] * gain);
              }
            }
            return new mb.AudioSample({
              data: out,
              format: "f32-planar",
              numberOfChannels: ch,
              sampleRate: sr,
              timestamp: ts
            });
          }
        }
      })
    });
  }

  /** GPU hardware normalize + trim segment for Video Merger */
  async function normalizeClip(file, { width, height, start = 0, end = 0, hasAudio = true, onProgress, signal } = {}) {
    const trim = {};
    if (start > 0.05) trim.start = start;
    if (end > start + 0.05) trim.end = end;
    const opts = { onProgress, signal };
    return runConversion({
      file,
      outputFormat: "mp4",
      ...opts,
      buildOptions: (mb) => ({
        trim: Object.keys(trim).length ? trim : undefined,
        copy: false,
        video: {
          width: width > 0 ? width : undefined,
          height: height > 0 ? height : undefined,
          fit: "contain",
          frameRate: 30,
          codec: "avc",
          quality: mb.QUALITY_MEDIUM,
          hardwareAcceleration: "prefer-hardware",
          forceTranscode: true
        },
        audio: hasAudio && isAudioSupported()
          ? {
              codec: "aac",
              sampleRate: 44100,
              numberOfChannels: 2,
              quality: mb.QUALITY_MEDIUM,
              forceTranscode: true
            }
          : { discard: true }
      })
    });
  }

  /** GPU hardware video speed scaling (video-only, paired with fast FFmpeg audio-only atempo) */
  async function changeVideoSpeedOnly(file, speed, { onProgress, signal } = {}) {
    const sp = Math.max(0.1, Math.min(16, Number(speed) || 1));
    let lastOutTs = -1;
    const minFrameGap = sp > 1 ? 1 / 30 - 0.001 : 0; // Cap output to ~30 fps when speeding up for huge speed gain

    return runConversion({
      file,
      outputFormat: "mp4",
      onProgress,
      signal,
      buildOptions: (mb) => ({
        copy: false,
        audio: { discard: true },
        video: {
          codec: "avc",
          quality: mb.QUALITY_MEDIUM,
          hardwareAcceleration: "prefer-hardware",
          forceTranscode: true,
          process: (sample) => {
            const newTs = Math.max(0, (sample.timestamp || 0) / sp);
            if (minFrameGap > 0 && lastOutTs >= 0 && newTs - lastOutTs < minFrameGap) {
              return null; // Drop redundant intermediate frames at 2x-16x
            }
            const newDur = Math.max(0.001, (sample.duration || 1 / 30) / sp);
            lastOutTs = newTs;
            const cloned = sample.clone();
            cloned.setTimestamp(newTs);
            cloned.setDuration(newDur);
            return cloned;
          }
        }
      })
    });
  }

  window.MediaGpuEngine = {
    isSupported,
    isAudioSupported,
    removeAudio,
    boostVolume,
    normalizeClip,
    changeVideoSpeedOnly
  };
})();
