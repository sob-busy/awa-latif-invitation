# -*- coding: utf-8 -*-
"""Construit la musique (synthèse locale) et le mix final voix + musique."""
import json, os, subprocess
import numpy as np
import soundfile as sf

BASE = r"F:\seri\invite mar"
AUD = os.path.join(BASE, "promo", "assets", "audio")
SR = 44100

# ------------------------------------------------------------------ timings
VO_D = json.load(open(os.path.join(AUD, "durations.json"), encoding="utf-8"))

SCENES = [
    ("s1", "vo_01", 5.10),
    ("s2", "vo_02", 9.25),
    ("s3", "vo_03", 8.85),
    ("s4", "vo_04", 13.46),
    ("s5", "vo_05", 8.90),
    ("s6", "vo_06", 9.60),
    ("s7", "vo_07", 10.24),
    ("s8", "vo_08", 15.05),
    ("s9", "vo_09", 15.94),
]
LEAD = 0.55
timings, t = [], 0.0
for sid, vo, dur in SCENES:
    timings.append({"id": sid, "start": round(t, 2), "dur": dur,
                    "vo": vo, "voStart": round(t + LEAD, 3)})
    t += dur
TOTAL = round(t, 2)
json.dump({"total": TOTAL, "lead": LEAD, "scenes": timings},
          open(os.path.join(BASE, "promo", "timings.json"), "w", encoding="utf-8"), indent=2)
print("TOTAL", TOTAL)

# ------------------------------------------------------------------ musique
N = int(SR * (TOTAL + 2.0))
rng = np.random.default_rng(7)
L = np.zeros(N)
R = np.zeros(N)

def add(sig, start, pan=0.0, gain=1.0):
    i = int(start * SR)
    n = min(len(sig), N - i)
    if n <= 0:
        return
    gl = gain * np.sqrt(0.5 * (1 - pan))
    gr = gain * np.sqrt(0.5 * (1 + pan))
    L[i:i + n] += sig[:n] * gl
    R[i:i + n] += sig[:n] * gr

def piano(freq, dur, amp, decay=2.0):
    n = int(SR * dur)
    tt = np.arange(n) / SR
    env = np.exp(-tt * decay) * np.minimum(1.0, tt / 0.008)
    s = (1.00 * np.sin(2 * np.pi * freq * tt) +
         0.42 * np.sin(2 * np.pi * freq * 2.001 * tt) * np.exp(-tt * 1.1) +
         0.18 * np.sin(2 * np.pi * freq * 3.004 * tt) * np.exp(-tt * 1.9) +
         0.07 * np.sin(2 * np.pi * freq * 4.01 * tt) * np.exp(-tt * 3.2))
    return s * env * amp

CHORDS = [
    [110.00, 164.81, 220.00, 261.63, 329.63, 493.88],  # Am9
    [87.31, 130.81, 174.61, 220.00, 261.63, 329.63],   # Fmaj7
    [130.81, 196.00, 261.63, 329.63, 392.00, 493.88],  # Cmaj7
    [98.00, 146.83, 196.00, 246.94, 293.66, 392.00],   # G
]
PATTERN = [0, 2, 3, 4, 3, 5, 4, 2]
BAR = 60.0 / 70 * 4          # 70 BPM
EIGHTH = BAR / 8

nbars = int(np.ceil(TOTAL / BAR)) + 1
for b in range(nbars):
    ch = CHORDS[b % 4]
    bt = b * BAR
    # arpège feutré
    for k, idx in enumerate(PATTERN):
        st = bt + k * EIGHTH + (0.012 * (k % 2))
        amp = 0.105 if k % 4 else 0.125
        pan = 0.28 if k % 2 == 0 else -0.28
        add(piano(ch[idx], 2.6, amp, 1.9), st, pan)
    # nappe
    n = int(SR * BAR * 1.25)
    tt = np.arange(n) / SR
    att = np.minimum(1, tt / 1.4) * np.minimum(1, (BAR * 1.25 - tt) / 1.2)
    pad = (np.sin(2 * np.pi * ch[2] * tt) + 0.5 * np.sin(2 * np.pi * ch[4] * tt)) * att * 0.018
    add(pad, bt, 0.0)
    # basse discrète
    add(piano(ch[0] / 2, 1.8, 0.075, 2.4), bt, 0.0)
    # scintillements
    if b % 2 == 1:
        add(piano(ch[5], 1.4, 0.035, 3.0), bt + BAR * 0.62, 0.5)

# réverbération (convolution FFT avec une réponse synthétique)
def reverb(x, sec=2.2, mix=0.34):
    n = int(SR * sec)
    tt = np.arange(n) / SR
    ir = rng.normal(0, 1, n) * np.exp(-tt / 0.55)
    ir[:60] = 0
    ir /= np.sqrt(np.sum(ir ** 2)) + 1e-9
    size = 1 << int(np.ceil(np.log2(len(x) + n)))
    wet = np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(ir, size), size)[:len(x)]
    return x * (1 - mix) + wet * mix

L = reverb(L)
R = reverb(R)
# léger élargissement
L, R = L + 0.12 * R, R + 0.12 * L
# fondu entrée / sortie
fade_in = int(SR * 1.6)
L[:fade_in] *= np.linspace(0, 1, fade_in) ** 1.5
R[:fade_in] *= np.linspace(0, 1, fade_in) ** 1.5
fade_out = int(SR * 4.0)
L[-fade_out:] *= np.linspace(1, 0, fade_out) ** 1.4
R[-fade_out:] *= np.linspace(1, 0, fade_out) ** 1.4
music = np.stack([L, R], axis=1)
music /= np.max(np.abs(music)) + 1e-9
music *= 0.72
sf.write(os.path.join(AUD, "music.wav"), music, SR)
print("music.wav", music.shape, round(len(music) / SR, 2), "s")

# ------------------------------------------------------------------ voix
N = int(SR * TOTAL)
vo = np.zeros((N, 2))
for sc in timings:
    src = os.path.join(AUD, sc["vo"] + ".wav")
    if not os.path.exists(src):
        subprocess.run(["ffmpeg", "-y", "-v", "quiet", "-i",
                        os.path.join(AUD, sc["vo"] + ".mp3"),
                        "-ar", str(SR), "-ac", "1", src], check=True)
    data, _ = sf.read(src, dtype="float64")
    if data.ndim > 1:
        data = data.mean(axis=1)
    i = int(sc["voStart"] * SR)
    n = min(len(data), N - i)
    vo[i:i + n, 0] += data[:n]
    vo[i:i + n, 1] += data[:n]
vo /= np.max(np.abs(vo)) + 1e-9
vo *= 0.92

# ------------------------------------------------------------------ ducking
env = np.abs(vo).max(axis=1)
win = int(SR * 0.08)
kernel = np.ones(win) / win
env = np.convolve(env, kernel, mode="same")
target = np.clip(env / 0.06, 0, 1)          # 0 = silence, 1 = voix forte
gain = 1.0 - 0.62 * target                  # la musique descend jusqu'à -8,4 dB
# lissage attaque/relâchement
sm = np.empty_like(gain)
a_att, a_rel = 0.00035, 0.00004
g = 1.0
for i in range(len(gain)):
    g += (gain[i] - g) * (a_att if gain[i] < g else a_rel)
    sm[i] = g
mus = music[:N] * sm[:, None]

mix = mus * 0.34 + vo
mix /= np.max(np.abs(mix)) + 1e-9
mix *= 0.89
sf.write(os.path.join(AUD, "mix.wav"), mix, SR)
print("mix.wav", mix.shape, round(len(mix) / SR, 2), "s")
