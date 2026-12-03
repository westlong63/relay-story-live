"""단어 달리기 추가 그림: 자석 큐브, 굴러오는 축구공 4장 (2026-12-03). python3 items2.py → out/"""
import os, math
from items import Cv, cube, outline, OUT


def magnet_icon(c, s):
    pat = ["rr....bb", "rr....bb", "WW....WW", "WW....WW", "WWW..WWW", ".WWWWWW.", "..WWWW.."]
    col = {"r": "#ff8a8a", "b": "#9cc8ff", "W": "#ffffff"}
    ox, oy = (s + 2) // 2 - 4, (s + 2) // 2 - 3
    for y, r in enumerate(pat):
        for x, ch in enumerate(r):
            if ch in col: c.px(ox + x, oy + y, col[ch])


def ball(frame=0, n=4, R=8.2):
    S = 20
    c = Cv(S, S)
    cx = cy = S / 2
    rot = frame * (2 * math.pi / 5) / n
    spots = [(0.0, 0.0)] + [(5.6 * math.cos(rot + k * 2 * math.pi / 5 - math.pi / 2), 5.6 * math.sin(rot + k * 2 * math.pi / 5 - math.pi / 2)) for k in range(5)]
    for y in range(S):
        for x in range(S):
            dx, dy = x + .5 - cx, y + .5 - cy
            if dx * dx + dy * dy > R * R: continue
            # 앞쪽 무늬 + 가장자리 어둡게
            col = "#ffffff"
            for (sx, sy) in spots:
                if (dx - sx) ** 2 + (dy - sy) ** 2 <= (2.3 if (sx, sy) == (0.0, 0.0) else 1.9) ** 2: col = "#2a3550"
            lit = (-dx - dy) / (R * 1.42)
            edge = math.hypot(dx, dy) / R
            if col == "#ffffff":
                col = "#ffffff" if lit > .25 else "#eef2f8" if edge < .78 else "#c9d3e2"
            else:
                col = "#3b4a6b" if lit > .2 else "#1f2a42"
            c.px(x, y, col)
    return outline(c, "#14306e")


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    A = {"cube_magnet": cube(("#c8a2ff", "#9a6af0", "#6a3fc8"), icon=magnet_icon)}
    for i in range(4): A["ball%d" % i] = ball(i)
    for k, v in A.items(): v.save(os.path.join(OUT, k + ".png"))
    print("ok", list(A))
