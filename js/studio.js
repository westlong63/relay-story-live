/* Relay Story Live · 1~2차시 더빙 모듈 엔진 (교사 화면 브라우저 안에서 돌아감)
   더빙 스튜디오(dub, 한 차시 45분 · 차시마다 새 장면): 장면 준비 → ①장면 보기 → ②핵심 표현 → ③대본 받기(빈칸 2~3줄)
     → ④대사 만들기(감정·미션 카드) → ⑤모둠 더빙 → ⑥감상·맞히기 → ⑥시상 → ⑦성찰일지(오늘 말한 문장·개수)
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
      phases: [["setup", "장면 준비"], ["watch", "장면 보기"], ["words", "핵심 표현"], ["script", "대본 받기"], ["write", "대사 만들기"], ["record", "모둠 더빙"], ["stage", "감상·맞히기"], ["awards", "시상"]], /* 성찰일지는 활동지로 (2026-12-08, 서경) */
      nums: ["0", "1", "2", "3", "4", "5", "6", "6"], mins: [0, 5, 8, 7, 8, 8, 6, 6],
    },
    trip: {
      name: "여행 박람회", en: "Travel Fair", periods: "4차시",
      phases: [["setup", "준비"], ["words", "표현"], ["make", "상품 만들기"], ["fair", "여행 박람회"], ["result", "결과"], ["reflect", "성찰일지"]],
    },
  };

  /* 기본값: 교사가 준비 화면에서 바꿔요. 예시 대본은 연습용이에요 (실제 수업은 고른 장면에 맞춰 영어 대본을 넣어요).
     ___ 가 들어간 줄은 빈칸이에요. 학생이 핵심 표현으로 그 대사를 만들어요 */
  const DUB_CFG = {
    preset: "king", title: "The King's Warden", titleKo: "왕과 사는 남자", url: "https://www.youtube.com/shorts/RSQKhMl4fu8", watchUrl: "https://www.youtube.com/watch?v=0YOt3CdzZp8",
    start: 0, end: 0, segs: 3, chars: ["Danjong", "Myeonghoe"],
    exprs: [
      { en: "You are not a king anymore.", ko: "너는 더 이상 왕이 아니다." }, { en: "I'm not afraid of you.", ko: "나는 당신이 두렵지 않소." },
      { en: "How dare you!", ko: "감히!" }, { en: "Leave my people alone.", ko: "내 백성들은 건드리지 마시오." },
      { en: "I will protect them.", ko: "내가 그들을 지키겠소." }, { en: "We will see.", ko: "두고 보자." },
    ],
    real: "",
    script: "Myeonghoe: You are not a king anymore, Nosan-gun.\nDanjong: ___\n\nMyeonghoe: Eat your food and stay quiet.\nDanjong: I'm not afraid of you.\nMyeonghoe: ___\n\nDanjong: ___\nMyeonghoe: We will see.",
    /* 빈칸 대사용 문장 틀: 눌러서 넣고 ___ 만 바꿔요 */
    frames: ["I'm not afraid of ___.", "Leave ___ alone.", "I will protect ___.", "How dare you ___!", "You are not ___ anymore.", "We will ___."],
  };
  /* 2026-12-18 민석(교사 피드백): 학생들이 최근 본 어벤져스로도. 대사는 연습용으로 새로 쓴 문장 (영화 실제 대사 아님) */
  const AVG_CFG = {
    preset: "avengers", title: "Avengers: Endgame", titleKo: "어벤져스: 엔드게임", url: "https://www.youtube.com/watch?v=Gde-EKrePhE", watchUrl: "",
    start: 0, end: 0, segs: 3, chars: ["Tony", "Thanos"],
    exprs: [
      { en: "You can't stop me.", ko: "너는 나를 막을 수 없어." }, { en: "I won't give up.", ko: "나는 포기하지 않아." },
      { en: "Give it back!", ko: "그거 돌려줘!" }, { en: "I can do this.", ko: "나는 할 수 있어." },
      { en: "We will win.", ko: "우리가 이길 거야." }, { en: "This is the end.", ko: "이제 끝이야." },
    ],
    real: "",
    script: "Thanos: You can't stop me.\nTony: ___\n\nThanos: Give it back!\nTony: I won't give up.\nThanos: ___\n\nTony: ___\nThanos: No... this is the end.",
    frames: ["I won't ___.", "You can't ___!", "I can ___.", "We will ___.", "Give ___ back!", "This is ___."],
  };
  const DUB_SET = { king: DUB_CFG, avengers: AVG_CFG };
  /* 대사 만들기에서 모둠이 뽑는 카드. 감상할 때 다른 모둠이 맞혀요 */
  const EMO = [
    { e: "😡", ko: "화난", en: "angry" }, { e: "😭", ko: "슬픈", en: "sad" }, { e: "🤩", ko: "신난", en: "excited" }, { e: "😱", ko: "겁먹은", en: "scared" },
    { e: "😴", ko: "졸린", en: "sleepy" }, { e: "😍", ko: "사랑에 빠진", en: "in love" }, { e: "😳", ko: "부끄러운", en: "shy" }, { e: "😎", ko: "잘난 척하는", en: "proud" },
  ];
  const MISSION = [
    { e: "🤖", ko: "로봇처럼" }, { e: "🎤", ko: "노래하듯" }, { e: "🤫", ko: "속삭이듯" }, { e: "📺", ko: "뉴스 앵커처럼" },
    { e: "🐢", ko: "아주 느리게" }, { e: "👵", ko: "할머니·할아버지처럼" }, { e: "🍗", ko: "대사에 chicken 넣기" }, { e: "❓", ko: "빈칸 대사를 질문으로" },
  ];
  const DUB_STEPS = [150, 350, 600]; /* 🎁 찬스 카드: 단어 달리기 점수가 넘을 때마다 1장 (대사 카드 다시 뽑기 한 번 더) */
  const AWARDS = [["act", "🎭", "연기상"], ["fun", "😂", "웃음상"], ["line", "✍️", "대사상"]];
  const BLANK = /_{3,}/;
  /* 영어 문장 세기: 마침표·물음표·느낌표로 나눠요. 영어 글자가 있는 것만 */
  const sents = (t) => String(t || "").replace(/([.!?]+)["')]?\s+/g, "$1\n").split(/\n+/).map((x) => x.trim()).filter((x) => /[A-Za-z]{2,}|^I\b/.test(x) && !BLANK.test(x));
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
    if (kind === "dub") Object.assign(S, { roles: {}, scripts: {}, stage: { team: -1, seg: 0 }, votes: {}, best: {}, matches: {}, predict: {}, voices: {}, fills: {}, cards: {}, guess: {}, revealed: {}, av: {}, shown: false });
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
      if (kind === "dub") for (const k of ["fills", "cards", "guess", "revealed", "av"]) if (!this.S[k]) this.S[k] = {};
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
        case "reveal": if (S.stage.team >= 0) S.revealed[S.stage.team] = b.on !== false; break; /* 감상: 지금 모둠의 카드 공개 */
        case "show": S.shown = b.on !== false; break; /* 시상: 결과 발표 */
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
      if (this.kind === "dub") { /* 오늘 말한 영어 문장 옮겨 적기 + 몇 문장인지 */
        const text = clean(b.text, 1200), n = Math.max(0, Math.min(99, Math.round(+b.n || 0)));
        if (!text) return { ok: false, msg: "오늘 말한 영어 문장을 옮겨 적어 주세요" };
        if (!n) return { ok: false, msg: "몇 문장인지 세어 적어 주세요" };
        const g = this.guard(text); if (g) return g;
        this.S.journal[p.id] = { text, n, at: Date.now() }; return { ok: true };
      }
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
      const meta = { by: p.name, pid: p.id, dur: Math.round(Math.max(0, Math.min(90, +b.dur || 0)) * 10) / 10, off: Math.max(0, Math.min(90, +b.off || 0)), mime, at: now };
      ((S.voices[p.team] = S.voices[p.team] || {})[seg] = S.voices[p.team][seg] || {})[ch] = meta;
      if (this.onVoice) this.onVoice(Object.assign({ team: p.team, seg, ch, data: x.parts.join("") }, meta));
      return { ok: true, done: true };
    }
    voiceCount(team) { let n = 0; for (const row of Object.values(this.S.voices[team] || {})) n += Object.keys(row).length; return n; }
    /* 빈칸 대사: 그 인물을 맡은 학생이 써요 (모둠에 그 인물을 맡은 사람이 없으면 누구나) */
    canFill(p, l) { const S = this.S; return l.ch === S.roles[p.id] || !this.members(p.team).some((m) => S.roles[m.id] === l.ch); }
    a_fill(p, b) {
      const S = this.S, l = this.scriptLines()[+b.i];
      if (!["script", "write", "record"].includes(S.phase)) return { ok: false, msg: "지금은 대사를 고칠 수 없어요" };
      if (!l || !l.blank) return { ok: false };
      if (!S.roles[p.id]) return { ok: false, msg: "먼저 역할을 골라 주세요" };
      if (!this.canFill(p, l)) return { ok: false, msg: `${l.ch} 역할 친구가 써요` };
      const text = clean(b.text, 160), g = this.guard(text); if (g) return g;
      if (BLANK.test(text)) return { ok: false, msg: "___ 대신 대사를 써 주세요" };
      const f = (S.fills[p.team] = S.fills[p.team] || {});
      if (text) f[l.i] = { text, pid: p.id, by: p.name, at: Date.now() }; else delete f[l.i];
      return { ok: true, slow: true };
    }
    /* 🏃 단어 달리기 점수 (2026-12-09: 더빙 핵심 표현도 릴레이 소설과 같은 게임) */
    a_run(p, b) {
      const S = this.S, r = ((S.run = S.run || {})[p.id] = S.run[p.id] || { earned: 0, laps: 0 });
      const before = this.chanceInfo(p).got;
      r.earned = Math.max(r.earned, Math.min(99999, Math.round(+b.earned || 0))); r.laps = Math.max(r.laps, Math.min(9, +b.laps || 0));
      return { ok: true, quiet: this.chanceInfo(p).got === before };
    }
    chanceInfo(p) {
      const st = DUB_STEPS, e = (((this.S.run || {})[p.id]) || {}).earned || 0, got = st.filter((x) => e >= x).length, used = ((this.S.chUsed || {})[p.id]) || 0;
      return { got, used, have: Math.max(0, got - used), steps: st, earned: e };
    }
    /* 감정·미션 카드: 모둠마다 한 장씩, 다시 뽑기는 한 번 (🎁 찬스 카드가 있으면 한 번 더) */
    a_draw(p, b) {
      const S = this.S, k = b.kind === "mis" ? "mis" : "emo", L = k === "mis" ? MISSION : EMO;
      if (!["script", "write", "record"].includes(S.phase)) return { ok: false, msg: "카드는 대사 만들기 때 뽑아요" };
      const c = (S.cards[p.team] = S.cards[p.team] || { emo: -1, mis: -1, re: {} });
      let chance = false;
      if (c[k] >= 0 && (c.re[k] || 0) >= 1) {
        if (this.chanceInfo(p).have < 1) return { ok: false, msg: "다시 뽑기는 한 번만 돼요" };
        (S.chUsed = S.chUsed || {})[p.id] = (S.chUsed[p.id] || 0) + 1; chance = true;
      }
      if (c[k] >= 0 && !chance) c.re[k] = (c.re[k] || 0) + 1;
      const used = Object.values(S.cards).map((x) => x[k]);
      let pool = L.map((_, i) => i).filter((i) => i !== c[k] && !used.includes(i));
      if (!pool.length) pool = L.map((_, i) => i).filter((i) => i !== c[k]);
      c[k] = pool[Math.floor(Math.random() * pool.length)];
      return { ok: true, chance };
    }
    /* 🏃 단어왕: 단어 달리기 1인 평균 점수가 가장 높은 모둠 */
    runRank() {
      const R = this.S.run || {};
      return this.activeTeams().map((t) => { const ms = this.members(t.id), sum = ms.reduce((a, m) => a + ((R[m.id] || {}).earned || 0), 0); return { id: t.id, name: t.name, color: t.color, avg: ms.length ? Math.round(sum / ms.length) : 0 }; })
        .sort((a, b) => b.avg - a.avg);
    }
    cardOf(team) { const c = this.S.cards[team] || {}; return { emo: c.emo >= 0 ? EMO[c.emo] : null, mis: c.mis >= 0 ? MISSION[c.mis] : null, ei: c.emo >= 0 ? c.emo : -1, mi: c.mis >= 0 ? c.mis : -1 }; }
    /* 감상: 무대에 오른 모둠의 감정·미션 맞히기 (공개 전까지 바꿀 수 있어요) */
    a_guess(p, b) {
      const S = this.S, t = S.stage.team;
      if (S.phase !== "stage" || t < 0) return { ok: false, msg: "지금은 맞히기 시간이 아니에요" };
      if (t === p.team) return { ok: false, msg: "우리 모둠 차례예요" };
      if (S.revealed[t]) return { ok: false, msg: "이미 공개됐어요" };
      const g = ((S.guess[p.id] = S.guess[p.id] || {})[t] = S.guess[p.id][t] || { emo: -1, mis: -1 });
      if (b.emo != null) g.emo = Math.max(-1, Math.min(EMO.length - 1, +b.emo));
      if (b.mis != null) g.mis = Math.max(-1, Math.min(MISSION.length - 1, +b.mis));
      return { ok: true };
    }
    /* 맞힌 개수: 공개된 모둠만, 감정 1점 + 미션 1점 */
    guessScore(pid) {
      let n = 0;
      for (const [t, g] of Object.entries(this.S.guess[pid] || {})) {
        if (!this.S.revealed[t]) continue; const c = this.cardOf(+t);
        if (c.ei >= 0 && g.emo === c.ei) n++; if (c.mi >= 0 && g.mis === c.mi) n++;
      }
      return n;
    }
    guessTally(team) {
      const c = this.cardOf(team), out = { n: 0, emo: 0, mis: 0 };
      for (const [pid, gs] of Object.entries(this.S.guess)) { const g = gs[team]; if (!g || !this.S.players[pid]) continue; out.n++; if (c.ei >= 0 && g.emo === c.ei) out.emo++; if (c.mi >= 0 && g.mis === c.mi) out.mis++; }
      return out;
    }
    /* 시상: 부문마다 다른 모둠 하나에 투표 */
    a_av(p, b) {
      const S = this.S, t = +b.team, cat = String(b.cat);
      if (S.phase !== "awards" || S.shown) return { ok: false, msg: "지금은 투표 시간이 아니에요" };
      if (!AWARDS.some(([k]) => k === cat)) return { ok: false };
      if (t === p.team || !S.teams[t] || !this.members(t).length) return { ok: false, msg: "우리 모둠 말고 다른 모둠에 투표해요" };
      (S.av[p.id] = S.av[p.id] || {})[cat] = t; return { ok: true };
    }
    /* 부문별 결과: 투표 3개 + 🕵️ 명탐정상(감정·미션을 가장 많이 맞힌 모둠, 한 사람 평균) */
    awardResults() {
      const S = this.S, teams = this.activeTeams(), out = [];
      for (const [k, e, ko] of AWARDS) {
        const n = {}; for (const v of Object.values(S.av)) if (v[k] != null) n[v[k]] = (n[v[k]] || 0) + 1;
        const max = Math.max(0, ...Object.values(n));
        out.push({ k, e, ko, by: "투표", win: max ? teams.filter((t) => n[t.id] === max).map((t) => t.id) : [], score: max, unit: "표" });
      }
      if (this.kind === "dub") { const rr = this.runRank(), top = rr.length ? rr[0].avg : 0; out.push({ k: "word", e: "🏃", ko: "단어왕", by: "단어 달리기", win: top ? rr.filter((r) => r.avg === top).map((r) => r.id) : [], score: top, unit: "점(1인 평균)" }); }
      const sc = {}; for (const t of teams) { const ms = this.members(t.id); sc[t.id] = ms.length ? Math.round((10 * ms.reduce((a, m) => a + this.guessScore(m.id), 0)) / ms.length) / 10 : 0; }
      const mx = Math.max(0, ...Object.values(sc));
      out.push({ k: "eye", e: "🕵️", ko: "명탐정상", by: "맞히기", win: mx ? teams.filter((t) => sc[t.id] === mx).map((t) => t.id) : [], score: mx, unit: "점(1인 평균)" });
      return out;
    }
    /* Obj 2-2: 학생이 오늘 앱에서 만든 영어 문장 (빈칸 대사 + 녹음한 대사, 같은 문장은 한 번) */
    sentencesOf(pid) {
      const S = this.S, p = S.players[pid]; if (!p) return { made: 0, said: 0, total: 0, list: [] };
      const made = [], said = [], seen = new Set(), list = [];
      const add = (arr, s) => { arr.push(s); const k = s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); if (!seen.has(k)) { seen.add(k); list.push(s); } };
      const L = this.scriptLines(), f = S.fills[p.team] || {};
      for (const [i, x] of Object.entries(f)) if (x.pid === pid && L[+i]) for (const s of sents(x.text)) add(made, s);
      const sc = this.teamScript(p.team);
      for (const [sg, row] of Object.entries(S.voices[p.team] || {})) for (const [ch, m] of Object.entries(row)) if (m.pid === pid) for (const s of sents((sc[sg] || {})[ch])) add(said, s);
      return { made: made.length, said: said.length, total: list.length, list };
    }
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
    given() { return String(this.S.cfg.script || "").trim() ? true : null; }
    /* 대본 줄 하나하나: ___ 가 있으면 빈칸(blank) */
    scriptLines() {
      if (this._lk !== this.S.cfg.script + "|" + this.S.cfg.segs) { const P = parseScript(this.S.cfg.script, this.S.cfg.segs); this._lines = P.segs.map((g, i) => g.map((l) => ({ seg: i, ch: l.ch, text: l.text, blank: BLANK.test(l.text) }))).flat().map((l, i) => Object.assign(l, { i })); this._lk = this.S.cfg.script + "|" + this.S.cfg.segs; }
      return this._lines || [];
    }
    /* 모둠 대본: 빈칸 줄은 모둠이 만든 대사로 바꿔요 (아직이면 ___ 그대로) */
    teamLines(team) { const f = this.S.fills[team] || {}; return this.scriptLines().map((l) => (l.blank && f[l.i] ? Object.assign({}, l, { text: f[l.i].text, filled: true, by: f[l.i].by }) : l)); }
    teamScript(team) {
      if (!this.given()) return this.S.scripts[team] || {};
      const out = {}; for (const l of this.teamLines(team)) { const row = (out[l.seg] = out[l.seg] || {}); row[l.ch] = row[l.ch] ? row[l.ch] + " " + l.text : l.text; }
      return out;
    }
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
      if (this.kind === "dub") v.chance = this.chanceInfo(p);
      v.journal = S.journal[pid] || null;
      v.check = S.check.on ? { when: S.check.when, items: CHECK_ITEMS, done: !!(S.check.ans[pid] && S.check.ans[pid].when === S.check.when) } : null;
      if (this.kind === "dub") {
        v.chars = S.cfg.chars; v.segs = S.cfg.segs; v.frames = S.cfg.frames || (DUB_SET[S.cfg.preset] || {}).frames || []; v.role = S.roles[pid] || ""; v.script = this.teamScript(p.team); v.given = !!this.given();
        v.takenBy = {}; for (const m of this.members(p.team)) if (S.roles[m.id]) (v.takenBy[S.roles[m.id]] = v.takenBy[S.roles[m.id]] || []).push(m.name);
        if (this.given()) v.lines = this.teamLines(p.team).map((l) => ({ i: l.i, seg: l.seg, ch: l.ch, text: l.text, blank: l.blank, filled: !!l.filled, by: l.by || "", can: l.blank && this.canFill(p, l) }));
        if (["script", "write", "record", "stage", "awards", "reflect"].includes(S.phase)) { const c = this.cardOf(p.team); v.cards = { emo: c.emo, mis: c.mis, re: (S.cards[p.team] || {}).re || {} }; }
        if (["script", "write", "record", "stage"].includes(S.phase)) {
          v.video = { url: S.cfg.url || "", start: +S.cfg.start || 0, end: +S.cfg.end || 0, segs: S.cfg.segs, dur: +S.cfg.dur || 0 };
          v.voices = {}; for (const [sg, row] of Object.entries(S.voices[p.team] || {})) for (const [c, m] of Object.entries(row)) (v.voices[sg] = v.voices[sg] || {})[c] = { by: m.by, dur: m.dur, at: m.at };
        }
        if (S.phase === "stage") {
          v.stage = { team: S.stage.team, seg: S.stage.seg, teamName: S.teams[S.stage.team] ? S.teams[S.stage.team].name : "" };
          if (S.stage.team >= 0 && S.stage.team !== p.team) {
            const c = this.cardOf(S.stage.team);
            v.emoOpts = EMO; v.misOpts = MISSION; v.has = { emo: c.ei >= 0, mis: c.mi >= 0 };
            v.myGuess = (S.guess[pid] || {})[S.stage.team] || { emo: -1, mis: -1 };
            if (S.revealed[S.stage.team]) v.answer = { emo: c.ei, mis: c.mi };
          }
          v.score = this.guessScore(pid);
        }
        if (S.phase === "awards") {
          v.awards = AWARDS.map(([k, e, ko]) => ({ k, e, ko })); v.shown = !!S.shown; v.myAv = S.av[pid] || {};
          v.avTeams = this.activeTeams().filter((t) => t.id !== p.team).map((t) => ({ id: t.id, name: t.name, color: t.color }));
          if (S.shown) v.results = this.awardResults().map((r) => Object.assign({}, r, { win: r.win.map((id) => ({ id, name: S.teams[id].name, color: S.teams[id].color })) }));
        }
        if (S.phase === "compare") {
          v.real = this.realLines(); v.myMatch = S.matches[pid] || null; v.ours = this.scriptOf(p.team).map((l) => `${l.ch}: ${l.text}`);
          if (S.cfg.link) { v.linkTitle = S.cfg.link.title; v.linkStory = this.linkStory(p.team); v.myPredict = S.predict[pid] || null; }
        }
        if (S.phase === "reflect") { const x = this.sentencesOf(pid); v.mine = x.list; v.myCount = x.total; }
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
        add("[영어 문장 수 · Obj 2-2] 앱 기록 = 직접 만든 빈칸 대사 + 녹음한 대사 (같은 문장은 한 번)"); add("닉네임", "모둠", "역할", "직접 만든 문장", "녹음한 문장", "앱 기록 합계", "성찰일지에 적은 문장 수", "두 문장 이상");
        const ps = Object.values(S.players).sort((a, b) => a.team - b.team || a.joined - b.joined); let sum = 0, two = 0;
        for (const p of ps) { const x = this.sentencesOf(p.id), j = S.journal[p.id]; const best = Math.max(x.total, j ? j.n : 0); sum += x.total; if (best >= 2) two++; add(p.name, tn(p.team), S.roles[p.id] || "", x.made, x.said, x.total, j ? j.n : "", best >= 2 ? "O" : "X"); }
        if (ps.length) add("평균", "", "", "", "", Math.round((10 * sum) / ps.length) / 10, "", `${two}/${ps.length}명`);
        add();
        add("[부문별 시상]"); add("상", "받은 모둠", "점수");
        for (const r of this.awardResults()) add(r.e + " " + r.ko, r.win.map(tn).join(", "), r.score ? `${r.score}${r.unit}` : "");
        add();
        add("[감정·미션 카드와 맞히기]"); add("모둠", "감정 카드", "미션 카드", "맞힌 사람 수", "감정 맞힘", "미션 맞힘");
        for (const t of this.activeTeams()) { const c = this.cardOf(t.id), g = this.guessTally(t.id); add(t.name, c.emo ? c.emo.ko : "", c.mis ? c.mis.ko : "", g.n, g.emo, g.mis); }
        add();
        add("[모둠 대본]"); add("모둠", "토막", "인물", "대사", "빈칸이었나", "쓴 학생");
        for (const t of this.activeTeams()) { if (this.given()) for (const l of this.teamLines(t.id)) add(t.name, l.seg + 1, l.ch, l.text, l.blank ? "O" : "", l.by || ""); else for (const l of this.scriptOf(t.id)) add(t.name, l.seg + 1, l.ch, l.text, "", ""); }
        add(); add("[더빙 녹음] (소리 파일은 교사 컴퓨터에만 있어요)"); add("모둠", "토막", "인물", "녹음한 학생", "길이(초)");
        for (const t of this.activeTeams()) for (const [sg, row] of Object.entries(S.voices[t.id] || {})) for (const [c, m] of Object.entries(row)) add(t.name, +sg + 1, c, m.by, m.dur);
        if (Object.keys(S.matches).length) { add(); add("[실제 대사와 비교]"); add("닉네임", "모둠", "실제 대사", "같은 뜻의 우리 대사"); }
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
      if (this.kind === "dub") { add(); add("[성찰일지]"); add("닉네임", "모둠", "오늘 말한 영어 문장", "몇 문장"); for (const [pid, j] of Object.entries(S.journal)) { const p = S.players[pid]; if (p) add(p.name, tn(p.team), j.text, j.n); } }
      else { add(); add("[성찰일지]"); add("닉네임", "모둠", "기억에 남는 영어 문장", "그 문장을 쓴 상황", "기억에 남은 이유"); }
      if (this.kind !== "dub") for (const [pid, j] of Object.entries(S.journal)) { const p = S.players[pid]; if (p) add(p.name, tn(p.team), j.text, j.where, j.why); }
      add(); add("[자신감 자가평가 (1 전혀 아니다 ~ 4 매우 그렇다)]"); add("닉네임", "모둠", "시점", ...CHECK_ITEMS);
      for (const [pid, c] of Object.entries(S.check.ans)) { const p = S.players[pid]; if (p) add(p.name, tn(p.team), c.when, ...c.a); }
      return "﻿" + rows.join("\r\n");
    }
  }
  Studio.parseScript = parseScript; Studio.MODS = MODS; Studio.DUB_CFG = DUB_CFG; Studio.DUB_SET = DUB_SET; Studio.TRIP_CFG = TRIP_CFG; Studio.CHECK_ITEMS = CHECK_ITEMS; Studio.TRIP_Q = TRIP_Q; Studio.EMO = EMO; Studio.MISSION = MISSION; Studio.AWARDS = AWARDS; Studio.sents = sents;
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
