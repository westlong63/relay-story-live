/* Relay Story Live · 모듈 영화 (2026-12-14, 서경: 겨울왕국 2와 주먹왕 랄프)
   영화 한 편 = 한 모듈: 더빙 1차시 + 릴레이 소설 1차시. 교사 컴퓨터에서 고른 영화가 두 활동에 같이 쓰여요.
   대본은 Claude가 쓴 연습용 영어 대사예요 (영화의 실제 대사 아님). 영상 주소는 유튜브 검색으로 찾은 예고편이라
   수업 전에 한 번 틀어 보고, 안 열리면 장면 준비 화면에서 다른 주소를 넣어요. */
(function (global) {
  "use strict";
  const yt = (id) => "https://www.youtube.com/watch?v=" + id;
  const FILMS = {
    frozen2: {
      id: "frozen2", module: 1, title: "Frozen II", titleKo: "겨울왕국 2", watchUrl: yt("ehbuBlukIrY"),
      chars: {
        Narrator: { gender: "n" },
        Elsa: { gender: "f", look: "young queen, long platinum blonde braid, light blue dress", color: "#9fd3f2" },
        Anna: { gender: "f", look: "young princess, two red braids, purple and green dress", color: "#8a4fa3" },
        Olaf: { gender: "m", look: "small happy snowman, carrot nose, twig arms", color: "#f4f8ff" },
        Kristoff: { gender: "m", look: "tall young man, blond hair, brown winter coat", color: "#8a5a32" },
      },
      ko: { Elsa: "엘사", Anna: "안나", Olaf: "올라프", Kristoff: "크리스토프" },
      dub: {
        url: yt("ehbuBlukIrY"), start: 0, end: 0, segs: 3, chars: ["Elsa", "Anna"],
        exprs: [
          { en: "I hear a voice.", ko: "목소리가 들려." }, { en: "Are you okay?", ko: "괜찮아?" },
          { en: "I have to go alone.", ko: "나 혼자 가야 해." }, { en: "Don't leave me.", ko: "나를 두고 가지 마." },
          { en: "We do this together.", ko: "우리 이건 같이 해." }, { en: "I can do it.", ko: "난 할 수 있어." },
        ],
        script: "Anna: Elsa, are you okay? You look worried.\nElsa: ___\n\nAnna: We do this together. Remember?\nElsa: I have to go alone.\nAnna: ___\n\nElsa: ___\nAnna: Then let's go together!",
      },
    },
    ralph: {
      id: "ralph", module: 2, title: "Wreck-It Ralph", titleKo: "주먹왕 랄프", watchUrl: yt("QnBHE1BSr7s"),
      chars: {
        Narrator: { gender: "n" },
        Ralph: { gender: "m", look: "huge man with big fists, messy brown hair, red shirt with overalls", color: "#c0392b" },
        Vanellope: { gender: "f", look: "small girl racer, black ponytail with candy, green hoodie", color: "#3fa45a" },
        Felix: { gender: "m", look: "short handyman, blue cap and overalls, golden hammer", color: "#2c67be" },
        Calhoun: { gender: "f", look: "tough soldier, short blonde hair, silver armor", color: "#7f8c8d" },
      },
      ko: { Ralph: "랄프", Vanellope: "바넬로피", Felix: "펠릭스", Calhoun: "칼훈" },
      dub: {
        url: yt("QnBHE1BSr7s"), start: 0, end: 0, segs: 3, chars: ["Ralph", "Vanellope"],
        exprs: [
          { en: "I'm not a bad guy.", ko: "나는 나쁜 사람이 아니야." }, { en: "I just want a medal.", ko: "나는 메달을 갖고 싶을 뿐이야." },
          { en: "Leave me alone!", ko: "날 좀 내버려 둬!" }, { en: "You can do it!", ko: "넌 할 수 있어!" },
          { en: "Let's race!", ko: "경주하자!" }, { en: "I'm sorry.", ko: "미안해." },
        ],
        script: "Vanellope: Hey, big guy! What are you doing here?\nRalph: ___\n\nRalph: I just want a medal.\nVanellope: ___\n\nVanellope: Can you help me build a car?\nRalph: ___\nVanellope: Let's race!",
      },
    },
  };
  const KEY = "rsl-film";
  const get = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  global.RSL_FILMS = {
    list: Object.values(FILMS),
    get: (id) => FILMS[id] || null,
    cur: () => FILMS[get()] || FILMS.frozen2,
    set: (id) => { if (FILMS[id]) try { localStorage.setItem(KEY, id); } catch (e) {} },
    /* 더빙 장면 설정 (studio cfg) */
    dubCfg(id) {
      const f = FILMS[id] || FILMS.frozen2, d = f.dub;
      return { preset: f.id, title: f.title, titleKo: f.titleKo, url: d.url, watchUrl: f.watchUrl, start: d.start, end: d.end, segs: d.segs,
        chars: d.chars.slice(), exprs: JSON.parse(JSON.stringify(d.exprs)), real: "", script: d.script };
    },
  };
})(typeof window !== "undefined" ? window : globalThis);
