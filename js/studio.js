/* Relay Story Live · 1~2차시 더빙 모듈 엔진 (교사 화면 브라우저 안에서 돌아감)
   더빙 스튜디오(dub): 장면 준비 → 영화 감상 → 스크립트 → 더빙 녹음 → 더빙 감상 → 조별 순위 → 시상식 → 성찰일지
   여행 박람회(trip): 준비 → 표현 → 상품 만들기 → 여행 박람회(판매원·손님, 2라운드) → 결과 → 성찰일지
   릴레이 소설(js/engine.js)과 같은 연결 모듈(js/bus.js)을 씁니다. 학생 디벗은 행동만 보내고 자기 화면 정보만 받아요. */
(function (global) {
  "use strict";
  const TEAM_COLORS = ["#E0582B", "#2C67BE", "#6A4FC9", "#1E8A4C", "#C48A00", "#D23F7A"];
  const TEAM_NAMES = ["Team Sunrise", "Team Ocean", "Team Galaxy", "Team Forest", "Team Star", "Team Candy"];
  const clean = (s, max) => String(s == null ? "" : s).replace(/\r/g, "").replace(/[<>]/g, "").slice(0, max || 200).trim();
  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const ascii = (s) => /^[\x00-\x7f]+$/.test(s);
  const TB = global.TripBoard || (typeof require !== "undefined" ? require("./tripboard.js") : null);

  const MODS = {
    dub: {
      name: "더빙 스튜디오", en: "Dub Studio", periods: "1~2차시",
      phases: [["setup", "장면 준비"], ["watch", "영화 감상"], ["script", "스크립트"], ["record", "더빙 녹음"], ["stage", "더빙 감상"], ["vote", "조별 순위"], ["awards", "시상식"], ["reflect", "성찰일지"]],
    },
    trip: {
      name: "여행 박람회", en: "Travel Fair", periods: "4차시",
      phases: [["setup", "준비"], ["words", "표현"], ["make", "상품 만들기"], ["fair", "여행 박람회"], ["result", "결과"], ["reflect", "성찰일지"]],
    },
  };

  /* 기본값: 교사가 준비 화면에서 바꿔요. 실제 영화 대사는 넣지 않았어요 (교사가 고른 장면의 대사를 직접 넣어요) */
  const DUB_CFG = {
    title: "Our Scene", titleKo: "우리 장면", url: "", start: 0, end: 0, segs: 4, chars: ["A", "B"],
    exprs: [
      { en: "No way!", ko: "말도 안 돼!" }, { en: "I can't believe it.", ko: "믿을 수가 없어." },
      { en: "What are you doing?", ko: "너 뭐 하는 거야?" }, { en: "Watch out!", ko: "조심해!" },
      { en: "Let's get out of here!", ko: "여기서 나가자!" }, { en: "I'm so sorry.", ko: "정말 미안해." },
    ],
    real: "", script: "",
  };
  const TRIP_CFG = {
    title: "Sinseo Travel Fair", titleKo: "신서 여행 박람회", budget: 1000, min: 1000, max: 1600, roundMin: 6,
    board: TB ? TB.fresh() : null,
    exprs: [
      { en: "Let's go to Japan!", ko: "일본으로 가요!" }, { en: "You will stay in a tent.", ko: "텐트에서 지낼 거예요." },
      { en: "You can go scuba diving.", ko: "스쿠버 다이빙을 할 수 있어요." }, { en: "It's famous for its beaches.", ko: "그곳은 해변으로 유명해요." },
      { en: "How much is it?", ko: "얼마예요?" }, { en: "Can you give us a discount?", ko: "깎아 주실 수 있어요?" },
    ],
  };
  const TRIP_Q = ["How much is it?", "What can we do there?", "What can we eat there?", "Why should we go there?", "How long is the trip?"];
  const CHECK_ITEMS = [
    "나는 영어로 내 생각을 쓸 수 있다는 자신감이 있다.",
    "나는 영어로 내 생각을 친구에게 말할 수 있다는 자신감이 있다.",
    "나는 영어 문장이 완벽하지 않아도 내 생각을 전달하려고 시도한다.",
  ];

  /* 스크립트: 한 줄에 "인물: 대사". 빈 줄로 토막을 나눠요. 빈 줄이 없으면 토막 수만큼 고르게 나눠요 */
  function parseScript(text, segs) {
    const blocks = [[]];
    for (const raw of String(text || "").replace(/\r/g, "").split("\n")) {
      const t = raw.trim();
      if (!t) { if (blocks[blocks.length - 1].length) blocks.push([]); continue; }
      const m = t.match(/^([^:：]{1,20})[:：]\s*(.+)$/);
      if (m) blocks[blocks.length - 1].push({ ch: clean(m[1], 20).replace(/[()]/g, "").trim(), text: clean(m[2], 200) });
      else if (blocks[blocks.length - 1].length) { const l = blocks[blocks.length - 1]; l[l.length - 1].text = clean(l[l.length - 1].text + " " + t, 240); }
    }
    let groups = blocks.filter((b) => b.length);
    if (groups.length === 1 && segs > 1) { const all = groups[0], n = Math.min(segs, all.length); groups = []; for (let i = 0; i < n; i++) groups.push(all.slice(Math.round((i * all.length) / n), Math.round(((i + 1) * all.length) / n))); }
    groups = groups.slice(0, 8);
    const chars = []; for (const g of groups) for (const l of g) if (!chars.includes(l.ch)) chars.push(l.ch);
    return { segs: groups, chars: chars.slice(0, 6) };
  }

  function freshState(kind, room, cfg) {
    const S = {
      kind, v: 1, room: room || "", phase: "setup", created: Date.now(),
      cfg: JSON.parse(JSON.stringify(cfg || (kind === "dub" ? DUB_CFG : TRIP_CFG))),
      teams: TEAM_NAMES.map((n, i) => ({ id: i, name: n, color: TEAM_COLORS[i] })),
      players: {}, wordIndex: 0, quiz: {}, journal: {}, check: { on: false, when: "", ans: {} },
    };
    if (kind === "dub") Object.assign(S, { roles: {}, scripts: {}, stage: { team: -1, seg: 0 }, votes: {}, best: {}, matches: {}, predict: {}, voices: {} });
    else Object.assign(S, { prods: {}, role: {}, round: 0, endsAt: 0, running: false, visits: {}, offers: [], bought: {}, sales: {}, reasons: {} });
    return S;
  }

  class Studio {
    constructor(kind, saved, opts) {
      opts = opts || {};
      this.kind = kind;
      this.M = MODS[kind];
      this.S = saved && saved.kind === kind && saved.teams ? saved : freshState(kind, opts.room, opts.cfg);
      this.banned = (global.RSL_CONTENT ? global.RSL_CONTENT.banned : []).concat(opts.extraBanned || []);
      this.realNames = opts.realNames || [];
      if (kind === "trip" && TB && !(this.S.cfg.board && this.S.cfg.board.rows)) this.S.cfg.board = TB.fresh();
      if (kind === "trip" && TB) TB.upgrade(this.S.cfg.board, this.S.prods);
      if (kind === "dub" && !this.S.predict) this.S.predict = {};
      if (kind === "dub" && !this.S.voices) this.S.voices = {};
      this.vbuf = {};
    }
    bump() { this.S.v++; }
    members(t) { return Object.values(this.S.players).filter((p) => p.team === t).sort((a, b) => a.joined - b.joined); }
    activeTeams() { return this.S.teams.filter((t) => this.members(t.id).length); }
    hits(text) {
      const out = [], low = String(text).toLowerCase();
      for (const w of this.banned) if (ascii(w) ? new RegExp("\\b" + escRe(w.toLowerCase()) + "\\w*", "i").test(low) : text.includes(w)) out.push("금지어: " + w);
      for (const n of this.realNames) if (n && (ascii(n) ? new RegExp("\\b" + escRe(n) + "\\b", "i").test(text) : text.includes(n))) out.push("실명: " + n);
      return out;
    }
    /* 금지어·실명이 있으면 저장하지 않고 고칠 곳을 알려 줘요 */
    guard(text) { const h = this.hits(text); return h.length ? { ok: false, msg: `고쳐 주세요 → ${h.join(", ")}` } : null; }

    /* ---------- 교사 행동 ---------- */
    hostAction(b) {
      const S = this.S;
      switch (b.action) {
        case "phase": if (!this.M.phases.some(([p]) => p === b.phase)) return false; S.phase = b.phase; if (b.phase === "words") S.wordIndex = 0; break;
        case "cfg": S.cfg = Object.assign(S.cfg, b.cfg); break;
        case "word": S.wordIndex = Math.max(0, Math.min(S.cfg.exprs.length - 1, S.wordIndex + (b.d || 0))); break;
        case "check": S.check.on = !!b.on; S.check.when = clean(b.when, 20); break;
        case "stage": S.stage = { team: b.team, seg: Math.max(0, Math.min(S.cfg.segs - 1, b.seg || 0)) }; break;
        case "round": /* 여행 박람회: 라운드 시작·멈춤 */
          if (b.round) { S.round = b.round; S.running = true; S.endsAt = Date.now() + S.cfg.roundMin * 60000; }
          else { S.running = false; S.endsAt = 0; for (const o of S.offers) if (o.status === "open") o.status = "closed"; }
          break;
        case "role": if (S.players[b.pid]) S.role[b.pid] = b.role === "seller" ? "seller" : "buyer"; break;
        case "kick": delete S.players[b.pid]; break;
        /* 초기화. keep: 참여 학생은 그대로. gen이 바뀌면 디벗에 남은 초안도 새로 시작해요 */
        case "reset": {
          const keep = S.cfg, room = S.room, old = S.players;
          this.S = freshState(this.kind, room, keep); this.S.gen = (S.gen || 0) + 1;
          if (b.keep) for (const p of Object.values(old)) this.S.players[p.id] = { id: p.id, name: p.name, team: p.team, joined: p.joined };
          break;
        }
        default: return false;
      }
      this.bump();
      return true;
    }
    /* 1초마다 교사 화면이 부름: 박람회 시간이 끝나면 라운드를 멈춰요 */
    tick() {
      const S = this.S;
      if (this.kind === "trip" && S.running && S.endsAt && Date.now() >= S.endsAt) { this.hostAction({ action: "round", round: 0 }); return true; }
      return false;
    }

    /* ---------- 학생 행동 ---------- */
    playerAction(pid, type, body) {
      const S = this.S, p = S.players[pid];
      body = body || {};
      if (type === "join") {
        const name = clean(body.name, 12), team = +body.team;
        if (!name) return { ok: false, msg: "닉네임을 써 주세요" };
        if (!S.teams[team]) return { ok: false, msg: "모둠을 골라 주세요" };
        const g = this.guard(name); if (g) return g;
        if (Object.values(S.players).some((x) => x.id !== pid && x.name.toLowerCase() === name.toLowerCase())) return { ok: false, msg: "같은 닉네임이 있어요. 다른 별명을 써 주세요" };
        const old = S.players[pid];
        S.players[pid] = { id: pid, name, team, joined: old ? old.joined : Date.now() };
        if (this.kind === "trip" && !S.role[pid]) { const n = this.members(team).length; S.role[pid] = n % 2 ? "seller" : "buyer"; }
        this.bump(); return { ok: true };
      }
      if (!p) return { ok: false, msg: "먼저 입장해 주세요" };
      const fn = this["a_" + type];
      if (!fn) return { ok: false, msg: "알 수 없는 행동" };
      const r = fn.call(this, p, body);
      if (r && r.ok !== false && !r.quiet) this.bump();
      return r || { ok: true };
    }
    a_ans(p, b) { const qi = +b.qi; if (!(qi >= 0 && qi < this.S.cfg.exprs.length)) return { ok: false }; (this.S.quiz[p.id] = this.S.quiz[p.id] || {})[qi] = { ok: !!b.ok, tries: Math.max(1, +b.tries || 1) }; return { ok: true }; }
    a_journal(p, b) {
      const j = { text: clean(b.text, 200), where: clean(b.where, 200), why: clean(b.why, 300), at: Date.now() };
      if (!j.text) return { ok: false, msg: "기억에 남는 영어 문장을 써 주세요" };
      const g = this.guard(j.text + " " + j.where + " " + j.why); if (g) return g;
      this.S.journal[p.id] = j; return { ok: true };
    }
    a_check(p, b) { const a = (b.ans || []).slice(0, CHECK_ITEMS.length).map((x) => Math.max(1, Math.min(4, +x || 0))); if (a.length < CHECK_ITEMS.length) return { ok: false, msg: "모든 문항에 답해 주세요" }; this.S.check.ans[p.id] = { a, when: this.S.check.when, at: Date.now() }; return { ok: true }; }
    /* 더빙: 역할 고르기, 토막별 대사 저장, 베스트 대사 투표, 실제 대사와 짝짓기 */
    a_role(p, b) {
      if (this.kind === "trip") { if (this.S.phase !== "make") return { ok: false, msg: "역할은 상품 만들기 시간에 바꿀 수 있어요" }; this.S.role[p.id] = b.role === "seller" ? "seller" : "buyer"; return { ok: true }; }
      const c = this.S.cfg.chars.indexOf(b.char); if (c < 0) return { ok: false, msg: "인물을 다시 골라 주세요" }; this.S.roles[p.id] = this.S.cfg.chars[c]; return { ok: true };
    }
    a_line(p, b) {
      const S = this.S, seg = +b.seg, ch = S.roles[p.id];
      if (!ch) return { ok: false, msg: "먼저 역할을 골라 주세요" };
      if (!(seg >= 0 && seg < S.cfg.segs)) return { ok: false };
      const text = clean(b.text, 160), g = this.guard(text); if (g) return g;
      const sc = (S.scripts[p.team] = S.scripts[p.team] || {}), row = (sc[seg] = sc[seg] || {});
      if (text) row[ch] = text; else delete row[ch];
      return { ok: true, slow: true };
    }
    /* 더빙 녹음: 디벗이 녹음 파일을 6천 글자씩 나눠 보내면 교사 화면이 모아서 이 컴퓨터에 저장해요 (onVoice).
       상태에는 누가 몇 초 녹음했는지만 남고, 소리 파일은 인터넷에 따로 저장하지 않아요 */
    a_voice(p, b) {
      const S = this.S, seg = +b.seg, ch = S.roles[p.id];
      if (!["script", "record", "stage"].includes(S.phase)) return { ok: false, msg: "지금은 녹음을 보낼 수 없어요" };
      if (!ch) return { ok: false, msg: "먼저 역할을 골라 주세요" };
      if (!(seg >= 0 && seg < S.cfg.segs)) return { ok: false, msg: "토막을 다시 골라 주세요" };
      const id = clean(b.id, 24), n = +b.n, i = +b.i, data = String(b.data || "");
      if (!id || !(n >= 1 && n <= 80) || !(i >= 0 && i < n) || data.length > 7000 || !/^[A-Za-z0-9+/=]*$/.test(data)) return { ok: false, msg: "녹음을 다시 보내 주세요" };
      const now = Date.now(), vb = this.vbuf;
      for (const [k, x] of Object.entries(vb)) if (now - x.t > 180000) delete vb[k];
      const key = p.id + ":" + id, x = vb[key] || (vb[key] = { n, parts: [], got: 0, t: now });
      if (x.n !== n) return { ok: false, msg: "녹음을 다시 보내 주세요" };
      if (x.parts[i] == null) { x.parts[i] = data; x.got++; }
      if (x.got < n) return { ok: true, quiet: true };
      delete vb[key];
      const mime = /^audio\/(webm|mp4|ogg|mpeg|aac|wav)$/.test(b.mime) ? b.mime : "audio/webm";
      const meta = { by: p.name, dur: Math.round(Math.max(0, Math.min(90, +b.dur || 0)) * 10) / 10, off: Math.max(0, Math.min(90, +b.off || 0)), mime, at: now };
      ((S.voices[p.team] = S.voices[p.team] || {})[seg] = S.voices[p.team][seg] || {})[ch] = meta;
      if (this.onVoice) this.onVoice(Object.assign({ team: p.team, seg, ch, data: x.parts.join("") }, meta));
      return { ok: true, done: true };
    }
    voiceCount(team) { let n = 0; for (const row of Object.values(this.S.voices[team] || {})) n += Object.keys(row).length; return n; }
    a_vote(p, b) { const t = +b.team; if (t === p.team || !this.S.teams[t]) return { ok: false, msg: "다른 모둠의 대사에 투표해요" }; (this.S.votes[p.id] = this.S.votes[p.id] || {})[t] = clean(b.key, 20); return { ok: true }; }
    /* 1차시 릴레이 소설과 잇기: 우리 모둠이 상상한 뒷이야기와 실제 뒷장면이 얼마나 비슷했는지 */
    linkStory(team) { const L = this.S.cfg.link; return L && L.teams ? L.teams.find((t) => t.id === team) || null : null; }
    a_predict(p, b) {
      const sim = Math.max(1, Math.min(3, +b.sim || 0)), text = clean(b.text, 300);
      if (!+b.sim) return { ok: false, msg: "얼마나 비슷했는지 골라 주세요" };
      if (!text || /___/.test(text)) return { ok: false, msg: "빈칸을 채워 영어 문장을 완성해 주세요" };
      const g = this.guard(text); if (g) return g;
      this.S.predict[p.id] = { sim, text, at: Date.now() }; return { ok: true };
    }
    a_match(p, b) {
      const ours = clean(b.ours, 160), g = this.guard(ours); if (g) return g;
      this.S.matches[p.id] = { real: clean(b.real, 160), ours, at: Date.now() }; return { ok: true };
    }
    /* 여행: 상품 칸 고치기, 부스 질문, 가격 제안, 판매원 수락·거절, 구매 이유 */
    a_prod(p, b) {
      const S = this.S, f = String(b.field || "");
      if (!/^(agency|place|title|food|price|act[0-2]|pitch[0-2])$/.test(f)) return { ok: false };
      const pr = (S.prods[p.team] = S.prods[p.team] || {});
      if (f === "price") { const v = Math.round(+b.value || 0); pr.price = Math.max(S.cfg.min, Math.min(S.cfg.max, v)); return { ok: true, slow: true }; }
      const v = clean(b.value, f.startsWith("pitch") ? 140 : 60), g = this.guard(v); if (g) return g;
      pr[f] = v; return { ok: true, slow: true };
    }
    /* 여행 상품 고르기 판: 줄(r)마다 카드(o) 하나. 같은 카드를 다시 누르면 취소 */
    a_pick(p, b) {
      const S = this.S, bd = S.cfg.board, r = +b.r, o = +b.o;
      if (S.phase !== "make") return { ok: false, msg: "상품 만들기 시간에 고를 수 있어요" };
      if (!bd || !bd.rows[r] || !(o >= -1 && o < bd.tiers.length)) return { ok: false };
      const pr = (S.prods[p.team] = S.prods[p.team] || {}), pk = (pr.pick = Array.isArray(pr.pick) ? pr.pick : bd.rows.map(() => -1));
      while (pk.length < bd.rows.length) pk.push(-1);
      pk[r] = pk[r] === o ? -1 : o;
      return { ok: true };
    }
    boardStatus(team) { const bd = this.S.cfg.board, pr = this.S.prods[team] || {}; return bd && TB ? TB.status(bd, pr.pick) : { ok: true, msg: "" }; }
    roleOf(pid) { const r = this.S.role[pid] || "buyer"; return this.S.round === 2 ? (r === "seller" ? "buyer" : "seller") : r; }
    wallet(team, round) { const b = (this.S.bought[team] || {})[round]; return this.S.cfg.budget - (b ? b.price : 0); }
    a_visit(p, b) {
      const S = this.S, booth = +b.booth;
      if (!S.running || this.roleOf(p.id) !== "buyer") return { ok: false, msg: "지금은 손님 차례가 아니에요" };
      if (booth === p.team || !S.prods[booth]) return { ok: false };
      const q = clean(b.q, 80); if (!q) return { ok: false, msg: "질문을 하나 골라 주세요" };
      const g = this.guard(q); if (g) return g;
      ((S.visits[p.id] = S.visits[p.id] || {})[S.round] = S.visits[p.id][S.round] || {})[booth] = q;
      return { ok: true };
    }
    a_offer(p, b) {
      const S = this.S, booth = +b.booth, price = Math.round(+b.price || 0), r = S.round;
      if (!S.running || this.roleOf(p.id) !== "buyer") return { ok: false, msg: "지금은 손님 차례가 아니에요" };
      if (!((S.visits[p.id] || {})[r] || {})[booth]) return { ok: false, msg: "먼저 판매원에게 영어로 질문하고 '질문했어요'를 눌러 주세요" };
      if ((S.bought[p.team] || {})[r]) return { ok: false, msg: "우리 모둠은 이번 라운드에 이미 샀어요" };
      if (!(price > 0) || price > this.wallet(p.team, r)) return { ok: false, msg: `우리 모둠 지갑은 ${this.wallet(p.team, r)}달러예요` };
      for (const o of S.offers) if (o.buyer === p.id && o.status === "open") o.status = "closed";
      S.offers.push({ id: "o" + S.offers.length + "_" + (Date.now() % 100000), buyer: p.id, buyerName: p.name, bteam: p.team, booth, price, round: r, status: "open", at: Date.now() });
      return { ok: true };
    }
    a_decide(p, b) {
      const S = this.S, o = S.offers.find((x) => x.id === b.id);
      if (!o || o.status !== "open") return { ok: false, msg: "이미 끝난 제안이에요" };
      if (o.booth !== p.team || this.roleOf(p.id) !== "seller") return { ok: false, msg: "우리 부스 판매원만 정할 수 있어요" };
      if (!b.ok) { o.status = "no"; return { ok: true }; }
      if ((S.bought[o.bteam] || {})[o.round]) { o.status = "closed"; return { ok: false, msg: "그 모둠은 이미 다른 상품을 샀어요" }; }
      o.status = "yes";
      (S.bought[o.bteam] = S.bought[o.bteam] || {})[o.round] = { booth: o.booth, price: o.price, by: o.buyerName };
      S.sales[o.booth] = (S.sales[o.booth] || 0) + o.price;
      for (const x of S.offers) if (x.bteam === o.bteam && x.round === o.round && x.status === "open") x.status = "closed";
      return { ok: true };
    }
    a_reason(p, b) { const t = clean(b.text, 300); if (!t) return { ok: false, msg: "이유를 써 주세요" }; const g = this.guard(t); if (g) return g; this.S.reasons[p.id] = { text: t, at: Date.now() }; return { ok: true }; }

    /* ---------- 집계 ---------- */
    quizRank() {
      return this.activeTeams().map((t) => {
        let ok = 0, n = 0;
        for (const m of this.members(t.id)) for (const a of Object.values(this.S.quiz[m.id] || {})) { n++; if (a.ok && a.tries === 1) ok++; }
        return { id: t.id, name: t.name, color: t.color, n, acc: n ? Math.round((100 * ok) / n) : 0 };
      }).sort((a, b) => b.acc - a.acc || b.n - a.n);
    }
    /* 선생님이 넣은 영화 스크립트 → 토막별 {인물: 대사}. 모든 모둠이 같은 스크립트로 더빙해요 */
    given() {
      const S = this.S;
      if (!String(S.cfg.script || "").trim()) return null;
      const P = parseScript(S.cfg.script, S.cfg.segs), out = {};
      P.segs.forEach((g, i) => { const row = (out[i] = {}); for (const l of g) row[l.ch] = row[l.ch] ? row[l.ch] + " " + l.text : l.text; });
      return out;
    }
    teamScript(team) { return this.given() || this.S.scripts[team] || {}; }
    scriptLines() { const P = parseScript(this.S.cfg.script, this.S.cfg.segs); return P.segs.map((g, i) => g.map((l) => ({ seg: i, ch: l.ch, text: l.text }))).flat(); }
    /* 조별 순위: 학생 한 명이 우리 모둠을 뺀 가장 잘한 모둠 하나에 투표해요 */
    teamRank() {
      const n = {}; for (const v of Object.values(this.S.best || {})) n[v] = (n[v] || 0) + 1;
      return this.activeTeams().map((t) => ({ id: t.id, name: t.name, color: t.color, votes: n[t.id] || 0, rec: this.voiceCount(t.id) }))
        .sort((a, b) => b.votes - a.votes || b.rec - a.rec);
    }
    a_best(p, b) {
      const t = +b.team;
      if (this.S.phase !== "vote") return { ok: false, msg: "지금은 투표 시간이 아니에요" };
      if (t === p.team || !this.S.teams[t] || !this.members(t).length) return { ok: false, msg: "우리 모둠 말고 다른 모둠에 투표해요" };
      (this.S.best = this.S.best || {})[p.id] = t; return { ok: true };
    }
    scriptOf(team) {
      const S = this.S, sc = this.teamScript(team), out = [];
      for (let s = 0; s < S.cfg.segs; s++) for (const ch of S.cfg.chars) { const t = (sc[s] || {})[ch]; if (t) out.push({ key: `${s}:${ch}`, seg: s, ch, text: t }); }
      return out;
    }
    voteTally() {
      const out = {};
      for (const vs of Object.values(this.S.votes)) for (const [t, k] of Object.entries(vs)) { out[t] = out[t] || {}; out[t][k] = (out[t][k] || 0) + 1; }
      return out;
    }
    bestLine(team) {
      const tal = this.voteTally()[team] || {}, lines = this.scriptOf(team);
      let best = null; for (const l of lines) if ((tal[l.key] || 0) > 0 && (!best || tal[l.key] > tal[best.key])) best = l;
      return best ? Object.assign({ votes: tal[best.key] }, best) : null;
    }
    realLines() { return String(this.S.cfg.real || "").split(/\n+/).map((x) => x.trim()).filter(Boolean).slice(0, 30); }
    salesRank() {
      return this.activeTeams().map((t) => {
        const pr = this.S.prods[t.id] || {}, sold = this.S.offers.filter((o) => o.booth === t.id && o.status === "yes").length;
        return { id: t.id, name: t.name, color: t.color, agency: pr.agency || t.name, title: pr.title || "", sales: this.S.sales[t.id] || 0, sold };
      }).sort((a, b) => b.sales - a.sales || b.sold - a.sold);
    }

    /* ---------- 화면 정보 ---------- */
    pub() { return { kind: this.kind, mod: this.M.name, phase: this.S.phase, gen: this.S.gen || 0, title: this.S.cfg.title, titleKo: this.S.cfg.titleKo, teams: this.S.teams.map((t) => ({ id: t.id, name: t.name, color: t.color, count: this.members(t.id).length })) }; }
    playerView(pid) {
      const S = this.S, p = S.players[pid];
      const v = this.pub();
      if (!p) return v;
      v.me = { id: pid, name: p.name, team: p.team };
      v.team = Object.assign({}, S.teams[p.team], { members: this.members(p.team).map((m) => m.name) });
      v.exprs = S.cfg.exprs; v.wordIndex = S.wordIndex;
      v.quizDone = Object.keys(S.quiz[pid] || {}).length;
      v.journal = S.journal[pid] || null;
      v.check = S.check.on ? { when: S.check.when, items: CHECK_ITEMS, done: !!(S.check.ans[pid] && S.check.ans[pid].when === S.check.when) } : null;
      if (this.kind === "dub") {
        v.chars = S.cfg.chars; v.segs = S.cfg.segs; v.role = S.roles[pid] || ""; v.script = this.teamScript(p.team); v.given = !!this.given();
        v.takenBy = {}; for (const m of this.members(p.team)) if (S.roles[m.id]) (v.takenBy[S.roles[m.id]] = v.takenBy[S.roles[m.id]] || []).push(m.name);
        if (["script", "record", "stage"].includes(S.phase)) {
          v.video = { url: S.cfg.url || "", start: +S.cfg.start || 0, end: +S.cfg.end || 0, segs: S.cfg.segs, dur: +S.cfg.dur || 0 };
          v.voices = {}; for (const [sg, row] of Object.entries(S.voices[p.team] || {})) for (const [c, m] of Object.entries(row)) (v.voices[sg] = v.voices[sg] || {})[c] = { by: m.by, dur: m.dur, at: m.at };
        }
        if (S.phase === "stage") {
          v.stage = { team: S.stage.team, seg: S.stage.seg, teamName: S.teams[S.stage.team] ? S.teams[S.stage.team].name : "" };
          if (S.stage.team >= 0 && S.stage.team !== p.team) { v.stageLines = this.scriptOf(S.stage.team); v.myVote = (S.votes[pid] || {})[S.stage.team] || ""; }
        }
        if (S.phase === "vote") { v.voteTeams = this.activeTeams().filter((t) => t.id !== p.team).map((t) => ({ id: t.id, name: t.name, color: t.color })); v.myBest = (S.best || {})[pid]; if (v.myBest == null) v.myBest = -1; }
        if (S.phase === "awards") v.rank = this.teamRank().map((r) => ({ id: r.id, name: r.name, color: r.color, votes: r.votes }));
        if (S.phase === "compare") {
          v.real = this.realLines(); v.myMatch = S.matches[pid] || null; v.ours = this.scriptOf(p.team).map((l) => `${l.ch}: ${l.text}`);
          if (S.cfg.link) { v.linkTitle = S.cfg.link.title; v.linkStory = this.linkStory(p.team); v.myPredict = S.predict[pid] || null; }
        }
        if (S.phase === "reflect") v.mine = this.scriptOf(p.team).filter((l) => l.ch === S.roles[pid]).map((l) => l.text);
      } else {
        v.cfg = { budget: S.cfg.budget, min: S.cfg.min, max: S.cfg.max }; v.qs = TRIP_Q; v.board = S.cfg.board;
        v.prod = S.prods[p.team] || {}; v.baseRole = S.role[pid] || "buyer";
        v.round = S.round; v.running = S.running; v.endsAt = S.endsAt; v.roleNow = this.roleOf(pid);
        if (S.phase === "fair" || S.phase === "result") {
          v.booths = this.activeTeams().filter((t) => t.id !== p.team && S.prods[t.id]).map((t) => Object.assign({ id: t.id, color: t.color, team: t.name }, S.prods[t.id]));
          v.wallet = this.wallet(p.team, S.round || 1);
          v.bought = S.bought[p.team] || {};
          v.visited = ((S.visits[pid] || {})[S.round]) || {};
          v.myOffers = S.offers.filter((o) => o.bteam === p.team && o.round === S.round).map((o) => ({ booth: o.booth, price: o.price, status: o.status, by: o.buyerName }));
          v.incoming = S.offers.filter((o) => o.booth === p.team && o.round === S.round).map((o) => ({ id: o.id, team: S.teams[o.bteam].name, color: S.teams[o.bteam].color, by: o.buyerName, price: o.price, status: o.status })).slice(-12);
          v.sales = S.sales[p.team] || 0;
        }
        if (S.phase === "result") {
          v.rank = this.salesRank().map((r) => ({ agency: r.agency, sales: r.sales, sold: r.sold, color: r.color }));
          v.reason = S.reasons[pid] || null;
          v.boughtNames = {}; for (const [r, x] of Object.entries(v.bought)) { const pr = S.prods[x.booth] || {}; v.boughtNames[r] = { title: pr.title || pr.place || S.teams[x.booth].name, place: pr.place || "", price: x.price }; }
        }
        if (S.phase === "reflect") v.mine = [v.prod.pitch0, v.prod.pitch1, v.prod.pitch2].filter(Boolean).concat(S.cfg.board && TB ? TB.sentences(S.cfg.board, v.prod.pick) : []);
      }
      return v;
    }

    /* ---------- 포트폴리오용 내려받기 (CSV, 엑셀에서 바로 열려요) ---------- */
    csv() {
      const S = this.S, rows = [];
      const q = (x) => `"${String(x == null ? "" : x).replace(/"/g, '""')}"`;
      const add = (...r) => rows.push(r.map(q).join(","));
      const tn = (t) => (S.teams[t] ? S.teams[t].name : "");
      add(`${this.M.name} (${this.M.en})`, S.cfg.title, new Date(S.created).toLocaleString("ko-KR"));
      add();
      if (this.kind === "dub") {
        add("[조별 순위]"); add("순위", "모둠", "받은 표", "녹음 수");
        this.teamRank().forEach((r, i) => add(i + 1, r.name, r.votes, r.rec));
        add();
        add("[모둠 대본]"); add("모둠", "토막", "인물", "대사", "받은 표");
        const tal = this.voteTally();
        for (const t of this.activeTeams()) for (const l of this.scriptOf(t.id)) add(t.name, l.seg + 1, l.ch, l.text, (tal[t.id] || {})[l.key] || 0);
        add(); add("[더빙 녹음] (소리 파일은 교사 컴퓨터에만 있어요)"); add("모둠", "토막", "인물", "녹음한 학생", "길이(초)");
        for (const t of this.activeTeams()) for (const [sg, row] of Object.entries(S.voices[t.id] || {})) for (const [c, m] of Object.entries(row)) add(t.name, +sg + 1, c, m.by, m.dur);
        add(); add("[실제 대사와 비교]"); add("닉네임", "모둠", "실제 대사", "같은 뜻의 우리 대사");
        for (const [pid, m] of Object.entries(S.matches)) { const p = S.players[pid]; if (p) add(p.name, tn(p.team), m.real, m.ours); }
        if (S.cfg.link) {
          add(); add(`[릴레이 소설과 실제 뒷장면 비교] ${S.cfg.link.title}`); add("닉네임", "모둠", "얼마나 비슷했나", "쓴 글");
          for (const [pid, x] of Object.entries(S.predict || {})) { const p = S.players[pid]; if (p) add(p.name, tn(p.team), ["거의 같았어요", "조금 비슷했어요", "완전히 달랐어요"][x.sim - 1], x.text); }
        }
      } else {
        add("[여행 상품]"); const bd = S.cfg.board || { rows: [], tiers: [] };
        add("모둠", "여행사", "여행지", "상품 이름", ...bd.rows.map((r) => r.ko), "고르기 판에 쓴 돈", "가격", "판매 멘트 1", "판매 멘트 2", "판매 멘트 3", "판매액");
        for (const t of this.activeTeams()) {
          const p = S.prods[t.id] || {}, pk = Array.isArray(p.pick) ? p.pick : [];
          const cells = bd.rows.map((r, i) => (pk[i] >= 0 && r.opts[pk[i]] ? `${r.opts[pk[i]].en} (${bd.tiers[pk[i]]})` : ""));
          add(t.name, p.agency, p.place, p.title, ...cells, TB ? TB.total(bd, pk) : "", p.price, p.pitch0, p.pitch1, p.pitch2, S.sales[t.id] || 0);
        }
        add(); add("[거래 기록]"); add("라운드", "산 모둠", "제안한 학생", "판 모둠", "가격", "결과");
        for (const o of S.offers) add(o.round, tn(o.bteam), o.buyerName, tn(o.booth), o.price, { yes: "성사", no: "거절", closed: "취소", open: "대기" }[o.status]);
        add(); add("[구매 이유]"); add("닉네임", "모둠", "쓴 글");
        for (const [pid, r] of Object.entries(S.reasons)) { const p = S.players[pid]; if (p) add(p.name, tn(p.team), r.text); }
      }
      add(); add("[성찰일지]"); add("닉네임", "모둠", "기억에 남는 영어 문장", "그 문장을 쓴 상황", "기억에 남은 이유");
      for (const [pid, j] of Object.entries(S.journal)) { const p = S.players[pid]; if (p) add(p.name, tn(p.team), j.text, j.where, j.why); }
      add(); add("[자신감 자가평가 (1 전혀 아니다 ~ 4 매우 그렇다)]"); add("닉네임", "모둠", "시점", ...CHECK_ITEMS);
      for (const [pid, c] of Object.entries(S.check.ans)) { const p = S.players[pid]; if (p) add(p.name, tn(p.team), c.when, ...c.a); }
      return "﻿" + rows.join("\r\n");
    }
  }
  Studio.parseScript = parseScript; Studio.MODS = MODS; Studio.DUB_CFG = DUB_CFG; Studio.TRIP_CFG = TRIP_CFG; Studio.CHECK_ITEMS = CHECK_ITEMS; Studio.TRIP_Q = TRIP_Q;
  /* 유튜브 주소 → 소리 끈 채로 넣을 수 있는 주소 */
  Studio.ytEmbed = (url, start, end, mute) => {
    const m = String(url || "").match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
    if (!m) return "";
    const q = [`mute=${mute ? 1 : 0}`, "rel=0", "playsinline=1", "modestbranding=1"];
    if (+start > 0) q.push("start=" + Math.floor(+start)); if (+end > 0) q.push("end=" + Math.floor(+end));
    return `https://www.youtube-nocookie.com/embed/${m[1]}?${q.join("&")}`;
  };
  global.RSLStudio = Studio;
})(window);
