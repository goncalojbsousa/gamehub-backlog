"""Giọng đọc của Chip Tìm Đồ Bằng Tiếng Anh (docs/nghiep-vu/111b-nguon-tim-do-tieng-anh.md).

Giọng en_GB-cori-medium của Piper, CC BY 4.0 (Hi-Fi Multi-Speaker English TTS Dataset, NVIDIA; người đọc Cori Samuel).
piper-tts (GPL-3.0) chỉ là công cụ chạy trên máy làm game, không nằm trong game.

  pip install piper-tts; cần ffmpeg và node
  python tools/games/english-hunt-voice.py <en_GB-cori-medium.onnx>

Mỗi tranh hai tệp MP3 (từ; cụm từ và câu), các câu nối nhau, cách nhau 0,3 giây. voice.js ghi chỗ bắt đầu và độ dài.
"""
import json, pathlib, subprocess, sys
import numpy as np
from piper_tts import PiperVoice, SynthesisConfig

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / 'public/g/english-hunt'
voice = PiperVoice.load(sys.argv[1])
data = json.loads(subprocess.check_output(['node', '-e', f"const D=require({json.dumps(str(OUT / 'scenes.js'))});console.log(JSON.stringify(D.SCENES.map(s=>[s.id,s.words.map(w=>D.WORDS[w][0]),[...s.phrases,...s.lines].map(p=>p[0])])))"]))
RATE = voice.config.sample_rate
# espeak-ng đọc sai vài từ (scissors thành /ˈsɪsəz/): đưa thẳng phiên âm đúng.
SPELL = {'scissors': '[[ sˈɪzəz ]]'}
GAP = np.zeros(int(RATE * 0.3), np.float32)


def say(text: str, slow: float) -> np.ndarray:
    text = SPELL.get(text, text)
    full = text if text[-1] == '.' else text + '.'
    full = full[0].upper() + full[1:]
    wave = np.concatenate([c.audio_float_array for c in voice.synthesize(full, SynthesisConfig(length_scale=slow, noise_scale=0.4, noise_w_scale=0.3))])
    loud = np.flatnonzero(np.abs(wave) > 0.012)
    wave = wave[max(0, loud[0] - int(RATE * 0.03)):loud[-1] + int(RATE * 0.09)]
    fade = int(RATE * 0.02)
    wave[-fade:] *= np.linspace(1, 0, fade)
    return wave / np.abs(wave).max() * 0.82


table = {}
for scene, words, lines in data:
    for kind, texts, slow in (('words', words, 1.2), ('lines', lines, 1.15)):
        parts, spots, at = [GAP], [], len(GAP)
        for t in texts:
            w = say(t, slow)
            spots.append([round(at / RATE, 3), round(len(w) / RATE, 3)])
            parts += [w, GAP]
            at += len(w) + len(GAP)
        raw = (np.concatenate(parts) * 32767).astype('<i2').tobytes()
        (OUT / 'voice').mkdir(exist_ok=True)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '40k', '-map_metadata', '-1', '-id3v2_version', '0', str(OUT / 'voice' / f'{scene}-{kind}.mp3')], input=raw, check=True)
        table.setdefault(scene, {})[kind] = spots
(OUT / 'voice.js').write_text("""/** Where each word and sentence starts and how long it lasts, in seconds, in voice/<picture>-words.mp3 and -lines.mp3. Written by tools/games/english-hunt-voice.py; do not edit.
 *  Voice: Piper en_GB-cori-medium, CC BY 4.0 (Hi-Fi Multi-Speaker English TTS Dataset, NVIDIA Corporation; read by Cori Samuel). See docs/nghiep-vu/111b-nguon-tim-do-tieng-anh.md */
(function (root) { 'use strict'; var v = """ + json.dumps(table, separators=(',', ':')) + """; if (typeof module !== 'undefined' && module.exports) module.exports = v; else root.HuntVoice = v; })(this);
""")
print({s: {k: len(v) for k, v in t.items()} for s, t in table.items()})
