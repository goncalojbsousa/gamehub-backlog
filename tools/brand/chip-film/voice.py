#!/usr/bin/env python3
"""Giọng đọc AI tạo NGAY TRÊN MÁY (không gọi dịch vụ ngoài) cho phim Chip.

    python3 tools/brand/chip-film/voice.py <cues.json> <lang vi|en> <out.wav> [voices.json]

Đọc danh sách câu (cues.speech của core.cjs), mỗi câu tổng hợp bằng bộ đọc ghi trong voices.json
(mặc định tools/brand/chip-film/voices.json), đặt đúng mốc thời gian, rồi ghi một rãnh giọng dài
bằng cả phim (48 kHz, stereo) và báo cáo <out>.json (câu nào phải đọc nhanh, câu nào tràn khung).

Bộ đọc:
  piper  : Piper (MIT), mô hình .onnx tải về .cache/voices/ (giấy phép từng giọng ghi ở voices.json)
  espeak : espeak-ng (GPL, phần mềm; tiếng ra là của mình), giọng máy, chỉ để thử đường ghép
Vai: "chip" nâng cao độ, "vo" giọng dẫn, "all" chồng ba giọng lệch cao độ và thời gian (đếm cùng nhau).
"""
import json
import os
import subprocess
import sys
import tempfile
import wave

import numpy as np

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
FFMPEG = os.environ.get('FFMPEG', '/usr/bin/ffmpeg')


def read_wav(path):
    """Đọc wav bất kỳ qua ffmpeg → mono float32 48 kHz."""
    raw = subprocess.check_output([FFMPEG, '-loglevel', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'])
    return np.frombuffer(raw, dtype=np.float32).copy()


def fx(x, pitch=1.0, tempo=1.0):
    """Đổi cao độ (giữ tốc độ) và tốc độ đọc bằng ffmpeg."""
    if abs(pitch - 1) < 1e-3 and abs(tempo - 1) < 1e-3:
        return x
    with tempfile.TemporaryDirectory() as d:
        a, b = os.path.join(d, 'a.wav'), os.path.join(d, 'b.wav')
        write_mono(a, x)
        chain = []
        if abs(pitch - 1) > 1e-3:
            chain += [f'asetrate={int(SR * pitch)}', f'aresample={SR}', f'atempo={1 / pitch:.5f}']
        t = tempo
        while t > 2.0:
            chain.append('atempo=2.0'); t /= 2.0
        if abs(t - 1) > 1e-3:
            chain.append(f'atempo={t:.5f}')
        subprocess.check_call([FFMPEG, '-loglevel', 'error', '-y', '-i', a, '-af', ','.join(chain), b])
        return read_wav(b)


def write_mono(path, x):
    pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())


def synth(text, cfg):
    """Một câu → mono float32."""
    with tempfile.TemporaryDirectory() as d:
        out = os.path.join(d, 'o.wav')
        if cfg['engine'] == 'piper':
            model = os.path.join(HERE, '.cache', 'voices', cfg['model'])
            if not os.path.exists(model):
                raise SystemExit(f'Thiếu mô hình giọng {model}: xem voices.json để tải')
            piper = cfg.get('bin') or os.environ.get('PIPER', 'piper')
            args = [piper, '--model', model, '--output_file', out]
            if 'speaker' in cfg:
                args += ['--speaker', str(cfg['speaker'])]
            if 'length' in cfg:
                args += ['--length_scale', str(cfg['length'])]
            subprocess.run(args, input=text.encode('utf-8'), check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        else:
            subprocess.check_call(['espeak-ng', '-v', cfg.get('voice', 'vi'), '-s', str(cfg.get('rate', 150)), '-w', out, text])
        x = read_wav(out)
    # cắt lặng hai đầu
    nz = np.where(np.abs(x) > 0.01)[0]
    if len(nz):
        x = x[max(0, nz[0] - int(0.02 * SR)): nz[-1] + int(0.05 * SR)]
    return x / max(1e-6, np.abs(x).max()) * 0.8


def main():
    cues_path, lang, out = sys.argv[1], sys.argv[2], sys.argv[3]
    vpath = sys.argv[4] if len(sys.argv) > 4 else os.path.join(HERE, 'voices.json')
    cues = json.load(open(cues_path))
    voices = json.load(open(vpath))[lang]
    n = int((cues['duration'] + 0.6) * SR)
    track = np.zeros(n, dtype=np.float32)
    report = []
    say = json.load(open(vpath)).get('say', {}).get(lang, [])
    for s in cues['speech']:
        text = s[lang]
        for a, b in say:
            text = text.replace(a, b)
        role = s['who']
        cfg = voices[role]
        slot = s['t1'] - s['t0']
        if role == 'all':
            base = synth(text, voices['vo'])
            parts = [fx(base, p) for p in cfg.get('pitches', [0.92, 1.08, 1.25])]
            L = max(len(p) for p in parts)
            x = np.zeros(L + int(0.06 * SR), dtype=np.float32)
            for k, p in enumerate(parts):
                o = int(k * 0.02 * SR)
                x[o:o + len(p)] += p / len(parts) * 1.4
        else:
            x = fx(synth(text, cfg), cfg.get('pitch', 1.0))
        dur = len(x) / SR
        tempo = 1.0
        if dur > slot:
            tempo = min(cfg.get('max_tempo', 1.2), dur / slot)
            x = fx(x, 1.0, tempo)
            dur = len(x) / SR
        i = int(s['t0'] * SR)
        j = min(n, i + len(x))
        track[i:j] += x[: j - i] * cfg.get('gain', 1.0)
        report.append({'t0': s['t0'], 'slot': round(slot, 2), 'dur': round(dur, 2), 'tempo': round(tempo, 3), 'over': round(max(0, dur - slot), 2), 'who': role, 'text': text})
    stereo = np.stack([track, track], 1)
    pcm = (np.clip(stereo, -1, 1) * 32767).astype(np.int16)
    with wave.open(out, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    json.dump(report, open(out + '.json', 'w'), ensure_ascii=False, indent=1)
    over = [r for r in report if r['over'] > 0.05]
    print(f'voice {lang}: {len(report)} câu, {len(over)} câu tràn khung', out)
    for r in over:
        print(f"  tràn {r['over']}s ({r['who']}): {r['text']}")


if __name__ == '__main__':
    main()
