/* Relay Story Live · 더빙 예시 장면 (영화 클립)
   예고편이 아닌 본편 장면 클립이에요. 영상을 복사하지 않고 유튜브 플레이어로 틀어요.
   주소는 유튜브 검색으로 찾은 것이라, 올린 채널 사정에 따라 지워지거나 다른 사이트에서 막힐 수 있어요.
   수업 전에 한 번 틀어 보고, 안 열리면 다른 클립 주소를 넣거나 영상 파일을 열어요.
   스크립트(실제 대사)는 넣지 않았어요. 선생님이 영상을 보며 장면 준비 화면에 붙여 넣어요.
   천만: 한국 관객 1,000만 명이 넘은 영화 */
(function (global) {
  "use strict";
  const yt = (id) => "https://www.youtube.com/watch?v=" + id;
  global.RSL_DUB_SCENES = [
    /* 2026-12-08 서경: 장면 보기 = 3분 요약 영상, 더빙 = 노산군·한명회 숏츠. 대본은 Claude가 쓴 연습용 영어 대사예요 (영상의 실제 대사 아님) */
    { id: "king", title: "The King's Warden", titleKo: "왕과 사는 남자", year: 2026, rating: "숏츠", url: "https://www.youtube.com/shorts/RSQKhMl4fu8", segs: 3,
      watchUrl: "https://www.youtube.com/watch?v=0YOt3CdzZp8",
      chars: ["Danjong", "Myeonghoe"], note: "장면 보기는 3분 요약 영상, 더빙은 노산군(단종)과 한명회 숏츠. 대본은 연습용 영어 대사라 영상에 맞게 고쳐 써요.",
      exprs: [
      { en: "You are not a king anymore.", ko: "너는 더 이상 왕이 아니다." }, { en: "I'm not afraid of you.", ko: "나는 당신이 두렵지 않소." },
      { en: "How dare you!", ko: "감히!" }, { en: "Leave my people alone.", ko: "내 백성들은 건드리지 마시오." },
      { en: "I will protect them.", ko: "내가 그들을 지키겠소." }, { en: "We will see.", ko: "두고 보자." },
    ],
      script: "Myeonghoe: You are not a king anymore, Nosan-gun.\nDanjong: ___\n\nMyeonghoe: Eat your food and stay quiet.\nDanjong: I'm not afraid of you.\nMyeonghoe: ___\n\nDanjong: ___\nMyeonghoe: We will see." },
    { id: "zootopia", title: "Zootopia", titleKo: "주토피아", year: 2016, rating: "전체", url: yt("_e2duGWYwxg"), segs: 4,
      chars: ["Judy", "Nick", "Flash"], note: "차량 등록소 나무늘보 장면. 급한 주디와 아주 느린 플래시." },
    { id: "insideout", title: "Inside Out", titleKo: "인사이드 아웃", year: 2015, rating: "전체", url: yt("Cjgdiy_SGjA"), segs: 4,
      chars: ["Riley", "Mom", "Dad", "Anger"], note: "라일리 가족의 저녁 식사. 머릿속 감정들이 같이 말해요." },
    { id: "insideout2", title: "Inside Out 2", titleKo: "인사이드 아웃 2", year: 2024, rating: "전체", url: yt("XVCSTK5tcVk"), segs: 4,
      chars: ["Joy", "Anxiety", "Sadness", "Anger"], note: "본부에 새 감정 '불안'이 처음 찾아오는 장면." },
    { id: "frozen", title: "Frozen", titleKo: "겨울왕국", year: 2013, rating: "전체", million: true, url: yt("kzlcg_lp938"), segs: 4,
      chars: ["Anna", "Kristoff", "Olaf"], note: "안나와 크리스토프가 눈사람 올라프를 처음 만나요." },
    { id: "toystory", title: "Toy Story", titleKo: "토이 스토리", year: 1995, rating: "전체", url: yt("0-4O1zSzw1A"), segs: 4,
      chars: ["Woody", "Buzz"], note: "우디가 버즈에게 '너는 장난감이야!'라고 말하는 장면." },
    { id: "aladdin", title: "Aladdin", titleKo: "알라딘", year: 2019, rating: "전체", million: true, url: yt("D0ol_b84cEA"), segs: 4,
      chars: ["Aladdin", "Genie"], note: "알라딘이 램프에서 지니를 처음 불러내요 (2019 실사 영화)." },
    { id: "elemental", title: "Elemental", titleKo: "엘리멘탈", year: 2023, rating: "전체", url: yt("bm2_VwGo2AM"), segs: 4,
      chars: ["Ember", "Wade", "Bernie"], note: "웨이드가 엠버네 가게에서 아주 매운 음식을 먹어요." },
  ];
})(window);
