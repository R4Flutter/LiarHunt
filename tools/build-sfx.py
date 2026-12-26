"""Builds the game's sound files from the Sonniss GDC 2026 Game Audio Bundle.

  python tools/build-sfx.py <folder with the 5 Sonniss zips>

Writes assets/audio/snap/sfx.mp3 (every short sound in one file), assets/audio/snap/amb-*.mp3 (room loops)
and js/sfx-map.js (where each sound starts and how long it is). Needs ffmpeg and numpy/scipy.
Licence: royalty-free, commercial use, may be edited, no credit needed; raw files may not be resold or used to
train AI. So the raw recordings never go in this public repo, only these trimmed and layered mixes.
"""
import glob, io, json, os, subprocess, sys, tempfile, zipfile
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from scipy.signal import butter, resample, sosfilt

SR = 44100
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
OUT = os.path.join(ROOT, "assets", "audio", "snap")

# short key -> a piece of the file name inside the bundle
SRC = {
    "whip": "WHIP Snap Crack 05", "shaker": "Transition Frantic Shaker Snap", "lowhit": "Metal Hit Thud Thump Low Ring",
    "wrap": "Wrapping Paper, Opening Present 1", "type": "Typewriter Space Key", "case": "CaseDown_Concrete12",
    "click": "UI Button Analog Vintage Double", "card": "Cards Dry Show Flip Toss", "page": "A4 Printing Paper Rattle",
    "page2": "Encyclopedia Glossy", "sax": "KeyPress64", "coins": "Ting Coins", "kalimba": "Kalimba 3 Up",
    "plucks": "Interface Plucks Happy", "twinkle": "Button Arp Twinkle", "denym": "Deny Muted",
    "stinger": "Power Up Bright Positive", "chord": "Impact Hit Rapid Chord", "braam": "Transition Braam Slow Dark",
    "confetti": "Cofetti Whoosh", "lamp": "USALightSwitch_On05", "piece": "Game Play Piece Action",
    "creak": "Creaky Seat, Squeaks", "pat": "SinglePats04", "swoosh": "Woosh Sweep Slide Infographics",
    "box": "SBmb_Music Box B 028", "latch": "Click Deep Mechanism Latch", "clock": "Crooked Antique Clock",
    "wind": "ChimneyWind05", "gust": "Wind Whipping Constricted", "club": "CRWDWalla_Pub Walla Atmos",
    "rain": "Heavy Rain on Window", "flip": "Foley Coin Flip", "glass": "Interface Accept Glassy Snap", "spring": "Item Spring Wire Impact Flick",
}

# name: (peak dB, [(source, from s, to s, gain dB, delay s, speed, low cut Hz, high cut Hz), ...])
SOUNDS = {
    "tap":      (-13, [("click", 0.00, 0.17, 0, 0, 1.0, 0, 0)]),
    "hover":    (-27, [("sax", 0.02, 0.10, 0, 0, 1.25, 0, 5000)]),
    "pin":      (-9,  [("piece", 0.00, 0.20, 0, 0, 1.0, 0, 0), ("latch", 0.00, 0.12, -5, 0.004, 0.9, 0, 0)]),
    "whip":     (-8,  [("whip", 0.14, 0.80, 0, 0, 1.1, 0, 0)]),
    "snap":     (-2,  [("whip", 0.15, 0.95, 0, 0, 1.0, 0, 0), ("lowhit", 0.00, 1.90, -1, 0.012, 0.85, 0, 900), ("shaker", 0.17, 0.80, -13, 0.02, 1.0, 400, 0)]),
    "tear":     (-7,  [("wrap", 0.84, 1.30, 0, 0, 1.12, 300, 0), ("wrap", 2.40, 2.66, -2, 0.16, 1.0, 300, 0)]),
    "stamp":    (-3,  [("case", 0.01, 0.40, 0, 0, 0.82, 0, 5000), ("type", 0.01, 0.24, -5, 0, 0.85, 0, 0), ("pat", 0.09, 0.30, 0, 0, 0.6, 0, 600)]),
    "deal":     (-11, [("card", 0.00, 0.17, 0, 0.03, 1.0, 0, 0), ("swoosh", 0.03, 0.20, -13, 0, 1.0, 0, 0)]),
    "page":     (-11, [("page", 0.03, 0.72, 0, 0, 1.05, 120, 0)]),
    "flip":     (-13, [("page2", 0.00, 0.34, 0, 0, 1.0, 120, 0)]),
    "tick":     (-20, [("type", 0.015, 0.075, 0, 0, 1.45, 600, 0)]),
    "tock":     (-13, [("clock", 0.97, 1.20, 0, 0, 0.9, 200, 9000)]),
    "coin":     (-12, [("coins", 0.08, 0.80, 0, 0, 1.0, 0, 0)]),
    "chime":    (-10, [("kalimba", 0.00, 0.52, 0, 0, 1.0, 0, 0)]),
    "miss":     (-9,  [("denym", 0.01, 0.55, 0, 0, 0.92, 0, 0), ("pat", 0.09, 0.30, -5, 0, 0.7, 0, 800)]),
    "sting":    (-7,  [("braam", 0.30, 2.60, 0, 0, 1.1, 0, 2600)]),
    "win":      (-4,  [("stinger", 0.05, 1.45, 0, 0, 1.0, 0, 0), ("chord", 0.24, 2.20, -7, 0.02, 1.0, 0, 0)]),
    "good":     (-7,  [("twinkle", 0.00, 1.40, 0, 0, 1.0, 0, 0)]),
    "low":      (-10, [("box", 0.02, 1.70, 0, 0, 0.84, 0, 7000)]),
    "confetti": (-9,  [("confetti", 0.09, 1.30, 0, 0, 1.0, 0, 0)]),
    "bead":     (-17, [("glass", 0.005, 0.12, 0, 0, 1.5, 500, 0)]),                                       # a point arriving in the score
    "whoosh":   (-15, [("swoosh", 0.02, 0.45, 0, 0, 0.7, 0, 5000)]),
    "pluck":    (-13, [("spring", 0.31, 0.95, 0, 0, 0.62, 80, 3200)]),                                    # the string let go, or cut
    "beat":     (-9,  [("pat", 0.09, 0.30, 0, 0, 0.42, 0, 260), ("pat", 0.09, 0.30, -4, 0.19, 0.38, 0, 240)]),  # the last seconds
    "join":     (-6,  [("case", 0.01, 0.40, 0, 0, 0.82, 0, 5000), ("twinkle", 0.00, 1.40, -5, 0.10, 1.0, 0, 0)]),
    "lamp":     (-10, [("lamp", 0.005, 0.12, 0, 0, 0.95, 0, 0)]),
    # The LiarHunt signature: lamp on, string cracks, one music-box answer.
    "logo":     (-4,  [("lamp", 0.005, 0.12, -7, 0, 0.95, 0, 0), ("whip", 0.15, 0.80, -1, 0.34, 1.0, 0, 0), ("lowhit", 0.00, 2.00, 0, 0.35, 0.85, 0, 900), ("box", 0.02, 1.80, -8, 0.62, 1.0, 0, 0)]),
}


def load(zips, key):
    for z in zips:
        zf = zipfile.ZipFile(z)
        for i in zf.infolist():
            if SRC[key] in i.filename and i.filename.lower().endswith(".wav"):
                with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as t:
                    with zf.open(i) as f:
                        t.write(f.read(24_000_000))  # the long room recordings are cut here: only the start is used
                try:
                    r = subprocess.run(["ffmpeg", "-v", "error", "-ignore_length", "1", "-i", t.name, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True)
                finally:
                    os.unlink(t.name)
                return key, np.frombuffer(r.stdout, np.float32).astype(np.float64)
    raise SystemExit("not in the bundle: " + SRC[key])


def cut(x, lo, hi):
    if lo: x = sosfilt(butter(2, lo, "highpass", fs=SR, output="sos"), x)
    if hi: x = sosfilt(butter(4, hi, "lowpass", fs=SR, output="sos"), x)
    return x


def db(v): return 10 ** (v / 20)
def peak_to(x, v): return x * db(v) / max(1e-9, np.abs(x).max())


def mix(raw, spec):
    level, layers = spec
    parts = []
    for src, a, b, gain, delay, speed, lo, hi in layers:
        x = raw[src][int(a * SR):int(b * SR)].copy()
        if speed != 1.0: x = resample(x, int(len(x) / speed))
        x = cut(x, lo, hi)
        n, m = min(len(x), int(0.002 * SR)), min(len(x), max(int(0.012 * SR), int(len(x) * 0.3)))
        x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m) ** 1.6
        parts.append((int(delay * SR), peak_to(x, gain)))
    out = np.zeros(max(d + len(x) for d, x in parts))
    for d, x in parts: out[d:d + len(x)] += x
    return peak_to(np.tanh(out * 1.1), level)


def loop(x, secs, level):
    """Seamless loop: the tail is cross-faded into the head, then both ends get 0.1 s of overlap for the mp3 padding."""
    n, f, p = int(secs * SR), int(1.5 * SR), int(0.1 * SR)
    a = x[:n + f].copy()
    t = np.linspace(0, np.pi / 2, f)
    a[:f] = a[:f] * np.sin(t) + a[n:n + f] * np.cos(t)
    a = a[:n]
    a *= db(level) / np.sqrt((a ** 2).mean())
    a = np.tanh(a * 1.2) / 1.2
    return np.concatenate([a[-p:], a, a[:p]])


def mp3(x, name, rate):
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", rate, os.path.join(OUT, name)], input=x.astype(np.float32).tobytes(), check=True)


def main():
    zips = sorted(glob.glob(os.path.join(sys.argv[1], "Sonniss.com-GDC2026*.zip")))
    if not zips: raise SystemExit("No Sonniss.com-GDC2026*.zip files in " + sys.argv[1])
    os.makedirs(OUT, exist_ok=True)
    with ThreadPoolExecutor(5) as p: raw = dict(p.map(lambda k: load(zips, k), SRC))

    gap, at, sheet, table = np.zeros(int(0.12 * SR)), 0.12, [np.zeros(int(0.12 * SR))], {}
    def add(name, x):
        nonlocal at
        table[name] = [round(at, 4), round(len(x) / SR, 4)]
        sheet.extend([x, gap]); at += (len(x) + len(gap)) / SR
    for name, spec in SOUNDS.items(): add(name, mix(raw, spec))

    # Rope under strain: five separate creaks end to end, looped while the string is being pulled.
    bits = []
    for a, b in [(0.83, 1.02), (2.09, 2.22), (2.34, 2.52), (2.74, 2.90), (3.09, 3.23)]:
        s = cut(raw["creak"][int(a * SR):int(b * SR)], 250, 6000); w = np.hanning(len(s)) ** 0.5
        bits.append(peak_to(s * w, -13))
    add("strain", np.concatenate(bits))
    mp3(np.concatenate(sheet), "sfx.mp3", "112k")

    clock = cut(raw["clock"], 200, 7000)
    rain = cut(raw["rain"], 90, 1800)
    n = int(17.6 * SR)
    rooms = {
        "wind": loop(cut(raw["wind"][int(0.5 * SR):], 70, 2600), 16, -25),
        "cabin": loop(np.tile(cut(raw["gust"], 60, 520), 3), 12, -27),
        "club": loop(cut(raw["club"][int(15 * SR):], 90, 520), 16, -25),   # the band's crowd, through a wall
        "study": loop(peak_to(rain[:n], -9) + peak_to(clock[:n], -10), 16, -27),
    }
    for k, x in rooms.items(): mp3(x, "amb-" + k + ".mp3", "64k")

    with io.open(os.path.join(ROOT, "js", "sfx-map.js"), "w", encoding="utf-8", newline="\n") as f:
        f.write("/* Made by tools/build-sfx.py: where each sound sits in assets/audio/snap/sfx.mp3, [start, length] in seconds. */\n")
        f.write("window.LH_SFX_MAP = " + json.dumps(table) + ";\n")
    print(len(table), "sounds,", round(at, 1), "s")


main()
