/* Relay Story Live · 모듈 영화 (2026-12-14 겨울왕국 2·주먹왕 랄프 → 2026-12-18 어벤져스·주토피아)
   영화 한 편 = 한 모듈: 더빙 1차시 + 릴레이 소설 1차시. 교사 컴퓨터에서 고른 영화가 두 활동에 같이 쓰여요.
   대본은 Claude가 쓴 연습용 영어 대사예요 (영화의 실제 대사 아님). 영상 주소는 유튜브 검색으로 찾은 것이라
   수업 전에 한 번 틀어 보고, 안 열리면 장면 준비 화면에서 다른 주소를 넣어요.
   2026-12-20 확인: 어벤져스 d6ASh6vVj0k = Marvel 공식 'Headcount' 클립(64초, 토니·로키 대화만). 주토피아 예전 주소(5APdoP4DEgU)는
   유튜브가 퍼가기를 막아(오류 150) 앱에서 안 나와서 J9MKjQ6-UBU(주디가 닉을 세금 얘기로 설득하는 장면, 2분 16초, 대화만)로 바꿈.
   이 주토피아 영상은 공식 채널이 아니라 개인이 올린 것이라 내려갈 수 있어요. */
(function (global) {
  "use strict";
  const yt = (id) => "https://www.youtube.com/watch?v=" + id;
  /* 2026-12-18 교사 피드백·팀: 하나는 어벤져스(학생들이 본 영화), 하나는 디즈니(주토피아). 전투 없는 대화 장면.
     영상 1분 30초 = 앞 30초(원래 소리) · 가운데 30초(더빙, start~end) · 뒤 30초(원래 소리)
     어벤져스 공식 클립은 64초뿐이라 앞 17초 · 더빙 30초(17~47초) · 뒤 17초로 나눔 */
  const FILMS = {
    avengers: {
      id: "avengers", module: 1, title: "The Avengers", titleKo: "어벤져스", watchUrl: yt("d6ASh6vVj0k"),
      chars: {
        Narrator: { gender: "n" },
        Tony: { gender: "m", look: "man in red and gold metal armor suit, short dark hair, small beard", color: "#c0392b" },
        Loki: { gender: "m", look: "tall man, long black hair, green and gold armor, golden horned helmet", color: "#2e7d32" },
        Steve: { gender: "m", look: "strong man, short blond hair, blue suit with a white star, round shield", color: "#2c67be" },
        Thor: { gender: "m", look: "tall man, long blond hair, silver armor, red cape, hammer", color: "#8e9eab" },
      },
      ko: { Tony: "토니", Loki: "로키", Steve: "스티브", Thor: "토르" },
      dub: {
        url: yt("d6ASh6vVj0k"), start: 17, end: 47, segs: 3, chars: ["Tony", "Loki"],
        exprs: [
          { en: "You can't stop me.", ko: "너는 나를 막을 수 없어." }, { en: "I won't give up.", ko: "나는 포기하지 않아." },
          { en: "We are a team.", ko: "우리는 한 팀이야." }, { en: "Give it back!", ko: "그거 돌려줘!" },
          { en: "I can do this.", ko: "나는 할 수 있어." }, { en: "This is the end.", ko: "이제 끝이야." },
        ],
        script: "Loki: You can't stop me.\nTony: ___\n\nLoki: I will win this time.\nTony: We are a team.\nLoki: ___\n\nTony: ___\nLoki: No... this is the end.",
        frames: ["I won't ___.", "You can't ___!", "We are ___.", "I can ___.", "Give ___ back!", "This is ___."],
      },
    },
    zootopia: {
      id: "zootopia", module: 2, title: "Zootopia", titleKo: "주토피아", watchUrl: yt("J9MKjQ6-UBU"),
      chars: {
        Narrator: { gender: "n" },
        Judy: { gender: "f", look: "small gray bunny police officer, long ears, purple eyes, blue police uniform", color: "#7f8fa6" },
        Nick: { gender: "m", look: "red fox, green shirt, striped tie, sly smile", color: "#e67e22" },
        Flash: { gender: "m", look: "very slow smiling sloth, white shirt and tie", color: "#a1887f" },
        Bogo: { gender: "m", look: "big cape buffalo police chief, glasses, blue uniform", color: "#5d6d7e" },
      },
      ko: { Judy: "주디", Nick: "닉", Flash: "플래시", Bogo: "보고" },
      dub: {
        url: yt("J9MKjQ6-UBU"), start: 40, end: 70, segs: 3, chars: ["Judy", "Nick"],
        exprs: [
          { en: "I'm a real police officer.", ko: "나는 진짜 경찰이야." }, { en: "Trust me.", ko: "나를 믿어." },
          { en: "You can be anything.", ko: "너는 뭐든 될 수 있어." }, { en: "That's not fair!", ko: "그건 불공평해!" },
          { en: "Let's work together.", ko: "우리 같이 하자." }, { en: "I'm sorry.", ko: "미안해." },
        ],
        script: "Nick: Hey, bunny. Are you a real cop?\nJudy: ___\n\nJudy: Trust me. We can find him.\nNick: ___\n\nNick: Why should I help you?\nJudy: ___\nNick: Okay. Let's work together.",
        frames: ["I'm a real ___.", "Trust ___.", "You can be ___.", "That's not ___!", "Let's ___ together.", "I'm sorry, ___."],
      },
    },
  };
  const KEY = "rsl-film";
  const get = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  global.RSL_FILMS = {
    list: Object.values(FILMS),
    get: (id) => FILMS[id] || null,
    cur: () => FILMS[get()] || FILMS.avengers,
    set: (id) => { if (FILMS[id]) try { localStorage.setItem(KEY, id); } catch (e) {} },
    /* 더빙 장면 설정 (studio cfg) */
    dubCfg(id) {
      const f = FILMS[id] || FILMS.avengers, d = f.dub;
      return { preset: f.id, title: f.title, titleKo: f.titleKo, url: d.url, watchUrl: f.watchUrl, start: d.start, end: d.end, segs: d.segs,
        chars: d.chars.slice(), exprs: JSON.parse(JSON.stringify(d.exprs)), real: "", script: d.script, frames: (d.frames || []).slice() };
    },
  };
})(typeof window !== "undefined" ? window : globalThis);
