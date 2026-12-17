#!/usr/bin/env python3
"""Nhạc nền và tiếng động cho phim 08, tự tổng hợp bằng numpy (không dùng bản ghi của ai).

    python3 tools/film/audio.py <cues.json> <out.wav>

cues.json do render.mjs ghi: { duration, segs: [{id, start, dur}], sfx: [{t, type, ...}] }.
Nhạc: 96 BPM, Đô trưởng, vòng hợp âm C–G–Am–F; piano đơn giản, chuông nhỏ kiểu mùa đông, pad ấm.
Độ dày của nhạc theo cảnh (mục 5 của kịch bản): cảnh 2 yên tĩnh có gió đêm, cảnh 5 trầm và trang
trọng, cảnh 7 vui, cảnh 9–10 dâng lên ấm áp.
"""
import json
import sys
import wave

import numpy as np

SR = 44100
BPM = 96
BEAT = 60 / BPM
rng = np.random.default_rng(9)

# Mức của từng lớp theo cảnh: (pad, piano, chuông, bass, nhịp)
MOOD = {
    's01': (0.6, 0.5, 0.8, 0.4, 0.0),
    's02': (0.7, 0.25, 0.6, 0.2, 0.0),
    's03': (0.6, 0.7, 0.5, 0.5, 0.2),
    's04': (0.5, 0.8, 0.5, 0.7, 0.7),
    's05': (0.8, 0.45, 0.2, 0.5, 0.0),
    's06': (0.5, 0.8, 0.5, 0.7, 0.7),
    's07': (0.6, 0.9, 0.7, 0.7, 0.8),
    's08': (0.6, 0.8, 0.5, 0.6, 0.5),
    's09': (0.8, 0.8, 0.8, 0.6, 0.3),
    's10': (0.9, 0.9, 1.0, 0.7, 0.4),
}
PROG = {'major': [[48, 52, 55, 60], [43, 47, 50, 55], [45, 48, 52, 57], [41, 45, 48, 53]],  # C G Am F
        'solemn': [[45, 48, 52, 57], [41, 45, 48, 53], [48, 52, 55, 60], [43, 47, 50, 55]]}  # Am F C G
MELODY = [0, 2, 4, 7, 4, 2, 9, 7, 4, 2, 0, 2, 4, 4, 2, None]  # bậc ngũ cung trên nốt gốc, mỗi ô nửa phách
PENTA = {0: 0, 2: 2, 4: 4, 7: 7, 9: 9}


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def env(n, a=0.005, d=1.0):
    t = np.arange(n) / SR
    e = np.exp(-t / d)
    na = max(1, int(a * SR))
    e[:na] *= np.linspace(0, 1, na)
    return e


def piano(f, dur, vel=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * k * t) * (0.6 / k ** 1.6) for k in range(1, 6))
    return s * env(n, 0.004, 0.55 + 120 / f) * vel


def bell(f, dur, vel=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    parts = [(1, 1.0, 1.2), (2.76, 0.45, 0.5), (5.4, 0.25, 0.25), (8.93, 0.1, 0.12)]
    s = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / d) for r, a, d in parts)
    return s * env(n, 0.002, 10) * vel


def pad(notes, dur, vel=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for m in notes:
        for det in (-0.12, 0.12):
            f = hz(m + det)
            s += np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)
    a = np.minimum(1, t / 0.6) * np.minimum(1, (dur - t) / 0.6)
    return s * a * vel * 0.06


def noise(n):
    return rng.standard_normal(n)


def lowpass(x, width):
    """Lọc thông thấp đơn giản: trung bình trượt (hai lần)."""
    k = np.ones(width) / width
    return np.convolve(np.convolve(x, k, 'same'), k, 'same')


def add(buf, start, sig, gain=1.0, pan=0.0):
    i = int(start * SR)
    if i < 0:
        sig, i = sig[-i:], 0
    if i >= buf.shape[0] or len(sig) == 0:
        return
    j = min(buf.shape[0], i + len(sig))
    sig = sig[: j - i] * gain
    buf[i:j, 0] += sig * (1 - pan) * 0.5 * 2 ** 0.5
    buf[i:j, 1] += sig * (1 + pan) * 0.5 * 2 ** 0.5


# ---------- tiếng động ----------
def sfx_pop():
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    f = 700 * np.exp(-t * 18) + 220
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 30) * 0.9 + lowpass(noise(n), 6) * np.exp(-t * 120) * 0.2


def sfx_ting(pitch=0):
    return bell(hz(96 + [0, 2, 4, 7, 9, 12][pitch % 6]), 1.8, 0.5)


def sfx_whoosh(dur=0.7, level=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    e = np.sin(np.pi * t / dur) ** 2
    return lowpass(noise(n), 18) * e * 0.5 * level


def sfx_wind(dur, level=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    w = lowpass(noise(n), 60) * (0.6 + 0.4 * np.sin(2 * np.pi * t / 3.7) * np.sin(2 * np.pi * t / 5.3))
    w *= np.minimum(1, t / 1.0) * np.minimum(1, (dur - t) / 1.0)
    return w * 0.9 * level


def sfx_sparkle():
    out = np.zeros(int(1.6 * SR))
    for k, m in enumerate([91, 95, 98, 103, 100]):
        b = bell(hz(m), 1.2, 0.22)
        i = int(k * 0.07 * SR)
        out[i:i + len(b)] += b[: len(out) - i]
    return out


def sfx_chime(low=False):
    base = 72 if low else 84
    out = np.zeros(int(2.6 * SR))
    for k, m in enumerate([0, 4, 7, 12] if not low else [0, 7]):
        b = bell(hz(base + m), 2.0, 0.35)
        i = int(k * 0.12 * SR)
        out[i:i + len(b)] += b[: len(out) - i]
    return out


def sfx_tick():
    n = int(0.03 * SR)
    return lowpass(noise(n), 3) * np.exp(-np.arange(n) / SR * 200) * 0.35


def sfx_clap():
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    return (noise(n) - lowpass(noise(n), 8)) * np.exp(-t * 45) * 0.7


def sfx_giggle():
    # Không tổng hợp được tiếng cười thật: dùng chuỗi nốt nảy vui thay cho tiếng cười.
    out = np.zeros(int(1.2 * SR))
    for k, m in enumerate([84, 88, 86, 91, 89, 93]):
        p = piano(hz(m), 0.4, 0.25)
        i = int(k * 0.09 * SR)
        out[i:i + len(p)] += p[: len(out) - i]
    return out


def build(cues, out):
    dur = cues['duration'] + 0.5
    n = int(dur * SR)
    music = np.zeros((n, 2))
    fx = np.zeros((n, 2))
    segs = cues['segs']

    def mood_at(t):
        for s in segs:
            if s['start'] <= t < s['start'] + s['dur']:
                return s['id'], MOOD[s['id']]
        return segs[-1]['id'], MOOD[segs[-1]['id']]

    bar = 4 * BEAT
    nbars = int(np.ceil(cues['duration'] / bar))
    for b in range(nbars):
        t0 = b * bar
        sid, (pv, pi, be, ba, dr) = mood_at(t0 + 0.01)
        prog = PROG['solemn' if sid == 's05' else 'major']
        chord = prog[b % 4]
        add(music, t0, pad([m + 12 for m in chord[1:]], bar + 0.6, pv), 1.0)
        # bass
        for k in range(2):
            add(music, t0 + k * 2 * BEAT, piano(hz(chord[0] - 12), 2 * BEAT, 0.9), ba * 0.5)
        # piano: hợp âm rải
        for k in range(8):
            m = chord[[0, 1, 2, 3, 2, 1, 2, 3][k]] + 12
            add(music, t0 + k * BEAT / 2, piano(hz(m), 1.2, 0.5), pi * 0.35, pan=-0.3)
        # giai điệu (từ cảnh 3)
        if pi >= 0.5 and sid != 's05':
            root = chord[0] + 24
            for k in range(8):
                deg = MELODY[(b % 2) * 8 + k]
                if deg is None or (k % 2 and pi < 0.75):
                    continue
                add(music, t0 + k * BEAT / 2, piano(hz(root + PENTA[deg]), 0.9, 0.55), pi * 0.3, pan=0.25)
        # chuông
        if be > 0:
            for k in (0, 2):
                add(music, t0 + k * BEAT, bell(hz(chord[[2, 3][k // 2]] + 36), 1.6, 0.25), be * 0.35, pan=0.4)
        # nhịp nhẹ: trống trầm mềm + shaker
        if dr > 0:
            for k in range(4):
                tk = t0 + k * BEAT
                kn = int(0.25 * SR)
                tt = np.arange(kn) / SR
                kick = np.sin(2 * np.pi * np.cumsum(55 + 90 * np.exp(-tt * 30)) / SR) * np.exp(-tt * 14)
                if k % 2 == 0:
                    add(music, tk, kick, dr * 0.45)
                sh = int(0.06 * SR)
                add(music, tk + BEAT / 2, (noise(sh) - lowpass(noise(sh), 4)) * np.exp(-np.arange(sh) / SR * 60), dr * 0.08, pan=0.5)

    # Hợp âm kết, và tắt dần cuối phim.
    end = cues['duration']
    add(music, max(0, end - 2.4), pad([60, 64, 67, 72], 2.9, 1.2), 1.0)
    add(music, max(0, end - 2.4), bell(hz(84), 2.8, 0.4), 0.6)
    tt = np.arange(n) / SR
    music *= np.clip((end + 0.3 - tt) / 1.6, 0, 1)[:, None]
    music *= np.clip(tt / 0.4, 0, 1)[:, None]

    for c in cues['sfx']:
        ty, t = c['type'], c['t']
        if ty == 'pop':
            add(fx, t, sfx_pop(), 0.55)
        elif ty == 'ting':
            add(fx, t, sfx_ting(c.get('pitch', 0)), 0.75, pan=0.2)
        elif ty == 'whoosh':
            add(fx, t - 0.25, sfx_whoosh(), 0.35)
        elif ty == 'swipe':
            add(fx, t, sfx_whoosh(0.4), 0.25)
        elif ty == 'wind':
            add(fx, t, sfx_wind(c.get('dur', 5), c.get('level', 1.0)), 0.2)
        elif ty == 'sparkle':
            add(fx, t, sfx_sparkle(), 0.6, pan=-0.2)
        elif ty == 'chime':
            add(fx, t, sfx_chime(), 0.55)
        elif ty == 'chime-low':
            add(fx, t, sfx_chime(True), 0.7)
        elif ty == 'tick':
            add(fx, t, sfx_tick(), 0.5)
        elif ty == 'clap':
            add(fx, t, sfx_clap(), 0.8)
        elif ty == 'giggle':
            add(fx, t, sfx_giggle(), 0.6)

    # Vang nhẹ: tích chập với xung giảm dần (FFT).
    ir_n = int(1.8 * SR)
    ir = noise(ir_n) * np.exp(-np.arange(ir_n) / SR * 3.2) * 0.012
    ir[0] = 1.0
    mix = music * 0.9 + fx
    L = n + ir_n
    nfft = 1 << (L - 1).bit_length()
    IR = np.fft.rfft(ir, nfft)
    wet = np.stack([np.fft.irfft(np.fft.rfft(mix[:, ch], nfft) * IR, nfft)[:n] for ch in range(2)], 1)
    wet /= max(1e-9, np.abs(wet).max()) / 0.89
    pcm = (wet * 32767).astype(np.int16)
    with wave.open(out, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


if __name__ == '__main__':
    with open(sys.argv[1]) as f:
        build(json.load(f), sys.argv[2])
