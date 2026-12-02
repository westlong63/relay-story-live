/* Relay Story Live · 녹음 더빙 도우미 (교사 화면과 학생 디벗이 같이 써요)
   - 유튜브(IFrame API) 또는 영상 파일을 같은 방식으로 다루는 플레이어
   - 마이크 녹음, 녹음 파일 ↔ 글자(base64), 브라우저 안 저장소(IndexedDB)
   - Mixer: 소리 없는 영상 시간에 맞춰 녹음한 목소리를 틀어 줘요 */
(function (global) {
  "use strict";
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const ytId = (url) => { const m = String(url || "").match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/); return m ? m[1] : ""; };

  /* ---------- 플레이어 ---------- */
  let apiP = null;
  function loadApi(timeout) {
    if (global.YT && global.YT.Player) return Promise.resolve(global.YT);
    if (!apiP) apiP = new Promise((res, rej) => {
      const prev = global.onYouTubeIframeAPIReady;
      global.onYouTubeIframeAPIReady = () => { if (typeof prev === "function") try { prev(); } catch (e) {} res(global.YT); };
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      s.onerror = () => { apiP = null; rej(new Error("유튜브를 불러오지 못했어요")); };
      document.head.appendChild(s);
      setTimeout(() => { if (!(global.YT && global.YT.Player)) { apiP = null; rej(new Error("유튜브를 불러오지 못했어요")); } }, timeout || 7000);
    });
    return apiP;
  }
  function wrapYT(p) {
    return {
      kind: "yt", raw: p,
      time: () => { try { return p.getCurrentTime() || 0; } catch (e) { return 0; } },
      playing: () => { try { return p.getPlayerState() === 1; } catch (e) { return false; } },
      play: () => { try { p.playVideo(); } catch (e) {} },
      pause: () => { try { p.pauseVideo(); } catch (e) {} },
      seek: (t) => { try { p.seekTo(t, true); } catch (e) {} },
      duration: () => { try { return p.getDuration() || 0; } catch (e) { return 0; } },
      setMuted: (m) => { try { m ? p.mute() : p.unMute(); } catch (e) {} },
      destroy: () => { try { p.destroy(); } catch (e) {} },
    };
  }
  async function ytPlayer(el, id, opts) {
    opts = opts || {};
    const YT = await loadApi();
    return new Promise((res, rej) => {
      el.innerHTML = "";
      const div = document.createElement("div"); el.appendChild(div);
      let done = false;
      const p = new YT.Player(div, {
        host: "https://www.youtube-nocookie.com", videoId: id, width: "100%", height: "100%",
        playerVars: Object.assign({ playsinline: 1, rel: 0, modestbranding: 1, fs: opts.controls ? 1 : 0, disablekb: opts.controls ? 0 : 1, controls: opts.controls ? 1 : 0, mute: opts.mute ? 1 : 0, start: Math.floor(+opts.start || 0) }, +opts.end > 0 ? { end: Math.ceil(+opts.end) } : {}),
        events: {
          onReady: () => { if (opts.mute) try { p.mute(); } catch (e) {} if (!done) { done = true; res(wrapYT(p)); } },
          onError: (e) => { if (!done) { done = true; rej(new Error(e && (e.data === 101 || e.data === 150) ? "이 영상은 다른 사이트에서 틀 수 없게 막혀 있어요" : "영상을 찾을 수 없어요")); } },
        },
      });
      setTimeout(() => { if (!done) { done = true; rej(new Error("영상을 불러오지 못했어요")); } }, 12000);
    });
  }
  function videoPlayer(el, src, opts) {
    opts = opts || {};
    el.innerHTML = "";
    const v = document.createElement("video");
    v.src = src; v.playsInline = true; v.muted = !!opts.mute; v.controls = !!opts.controls; v.preload = "auto";
    el.appendChild(v);
    const api = {
      kind: "video", raw: v,
      time: () => v.currentTime || 0, playing: () => !v.paused && !v.ended,
      play: () => { const r = v.play(); if (r && r.catch) r.catch(() => {}); }, pause: () => v.pause(), seek: (t) => { try { v.currentTime = t; } catch (e) {} },
      duration: () => (isFinite(v.duration) ? v.duration : 0), setMuted: (m) => { v.muted = m; }, destroy: () => { v.pause(); v.removeAttribute("src"); v.load(); },
    };
    return new Promise((res) => { let ok = false; const go = () => { if (!ok) { ok = true; res(api); } }; if (v.readyState >= 1) go(); else { v.onloadedmetadata = go; v.onerror = go; setTimeout(go, 5000); } });
  }
  /* 영상이 없을 때 쓰는 시계 (녹음만 할 때) */
  function freeClock(from) {
    let base = from || 0, t0 = 0, run = false;
    return {
      kind: "clock", time: () => (run ? base + (performance.now() - t0) / 1000 : base), playing: () => run,
      play: () => { if (!run) { t0 = performance.now(); run = true; } }, pause: () => { if (run) { base += (performance.now() - t0) / 1000; run = false; } },
      seek: (t) => { base = t; t0 = performance.now(); }, duration: () => 0, setMuted: () => {}, destroy: () => { run = false; },
    };
  }
  /* 장면을 토막으로 나눈 시간. 끝 시간을 모르면 null */
  function segTimes(cfg, dur) {
    const a = +cfg.start || 0, n = Math.max(1, +cfg.segs || 4);
    let b = +cfg.end > a ? +cfg.end : 0;
    if (!b) { const d = +dur || +cfg.dur || 0; if (d > a) b = d; }
    if (!b) return null;
    const L = (b - a) / n;
    return Array.from({ length: n }, (_, i) => ({ a: a + i * L, b: a + (i + 1) * L }));
  }
  async function waitPlaying(p, ms) { const t = performance.now(); while (performance.now() - t < (ms || 5000)) { if (p.playing()) return true; await sleep(50); } return p.playing(); }

  /* ---------- 녹음 ---------- */
  const MIMES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
  function canRecord() { return !!(global.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia); }
  function openMic() { return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
  function closeMic(stream) { if (stream) stream.getTracks().forEach((t) => t.stop()); }
  function recorder(stream) {
    const mime = MIMES.find((m) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || "";
    const mr = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 32000 } : { audioBitsPerSecond: 32000 });
    const chunks = []; let t0 = 0;
    mr.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    return {
      start() { chunks.length = 0; mr.start(); t0 = performance.now(); },
      stop() {
        return new Promise((res) => {
          const fin = () => res({ blob: new Blob(chunks, { type: (mr.mimeType || mime || "audio/webm").split(";")[0] }), dur: (performance.now() - t0) / 1000 });
          if (mr.state === "inactive") return fin();
          mr.onstop = fin; mr.stop();
        });
      },
      get state() { return mr.state; },
    };
  }
  const toB64 = (blob) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1] || ""); r.onerror = rej; r.readAsDataURL(blob); });
  function fromB64(b64, mime) { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Blob([u], { type: mime || "audio/webm" }); }
  const split = (s, n) => { const out = []; for (let i = 0; i < s.length; i += n) out.push(s.slice(i, i + n)); return out.length ? out : [""]; };

  /* ---------- 이 브라우저 안 저장소 (새로고침해도 녹음이 남아요) ---------- */
  const db = {
    open() {
      if (!this.p) this.p = new Promise((res) => {
        try { const r = indexedDB.open("rsl-voices", 1); r.onupgradeneeded = () => r.result.createObjectStore("v"); r.onsuccess = () => res(r.result); r.onerror = () => res(null); }
        catch (e) { res(null); }
      });
      return this.p;
    },
    async put(k, v) { const d = await this.open(); if (!d) return; return new Promise((res) => { try { const t = d.transaction("v", "readwrite"); t.objectStore("v").put(v, k); t.oncomplete = () => res(); t.onerror = () => res(); } catch (e) { res(); } }); },
    async get(k) { const d = await this.open(); if (!d) return null; return new Promise((res) => { try { const q = d.transaction("v").objectStore("v").get(k); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); } catch (e) { res(null); } }); },
    async del(k) { const d = await this.open(); if (!d) return; return new Promise((res) => { try { const t = d.transaction("v", "readwrite"); t.objectStore("v").delete(k); t.oncomplete = () => res(); t.onerror = () => res(); } catch (e) { res(); } }); },
  };

  /* ---------- 영상 시간에 맞춰 목소리 틀기 ---------- */
  class Mixer {
    constructor(clock) { this.clock = clock; this.ctx = new (global.AudioContext || global.webkitAudioContext)(); this.clips = []; this.live = new Map(); this.played = new Set(); this.last = null; this.timer = null; }
    /* t: 이 녹음이 시작하는 영상 시간(초). 앞뒤 조용한 부분은 잘라서, 여러 명 목소리가 겹쳐도 잡음이 덜 쌓여요 */
    async add(blob, t) {
      try {
        const buf = await this.ctx.decodeAudioData(await blob.arrayBuffer());
        const d = buf.getChannelData(0), W = Math.max(1, Math.floor(buf.sampleRate * 0.02));
        let peak = 0; for (let i = 0; i < d.length; i += 2) peak = Math.max(peak, Math.abs(d[i]));
        const th = Math.max(0.015, peak * 0.12); let first = -1, last = -1;
        for (let w = 0; w * W < d.length; w++) { let m = 0; for (let i = w * W, e = Math.min(d.length, (w + 1) * W); i < e; i += 2) m = Math.max(m, Math.abs(d[i])); if (m > th) { if (first < 0) first = w; last = w; } }
        const from = first > 0 ? Math.max(0, first * 0.02 - 0.15) : 0, to = last >= 0 ? Math.min(buf.duration, (last + 1) * 0.02 + 0.25) : buf.duration;
        this.clips.push({ buf, t: t + from, from, dur: Math.max(0.05, to - from), gain: peak > 0.01 ? Math.min(4, 0.9 / peak) : 1 });
        return true;
      } catch (e) { return false; }
    }
    start() { try { this.ctx.resume(); } catch (e) {} this.timer = setInterval(() => this.tick(), 40); }
    tick() {
      const now = this.clock.time(), on = this.clock.playing();
      const jumped = this.last != null && (now < this.last - 0.25 || now > this.last + 1.2);
      this.last = now;
      if (!on || jumped) { this.silence(); this.played.clear(); if (!on) return; }
      this.clips.forEach((c, i) => {
        if (this.played.has(i) || now < c.t - 0.12 || now >= c.t + c.dur - 0.05) return;
        const src = this.ctx.createBufferSource(), g = this.ctx.createGain();
        src.buffer = c.buf; g.gain.value = c.gain; src.connect(g); g.connect(this.ctx.destination);
        const skip = Math.max(0, now - c.t);
        src.start(this.ctx.currentTime + Math.max(0, c.t - now), c.from + skip, Math.max(0.01, c.dur - skip));
        this.played.add(i); this.live.set(i, src);
        src.onended = () => { if (this.live.get(i) === src) this.live.delete(i); };
      });
    }
    silence() { for (const s of this.live.values()) try { s.stop(); } catch (e) {} this.live.clear(); }
    stop() { clearInterval(this.timer); this.silence(); try { this.ctx.close(); } catch (e) {} }
  }

  global.DubPlay = { sleep, ytId, loadApi, ytPlayer, videoPlayer, freeClock, segTimes, waitPlaying, canRecord, openMic, closeMic, recorder, toB64, fromB64, split, db, Mixer,
    thumb: (url) => { const id = ytId(url); return id ? `https://i.ytimg.com/vi/${id}/mqdefault.jpg` : ""; } };
})(window);
