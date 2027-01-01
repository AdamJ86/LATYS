"""Vicky's films and three pictures for house/her/: looked over, and copied only when every one of them is right.

  python tools/her-films.py check <folder> [name ...]   says what is wrong with each file (names: only these films, while the rest are still being made)
  python tools/her-films.py deliver <folder>            all of them into house/her, or nothing at all

The names are read from the page itself (house/her.js, room.js, try.js), so page and films cannot disagree.
<name>.mp4 880x1856 and <name>-l.mp4 1320x2784: her colour above, her outline below, 50 a second. first.webp and first-l.webp: the picture every film begins on, in the same form. still.webp: 880x928, cut out.
"""
import json, re, shutil, subprocess, sys
from pathlib import Path
import cv2, numpy as np
sys.dont_write_bytecode = True
SITE = Path(__file__).resolve().parent.parent; ROWS = 928; SIZES = {"": 880, "-l": 1320}

def names():
    t = "".join((SITE / "house" / f).read_text(encoding="utf-8") for f in ("her.js", "room.js", "try.js"))
    lists = re.findall(r"\b(?:QUIET|TALK) = ((?:[^\[\],;]*\[[^\]]*\](?: : )?)+)", t); assert len(lists) == 2, lists
    return sorted({n for l in lists for n in re.findall(r"'(\w+)'", l)} | set(re.findall(r"her\.play\('(\w+)'", t)) | set(re.findall(r"\bname: '(\w+)'", t)))

def feet(a, w):
    """The outline: her whole toe is in it, and nothing of her in the last row."""
    y = np.flatnonzero((a > 60).any(1)); low = (y[-1] + 1) * 880 / w if len(y) else 0
    return [] if 915 < low <= ROWS - 1 else [f"she ends at row {low:.1f} of {ROWS}"]

def picture(p, w):
    i = cv2.imread(str(p), -1)
    if i is None: return ["cannot be read"], None
    if i.shape != (2 * ROWS * w // 880, w, 3): return [f"{i.shape[1]}x{i.shape[0]} with {i.shape[2] if i.ndim > 2 else 1} colours, not {w}x{2 * ROWS * w // 880} with 3"], None
    return feet(i[len(i) // 2:, :, 1], w), i

def film(p, w, first):
    h = 2 * ROWS * w // 880
    s = json.loads(subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-show_entries", "stream=codec_type,codec_name,width,height,r_frame_rate,pix_fmt,color_space,color_range,nb_read_packets", "-of", "json", str(p)], capture_output=True, check=True).stdout)["streams"]
    if [x["codec_type"] for x in s] != ["video"]: return ["not one picture track and nothing else"], 0
    s = s[0]; n = int(s["nb_read_packets"]); bad = []
    if (s["width"], s["height"]) != (w, h): return [f"{s['width']}x{s['height']}, not {w}x{h}"], n
    want = dict(codec_name="h264", r_frame_rate="50/1", pix_fmt="yuv420p", color_space="bt709", color_range="tv")
    bad += [f"{k} {s.get(k)}, not {v}" for k, v in want.items() if s.get(k) != v]
    raw = subprocess.run(["ffmpeg", "-v", "error", "-threads", "2", "-i", str(p), "-f", "rawvideo", "-pix_fmt", "bgr24", "-vf", f"select=not(mod(n\\,40))+eq(n\\,{n - 1})", "-fps_mode", "passthrough", "-"], capture_output=True, check=True).stdout
    f = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)
    for i in f:
        low = i[h // 2:]; bad += feet(low[..., 1], w)
        if np.ptp(low[::4, ::4].astype(int), axis=2).max() > 12: bad.append("the lower half is no outline")
    if first is not None:
        for where, i in (("first", f[0]), ("last", f[-1])):
            on = first[h // 2:, :, 1] > 128; d = np.abs(i.astype(int) - first); a, c = d[h // 2:].mean(), d[:h // 2][on].mean()
            if a > .6 or c > 4: bad.append(f"its {where} picture is not first.webp (outline {a:.2f}, colour {c:.2f} of 255 apart)")
    return sorted(set(bad)), n

def check(d, only=()):
    all_ = names(); wrong = 0; firsts = {}
    def say(f, bad, more=""):
        nonlocal wrong; wrong += bool(bad); print(f"{f:24}", "; ".join(bad) or "right " + more, flush=True)
    assert set(only) <= set(all_), f"the page has no {set(only) - set(all_)}"
    for s, w in SIZES.items():
        p = d / f"first{s}.webp"; bad, firsts[s] = picture(p, w) if p.exists() else (["missing"], None); say(p.name, bad)
    p = d / "still.webp"; i = cv2.imread(str(p), -1) if p.exists() else None
    say(p.name, ["missing"] if i is None else [f"{i.shape[1]}x{i.shape[0]} with {i.shape[2]} colours, not 880x{ROWS} with 4"] if i.shape != (ROWS, 880, 4) else feet(i[..., 3], 880) + ([] if i[0, 0, 3] == 0 else ["her ground is not clear"]))
    for n in only or all_:
        long = {}
        for s, w in SIZES.items():
            p = d / f"{n}{s}.mp4"
            if not p.exists(): say(p.name, ["missing"]); continue
            bad, long[s] = film(p, w, firsts[s]); say(p.name, bad, f"{long[s]} pictures, {p.stat().st_size // 1024} KB")
        if len(set(long.values())) > 1: say(n, [f"the two sizes are not equally long: {long}"])
    if not only:
        known = {f"{n}{s}.mp4" for n in all_ for s in SIZES} | {"first.webp", "first-l.webp", "still.webp", "ready"}
        for p in sorted(d.iterdir()):
            if p.name not in known: print(f"{p.name:24} the page does not ask for it: not looked at, not copied")
    print(f"{wrong} wrong" if wrong else "all right"); return not wrong, all_

if __name__ == "__main__":
    what, folder, only = sys.argv[1], Path(sys.argv[2]), sys.argv[3:]; ok, all_ = check(folder, only)
    if what == "deliver":
        if not ok or only: sys.exit("NOTHING copied")
        if not (folder / "ready").exists(): sys.exit("NOTHING copied: no `ready` in the folder")
        to = SITE / "house" / "her"; files = [f"{n}{s}.mp4" for n in all_ for s in SIZES] + ["first.webp", "first-l.webp", "still.webp"]
        for f in files: shutil.copy(folder / f, to / f)
        assert check(to)[0]; print("copied", len(files), "files,", sum((to / f).stat().st_size for f in files) // 2 ** 20, "MB")
    sys.exit(not ok)
