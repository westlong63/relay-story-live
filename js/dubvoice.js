/* 더빙 문장 읽기: 미리 만든 녹음(assets/audio/dub, Kokoro)이 있으면 그것, 없으면 기기 영어 음성 (2026-12-09) */
(function (g) {
  "use strict";
  const slug = (t) => String(t || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  let cur = null, token = 0;
  /* 기기 음성은 영어 목소리를 골라서 (한국어 목소리가 영어를 읽지 않게) */
  function enVoice() {
    try {
      const vs = speechSynthesis.getVoices().filter((v) => /^en[-_]?/i.test(v.lang));
      const pref = [/Google US English/i, /Samantha/i, /Aria/i, /Jenny/i, /Microsoft.*(Ava|Emma|Guy)/i, /en[-_]US/i];
      for (const p of pref) { const v = vs.find((x) => p.test(x.name) || p.test(x.lang)); if (v) return v; }
      return vs[0] || null;
    } catch (e) { return null; }
  }
  function tts(text, done) {
    try {
      const u = new SpeechSynthesisUtterance(String(text).replace(/_+/g, " blank ")); u.lang = "en-US"; u.rate = 0.9;
      const v = enVoice(); if (v) u.voice = v;
      u.onend = u.onerror = () => done && done(); speechSynthesis.speak(u);
    } catch (e) { done && done(); }
  }
  function stop() { token++; try { speechSynthesis.cancel(); } catch (e) {} if (cur) { try { cur.pause(); } catch (e) {} cur = null; } }
  function one(text, done) {
    const my = token, a = new Audio(`assets/audio/dub/${slug(text)}.mp3`); cur = a; let fell = false;
    const fb = () => { if (fell || my !== token) return; fell = true; tts(text, done); };
    a.onended = () => { if (my === token) done && done(); }; a.onerror = fb; a.play().catch(fb);
  }
  g.DubVoice = {
    slug,
    say(text) { stop(); one(text); },
    list(arr) { stop(); const my = token; let i = 0; const next = () => { if (my !== token || i >= arr.length) return; one(arr[i++], () => setTimeout(next, 350)); }; next(); },
    stop,
  };
  try { speechSynthesis.getVoices(); } catch (e) {}
})(window);
