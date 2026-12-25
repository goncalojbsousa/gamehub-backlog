#!/usr/bin/env python3
"""Nhạc nền và tiếng động cho phim Chip, tự tổng hợp hoàn toàn bằng numpy (không bản ghi nào).

    python3 tools/brand/chip-film/audio.py <cues.json> <out.wav> [mix|music] [voice.wav]   (music: chỉ nhạc nền; voice.wav: rãnh giọng của voice.py, nhạc tự hạ khi có giọng)

cues.json do render.cjs ghi (core.cues): { duration, bpm, segs: [{id, start, dur, music}], sfx: [{t, type}],
voice: [{t, dur, n, who}] }.

Nhạc: Đô trưởng, vòng I–V–vi–IV (C–G–Am–F), marimba, bass mềm, pad ấm, lắc (shaker), trống nhẹ.
Theo cảnh: intro (nhẹ), mặc định (đủ bè), lift (dồn lên cao trào), space (chỉ pad và glockenspiel: trong
chân không không có tiếng động), calm (lắng), night (dế, rất nhẹ), end (hợp âm kết).
Tiếng Chip: không có lời đọc; chỉ chuỗi nốt "líu lo" nhỏ theo nhịp chữ khi Chip nói (phụ đề mang lời).
Mượn các hàm tổng hợp của tools/film/audio.py (phim 08), cùng cách làm.
"""
import importlib.util
import json
import os
import sys
import wave

import numpy as np

sys.dont_write_bytecode = True  # không để lại __pycache__ trong tools/film
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('film08audio', os.path.join(HERE, '..', '..', 'film', 'audio.py'))
A = importlib.util.module_from_spec(spec)
spec.loader.exec_module(A)
SR, hz, env, bell, pad, noise, lowpass, add = A.SR, A.hz, A.env, A.bell, A.pad, A.noise, A.lowpass, A.add
rng = np.random.default_rng(19)

PROG = [[48, 52, 55, 60], [43, 47, 50, 55], [45, 48, 52, 57], [41, 45, 48, 53]]  # C G Am F
SCALE = [0, 2, 4, 7, 9]  # ngũ cung Đô
# Giai điệu 2 ô nhịp (16 nửa phách), bậc ngũ cung trên Đô 72; None = nghỉ
MOTIFS = [
    [0, None, 2, 4, None, 4, 2, None, 0, 2, 4, 7, None, 4, None, None],
    [7, None, 4, 7, 9, None, 7, 4, 2, None, 4, None, 2, 0, None, None],
    [4, 4, None, 2, 4, 7, None, 9, 7, None, 4, 2, 0, None, None, None],
    [9, None, 7, None, 4, 7, 4, 2, 0, None, 2, 4, 2, None, None, None],
]


def marimba(f, dur=0.6, vel=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 7) + 0.35 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 22) + 0.12 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 60)
    a = int(0.002 * SR)
    s[:a] *= np.linspace(0, 1, a)
    return s * vel * 0.5


def bass(f, dur, vel=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)
    return s * env(n, 0.01, 0.5) * np.minimum(1, (dur - t) / 0.05).clip(0) * vel * 0.45


def kick():
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    f = 110 * np.exp(-t * 30) + 45
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14) * 0.8


def shaker():
    n = int(0.08 * SR)
    t = np.arange(n) / SR
    x = noise(n) - lowpass(noise(n), 4)
    return x * np.exp(-t * 60) * 0.12


def snare_roll(dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = (noise(n) - lowpass(noise(n), 6)) * (0.5 + 0.5 * np.sin(2 * np.pi * 14 * t) ** 2)
    return x * (t / dur) ** 1.5 * 0.35


# ---------- tiếng động thêm cho phim Chip ----------
def sfx_birds():
    out = np.zeros(int(1.4 * SR))
    for k in range(5):
        n = int(0.09 * SR)
        t = np.arange(n) / SR
        f0 = 2600 + 500 * rng.random()
        f = f0 + 900 * np.sin(np.pi * t / t[-1])
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / t[-1]) * 0.18
        i = int((k * 0.16 + (0.5 if k > 2 else 0)) * SR)
        out[i:i + n] += s[: len(out) - i]
    return out


def sfx_boing():
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    f = 180 + 260 * t / t[-1] + 30 * np.sin(2 * np.pi * 18 * t) * np.exp(-t * 5)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7) * 0.55


def sfx_beep():
    out = np.zeros(int(0.35 * SR))
    for k in range(2):
        n = int(0.07 * SR)
        t = np.arange(n) / SR
        s = np.sin(2 * np.pi * 1320 * t) * np.sin(np.pi * t / t[-1]) * 0.35
        i = int(k * 0.12 * SR)
        out[i:i + n] += s
    return out


def sfx_tada():
    out = np.zeros(int(2.4 * SR))
    for k, m in enumerate([60, 64, 67, 72]):
        f = hz(m)
        n = int(2.0 * SR)
        t = np.arange(n) / SR
        s = sum(np.sin(2 * np.pi * f * h * t) * (0.5 / h) for h in range(1, 6)) * env(n, 0.02, 0.9) * 0.28
        i = int(k * 0.07 * SR)
        out[i:i + n] += s[: len(out) - i]
    return out


def sfx_rumble(dur=1.8):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = lowpass(lowpass(noise(n), 40), 40)
    x /= np.abs(x).max() + 1e-9
    return x * np.minimum(1, t / 0.25) * np.minimum(1, (dur - t) / 0.6) * 0.75


def sfx_crickets(dur=5.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    chirp = (np.sin(2 * np.pi * 30 * t) > 0.6) * (np.sin(2 * np.pi * 0.9 * t) > 0.2)
    return np.sin(2 * np.pi * 4300 * t) * chirp * np.minimum(1, t / 0.5) * np.minimum(1, (dur - t) / 0.5) * 0.06


def sfx_rain(dur=4.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = (noise(n) - lowpass(noise(n), 3)) * 0.08
    drops = np.zeros(n)
    for _ in range(int(dur * 14)):
        i = int(rng.random() * (n - 800))
        drops[i:i + 800] += np.sin(2 * np.pi * (2000 + 1500 * rng.random()) * np.arange(800) / SR) * np.exp(-np.arange(800) / SR * 90) * 0.08
    return (x + drops) * np.minimum(1, t / 0.6) * np.minimum(1, (dur - t) / 0.6)


def sfx_yawn():
    n = int(1.0 * SR)
    t = np.arange(n) / SR
    f = 420 - 180 * t + 30 * np.sin(2 * np.pi * 5 * t)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t) * 0.12


def babble(n_syl, dur, seed):
    """Tiếng "líu lo" của Chip: mỗi chữ một nốt ngắn có formant, cao độ trong ngũ cung."""
    r = np.random.default_rng(seed)
    out = np.zeros(int((dur + 0.3) * SR))
    per = dur / max(1, n_syl)
    for k in range(n_syl):
        m = 79 + SCALE[r.integers(0, 5)] + (12 if r.random() < 0.15 else 0)
        f = hz(m)
        n = int(min(0.12, per * 0.8) * SR)
        t = np.arange(n) / SR
        s = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2 * t) + 0.25 * np.sin(2 * np.pi * f * 3 * t)) * np.sin(np.pi * t / t[-1]) ** 1.5
        i = int(k * per * SR)
        out[i:i + n] += s[: len(out) - i] * 0.07
    return out


def section(segs, t):
    for s in segs:
        if s['start'] <= t < s['start'] + s['dur']:
            return s
    return segs[-1]


def build(cues, out, voice_path=None):
    dur = cues['duration'] + 0.6
    n = int(dur * SR)
    music = np.zeros((n, 2))
    fx = np.zeros((n, 2))
    beat = 60 / cues.get('bpm', 112)
    segs = cues['segs']
    end_t = cues['duration']
    nbeats = int(end_t / beat) + 1
    for b in range(nbeats):
        t = b * beat
        sec = section(segs, t)
        m = sec.get('music', {})
        bar = b // 4
        chord = PROG[bar % 4]
        mood = 'space' if m.get('space') else 'calm' if m.get('calm') else 'night' if m.get('night') else 'intro' if m.get('intro') else 'lift' if m.get('lift') else 'end' if m.get('end') else 'full'
        if mood == 'end' and t > sec['start'] + 0.2:
            continue  # hợp âm kết đặt riêng
        lv = {'intro': 0.7, 'full': 1.0, 'lift': 1.1, 'space': 0.6, 'calm': 0.6, 'night': 0.35, 'end': 0.8}[mood]
        if b % 4 == 0:
            add(music, t, pad([c + 12 for c in chord], beat * 4 + 0.6, 1.0 if mood in ('space', 'calm') else 0.7), 1.0)
        if mood in ('full', 'lift', 'intro'):
            add(music, t, bass(hz(chord[0] - 12), beat * 0.9), 0.9 * lv)
            if b % 2 == 1:
                add(music, t + beat * 0.5, bass(hz(chord[0] - 12 + 7), beat * 0.4), 0.5 * lv)
        if mood in ('full', 'lift'):
            if b % 2 == 0:
                add(music, t, kick(), 0.5 * lv)
            add(music, t + beat * 0.5, shaker(), 0.45 * lv, pan=0.3)
            add(music, t, shaker(), 0.25 * lv, pan=-0.3)
        motif = MOTIFS[(bar // 2) % 4]
        for h in range(2):
            idx = (b % 8) * 2 + h
            st = motif[idx]
            if st is None:
                continue
            tt = t + h * beat / 2
            f = hz(72 + st)
            if mood in ('space', 'calm', 'night'):
                if h == 0 and b % 2 == 0:
                    add(music, tt, bell(f, 2.0, 0.18 * lv), 1.0, pan=0.2)
            else:
                add(music, tt, marimba(f, 0.7, 0.55 * lv), 1.0, pan=-0.15)
                if mood == 'lift':
                    add(music, tt, marimba(f * 2, 0.5, 0.2), 1.0, pan=0.25)
    for s in segs:
        m = s.get('music', {})
        if m.get('lift'):
            add(music, s['start'] + 0.2, snare_roll(1.2), 1.0)
        if m.get('end'):
            for k, mm in enumerate([48, 55, 60, 64, 67, 72]):
                add(music, s['start'] + 0.15 + k * 0.03, marimba(hz(mm), 2.2, 0.5), 1.0)
            add(music, s['start'] + 0.15, pad([60, 64, 67, 72], s['dur'] + 0.4, 1.0), 1.0)
        if m.get('night'):
            add(fx, s['start'], sfx_crickets(s['dur']), 1.0, pan=0.2)
        if m.get('rain'):
            add(fx, s['start'], sfx_rain(s['dur']), 1.0)
        if m.get('wind'):
            add(fx, s['start'], A.sfx_wind(s['dur'], 1.0), 0.25)

    for c in cues['sfx']:
        t, ty = c['t'], c['type']
        if ty == 'pop':
            add(fx, t, A.sfx_pop(), 0.7)
        elif ty == 'ting':
            add(fx, t, A.sfx_ting(c.get('p', 0)), 0.6, pan=0.2)
        elif ty == 'whoosh':
            add(fx, t - 0.2, A.sfx_whoosh(0.7), 0.5)
        elif ty == 'sparkle':
            add(fx, t, A.sfx_sparkle(), 0.6, pan=-0.2)
        elif ty == 'chime':
            add(fx, t, A.sfx_chime(), 0.5)
        elif ty == 'tick':
            add(fx, t, A.sfx_tick(), 1.2)
            add(fx, t, marimba(hz(84), 0.3, 0.4), 1.0)
        elif ty == 'giggle':
            add(fx, t, A.sfx_giggle(), 0.6)
        elif ty == 'birds':
            add(fx, t, sfx_birds(), 0.8, pan=0.4)
        elif ty == 'boing':
            add(fx, t, sfx_boing(), 0.45)
        elif ty == 'beep':
            add(fx, t, sfx_beep(), 0.6)
        elif ty == 'tada':
            add(fx, t, sfx_tada(), 0.7)
        elif ty == 'rumble':
            add(fx, t, sfx_rumble(c.get('dur', 1.8)), 0.8)
        elif ty == 'yawn':
            add(fx, t, sfx_yawn(), 1.0)
        elif ty == 'clap':
            add(fx, t, A.sfx_clap(), 0.6)
    for k, v in enumerate(cues.get('voice', [])):
        if v['who'] == 'chip' and not voice_path:
            add(fx, v['t'], babble(v['n'], v['dur'], 100 + k), 1.0, pan=-0.05)

    if MODE == 'music':
        fx[:] = 0  # bản nhạc nền riêng để nghe duyệt
    vo = None
    if voice_path:
        import wave as _w
        with _w.open(voice_path) as w:
            vr = w.getframerate()
            vv = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).reshape(-1, w.getnchannels()).astype(np.float64) / 32767
        if vr != SR:
            idx = (np.arange(int(len(vv) * SR / vr)) * vr / SR).astype(int)
            vv = vv[np.minimum(idx, len(vv) - 1)]
        vo = np.zeros((n, 2))
        m = min(n, len(vv))
        vo[:m] = vv[:m, :2] if vv.shape[1] > 1 else np.repeat(vv[:m], 2, 1)
        # hạ nhạc và tiếng động khi có giọng (ducking mượt 0,25 s)
        env = lowpass(np.abs(vo[:, 0]), int(0.25 * SR))
        duck = 1 - 0.6 * np.clip(env / 0.05, 0, 1)
        music *= duck[:, None]
        fx *= (1 - 0.35 * np.clip(env / 0.05, 0, 1))[:, None]
    mix = music * 0.75 + fx
    # vang nhẹ
    ir_n = int(1.4 * SR)
    ir = noise(ir_n) * np.exp(-np.arange(ir_n) / SR * 4.0) * 0.01
    ir[0] = 1.0
    L = n + ir_n
    nfft = 1 << (L - 1).bit_length()
    IR = np.fft.rfft(ir, nfft)
    wet = np.stack([np.fft.irfft(np.fft.rfft(mix[:, ch], nfft) * IR, nfft)[:n] for ch in range(2)], 1)
    # mở và tắt dần
    fade = np.ones(n)
    fo = int(0.5 * SR)
    fade[-fo:] = np.linspace(1, 0, fo)
    wet *= fade[:, None]
    if vo is not None:
        wet = wet / max(1e-9, np.abs(wet).max()) * 0.55 + vo * 0.95
    wet /= max(1e-9, np.abs(wet).max()) / 0.89
    pcm = (wet * 32767).astype(np.int16)
    with wave.open(out, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print('audio', out, f'{dur:.1f}s')


if __name__ == '__main__':
    MODE = sys.argv[3] if len(sys.argv) > 3 else 'mix'
    with open(sys.argv[1]) as f:
        build(json.load(f), sys.argv[2], sys.argv[4] if len(sys.argv) > 4 else None)
