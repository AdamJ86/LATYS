"""Vicky's twelve films for house/her/, from the finished library (<films>/out/library/<clip>: f_00000.png ..., rate.txt, `ready`).

  python her-films.py make <clip ...|all> [--jobs 4]   into <work>/made: <clip>.mp4 (880 wide), <clip>-l.mp4 (1320 wide), her colour above, her outline below, 50 a second
  python her-films.py first                            the first picture: first.webp, first-l.webp (as the films are), still.webp (cut out, for a browser without WebGL)
  python her-films.py deliver <site folder>            all twelve and the three pictures into <site>/house/her, or nothing at all

A clip that is not `ready` is refused, and so is one that was painted again after its film was made.
Three folders come from the environment: LATYS_FILMS (the films' project), LATYS_CLIPS (the app's v2/scripts/clips), LATYS_WORK (where to work, outside this site).
"""
import os
for v in ("OPENBLAS_NUM_THREADS", "OMP_NUM_THREADS", "MKL_NUM_THREADS"): os.environ.setdefault(v, "1")
import sys, glob, shutil, subprocess, json
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import cv2, numpy as np
sys.dont_write_bytecode = True
M = os.environ["LATYS_FILMS"].rstrip("/") + "/"; MADE = Path(os.environ["LATYS_WORK"]) / "made"
TWELVE = ["ibreath_1", "ibreath_2", "istill_1", "iglance", "talk_left_a", "talk_left_b", "talk_right_a", "talk_right_b", "mouth_test", "nod", "show_right", "hold_left"]
SIZES = (("", 880, 23), ("-l", 1320, 23)); ROWS = 928 / 880

def _ready():
    cv2.setNumThreads(1); global matte, blue
    sys.path[:0] = [M + "real", os.environ["LATYS_CLIPS"]]
    from matte import matte; import blue

def cut(p):
    """One green picture -> per size the two pictures one above the other (rgb24)."""
    f = cv2.imread(p)[..., ::-1].copy(); c, a = matte(f, None); c, a = np.float32(c), np.float32(a); blue.lay(f, c); out = []
    for _, w, _q in SIZES:
        z = (w, round(w * ROWS)); q = cv2.resize(c, z, interpolation=cv2.INTER_AREA).clip(0, 255); m = cv2.resize(a, z, interpolation=cv2.INTER_AREA).clip(0, 1)
        out.append((np.vstack([q, np.repeat(m[..., None] * 255, 3, 2)]) + .5).astype(np.uint8))
    return out

def pipe(path, w, crf):
    return subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{2 * round(w * ROWS)}", "-r", "50", "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-crf", str(crf), "-preset", "slow", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", "-threads", "3", str(path)], stdin=subprocess.PIPE)

def pictures(name):
    d = Path(M + "out/library/" + name); assert (d / "ready").exists(), f"{name}: not ready in the library"; assert (d / "rate.txt").read_text().strip() == "50"
    P = sorted(glob.glob(str(d / "f_*.png"))); assert [os.path.basename(p) for p in P] == ["f_%05d.png" % i for i in range(len(P))]; return P

def make(names, jobs):
    MADE.mkdir(parents=True, exist_ok=True)
    with ProcessPoolExecutor(jobs, initializer=_ready) as ex:
        for n in names:
            P = pictures(n); e = [pipe(MADE / f"part-{n}{s}.mp4", w, q) for s, w, q in SIZES]
            for i in range(0, len(P), 4 * jobs):
                for got in ex.map(cut, P[i:i + 4 * jobs]):
                    for x, g in zip(e, got): x.stdin.write(g.tobytes())
            for x in e: x.stdin.close()
            assert [x.wait() for x in e] == [0] * len(e), n
            for s, _, _ in SIZES: os.replace(MADE / f"part-{n}{s}.mp4", MADE / f"{n}{s}.mp4")
            check(MADE, n, len(P)); print(n, len(P), [os.path.getsize(MADE / f"{n}{s}.mp4") // 1024 for s, _, _ in SIZES], "KB", flush=True)

def check(d, n, count=None):
    for s, w, _ in SIZES:
        q = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-count_packets", "-show_entries", "stream=width,height,r_frame_rate,nb_read_packets", "-of", "json", str(d / f"{n}{s}.mp4")], capture_output=True, check=True).stdout)["streams"][0]
        assert (q["width"], q["height"], q["r_frame_rate"]) == (w, 2 * round(w * ROWS), "50/1") and (count is None or int(q["nb_read_packets"]) == count), (n, s, q)

def first():
    MADE.mkdir(parents=True, exist_ok=True); _ready(); p = pictures("show_right")[0]; got = cut(p)
    for (s, w, _), g in zip(SIZES, got): cv2.imwrite(str(MADE / f"first{s}.webp"), g[..., ::-1], [cv2.IMWRITE_WEBP_QUALITY, 92])
    g = got[1]; h = len(g) // 2; cv2.imwrite(str(MADE / "still.webp"), np.dstack([g[:h, :, ::-1], g[h:, :, 0]]), [cv2.IMWRITE_WEBP_QUALITY, 90]); print("first and still", [os.path.getsize(MADE / f) // 1024 for f in ("first.webp", "first-l.webp", "still.webp")], "KB")

def deliver(site):
    files = [f"{n}{s}.mp4" for n in TWELVE for s, _, _ in SIZES] + ["first.webp", "first-l.webp", "still.webp"]; gone = [f for f in files if not (MADE / f).exists()]
    if gone: print("NOT delivered, still missing:", *gone); sys.exit(1)
    for n in TWELVE:
        P = pictures(n); check(MADE, n, len(P)); new = max(os.path.getmtime(p) for p in P)
        assert all((MADE / f"{n}{s}.mp4").stat().st_mtime > new for s, _, _ in SIZES), f"{n}: painted again since it was made, make it again"
    to = Path(site) / "house" / "her"; to.mkdir(exist_ok=True)
    for f in files: shutil.copy(MADE / f, to / f)
    print("delivered", len(files), "files,", sum((to / f).stat().st_size for f in files) // 2 ** 20, "MB")

if __name__ == "__main__":
    a = sys.argv[1:]; jobs = int(a[a.index("--jobs") + 1]) if "--jobs" in a else 4; w = [x for x in a[1:] if not x.startswith("--") and x != str(jobs)]
    if a[0] == "make": make(TWELVE if w == ["all"] else w, jobs)
    elif a[0] == "first": first()
    elif a[0] == "deliver": deliver(w[0])
