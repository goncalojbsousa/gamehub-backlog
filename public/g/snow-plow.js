/*
 * Xe ủi tuyết (Game9K). Mã 3D lấy từ game "Cozy Plow" của chủ dự án
 * (github.com/xuankhanh1612/3D-Cozy-Snow-Plow-Game, commit cc7ec14), giữ gần như
 * nguyên văn; Game9K gỡ phần nhiều người chơi, dịch chữ sang tiếng Việt, thêm
 * lượt 3 phút, điểm, báo G9K và tự hạ chất lượng.
 * Xem docs/nghiep-vu/18-game-xe-ui-tuyet.md.
 */
(function () {
    'use strict';
    const canWebGl = (() => {
      try {
        const c = document.createElement('canvas');
        return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
      } catch (_e) {
        return false;
      }
    })();
    if (!canWebGl || typeof THREE === 'undefined') {
      const note = document.getElementById('gl-note');
      if (note) note.hidden = false;
      const overlay = document.getElementById('char-select-overlay');
      if (overlay) overlay.classList.add('hidden');
      return;
    }
    function escapeHtml(str) {
      return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }
    /********************************************************************
     * DOMAIN 1: COZY GENERATIVE AMBIENT MUSIC & SOUND ENGINE (AGENT 11)
     ********************************************************************/
    /********************************************************************
     * DOMAIN 1 (AGENT 11): COZY AMBIENT WINTER MUSIC & SOUND ENGINE
     * Procedural Felt-Piano, Celesta, Warm Pad & Tactile Snow SFX
     ********************************************************************/
    class YukiAudioEngine {
      constructor() {
        this.ctx = null;
        this._enabled = true;
        this.musicEnabled = true;

        // Master & Sub-Buses
        this.masterGain = null;
        this.masterBus = null;
        this.musicBus = null;
        this.sfxBus = null;
        this.reverbSend = null;

        // Continuous Snow-Plow ASMR Whoosh Nodes
        this.noiseNode = null;
        this.noiseGain = null;
        this.noiseFilter = null;
        this.noiseWarmthFilter = null;
        this.crunchNoiseBuffer = null;
        this.feltTransientBuffer = null;

        // SFX Cooldown & Combo State
        this.comboIndex = 0;
        this.lastChimeTime = 0;
        this.lastTelegraphTime = 0;
        this.lastSlamTime = 0;

        // Harmonically unified F-Major / D-Aeolian Major-9th & Pentatonic Scale
        // Matches the Fmaj9 -> Em7 -> Dm9 -> Cmaj9 -> Bbmaj7 -> Am7 -> Gm9 -> C13sus4 progression
        this.pentatonic = [
          523.25, // C5
          587.33, // D5
          659.25, // E5
          698.46, // F5
          783.99, // G5
          880.00, // A5
          1046.50, // C6
          1174.66, // D6
          1318.51  // E6
        ];

        // 8-Chord Cozy Winter Progression (Fmaj9 -> Em7 -> Dm9 -> Cmaj9 -> Bbmaj7 -> Am7 -> Gm9 -> C13sus4)
        this.chordProgression = [
          {
            name: 'Fmaj9',
            bass: 87.31, // F2
            pad: [174.61, 220.00, 261.63, 329.63, 392.00], // F3, A3, C4, E4, G4
            arp: [349.23, 440.00, 523.25, 659.25, 783.99, 880.00, 1046.50] // F4, A4, C5, E5, G5, A5, C6
          },
          {
            name: 'Em7',
            bass: 82.41, // E2
            pad: [164.81, 246.94, 293.66, 392.00, 493.88], // E3, B3, D4, G4, B4
            arp: [329.63, 392.00, 493.88, 587.33, 659.25, 783.99, 987.77] // E4, G4, B4, D5, E5, G5, B5
          },
          {
            name: 'Dm9',
            bass: 73.42, // D2
            pad: [146.83, 220.00, 261.63, 329.63, 349.23], // D3, A3, C4, E4, F4
            arp: [293.66, 349.23, 440.00, 523.25, 659.25, 698.46, 880.00] // D4, F4, A4, C5, E5, F5, A5
          },
          {
            name: 'Cmaj9',
            bass: 65.41, // C2
            pad: [130.81, 196.00, 246.94, 293.66, 329.63], // C3, G3, B3, D4, E4
            arp: [261.63, 329.63, 392.00, 493.88, 587.33, 659.25, 783.99] // C4, E4, G4, B4, D5, E5, G5
          },
          {
            name: 'Bbmaj7',
            bass: 116.54, // Bb2
            pad: [174.61, 220.00, 261.63, 293.66, 392.00], // F3, A3, C4, D4, G4
            arp: [233.08, 349.23, 440.00, 523.25, 587.33, 698.46, 880.00] // Bb3, F4, A4, C5, D5, F5, A5
          },
          {
            name: 'Am7',
            bass: 110.00, // A2
            pad: [164.81, 196.00, 261.63, 329.63, 392.00], // E3, G3, C4, E4, G4
            arp: [329.63, 392.00, 440.00, 523.25, 659.25, 783.99, 880.00] // E4, G4, A4, C5, E5, G5, A5
          },
          {
            name: 'Gm9',
            bass: 98.00, // G2
            pad: [146.83, 174.61, 220.00, 233.08, 293.66], // D3, F3, A3, Bb3, D4
            arp: [293.66, 349.23, 392.00, 440.00, 587.33, 698.46, 783.99] // D4, F4, G4, A4, D5, F5, G5
          },
          {
            name: 'C13sus4',
            bass: 65.41, // C2
            pad: [130.81, 196.00, 233.08, 293.66, 349.23, 440.00], // C3, G3, Bb3, D4, F4, A4
            arp: [349.23, 392.00, 440.00, 523.25, 587.33, 698.46, 880.00] // F4, G4, A4, C5, D5, F5, A5
          }
        ];

        // Curated Melodic & Arpeggio Patterns (Indices into current chord's `arp` array, -1 = breathing rest)
        this.melodyPatterns = [
          [0, 2, 4, 3, 5, -1, 4, 2],       // Gentle rising & falling snowdrift arpeggio
          [4, -1, 3, 2, 0, 2, 5, -1],      // Wistful Hisaishi-style falling motif
          [0, 1, 3, -1, 4, 6, 5, -1],      // Sparkling celesta climb with air rest
          [-1, 2, 4, 5, 4, 2, 1, -1],      // Warm sighing inner-voice phrase
          [3, 5, 6, -1, 5, 4, 2, 0],       // High winter starlight cascade
          [0, 3, 2, 4, -1, 3, 1, -1]       // Cradle lullaby arpeggio
        ];

        // Generative Music Scheduler State
        this.chordIndex = 0;
        this.stepIndex = 0;
        this.patternIndex = 0;
        this.chordDuration = 6.0;    // 6.0s per chord (slow, meditative 8-bar cycle = 48s)
        this.stepDuration = 0.75;    // 8 melodic steps per chord (8 * 0.75s = 6.0s)
        this.nextChordTime = 0;
        this.nextStepTime = 0;
        this._schedulerInterval = null;
      }

      // Getter/Setter for `enabled` so direct `audio.enabled = !audio.enabled`
      // seamlessly fades both the master bus and background music without clicks
      get enabled() {
        return this._enabled;
      }

      set enabled(val) {
        this._enabled = Boolean(val);
        if (this.ctx && this.masterGain) {
          const now = this.ctx.currentTime;
          this.masterGain.gain.cancelScheduledValues(now);
          this.masterGain.gain.setTargetAtTime(this._enabled ? 0.88 : 0.0001, now, 0.08);
          if (!this._enabled && this.noiseGain) {
            this.noiseGain.gain.setTargetAtTime(0.0001, now, 0.05);
          }
        }
      }

      init() {
        if (this.ctx) {
          if (this.ctx.state === 'suspended') {
            this.ctx.resume();
          }
          this._ensureMusicScheduler();
          return;
        }
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();

        const now = this.ctx.currentTime;

        // 1. Master Soft-Knee Compressor & Master Gain
        this.masterBus = this.ctx.createDynamicsCompressor();
        this.masterBus.threshold.setValueAtTime(-12, now);
        this.masterBus.knee.setValueAtTime(14, now);
        this.masterBus.ratio.setValueAtTime(3.2, now);
        this.masterBus.attack.setValueAtTime(0.006, now);
        this.masterBus.release.setValueAtTime(0.24, now);
        this.masterBus.connect(this.ctx.destination);

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this._enabled ? 0.88 : 0.0001, now);
        this.masterGain.connect(this.masterBus);

        // 2. Sub-Buses: Music Bus & SFX Bus
        this.musicBus = this.ctx.createGain();
        this.musicBus.gain.setValueAtTime(this.musicEnabled ? 0.78 : 0.0001, now);
        this.musicBus.connect(this.masterGain);

        this.sfxBus = this.ctx.createGain();
        this.sfxBus.gain.setValueAtTime(0.84, now);
        this.sfxBus.connect(this.masterGain);

        // 3. Warm Stereo Delay / Winter Reverb Network
        // (DelayNode L/R + BiquadFilterNode lowpass at 1800Hz + feedback 0.34)
        this.reverbSend = this.ctx.createGain();
        this.reverbSend.gain.setValueAtTime(0.46, now);

        // Connect Music Bus & subtle SFX shimmer into the Stereo Delay/Reverb Network
        this.musicBus.connect(this.reverbSend);

        const delayL = this.ctx.createDelay(2.0);
        const delayR = this.ctx.createDelay(2.0);
        delayL.delayTime.setValueAtTime(0.375, now); // Dotted-eighth warmth
        delayR.delayTime.setValueAtTime(0.525, now); // Wide golden-ratio stereo offset

        const lpFilterL = this.ctx.createBiquadFilter();
        lpFilterL.type = 'lowpass';
        lpFilterL.frequency.setValueAtTime(1800, now);
        lpFilterL.Q.setValueAtTime(0.7, now);

        const lpFilterR = this.ctx.createBiquadFilter();
        lpFilterR.type = 'lowpass';
        lpFilterR.frequency.setValueAtTime(1800, now);
        lpFilterR.Q.setValueAtTime(0.7, now);

        // High-pass warmth trim so sub-bass doesn't muddy the reverb tail
        const hpTrim = this.ctx.createBiquadFilter();
        hpTrim.type = 'highpass';
        hpTrim.frequency.setValueAtTime(115, now);
        this.reverbSend.connect(hpTrim);

        const fbGainL = this.ctx.createGain();
        const fbGainR = this.ctx.createGain();
        fbGainL.gain.setValueAtTime(0.34, now);
        fbGainR.gain.setValueAtTime(0.34, now);

        const wetOutGain = this.ctx.createGain();
        wetOutGain.gain.setValueAtTime(0.62, now);
        wetOutGain.connect(this.masterGain);

        // Subtle chorus modulation LFO on delay time for dreamy tape-reverb shimmer
        const modLfo = this.ctx.createOscillator();
        const modDepthL = this.ctx.createGain();
        const modDepthR = this.ctx.createGain();
        modLfo.type = 'sine';
        modLfo.frequency.setValueAtTime(0.22, now);
        modDepthL.gain.setValueAtTime(0.0016, now);
        modDepthR.gain.setValueAtTime(-0.0016, now);
        modLfo.connect(modDepthL);
        modLfo.connect(modDepthR);
        modDepthL.connect(delayL.delayTime);
        modDepthR.connect(delayR.delayTime);
        modLfo.start(now);

        // Stereo panning for L & R delay taps
        if (typeof this.ctx.createStereoPanner === 'function') {
          const panL = this.ctx.createStereoPanner();
          const panR = this.ctx.createStereoPanner();
          panL.pan.setValueAtTime(-0.52, now);
          panR.pan.setValueAtTime(0.52, now);
          lpFilterL.connect(panL);
          lpFilterR.connect(panR);
          panL.connect(wetOutGain);
          panR.connect(wetOutGain);
        } else {
          lpFilterL.connect(wetOutGain);
          lpFilterR.connect(wetOutGain);
        }

        // Cross-feedback routing: Send -> Delay L/R -> 1800Hz LP -> Cross-Feedback (0.34)
        hpTrim.connect(delayL);
        hpTrim.connect(delayR);
        delayL.connect(lpFilterL);
        delayR.connect(lpFilterR);
        lpFilterL.connect(fbGainL);
        lpFilterR.connect(fbGainR);
        fbGainL.connect(delayR);
        fbGainR.connect(delayL);

        // 4. Pre-Allocated Noise Buffers (Snow-Plow Whoosh, Soft Crunch, Felt Piano Hammer)
        const bufferSize = this.ctx.sampleRate * 2;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        let pinkB0 = 0, pinkB1 = 0, pinkB2 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          // Warm pink-leaning noise filter so snow carving sounds airy and soft
          pinkB0 = 0.997 * pinkB0 + white * 0.029;
          pinkB1 = 0.985 * pinkB1 + white * 0.032;
          pinkB2 = 0.950 * pinkB2 + white * 0.048;
          output[i] = (pinkB0 + pinkB1 + pinkB2 + white * 0.18) * 0.55;
        }

        const crunchSamples = Math.floor(this.ctx.sampleRate * 0.55);
        this.crunchNoiseBuffer = this.ctx.createBuffer(1, crunchSamples, this.ctx.sampleRate);
        const crunchOut = this.crunchNoiseBuffer.getChannelData(0);
        for (let i = 0; i < crunchSamples; i++) {
          const env = Math.pow(1.0 - i / crunchSamples, 1.65);
          crunchOut[i] = (Math.random() * 2 - 1) * env * 0.75;
        }

        const feltSamples = Math.floor(this.ctx.sampleRate * 0.035);
        this.feltTransientBuffer = this.ctx.createBuffer(1, feltSamples, this.ctx.sampleRate);
        const feltOut = this.feltTransientBuffer.getChannelData(0);
        for (let i = 0; i < feltSamples; i++) {
          const env = Math.sin((i / feltSamples) * Math.PI) * (1.0 - i / feltSamples);
          feltOut[i] = (Math.random() * 2 - 1) * env * 0.35;
        }

        // Continuous Airy Snow-Plowing Whoosh Chain
        this.noiseNode = this.ctx.createBufferSource();
        this.noiseNode.buffer = noiseBuffer;
        this.noiseNode.loop = true;

        this.noiseFilter = this.ctx.createBiquadFilter();
        this.noiseFilter.type = 'bandpass';
        this.noiseFilter.frequency.setValueAtTime(720, now);
        this.noiseFilter.Q.setValueAtTime(1.35, now);

        this.noiseWarmthFilter = this.ctx.createBiquadFilter();
        this.noiseWarmthFilter.type = 'lowpass';
        this.noiseWarmthFilter.frequency.setValueAtTime(1550, now);

        this.noiseGain = this.ctx.createGain();
        this.noiseGain.gain.setValueAtTime(0.0, now);

        this.noiseNode.connect(this.noiseFilter);
        this.noiseFilter.connect(this.noiseWarmthFilter);
        this.noiseWarmthFilter.connect(this.noiseGain);
        this.noiseGain.connect(this.sfxBus);
        this.noiseNode.start(now);

        // 5. Start Generative Cozy Winter Soundtrack Scheduler
        this.nextChordTime = now + 0.08;
        this.nextStepTime = now + 0.25;
        this._ensureMusicScheduler();
      }

      _ready() {
        if (!this.ctx || !this._enabled) return false;
        if (this.ctx.state === 'suspended') this.ctx.resume();
        return true;
      }

      // ==================================================================
      // MUSIC & MUTE CONTROLS
      // ==================================================================
      toggleMusic() {
        this.init();
        this.musicEnabled = !this.musicEnabled;
        if (this.ctx && this.musicBus) {
          const now = this.ctx.currentTime;
          this.musicBus.gain.cancelScheduledValues(now);
          this.musicBus.gain.setTargetAtTime(this.musicEnabled ? 0.78 : 0.0001, now, 0.25);
          if (this.musicEnabled) {
            this.nextChordTime = Math.max(this.nextChordTime, now + 0.05);
            this.nextStepTime = Math.max(this.nextStepTime, now + 0.15);
          }
        }
        return this.musicEnabled;
      }

      toggleMute() {
        this.init();
        this.enabled = !this.enabled;
        return this.enabled;
      }

      _ensureMusicScheduler() {
        if (this._schedulerInterval) return;
        this._schedulerInterval = setInterval(() => {
          this.updateMusic(0.1);
        }, 100);
      }

      // ==================================================================
      // GENERATIVE COZY AMBIENT SOUNDTRACK SCHEDULER
      // Non-blocking hardware-clock lookahead timer (safe to call from
      // requestAnimationFrame or internal setInterval)
      // ==================================================================
      updateMusic(dt = 0.016) {
        if (!this.ctx || !this._enabled || !this.musicEnabled) return;
        if (this.ctx.state === 'suspended') return;

        const now = this.ctx.currentTime;
        const lookahead = 0.22; // Schedule 220ms ahead on Web Audio clock

        // If tab was backgrounded and clock jumped far ahead, resync smoothly
        if (this.nextChordTime < now - 1.5) {
          this.nextChordTime = now + 0.06;
          this.nextStepTime = now + 0.20;
        }

        // Layer 1: Schedule Warm Sustained Ambient Pad Chords
        while (this.nextChordTime < now + lookahead) {
          const chord = this.chordProgression[this.chordIndex % this.chordProgression.length];
          this._schedulePadChord(chord, this.nextChordTime, this.chordDuration);
          this.nextChordTime += this.chordDuration;
          this.chordIndex = (this.chordIndex + 1) % this.chordProgression.length;
        }

        // Layer 2: Schedule Delicate Felt-Piano & Celesta Melody / Arpeggios
        while (this.nextStepTime < now + lookahead) {
          const activeChordIdx = (this.chordIndex - 1 + this.chordProgression.length) % this.chordProgression.length;
          const chord = this.chordProgression[activeChordIdx];
          this._scheduleMelodyStep(chord, this.stepIndex, this.nextStepTime);

          this.nextStepTime += this.stepDuration;
          this.stepIndex++;
          if (this.stepIndex >= 8) {
            this.stepIndex = 0;
            this.patternIndex = (this.patternIndex + 1) % this.melodyPatterns.length;
          }
        }
      }

      // Layer 1: Soft detuned Sine + Triangle oscillators through a warm 650Hz
      // low-pass filter with slow 2.5s attack/release envelopes
      _schedulePadChord(chord, startTime, duration) {
        if (!this.ctx || !this.musicBus) return;

        const attack = 2.5;
        const release = 2.5;
        const totalDur = duration + release * 0.65; // Overlap chords for seamless legato bloom

        const padFilter = this.ctx.createBiquadFilter();
        padFilter.type = 'lowpass';
        padFilter.frequency.setValueAtTime(520, startTime);
        padFilter.frequency.linearRampToValueAtTime(650, startTime + attack);
        padFilter.frequency.linearRampToValueAtTime(480, startTime + totalDur);
        padFilter.Q.setValueAtTime(0.65, startTime);

        const padEnvelope = this.ctx.createGain();
        padEnvelope.gain.setValueAtTime(0.0001, startTime);
        padEnvelope.gain.linearRampToValueAtTime(0.115, startTime + attack);
        padEnvelope.gain.setValueAtTime(0.110, startTime + duration - 0.4);
        padEnvelope.gain.exponentialRampToValueAtTime(0.0001, startTime + totalDur);

        padFilter.connect(padEnvelope);
        padEnvelope.connect(this.musicBus);

        // Warm Sub-Bass Root Anchor (one octave below chord root)
        const bassOsc = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();
        bassOsc.type = 'sine';
        bassOsc.frequency.setValueAtTime(chord.bass, startTime);
        bassGain.gain.setValueAtTime(0.32, startTime);
        bassOsc.connect(bassGain);
        bassGain.connect(padFilter);
        bassOsc.start(startTime);
        bassOsc.stop(startTime + totalDur + 0.05);

        // Extended Chord Voices (Detuned Sine -6c + Soft Triangle +6c)
        const voiceGainScale = 1.0 / Math.sqrt(chord.pad.length);
        chord.pad.forEach((freq, idx) => {
          const oscSine = this.ctx.createOscillator();
          const oscTri = this.ctx.createOscillator();
          const vGain = this.ctx.createGain();

          oscSine.type = 'sine';
          oscSine.frequency.setValueAtTime(freq, startTime);
          oscSine.detune.setValueAtTime(-6 + (idx % 2) * 2, startTime);

          oscTri.type = 'triangle';
          oscTri.frequency.setValueAtTime(freq, startTime);
          oscTri.detune.setValueAtTime(6 - (idx % 2) * 2, startTime);

          // Higher extensions (9th/7th) sit slightly softer for velvet warmth
          const extensionWeight = idx >= 3 ? 0.72 : 0.92;
          vGain.gain.setValueAtTime(0.38 * voiceGainScale * extensionWeight, startTime);

          oscSine.connect(vGain);
          oscTri.connect(vGain);
          vGain.connect(padFilter);

          oscSine.start(startTime);
          oscTri.start(startTime);
          oscSine.stop(startTime + totalDur + 0.05);
          oscTri.stop(startTime + totalDur + 0.05);
        });
      }

      // Layer 2: Delicate Felt-Piano & Celesta Melody / Arpeggios
      _scheduleMelodyStep(chord, stepInBar, startTime) {
        if (!this.ctx || !this.musicBus) return;

        const pattern = this.melodyPatterns[this.patternIndex % this.melodyPatterns.length];
        const arpDegree = pattern[stepInBar % pattern.length];

        // Downbeat warm felt-piano root/fifth anchor on Step 0
        if (stepInBar === 0) {
          this._playFeltPianoNote(chord.pad[0], startTime, 2.8, 0.52, -0.18);
          this._playFeltPianoNote(chord.pad[2], startTime + 0.035, 2.5, 0.44, 0.12);
        }

        if (arpDegree < 0) return; // Breathing rest for calm ambient space

        const freq = chord.arp[arpDegree % chord.arp.length];
        // Subtle human rubato timing (+0..18ms) & expressive velocity contour
        const rubato = (stepInBar % 2 === 1) ? 0.014 : 0.004;
        const t0 = startTime + rubato;
        const accent = (stepInBar === 0 || stepInBar === 4) ? 0.78 : 0.56;
        const pan = ((stepInBar % 5) - 2) * 0.16;

        // Primary Felt-Piano note
        this._playFeltPianoNote(freq, t0, 1.85, accent, pan);

        // Delicate high Celesta octave/fifth shimmer on lyrical beats
        if (stepInBar === 2 || stepInBar === 6) {
          const celestaFreq = chord.arp[Math.min(chord.arp.length - 1, arpDegree + 1)] * 2.0;
          if (celestaFreq <= 2400) {
            this._playCelestaBell(celestaFreq, t0 + 0.24, 1.45, accent * 0.52, -pan * 1.2);
          }
        }
      }

      _playFeltPianoNote(freq, startTime, duration, velocity = 0.65, pan = 0) {
        if (!this.ctx || !this.musicBus) return;

        const v = Math.max(0.15, Math.min(1.0, velocity));
        const peakGain = 0.068 * v;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(920 + v * 880, startTime);
        filter.frequency.exponentialRampToValueAtTime(380, startTime + duration);
        filter.Q.setValueAtTime(0.85, startTime);

        const noteGain = this.ctx.createGain();
        noteGain.gain.setValueAtTime(0.0001, startTime);
        noteGain.gain.linearRampToValueAtTime(peakGain, startTime + 0.018);
        noteGain.gain.exponentialRampToValueAtTime(peakGain * 0.36, startTime + 0.28);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

        // Fundamental (Triangle + warm Sine)
        const oscTri = this.ctx.createOscillator();
        const oscSine = this.ctx.createOscillator();
        oscTri.type = 'triangle';
        oscTri.frequency.setValueAtTime(freq, startTime);
        oscSine.type = 'sine';
        oscSine.frequency.setValueAtTime(freq, startTime);
        oscSine.detune.setValueAtTime(3, startTime);

        // Soft 2nd harmonic that decays quickly (characteristic felt-piano warmth)
        const oscHarm = this.ctx.createOscillator();
        const harmGain = this.ctx.createGain();
        oscHarm.type = 'sine';
        oscHarm.frequency.setValueAtTime(freq * 2.0, startTime);
        oscHarm.detune.setValueAtTime(-4, startTime);
        harmGain.gain.setValueAtTime(0.16 * v, startTime);
        harmGain.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.min(0.36, duration * 0.45));
        oscHarm.connect(harmGain);
        harmGain.connect(filter);

        // Wool-felt hammer transient whisper
        if (this.feltTransientBuffer) {
          const feltSrc = this.ctx.createBufferSource();
          const feltGain = this.ctx.createGain();
          feltSrc.buffer = this.feltTransientBuffer;
          feltGain.gain.setValueAtTime(0.045 * v, startTime);
          feltSrc.connect(feltGain);
          feltGain.connect(filter);
          feltSrc.start(startTime);
        }

        oscTri.connect(filter);
        oscSine.connect(filter);
        filter.connect(noteGain);

        if (typeof this.ctx.createStereoPanner === 'function' && pan !== 0) {
          const panner = this.ctx.createStereoPanner();
          panner.pan.setValueAtTime(Math.max(-0.8, Math.min(0.8, pan)), startTime);
          noteGain.connect(panner);
          panner.connect(this.musicBus);
        } else {
          noteGain.connect(this.musicBus);
        }

        oscTri.start(startTime);
        oscSine.start(startTime);
        oscHarm.start(startTime);
        oscTri.stop(startTime + duration + 0.04);
        oscSine.stop(startTime + duration + 0.04);
        oscHarm.stop(startTime + Math.min(0.40, duration * 0.5));
      }

      _playCelestaBell(freq, startTime, duration, velocity = 0.5, pan = 0) {
        if (!this.ctx || !this.musicBus) return;

        const v = Math.max(0.1, Math.min(1.0, velocity));
        const peakGain = 0.042 * v;

        const noteGain = this.ctx.createGain();
        noteGain.gain.setValueAtTime(0.0001, startTime);
        noteGain.gain.linearRampToValueAtTime(peakGain, startTime + 0.009);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

        // Pure fundamental bell tone with tiny pitch settle
        const oscFund = this.ctx.createOscillator();
        oscFund.type = 'sine';
        oscFund.frequency.setValueAtTime(freq * 1.003, startTime);
        oscFund.frequency.exponentialRampToValueAtTime(freq, startTime + 0.018);

        // Glassy octave overtone for music-box / celesta sparkle
        const oscOct = this.ctx.createOscillator();
        const octGain = this.ctx.createGain();
        oscOct.type = 'sine';
        oscOct.frequency.setValueAtTime(freq * 2.0, startTime);
        octGain.gain.setValueAtTime(0.24, startTime);
        octGain.gain.exponentialRampToValueAtTime(0.001, startTime + Math.min(0.28, duration * 0.4));

        oscFund.connect(noteGain);
        oscOct.connect(octGain);
        octGain.connect(noteGain);

        if (typeof this.ctx.createStereoPanner === 'function' && pan !== 0) {
          const panner = this.ctx.createStereoPanner();
          panner.pan.setValueAtTime(Math.max(-0.85, Math.min(0.85, pan)), startTime);
          noteGain.connect(panner);
          panner.connect(this.musicBus);
        } else {
          noteGain.connect(this.musicBus);
        }

        oscFund.start(startTime);
        oscOct.start(startTime);
        oscFund.stop(startTime + duration + 0.03);
        oscOct.stop(startTime + Math.min(0.32, duration * 0.45));
      }

      // ==================================================================
      // COZY & TACTILE GAMEPLAY SFX
      // ==================================================================

      // Soft airy powder-snow carving whoosh (Alto's Odyssey style)
      updatePlowNoise(speedRatio, isCarvingNewSnow) {
        if (!this._ready()) return;
        const now = this.ctx.currentTime;
        const clampedSpeed = Math.max(0, Math.min(1.5, speedRatio || 0));
        const targetGain = isCarvingNewSnow
          ? Math.min(0.095, 0.02 + clampedSpeed * 0.072)
          : clampedSpeed * 0.014;
        const targetFreq = isCarvingNewSnow
          ? 780 + clampedSpeed * 580
          : 460 + clampedSpeed * 240;
        this.noiseGain.gain.setTargetAtTime(targetGain, now, 0.08);
        this.noiseFilter.frequency.setTargetAtTime(targetFreq, now, 0.10);
      }

      // Delicate wind-chime star-coin sparkle routed into both SFX and winter reverb
      playStarChime() {
        if (!this._ready()) return;
        const now = this.ctx.currentTime;
        if (now - this.lastChimeTime < 0.055) return;
        if (now - this.lastChimeTime > 0.85) this.comboIndex = 0;
        this.lastChimeTime = now;

        const freq = this.pentatonic[this.comboIndex % this.pentatonic.length];
        this.comboIndex++;

        const osc = this.ctx.createOscillator();
        const shimmerOsc = this.ctx.createOscillator();
        const shimmerGain = this.ctx.createGain();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.004, now + 0.24);

        shimmerOsc.type = 'triangle';
        shimmerOsc.frequency.setValueAtTime(freq * 2.0, now);
        shimmerGain.gain.setValueAtTime(0.18, now);
        shimmerGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.068, now + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

        osc.connect(gain);
        shimmerOsc.connect(shimmerGain);
        shimmerGain.connect(gain);

        gain.connect(this.sfxBus);
        if (this.reverbSend) gain.connect(this.reverbSend);

        osc.start(now);
        shimmerOsc.start(now);
        osc.stop(now + 0.36);
        shimmerOsc.stop(now + 0.14);
      }

      // Warm Fmaj9 celesta harp chord on rescue / boss defeat
      playRescueChord() {
        if (!this._ready()) return;
        const now = this.ctx.currentTime;
        // Fmaj9 warm voicing: F4, A4, C5, E5, G5
        [349.23, 440.00, 523.25, 659.25, 783.99].forEach((freq, idx) => {
          const t0 = now + idx * 0.055;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(freq, t0);
          gain.gain.setValueAtTime(0.0001, t0);
          gain.gain.linearRampToValueAtTime(0.075, t0 + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.65);
          osc.connect(gain);
          gain.connect(this.sfxBus);
          if (this.reverbSend) gain.connect(this.reverbSend);
          osc.start(t0);
          osc.stop(t0 + 0.68);
        });
      }

      // Crisp warm wooden/bell countdown ticks (3, 2, 1) & radiant Fmaj9 bloom on GO
      playCountdownTick(step) {
        if (!this._ready()) return;
        const now = this.ctx.currentTime;
        const isAction = (step === 0 || step === '0' || step === 'ACTION' || step === 'GO');

        if (!isAction) {
          const pitchMap = { 3: 523.25, 2: 587.33, 1: 659.25 }; // C5 -> D5 -> E5
          const baseFreq = pitchMap[step] || 523.25;

          const filter = this.ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(2100, now);
          filter.frequency.exponentialRampToValueAtTime(580, now + 0.24);
          filter.connect(this.sfxBus);
          if (this.reverbSend) filter.connect(this.reverbSend);

          [
            { type: 'triangle', ratio: 1.0, peak: 0.11 },
            { type: 'sine', ratio: 2.0, peak: 0.045 }
          ].forEach(layer => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = layer.type;
            osc.frequency.setValueAtTime(baseFreq * layer.ratio, now);
            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.linearRampToValueAtTime(layer.peak, now + 0.008);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
            osc.connect(gain);
            gain.connect(filter);
            osc.start(now);
            osc.stop(now + 0.26);
          });
        } else {
          // Radiant Fmaj9 Winter Bell & Felt-Chord Swell on ACTION / GO
          const filter = this.ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(900, now);
          filter.frequency.exponentialRampToValueAtTime(2600, now + 0.14);
          filter.frequency.exponentialRampToValueAtTime(1200, now + 0.78);
          filter.connect(this.sfxBus);
          if (this.reverbSend) filter.connect(this.reverbSend);

          [174.61, 349.23, 440.00, 523.25, 659.25, 783.99, 1046.50].forEach((freq, idx) => {
            const delay = idx * 0.018;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = idx < 2 ? 'triangle' : 'sine';
            osc.frequency.setValueAtTime(freq, now + delay);
            const peak = idx === 0 ? 0.12 : 0.058;
            gain.gain.setValueAtTime(0.0001, now + delay);
            gain.gain.linearRampToValueAtTime(peak, now + delay + 0.018);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.75);
            osc.connect(gain);
            gain.connect(filter);
            osc.start(now + delay);
            osc.stop(now + delay + 0.78);
          });
        }
      }

      // Satisfying low-end snow-pillow thud + soft powder puff + harmonic chime on Snowball Slam
      playSnowballSlam(powerRatio = 1.0) {
        if (!this._ready()) return;
        const now = this.ctx.currentTime;
        if (now - this.lastSlamTime < 0.045) return;
        this.lastSlamTime = now;

        const p = Math.max(0.2, Math.min(2.0, powerRatio));
        const dur = 0.26 + p * 0.14;

        // 1. Warm Sub-Bass Snow Thud
        const subOsc = this.ctx.createOscillator();
        const subGain = this.ctx.createGain();
        subOsc.type = 'sine';
        subOsc.frequency.setValueAtTime(118 * (0.88 + p * 0.18), now);
        subOsc.frequency.exponentialRampToValueAtTime(30, now + dur);
        subGain.gain.setValueAtTime(Math.min(0.28, 0.12 + p * 0.09), now);
        subGain.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.04);
        subOsc.connect(subGain);
        subGain.connect(this.sfxBus);
        subOsc.start(now);
        subOsc.stop(now + dur + 0.05);

        // 2. Soft Filtered Snow-Powder Burst
        if (this.crunchNoiseBuffer) {
          const noiseSrc = this.ctx.createBufferSource();
          noiseSrc.buffer = this.crunchNoiseBuffer;
          const bp = this.ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(1100 + p * 650, now);
          bp.frequency.exponentialRampToValueAtTime(420, now + dur * 0.85);
          bp.Q.setValueAtTime(1.6, now);
          const nGain = this.ctx.createGain();
          nGain.gain.setValueAtTime(Math.min(0.16, 0.07 + p * 0.06), now);
          nGain.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.9);
          noiseSrc.connect(bp);
          bp.connect(nGain);
          nGain.connect(this.sfxBus);
          noiseSrc.start(now);
          noiseSrc.stop(now + dur);
        }

        // 3. Subtle Crystalline Chime Sparkle on Impact
        [523.25, 783.99].forEach((freq, idx) => {
          const t0 = now + idx * 0.025;
          const chimeOsc = this.ctx.createOscillator();
          const chimeGain = this.ctx.createGain();
          chimeOsc.type = 'sine';
          chimeOsc.frequency.setValueAtTime(freq, t0);
          chimeGain.gain.setValueAtTime(0.032 * Math.min(1.3, p), t0);
          chimeGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24);
          chimeOsc.connect(chimeGain);
          chimeGain.connect(this.sfxBus);
          if (this.reverbSend) chimeGain.connect(this.reverbSend);
          chimeOsc.start(t0);
          chimeOsc.stop(t0 + 0.26);
        });
      }

      // Warm sub-thud + resonant harmonic winter-bell chord on Counter Breaker
      playCounterBreaker() {
        if (!this._ready()) return;
        const now = this.ctx.currentTime;

        // Grounding low thud
        const subOsc = this.ctx.createOscillator();
        const subGain = this.ctx.createGain();
        subOsc.type = 'triangle';
        subOsc.frequency.setValueAtTime(146.83, now);
        subOsc.frequency.exponentialRampToValueAtTime(44, now + 0.28);
        subGain.gain.setValueAtTime(0.18, now);
        subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.30);
        subOsc.connect(subGain);
        subGain.connect(this.sfxBus);
        subOsc.start(now);
        subOsc.stop(now + 0.32);

        // Luminous 4-note harmonic bell parry (F4, C5, G5, A5)
        [349.23, 523.25, 783.99, 880.00].forEach((freq, idx) => {
          const t0 = now + idx * 0.018;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(freq * 1.01, t0);
          osc.frequency.exponentialRampToValueAtTime(freq, t0 + 0.03);
          const peak = 0.095 / (1 + idx * 0.25);
          const decay = 0.58 - idx * 0.06;
          gain.gain.setValueAtTime(peak, t0);
          gain.gain.exponentialRampToValueAtTime(0.0001, t0 + decay);
          osc.connect(gain);
          gain.connect(this.sfxBus);
          if (this.reverbSend) gain.connect(this.reverbSend);
          osc.start(t0);
          osc.stop(t0 + decay + 0.02);
        });
      }

      // Clear but gentle two-note winter-bell alert ping on Enemy Telegraph
      playEnemyTelegraph() {
        if (!this._ready()) return;
        const now = this.ctx.currentTime;
        if (now - this.lastTelegraphTime < 0.22) return;
        this.lastTelegraphTime = now;

        [0, 0.095].forEach((offset, pulseIdx) => {
          const t0 = now + offset;
          const osc = this.ctx.createOscillator();
          const filter = this.ctx.createBiquadFilter();
          const gain = this.ctx.createGain();
          osc.type = 'triangle';
          const freq = pulseIdx === 0 ? 659.25 : 880.00; // E5 -> A5
          osc.frequency.setValueAtTime(freq, t0);
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(1900, t0);
          gain.gain.setValueAtTime(0.0001, t0);
          gain.gain.linearRampToValueAtTime(0.075, t0 + 0.008);
          gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11);
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(this.sfxBus);
          osc.start(t0);
          osc.stop(t0 + 0.12);
        });
      }

      // Warm chord swell + rising celesta arpeggio on Upgrade purchase
      playUpgradeFanfare() {
        if (!this._ready()) return;
        const now = this.ctx.currentTime;

        // Soft warm chord swell (Fmaj9: F3, A3, C4, E4)
        const swellFilter = this.ctx.createBiquadFilter();
        swellFilter.type = 'lowpass';
        swellFilter.frequency.setValueAtTime(420, now);
        swellFilter.frequency.exponentialRampToValueAtTime(1400, now + 0.35);
        swellFilter.frequency.exponentialRampToValueAtTime(600, now + 1.05);
        swellFilter.connect(this.sfxBus);
        if (this.reverbSend) swellFilter.connect(this.reverbSend);

        [174.61, 220.00, 261.63, 329.63].forEach((freq) => {
          const padOsc = this.ctx.createOscillator();
          const padGain = this.ctx.createGain();
          padOsc.type = 'triangle';
          padOsc.frequency.setValueAtTime(freq, now);
          padGain.gain.setValueAtTime(0.0001, now);
          padGain.gain.linearRampToValueAtTime(0.045, now + 0.18);
          padGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);
          padOsc.connect(padGain);
          padGain.connect(swellFilter);
          padOsc.start(now);
          padOsc.stop(now + 1.08);
        });

        // Rising 5-note celesta/felt arpeggio (F4 -> A4 -> C5 -> E5 -> G5)
        [349.23, 440.00, 523.25, 659.25, 783.99].forEach((freq, idx) => {
          const t0 = now + idx * 0.062;
          const dur = idx === 4 ? 0.62 : 0.28;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(freq, t0);
          gain.gain.setValueAtTime(0.0001, t0);
          gain.gain.linearRampToValueAtTime(0.088, t0 + 0.012);
          gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
          osc.connect(gain);
          gain.connect(this.sfxBus);
          if (this.reverbSend) gain.connect(this.reverbSend);
          osc.start(t0);
          osc.stop(t0 + dur + 0.03);
        });
      }
    }


    const audio = new YukiAudioEngine();

    /********************************************************************
     * DOMAIN 2: SCENE, RENDERER, GRADIENT AMBIENT SKIES & TOON SHADER
     ********************************************************************/
    const PLANET_THEMES = [
      {
        name: 'Hành tinh Hoa anh đào',
        skyBg: 'radial-gradient(circle at 50% 62%, rgba(255, 226, 204, 0.50) 0%, rgba(232, 140, 165, 0.24) 36%, rgba(30, 35, 66, 0.0) 72%), linear-gradient(180deg, #1e2342 0%, #3d3566 26%, #9b6b9e 52%, #e88ca5 74%, #f9c29b 90%, #dff4ff 100%)',
        coreBase: 0x3f5e85,
        coreShadow: 0x223552,
        rimColor: 0xffe3f1,
        snowTop: 0xffffff,
        snowMid: 0xf4f9ff,
        snowShadow: 0xc2daf2,
        atmoInnerHex: '#f9c29b',
        atmoRimHex: '#dff4ff',
        snowflakeHex: 0xfff8fc
      },
      {
        name: 'Hành tinh Trà xanh',
        skyBg: 'radial-gradient(circle at 50% 60%, rgba(163, 240, 216, 0.45) 0%, rgba(72, 201, 176, 0.22) 38%, rgba(19, 42, 56, 0.0) 74%), linear-gradient(180deg, #132a38 0%, #1d4d61 28%, #2e8b88 54%, #48c9b0 76%, #a3f0d8 91%, #e8fbf8 100%)',
        coreBase: 0x2d6978,
        coreShadow: 0x173c47,
        rimColor: 0xa3f0d8,
        snowTop: 0xffffff,
        snowMid: 0xeefffb,
        snowShadow: 0xb5e6dc,
        atmoInnerHex: '#a3f0d8',
        atmoRimHex: '#e8fbf8',
        snowflakeHex: 0xf2fffc
      },
      {
        name: 'Hành tinh Cực quang',
        skyBg: 'radial-gradient(circle at 50% 62%, rgba(220, 246, 250, 0.48) 0%, rgba(199, 157, 215, 0.24) 38%, rgba(28, 27, 58, 0.0) 74%), linear-gradient(180deg, #1c1b3a 0%, #3a3d7a 28%, #6e78c8 54%, #a58bd4 75%, #c79dd7 90%, #dcf6fa 100%)',
        coreBase: 0x3b5985,
        coreShadow: 0x1f3152,
        rimColor: 0xdcf6fa,
        snowTop: 0xffffff,
        snowMid: 0xf2f8ff,
        snowShadow: 0xc0d6f5,
        atmoInnerHex: '#c79dd7',
        atmoRimHex: '#dcf6fa',
        snowflakeHex: 0xf7f5ff
      }
    ];
    let currentPlanetIdx = 0;

    const scene = new THREE.Scene();
    scene.background = null;

    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) || '');
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch (_e) {
        return false;
      }
    })();
    if (isSoftwareGl) {
      document.body.classList.add('is-software-gl');
    }

    // Game9K: hạng máy quyết định số cụm tuyết, bông tuyết rơi và độ nét lúc mở.
    // Xem docs/nghiep-vu/18-game-xe-ui-tuyet.md mục 6.
    const QUALITY = (() => {
      const nav = navigator;
      const mem = nav.deviceMemory || 8;
      const cores = nav.hardwareConcurrency || 8;
      const saveData = !!(nav.connection && nav.connection.saveData);
      const coarse = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
      const touch = coarse || (nav.maxTouchPoints || 0) > 0;
      // Điện thoại: ngón tay là cách trỏ chính và cạnh ngắn của màn hình dưới 600px (máy tính bảng ở hạng mid).
      const phone = coarse && Math.min(window.screen.width, window.screen.height) < 600;
      const dpr = window.devicePixelRatio || 1;
      let tier = 'high';
      if (isSoftwareGl || saveData || mem <= 2 || cores <= 2) tier = 'low';
      else if (phone) tier = 'phone';
      else if (touch || mem <= 4 || cores <= 4) tier = 'mid';
      const forced = /[?&]quality=(low|phone|mid|high)\b/.exec(location.search);
      if (forced) tier = forced[1];
      const table = {
        high: { tufts: 135000, tuftSeg: [8, 6], flakes: 4500, maxDpr: 2, antialias: true },
        mid: { tufts: 90000, tuftSeg: [8, 6], flakes: 2500, maxDpr: 1.5, antialias: false },
        phone: { tufts: 45000, tuftSeg: [6, 4], flakes: 1500, maxDpr: 1.25, antialias: false },
        low: { tufts: phone ? 45000 : 55000, tuftSeg: [6, 4], flakes: 1200, maxDpr: 1, antialias: false },
      };
      const q = table[tier];
      q.tier = tier;
      q.touch = touch;
      q.phone = phone || tier === 'phone';
      q.forced = !!forced;
      q.dpr = Math.min(dpr, q.maxDpr);
      document.documentElement.dataset.quality = tier;
      return q;
    })();

    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 400);
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl && QUALITY.antialias,
      alpha: true,
      preserveDrawingBuffer: false,
      powerPreference: 'high-performance'
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(isSoftwareGl ? 1 : QUALITY.dpr);
    renderer.domElement.id = 'game-canvas';
    renderer.domElement.setAttribute('data-g9k-clip', ''); // the 3D world, not the HUD around it, is what the round video keeps
    document.body.insertBefore(renderer.domElement, document.body.firstChild);

    document.body.style.background = PLANET_THEMES[0].skyBg;

    const sunDir = new THREE.Vector3(18, 28, 20).normalize();
    const ambientLight = new THREE.AmbientLight(0xf6f2ff, 0.88);
    scene.add(ambientLight);
    const dirLight = new THREE.DirectionalLight(0xfff7eb, 0.92);
    dirLight.position.set(24, 38, 28);
    scene.add(dirLight);

    const ANIME_TOON_VERTEX = `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPosition.xyz;
        vNormal = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPosition.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `;
    const TOON_VERTEX = ANIME_TOON_VERTEX;

    const ANIME_TOON_FRAGMENT = `
      uniform vec3 uBaseColor;
      uniform vec3 uShadowColor;
      uniform vec3 uRimColor;
      uniform vec3 uLightDir;
      uniform float uHitFlash;
      uniform float uPatternMode;

      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec3 vWorldPos;
      varying vec2 vUv;

      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewDir);
        vec3 L = normalize(uLightDir);

        float ndotl = dot(N, L);
        float ndotv = max(0.0, dot(N, V));

        // Cool Winter Ice-Slate & Frost-Blue Cobblestone Planet Core underneath carved snow roads (Zero desert sand!)
        vec3 surfaceBase = uBaseColor;
        if (uPatternMode > 0.5) {
          float cobbleGrid = step(0.18, abs(sin(vUv.x * 56.0)) * abs(sin(vUv.y * 28.0)));
          float frostRing = step(0.82, sin(vUv.x * 18.0) * sin(vUv.y * 18.0));
          float frostLatInlay = smoothstep(0.07, 0.0, abs(abs(N.y) - 0.35)) * step(0.35, cobbleGrid);
          surfaceBase = mix(uBaseColor * 0.78, uBaseColor * 1.12, cobbleGrid);
          vec3 frostStoneColor = vec3(0.52, 0.74, 0.96);
          surfaceBase = mix(surfaceBase, frostStoneColor, max(frostRing * 0.42, frostLatInlay * 0.36));
        }

        // 45-degree rotated Ben-Day comic screentone halftone matrix
        vec2 rotUV = mat2(0.7071, -0.7071, 0.7071, 0.7071) * (gl_FragCoord.xy * 0.19);
        vec2 gridCell = fract(rotUV) - 0.5;
        float dotDist = length(gridCell);

        // 3-Band Cel Shading
        float litBand = smoothstep(0.12, 0.16, ndotl);
        float deepShadow = smoothstep(-0.28, -0.22, ndotl);

        // Screentone dots inside mid-shadow band
        float screenTone = step(0.32, dotDist);
        float celFactor = mix(0.0, mix(0.45 + 0.25 * screenTone, 1.0, litBand), deepShadow);

        vec3 col = mix(uShadowColor, surfaceBase, celFactor);

        // Crisp specular highlight (cool frost-blue on winter cobblestone core, crisp anime white on characters/props)
        vec3 H = normalize(L + V);
        float spec = step(0.92, max(0.0, dot(N, H))) * litBand;
        vec3 specColor = (uPatternMode > 0.5) ? vec3(0.52, 0.74, 0.96) : vec3(1.0, 0.99, 0.94);
        float specWeight = (uPatternMode > 0.5) ? 0.24 : 0.58;
        col = mix(col, specColor, spec * specWeight);

        // Rim Light + Outer Sumi-Ink Silhouette Edge (only on non-core character/prop meshes)
        float rimBand = step(0.72, 1.0 - ndotv) * smoothstep(-0.15, 0.35, ndotl);
        vec3 effectiveRim = (uPatternMode > 0.5) ? vec3(0.52, 0.74, 0.96) : uRimColor;
        col = mix(col, effectiveRim, rimBand * (uPatternMode > 0.5 ? 0.22 : 0.78));

        if (uPatternMode < 0.5) {
          float inkSil = step(1.0 - ndotv, 0.86);
          col = mix(vec3(0.055, 0.031, 0.086), col, inkSil);
        }

        // uHitFlash: Strobe between pure white and V-FX electric magenta when struck!
        if (uHitFlash > 0.01) {
          vec3 flashTint = mix(vec3(1.0, 0.08, 0.45), vec3(1.0, 1.0, 1.0), step(0.5, fract(uHitFlash * 9.0)));
          col = mix(col, flashTint, clamp(uHitFlash, 0.0, 1.0));
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `;
    const TOON_FRAGMENT = ANIME_TOON_FRAGMENT;

    function createAnimeToonMaterial(baseHex, shadowHex, rimHex = 0xffcc00, patternMode = 0.0, _extraRimPower = 1.0) {
      return new THREE.ShaderMaterial({
        vertexShader: ANIME_TOON_VERTEX,
        fragmentShader: ANIME_TOON_FRAGMENT,
        uniforms: {
          uBaseColor: { value: new THREE.Color(baseHex) },
          uShadowColor: { value: new THREE.Color(shadowHex) },
          uRimColor: { value: new THREE.Color(rimHex) },
          uLightDir: { value: sunDir },
          uHitFlash: { value: 0.0 },
          uPatternMode: { value: patternMode }
        }
      });
    }


    const cartoonOutlineMeshes = [];
    let cartoonOutlinesOn = true;
    function addCartoonOutline(mesh, thickness = 0.042, outlineHex = 0x160d24) {
      const outlineMat = new THREE.ShaderMaterial({
        vertexShader: `
          uniform float uOutlineThickness;
          void main() {
            vec3 pos = position + normal * uOutlineThickness;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 uOutlineColor;
          void main() {
            gl_FragColor = vec4(uOutlineColor, 1.0);
          }
        `,
        uniforms: {
          uOutlineThickness: { value: thickness },
          uOutlineColor: { value: new THREE.Color(outlineHex) }
        },
        side: THREE.BackSide,
        depthWrite: true
      });
      const outlineMesh = new THREE.Mesh(mesh.geometry, outlineMat);
      outlineMesh.name = 'cartoonOutline';
      outlineMesh.visible = cartoonOutlinesOn;
      cartoonOutlineMeshes.push(outlineMesh);
      mesh.add(outlineMesh);
      return outlineMesh;
    }

    // Shared Cozy & Cel-Shaded Palette Materials
    const foxOrangeMat   = createAnimeToonMaterial(0xff6b35, 0xc83e1b, 0xffd23f);
    const sakuraWhiteMat = createAnimeToonMaterial(0xfffdf9, 0xd8d0eb, 0xffffff);
    const sakuraPinkMat  = createAnimeToonMaterial(0xff5e97, 0xb52b65, 0xffd23f);
    const darkInkMat     = createAnimeToonMaterial(0x28213d, 0x120d21, 0x4deeea);
    const goldMat        = createAnimeToonMaterial(0xffd23f, 0xc47700, 0xffffff);
    const cyanGlowMat    = createAnimeToonMaterial(0x4deeea, 0x1e8b99, 0xffffff);
    const bearBlueMat    = createAnimeToonMaterial(0x5b9bd5, 0x2b578a, 0xffd23f);
    const bunnyLilacMat  = createAnimeToonMaterial(0xd8cff0, 0x8e7cc3, 0x4deeea);
    const frogMintMat    = createAnimeToonMaterial(0x7fd1ae, 0x3b8c6e, 0xffd23f);
    const crimsonOniMat  = createAnimeToonMaterial(0xd9385a, 0x7a122b, 0xffd23f);
    const crimsonRedMat  = crimsonOniMat;
    const obsidianMat    = createAnimeToonMaterial(0x28213d, 0x0e0816, 0xff5e97);
    const redTrimMat     = createAnimeToonMaterial(0xe63956, 0x8c192b, 0xffd23f);
    const augerSteelMat  = createAnimeToonMaterial(0xdbe9f6, 0x7b96b8, 0xffffff);
    const pineMat        = createAnimeToonMaterial(0x2d6a4f, 0x1b4332, 0xa3f0d8);

    /********************************************************************
     * DOMAIN 3 (DEEP ALPINE SNOWPACK, ZERO-DESERT CORE & 4,500 SNOWFLAKES):
     * 135,000 THICK PILLOWY SNOW-PUFFS, 2.25M BERMS & 18 SNOW LANDMARKS
     ********************************************************************/
    const PLANET_RADIUS = 18.5;
    const TUFT_COUNT = QUALITY.tufts;
    const SNOW_NORMALIZATION = 15000 / TUFT_COUNT;

    const planetGroup = new THREE.Group();
    scene.add(planetGroup);

    const coreMaterial = createAnimeToonMaterial(
      PLANET_THEMES[0].coreBase,
      PLANET_THEMES[0].coreShadow,
      0xffffff,
      1.0
    );
    const coreSphere = new THREE.Mesh(new THREE.SphereGeometry(PLANET_RADIUS - 0.34, 72, 72), coreMaterial);
    addCartoonOutline(coreSphere, 0.018);
    planetGroup.add(coreSphere);

    const SNOW_TUFT_VERTEX = `
      uniform float uTrailTuftScale;
      attribute vec3 aInstanceNormal;
      attribute vec2 aInstanceUv;
      attribute float aSnowHeight;

      uniform float uTime;
      uniform vec3 uSnowTopColor;
      uniform vec3 uSnowMidColor;
      uniform vec3 uSnowBaseColor;

      varying float vSnowHeight;
      varying vec3 vNormal;
      varying vec3 vSurfNormal;
      varying vec3 vWorldPos;
      varying float vHeightRatio;
      varying vec3 vSwirlTint;
      varying float vSparkleSeed;

      void main() {
        vSnowHeight = aSnowHeight;

        vec3 localPos = position;
        vHeightRatio = clamp((localPos.y + 0.10) / 0.62, 0.0, 1.0);

        // Deep, plush, overlapping powdery snow-puffs (wide cushion aspect ratio, never tall cones!)
        float bermSwell = smoothstep(1.52, 2.05, aSnowHeight);
        localPos.y *= aSnowHeight * (0.94 + bermSwell * 0.14);
        float lateralExpand = mix(0.82, 1.24, clamp(aSnowHeight / 1.45, 0.0, 1.25));
        // Hạng ít cụm thì cụm to: cụm ở mép và bờ vệt ủi co về cỡ của hạng mid để không lấp mất vệt.
        // Tuyết chưa ủi cao 1,24 đến 1,62; mép vệt thấp hơn, bờ tuyết đùn cao hơn.
        float besideTrail = max(1.0 - smoothstep(0.95, 1.22, aSnowHeight), smoothstep(1.50, 1.58, aSnowHeight));
        lateralExpand *= mix(1.0, uTrailTuftScale, besideTrail);
        localPos.x *= lateralExpand;
        localPos.z *= lateralExpand;

        // Smooth macro alpine snowdrift tinting across the planet
        float driftWave = sin(aInstanceNormal.x * 4.2 + aInstanceNormal.y * 3.1 + aInstanceNormal.z * 3.7) * 0.5 + 0.5;
        float duneRipple = cos(aInstanceNormal.z * 8.5 - aInstanceNormal.x * 6.8 + aInstanceNormal.y * 5.2) * 0.5 + 0.5;
        vSwirlTint = mix(uSnowMidColor, uSnowBaseColor, driftWave * 0.65 + duneRipple * 0.35);

        // Deterministic 3D world-locked crystal seed per snow tuft (no screen-space swimming!)
        vSparkleSeed = fract(sin(dot(aInstanceNormal, vec3(127.1, 311.7, 74.7))) * 43758.5453);

        vec4 worldPosition = modelMatrix * instanceMatrix * vec4(localPos, 1.0);
        vWorldPos = worldPosition.xyz;

        // Mostly follow the smooth planet & macro snowdrift normal so tufts fuse into a seamless powdery blanket
        vec3 localNormal = normalize(mat3(modelMatrix * instanceMatrix) * normal);
        vec3 surfNormal  = normalize(mat3(modelMatrix) * aInstanceNormal);
        vec3 driftPerturb = vec3(
          cos(aInstanceNormal.x * 5.5 + aInstanceNormal.z * 4.2),
          sin(aInstanceNormal.y * 5.0 - aInstanceNormal.x * 3.8),
          cos(aInstanceNormal.z * 5.2 + aInstanceNormal.y * 4.5)
        ) * 0.075;
        vec3 macroNormal = normalize(surfNormal + driftPerturb - surfNormal * dot(surfNormal, driftPerturb));
        float domeWeight = mix(0.11, 0.22, smoothstep(1.25, 1.90, aSnowHeight));
        vSurfNormal = surfNormal;
        vNormal = normalize(mix(macroNormal, localNormal, domeWeight));

        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `;

    const SNOW_TUFT_FRAGMENT = `
      uniform sampler2D uSnowTex;
      uniform float uTexMix;
      uniform vec3 uSnowTopColor;
      uniform vec3 uSnowMidColor;
      uniform vec3 uSnowBaseColor;
      uniform vec3 uLightDir;
      uniform float uTime;

      varying float vSnowHeight;
      varying vec3 vNormal;
      varying vec3 vSurfNormal;
      varying vec3 vWorldPos;
      varying float vHeightRatio;
      varying vec3 vSwirlTint;
      varying float vSparkleSeed;

      void main() {
        if (vSnowHeight < 0.12) discard;

        vec3 N = normalize(vNormal);
        vec3 L = normalize(uLightDir);
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndotl = dot(N, L);

        // Soft, velvety powder-snow wrap illumination (smooth & natural, zero harsh cone edges)
        float powderLight = smoothstep(-0.32, 0.52, ndotl);
        float warmCrest   = smoothstep(0.05, 0.72, ndotl);

        // Subtle vertical warmth so adjacent tufts blend seamlessly without dark rings around their bases
        vec3 basePowder = mix(vSwirlTint, uSnowTopColor, 0.62 + 0.38 * smoothstep(0.0, 0.85, vHeightRatio));

        // Soft powdery berm highlight along freshly plowed edges
        float bermHighlight = smoothstep(1.52, 1.92, vSnowHeight);
        basePowder = mix(basePowder, vec3(1.0, 1.0, 1.0), bermHighlight * 0.58);

        // Gentle subsurface frost tint on freshly carved trench walls
        float cutEdge = smoothstep(0.12, 0.52, vSnowHeight) * (1.0 - smoothstep(0.52, 1.15, vSnowHeight));
        basePowder = mix(basePowder, mix(uSnowBaseColor, vec3(0.82, 0.94, 1.0), 0.55), cutEdge * 0.36);

        // Velvety shadow-to-sunlit powder transition + soft rim backscatter
        vec3 shadowTone = mix(uSnowBaseColor * 0.90, basePowder * 0.88, 0.55);
        vec3 litTone    = mix(basePowder, uSnowTopColor * 1.03, warmCrest);
        vec3 finalColor = mix(shadowTone, litTone, powderLight);

        // Vân tuyết viết bằng code (procedural-textures.js, tài liệu 66): lấy mẫu theo ba mặt phẳng toạ độ thế giới
        // (tuyết không có UV), gợn mềm và hạt sáng bám chặt mặt cầu, không trôi theo màn hình.
        if (uTexMix > 0.0) {
          vec3 tw = abs(normalize(vSurfNormal));
          tw = tw / (tw.x + tw.y + tw.z);
          vec3 tp = vWorldPos * 0.22;
          vec3 powder = texture2D(uSnowTex, tp.yz).rgb * tw.x + texture2D(uSnowTex, tp.xz).rgb * tw.y + texture2D(uSnowTex, tp.xy).rgb * tw.z;
          finalColor *= mix(vec3(1.0), powder, uTexMix);
          float sparkTex = smoothstep(0.985, 1.0, min(powder.r, powder.b));
          finalColor += vec3(1.0) * sparkTex * uTexMix * 0.5 * smoothstep(0.0, 0.5, ndotl);
        }

        float rimPowder = pow(1.0 - max(0.0, dot(normalize(vSurfNormal), V)), 2.6) * smoothstep(-0.2, 0.5, ndotl);
        finalColor += uSnowTopColor * rimPowder * 0.14;

        // 3D World-Space Crystalline Powder Glints (anchored to the 3D snow surface, never swimming in 2D screen space)
        vec3 H = normalize(L + V);
        float viewGlint = fract(sin(dot(floor(vWorldPos * 14.0), vec3(19.1, 73.7, 41.3)) + vSparkleSeed * 17.0) * 43758.5453);
        float specAlign = pow(max(0.0, dot(N, H)), 24.0);
        float glint = step(0.965, viewGlint) * specAlign * smoothstep(0.05, 0.45, ndotl);
        finalColor += vec3(1.0, 1.0, 1.0) * glint * 0.65;

        gl_FragColor = vec4(finalColor, 1.0);
      }
    `;

    // Deep, wide, plush oblate snow-pillow geometry anchored above the recessed planet core
    // Ít cụm hơn (máy yếu) thì mỗi cụm rộng hơn để mặt tuyết vẫn kín.
    const tuftSpread = Math.pow(135000 / TUFT_COUNT, 0.5);
    function makeTuftGeo(widthSeg, heightSeg) {
      const geo = new THREE.SphereGeometry(0.38, widthSeg, heightSeg);
      geo.scale(1.52 * tuftSpread, 0.78, 1.52 * tuftSpread);
      geo.translate(0, 0.22, 0);
      return geo;
    }
    const tuftGeo = makeTuftGeo(QUALITY.tuftSeg[0], QUALITY.tuftSeg[1]);

    const snowShaderMat = new THREE.ShaderMaterial({
      vertexShader: SNOW_TUFT_VERTEX,
      fragmentShader: SNOW_TUFT_FRAGMENT,
      uniforms: {
        uTime: { value: 0.0 },
        uTrailTuftScale: { value: Math.min(1, Math.pow(TUFT_COUNT / 90000, 0.5)) },
        uSnowTex: { value: null },
        uTexMix: { value: 0.0 },
        uSnowTopColor: { value: new THREE.Color(PLANET_THEMES[0].snowTop) },
        uSnowMidColor: { value: new THREE.Color(PLANET_THEMES[0].snowMid) },
        uSnowBaseColor: { value: new THREE.Color(PLANET_THEMES[0].snowShadow) },
        uLightDir: { value: sunDir }
      }
    });
    const snowTuftMat = snowShaderMat;

    // Vân tuyết viết bằng code (procedural-textures.js, docs/nghiep-vu/66-van-be-mat-bang-code.md): nạp sau khi cảnh đã hiện,
    // vẽ dần trong nền rồi phủ lên. Không bật ở hạng low và phone (trừ ?tex=on); tắt bằng ?tex=off; FPS thấp thì
    // degradeOnce() gỡ vân trước tiên.
    let snowTexOn = false;
    const SNOW_TEX_TIER = QUALITY.tier === 'high' || QUALITY.tier === 'mid';
    if ((SNOW_TEX_TIER || /[?&]tex=on\b/.test(location.search))) {
      const sc = document.createElement('script');
      sc.src = 'procedural-textures.js';
      sc.onload = () => {
        const TX = window.G9KTex;
        if (!TX || !TX.enabled()) return;
        TX.three(THREE, 'snow', { size: TX.pickSize(512), seed: 11 }).then((t) => {
          if (perf.step > 0 || !TX.enabled()) return;
          snowShaderMat.uniforms.uSnowTex.value = t.map;
          snowShaderMat.uniforms.uTexMix.value = 1.0;
          snowTexOn = true;
        });
      };
      document.head.appendChild(sc);
    }

    const snowInstancedMesh = new THREE.InstancedMesh(tuftGeo, snowShaderMat, TUFT_COUNT);
    const instanceNormals = new Float32Array(TUFT_COUNT * 3);
    const instanceUvs = new Float32Array(TUFT_COUNT * 2);
    const snowHeightArray = new Float32Array(TUFT_COUNT);
    const initialSnowHeights = new Float32Array(TUFT_COUNT);
    const baseRandomScales = initialSnowHeights;

    const _dummyObj = new THREE.Object3D();
    const _upAxis = new THREE.Vector3(0, 1, 0);
    const goldenRatio = (1 + Math.sqrt(5)) / 2;

    for (let i = 0; i < TUFT_COUNT; i++) {
      const y = 1 - (i / (TUFT_COUNT - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = (2 * Math.PI * i) / goldenRatio;

      const nx = Math.cos(theta) * radiusAtY;
      const nz = Math.sin(theta) * radiusAtY;
      const normal = new THREE.Vector3(nx, y, nz).normalize();

      // Anchor each plush powdery snow-pillow at PLANET_RADIUS - 0.24
      const pos = normal.clone().multiplyScalar(PLANET_RADIUS - 0.24);
      _dummyObj.position.copy(pos);
      _dummyObj.quaternion.setFromUnitVectors(_upAxis, normal);
      _dummyObj.rotateY(Math.random() * Math.PI * 2);
      _dummyObj.updateMatrix();
      snowInstancedMesh.setMatrixAt(i, _dummyObj.matrix);

      instanceNormals[i * 3]     = normal.x;
      instanceNormals[i * 3 + 1] = normal.y;
      instanceNormals[i * 3 + 2] = normal.z;

      const lon = Math.atan2(normal.z, normal.x);
      const lat = Math.acos(THREE.MathUtils.clamp(normal.y, -1, 1));
      instanceUvs[i * 2]     = (lon / (2 * Math.PI)) + 0.5;
      instanceUvs[i * 2 + 1] = lat / Math.PI;

      // Deep, lush rolling powder-snow depth at the start (1.24 to 1.62)
      const macroDrift = Math.sin(normal.x * 3.8 + normal.z * 3.2) * Math.cos(normal.y * 4.1) * 0.5 + 0.5;
      const mesoDune   = Math.sin(normal.z * 9.4 - normal.x * 7.6 + normal.y * 6.3) * 0.5 + 0.5;
      const microPowder = Math.random();
      const driftFactor = THREE.MathUtils.clamp(macroDrift * 0.52 + mesoDune * 0.30 + microPowder * 0.18, 0.0, 1.0);
      initialSnowHeights[i] = 1.24 + driftFactor * 0.38;
      snowHeightArray[i]    = initialSnowHeights[i];
    }

    const snowHeightAttr = new THREE.InstancedBufferAttribute(snowHeightArray, 1);
    snowHeightAttr.setUsage(THREE.DynamicDrawUsage);

    const instanceNormalAttr = new THREE.InstancedBufferAttribute(instanceNormals, 3);
    const instanceUvAttr = new THREE.InstancedBufferAttribute(instanceUvs, 2);
    function attachSnowAttributes(geo) {
      geo.setAttribute('aInstanceNormal', instanceNormalAttr);
      geo.setAttribute('aInstanceUv', instanceUvAttr);
      geo.setAttribute('aSnowHeight', snowHeightAttr);
    }
    attachSnowAttributes(tuftGeo);
    snowInstancedMesh.instanceMatrix.needsUpdate = true;
    planetGroup.add(snowInstancedMesh);

    // Bậc hạ chất lượng: đổi mọi cụm tuyết sang hình ít mặt hơn. Bộ đệm theo cụm dùng chung, không tạo lại.
    // 80 tam giác một cụm xuống 36; hạng đã dùng 36 thì xuống 20.
    let snowTuftsReduced = false;
    function reduceTuftGeometry() {
      snowTuftsReduced = true;
      const lowGeo = QUALITY.tuftSeg[0] > 6 ? makeTuftGeo(6, 4) : makeTuftGeo(5, 3);
      attachSnowAttributes(lowGeo);
      const oldGeo = snowInstancedMesh.geometry;
      snowInstancedMesh.geometry = lowGeo;
      // Bỏ bộ đệm theo cụm khỏi hình cũ trước khi dispose, nếu không three.js xoá luôn bộ đệm đang dùng chung.
      ['aInstanceNormal', 'aInstanceUv', 'aSnowHeight'].forEach((name) => oldGeo.deleteAttribute(name));
      oldGeo.dispose();
    }

    let clearedTuftCount = 0;

    // Chỉ đẩy lên card đồ hoạ dải cụm vừa đổi, không phải cả mảng.
    let snowDirtyLo = Infinity;
    let snowDirtyHi = -1;
    function markSnowDirty(lo, hi) {
      if (lo < snowDirtyLo) snowDirtyLo = lo;
      if (hi > snowDirtyHi) snowDirtyHi = hi;
    }
    /** Gọi ngay trước khi vẽ. three.js đặt lại updateRange.count = -1 sau khi đẩy xong. */
    function flushSnowHeights() {
      if (snowDirtyHi < snowDirtyLo) return;
      const range = snowHeightAttr.updateRange;
      if (range.count > 0) markSnowDirty(range.offset, range.offset + range.count - 1); // lần trước chưa đẩy
      range.offset = snowDirtyLo;
      range.count = snowDirtyHi - snowDirtyLo + 1;
      snowHeightAttr.needsUpdate = true;
      snowDirtyLo = Infinity;
      snowDirtyHi = -1;
    }

    function resetAllPlanetSnow() {
      for (let i = 0; i < TUFT_COUNT; i++) {
        snowHeightArray[i] = initialSnowHeights[i];
      }
      clearedTuftCount = 0;
      markSnowDirty(0, TUFT_COUNT - 1);
    }
    const resetSnowBlanket = resetAllPlanetSnow;

    // Fix 3: Snowy Turntable in SELECT — Softly depresses a tiny 0.65 footprint right under the plow blade
    // while keeping the entire turntable covered in lush, deep white alpine snow (NEVER exposing a bare purple pit!)
    function depressTurntableSnowFootprint(worldPos, footprintRadiusWorld = 0.65) {
      let bladePos = worldPos;
      if (typeof racersList !== 'undefined' && typeof activeRacerIdx !== 'undefined' && racersList[activeRacerIdx]) {
        const activeRacer = racersList[activeRacerIdx];
        if (activeRacer.augerMount) {
          const tmpAuger = new THREE.Vector3();
          activeRacer.augerMount.getWorldPosition(tmpAuger);
          if (tmpAuger.lengthSq() > 1.0) bladePos = tmpAuger;
        } else if (activeRacer.normal && activeRacer.forward) {
          bladePos = activeRacer.normal.clone().multiplyScalar(PLANET_RADIUS).addScaledVector(activeRacer.forward, 1.35);
        }
      }

      const wx = bladePos.x, wy = bladePos.y, wz = bladePos.z;
      const len = Math.hypot(wx, wy, wz);
      if (len < 1e-6) return 0;
      const invLen = 1.0 / len;
      const dirX = wx * invLen;
      const dirY = wy * invLen;
      const dirZ = wz * invLen;

      const clampedRadius = Math.min(0.65, footprintRadiusWorld);
      const angularCut = clampedRadius / PLANET_RADIUS;
      const maxAngle = angularCut * 1.45;
      const cosOuter = Math.cos(maxAngle);
      const sinOuter = Math.sin(maxAngle);
      const cosInner = Math.cos(angularCut * 0.85);

      const dirHoriz = Math.sqrt(Math.max(0.0, 1.0 - dirY * dirY));
      const yMax = (dirY >= cosOuter) ? 1.0 : Math.min(1.0, dirY * cosOuter + dirHoriz * sinOuter);
      const yMin = (-dirY >= cosOuter) ? -1.0 : Math.max(-1.0, dirY * cosOuter - dirHoriz * sinOuter);

      const iStart = Math.max(0, Math.floor(((1.0 - yMax) * 0.5) * (TUFT_COUNT - 1)) - 2);
      const iEnd   = Math.min(TUFT_COUNT - 1, Math.ceil(((1.0 - yMin) * 0.5) * (TUFT_COUNT - 1)) + 2);

      let dirtyLo = 0;
      let dirtyHi = -1;
      for (let i = iStart; i <= iEnd; i++) {
        const idx3 = i * 3;
        const dot = instanceNormals[idx3] * dirX + instanceNormals[idx3 + 1] * dirY + instanceNormals[idx3 + 2] * dirZ;
        if (dot > cosOuter) {
          const baseH = initialSnowHeights[i];
          if (dot > cosInner) {
            // Softly nestle snow under the plow blade to 0.82 (well above 0.14 discard, keeping 100% white snow coverage!)
            const depressedH = Math.min(snowHeightArray[i], 0.82);
            if (depressedH < snowHeightArray[i]) {
              snowHeightArray[i] = depressedH;
              if (dirtyHi < 0) dirtyLo = i;
              dirtyHi = i;
            }
          } else {
            const t = (cosInner - dot) / Math.max(1e-6, cosInner - cosOuter);
            const smoothT = t * t * (3.0 - 2.0 * t);
            const blendedH = THREE.MathUtils.lerp(0.82, baseH, smoothT);
            if (blendedH < snowHeightArray[i]) {
              snowHeightArray[i] = blendedH;
              if (dirtyHi < 0) dirtyLo = i;
              dirtyHi = i;
            }
          }
        }
      }

      if (dirtyHi >= 0) markSnowDirty(dirtyLo, dirtyHi);
      return 0;
    }

    // Fast O(1) Fibonacci Latitude-Band Index Slicing + Deep Alpine Snow-Berm Carving (up to 2.25 height)
    function carveSnowAtWorldPos(worldPos, carveRadiusWorld, pushBerm = true, isNetworkCarve = false) {
      // Fix 3 Guard: If called during SELECT turntable preview (e.g. legacy 2.8 radius call),
      // NEVER carve a bare purple crater! Redirect to tiny 0.65 snow-footprint depression under the plow blade.
      if (!isNetworkCarve && typeof matchState !== 'undefined' && matchState === 'SELECT') {
        return depressTurntableSnowFootprint(worldPos, 0.65);
      }

      const wx = worldPos.x, wy = worldPos.y, wz = worldPos.z;
      const len = Math.hypot(wx, wy, wz);
      if (len < 1e-6) return 0;
      const invLen = 1.0 / len;
      const dirX = wx * invLen;
      const dirY = wy * invLen;
      const dirZ = wz * invLen;

      const angularCut = carveRadiusWorld / PLANET_RADIUS;
      const maxAngle = angularCut * 1.22;
      const cosBermOuter = Math.cos(maxAngle);
      const sinBermOuter = Math.sin(maxAngle);
      const cosOuter = Math.cos(angularCut * 1.06);
      const cosInner = Math.cos(angularCut * 0.96);

      // Compute exact [yMin, yMax] spherical latitude band for O(1) Fibonacci index slicing
      const dirHoriz = Math.sqrt(Math.max(0.0, 1.0 - dirY * dirY));
      const yMax = (dirY >= cosBermOuter) ? 1.0 : Math.min(1.0, dirY * cosBermOuter + dirHoriz * sinBermOuter);
      const yMin = (-dirY >= cosBermOuter) ? -1.0 : Math.max(-1.0, dirY * cosBermOuter - dirHoriz * sinBermOuter);

      const iStart = Math.max(0, Math.floor(((1.0 - yMax) * 0.5) * (TUFT_COUNT - 1)) - 2);
      const iEnd   = Math.min(TUFT_COUNT - 1, Math.ceil(((1.0 - yMin) * 0.5) * (TUFT_COUNT - 1)) + 2);

      let newlyCleared = 0;
      let dirtyLo = 0;
      let dirtyHi = -1;

      for (let i = iStart; i <= iEnd; i++) {
        const idx3 = i * 3;
        const nx = instanceNormals[idx3];
        const ny = instanceNormals[idx3 + 1];
        const nz = instanceNormals[idx3 + 2];

        const dot = nx * dirX + ny * dirY + nz * dirZ;
        if (dot > cosBermOuter) {
          const currentH = snowHeightArray[i];
          if (dot > cosInner) {
            if (currentH > 0.12) {
              snowHeightArray[i] = 0.02;
              clearedTuftCount++;
              newlyCleared++;
              if (dirtyHi < 0) dirtyLo = i;
              dirtyHi = i;
            }
          } else if (dot > cosOuter) {
            // Smooth sloped powder-snow trench edge
            const edgeFactor = (cosInner - dot) / (cosInner - cosOuter);
            const smoothEdge = edgeFactor * edgeFactor * (3.0 - 2.0 * edgeFactor);
            const targetH = Math.min(currentH, 0.18 + smoothEdge * 0.72);
            if (targetH < currentH) {
              snowHeightArray[i] = targetH;
              if (dirtyHi < 0) dirtyLo = i;
              dirtyHi = i;
            }
          } else if (pushBerm && currentH >= (initialSnowHeights[i] || 1.42) * 0.92) {
            // Soft, pillowy powder berm pushed along the sides of the plowed path
            const bermNorm = (dot - cosBermOuter) / (cosOuter - cosBermOuter);
            const bermWave = Math.sin(bermNorm * Math.PI);
            const baseAlpineH = initialSnowHeights[i] || 1.42;
            const bermRidge = Math.max(baseAlpineH + 0.12, 1.54) + bermWave * 0.30;
            if (bermRidge > currentH) {
              snowHeightArray[i] = Math.min(1.94, bermRidge);
              if (dirtyHi < 0) dirtyLo = i;
              dirtyHi = i;
            }
          }
        }
      }

      if (dirtyHi >= 0) markSnowDirty(dirtyLo, dirtyHi);
      // Chơi cùng bạn: gửi chỗ vừa dọn cho cả phòng (tin snow:carve).
      if (newlyCleared > 0 && !isNetworkCarve) coopQueueCarve(wx, wy, wz, carveRadiusWorld);
      // Return density-normalized cleared count (15000 / 135000 = 1/9) so snowball mass & star coin economy scale smoothly
      return newlyCleared > 0 ? Math.max(1, Math.round(newlyCleared * (15000 / TUFT_COUNT))) : 0;
    }

    function regrowSnowAtWorldPos(worldPos, regrowRadiusWorld) {
      const wx = worldPos.x, wy = worldPos.y, wz = worldPos.z;
      const len = Math.hypot(wx, wy, wz);
      if (len < 1e-6) return 0;
      const invLen = 1.0 / len;
      const dirX = wx * invLen;
      const dirY = wy * invLen;
      const dirZ = wz * invLen;

      const angularCut = regrowRadiusWorld / PLANET_RADIUS;
      const cosInner = Math.cos(angularCut);
      const sinInner = Math.sin(angularCut);

      const dirHoriz = Math.sqrt(Math.max(0.0, 1.0 - dirY * dirY));
      const yMax = (dirY >= cosInner) ? 1.0 : Math.min(1.0, dirY * cosInner + dirHoriz * sinInner);
      const yMin = (-dirY >= cosInner) ? -1.0 : Math.max(-1.0, dirY * cosInner - dirHoriz * sinInner);

      const iStart = Math.max(0, Math.floor(((1.0 - yMax) * 0.5) * (TUFT_COUNT - 1)) - 2);
      const iEnd   = Math.min(TUFT_COUNT - 1, Math.ceil(((1.0 - yMin) * 0.5) * (TUFT_COUNT - 1)) + 2);

      let regrown = 0;
      let dirtyLo = 0;
      let dirtyHi = -1;
      for (let i = iStart; i <= iEnd; i++) {
        const currentH = snowHeightArray[i];
        const targetBase = initialSnowHeights[i];
        if (currentH >= targetBase * 0.92 && currentH <= targetBase * 1.15) continue;

        const idx3 = i * 3;
        const dot = instanceNormals[idx3] * dirX + instanceNormals[idx3 + 1] * dirY + instanceNormals[idx3 + 2] * dirZ;
        if (dot > cosInner) {
          if (currentH <= 0.14) {
            clearedTuftCount = Math.max(0, clearedTuftCount - 1);
          }
          snowHeightArray[i] = targetBase;
          regrown++;
          if (dirtyHi < 0) dirtyLo = i;
          dirtyHi = i;
        }
      }

      if (dirtyHi >= 0) markSnowDirty(dirtyLo, dirtyHi);
      return regrown;
    }


    // 3D Planetary Atmospheric Rim Glow Halo around the Planet Silhouette
    const PLANET_ATMO_VERTEX = `
      varying vec3 vNormal;
      varying vec3 vWorldPos;

      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPosition.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `;

    const PLANET_ATMO_FRAGMENT = `
      uniform vec3 uAtmoInnerColor;
      uniform vec3 uAtmoRimColor;
      uniform vec3 uLightDir;

      varying vec3 vNormal;
      varying vec3 vWorldPos;

      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uLightDir);

        // BackSide shell rim glow: strongest near planet limb, feathering smoothly to 0 at outer edge
        float viewDot = clamp( -dot(N, V), 0.0, 1.0 );
        float haloBand = smoothstep(0.02, 0.52, viewDot) * (1.0 - smoothstep(0.62, 0.96, viewDot));
        float sunWarmth = clamp(dot(-N, L) * 0.5 + 0.5, 0.0, 1.0);
        vec3 haloColor = mix(uAtmoRimColor, uAtmoInnerColor, sunWarmth * 0.65);

        gl_FragColor = vec4(haloColor, haloBand * 0.46);
      }
    `;

    const planetAtmoHaloGeo = new THREE.SphereGeometry(PLANET_RADIUS * 1.095, 64, 64);
    const planetAtmoHaloMat = new THREE.ShaderMaterial({
      vertexShader: PLANET_ATMO_VERTEX,
      fragmentShader: PLANET_ATMO_FRAGMENT,
      uniforms: {
        uAtmoInnerColor: { value: new THREE.Color('#f9c29b') },
        uAtmoRimColor: { value: new THREE.Color('#dff4ff') },
        uLightDir: { value: new THREE.Vector3(18, 28, 20).normalize() }
      },
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const planetAtmoHaloMesh = new THREE.Mesh(planetAtmoHaloGeo, planetAtmoHaloMat);
    planetGroup.add(planetAtmoHaloMesh);

    // Retained helper for backwards compatibility
    function createSoftSnowflakeTexture() {
      const canvas = document.createElement('canvas');
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext('2d');
      const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
      grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
      grad.addColorStop(0.38, 'rgba(245, 252, 255, 0.85)');
      grad.addColorStop(0.72, 'rgba(220, 242, 255, 0.28)');
      grad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
      const tex = new THREE.CanvasTexture(canvas);
      tex.needsUpdate = true;
      return tex;
    }

    /********************************************************************
     * UPGRADE 1: HEAVY WINTER BLIZZARD 3D SNOWFALL (4,500 3D SNOWFLAKES)
     * Tighter, richer atmospheric shell (PLANET_RADIUS + 1.2 to + 24.0)
     * with a custom gl_PointCoord soft snow-puff + crystalline core shader
     ********************************************************************/
    const SNOWFLAKE_COUNT = QUALITY.flakes;
    let activeSnowflakeCount = SNOWFLAKE_COUNT;
    const SNOWFLAKE_MIN_OFFSET = 1.2;
    const SNOWFLAKE_MAX_OFFSET = 24.0;

    const snowflakeGeo = new THREE.BufferGeometry();
    const snowflakePositions = new Float32Array(SNOWFLAKE_COUNT * 3);
    const snowflakeDriftData = new Float32Array(SNOWFLAKE_COUNT * 4); // [theta, phi, radius, phase]
    const snowflakeScales    = new Float32Array(SNOWFLAKE_COUNT);
    const snowflakePhases    = new Float32Array(SNOWFLAKE_COUNT);

    for (let s = 0; s < SNOWFLAKE_COUNT; s++) {
      // Bias slightly toward lower-to-mid atmospheric shell so near-surface snowfall feels lush and abundant
      const randBias = Math.pow(Math.random(), 1.18);
      const r = PLANET_RADIUS + SNOWFLAKE_MIN_OFFSET + randBias * (SNOWFLAKE_MAX_OFFSET - SNOWFLAKE_MIN_OFFSET);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const phase = Math.random() * Math.PI * 2;

      snowflakeDriftData[s * 4]     = theta;
      snowflakeDriftData[s * 4 + 1] = phi;
      snowflakeDriftData[s * 4 + 2] = r;
      snowflakeDriftData[s * 4 + 3] = phase;

      snowflakePositions[s * 3]     = r * Math.sin(phi) * Math.cos(theta);
      snowflakePositions[s * 3 + 1] = r * Math.cos(phi);
      snowflakePositions[s * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      // Mix of delicate powder flakes and plump foreground snow-puff clusters
      snowflakeScales[s] = (s % 7 === 0)
        ? (0.72 + Math.random() * 0.46)
        : (0.36 + Math.random() * 0.42);
      snowflakePhases[s] = phase;
    }

    const snowflakePosAttr = new THREE.BufferAttribute(snowflakePositions, 3);
    snowflakePosAttr.setUsage(THREE.DynamicDrawUsage);
    snowflakeGeo.setAttribute('position', snowflakePosAttr);
    snowflakeGeo.setAttribute('aFlakeScale', new THREE.BufferAttribute(snowflakeScales, 1));
    snowflakeGeo.setAttribute('aFlakePhase', new THREE.BufferAttribute(snowflakePhases, 1));

    const SNOWFLAKE_POINT_VERTEX = `
      attribute float aFlakeScale;
      attribute float aFlakePhase;

      uniform float uTime;
      uniform float uPixelRatio;

      varying float vPhase;
      varying float vDepthFade;

      void main() {
        vPhase = aFlakePhase;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        float dist = max(1.0, -mvPosition.z);

        // Gentle breathing pulse per snowflake puff
        float pulse = 0.92 + 0.14 * sin(uTime * 2.4 + aFlakePhase);
        gl_PointSize = clamp(aFlakeScale * pulse * (295.0 / dist) * uPixelRatio, 2.2, 26.0);

        // Smooth distance fade so far-side flakes blend into the twilight horizon
        vDepthFade = smoothstep(95.0, 26.0, dist);
        gl_Position = projectionMatrix * mvPosition;
      }
    `;

    const SNOWFLAKE_POINT_FRAGMENT = `
      uniform vec3 uColor;
      uniform float uTime;
      uniform float uOpacity;

      varying float vPhase;
      varying float vDepthFade;

      void main() {
        vec2 uv = gl_PointCoord * 2.0 - 1.0;
        float r = length(uv);
        if (r > 1.0) discard;

        // Rotating 6-ray subtle crystalline snow-star core inside a soft pillowy snow sphere
        float angle = atan(uv.y, uv.x) + vPhase + uTime * 0.45;
        float crystalRays = cos(angle * 6.0) * 0.5 + 0.5;

        // Soft 3D spherical snow-puff shading + bright crystalline heart
        float sphereBody = pow(clamp(1.0 - r * r, 0.0, 1.0), 1.35);
        float crystalCore = smoothstep(0.58, 0.08, r) * (0.78 + 0.22 * crystalRays * (1.0 - r));
        float outerFeather = smoothstep(1.0, 0.22, r);

        float alpha = clamp((sphereBody * 0.76 + crystalCore * 0.48) * outerFeather, 0.0, 1.0) * uOpacity * vDepthFade;
        if (alpha < 0.015) discard;

        // Subtle cool-ice rim to pure snow-white crystalline core
        vec3 puffColor = mix(uColor * 0.94, vec3(1.0, 1.0, 1.0), smoothstep(0.65, 0.0, r));
        gl_FragColor = vec4(puffColor, alpha);
      }
    `;

    const snowflakeMat = new THREE.ShaderMaterial({
      vertexShader: SNOWFLAKE_POINT_VERTEX,
      fragmentShader: SNOWFLAKE_POINT_FRAGMENT,
      uniforms: {
        uColor: { value: new THREE.Color(0xfff8fc) },
        uTime: { value: 0.0 },
        uOpacity: { value: 0.92 },
        uPixelRatio: { value: isSoftwareGl ? 1 : QUALITY.dpr }
      },
      transparent: true,
      depthWrite: false
    });
    // Expose .color alias so existing `snowflakeMat.color.setHex(...)` / `.set(...)` calls work seamlessly
    snowflakeMat.color = snowflakeMat.uniforms.uColor.value;

    const snowflakeCloud = new THREE.Points(snowflakeGeo, snowflakeMat);
    scene.add(snowflakeCloud);

    /********************************************************************
     * UPGRADE 2: 18 COZY SNOW-LADEN ALPINE PINE TREES, SNOW-CAPPED
     * STREET LAMPS, ICE ARCH, SNOWMAN & WOODEN SIGNPOST AROUND THE SPHERE
     ********************************************************************/
    const snowyLandmarkLanternGlows = [];
    const snowyLandmarkPineGroups = [];
    const landmarkWoodMat  = createAnimeToonMaterial(0xa0622d, 0x5c3214, 0xffd23f);
    const landmarkIceMat   = createAnimeToonMaterial(0xbfe9ff, 0x6aa8d6, 0xffffff);
    const landmarkCarrotMat = createAnimeToonMaterial(0xff8a2a, 0xc0510d, 0xffd23f);
    const landmarkScarfMat = createAnimeToonMaterial(0xe63956, 0x8c192b, 0xffd23f);
    const landmarkLampMat  = createAnimeToonMaterial(0xfff1b8, 0xffc94a, 0xffffff);

    function buildSnowPineTreeMesh(variantScale = 1.0) {
      const treeGroup = new THREE.Group();
      const trunkMat = typeof darkInkMat !== 'undefined' ? darkInkMat : createAnimeToonMaterial(0x28213d, 0x120d21, 0x4deeea);
      const foliageMat = typeof pineMat !== 'undefined' ? pineMat : createAnimeToonMaterial(0x2d6a4f, 0x1b4332, 0xa3f0d8);
      const snowCapMat = typeof sakuraWhiteMat !== 'undefined' ? sakuraWhiteMat : createAnimeToonMaterial(0xfffdf9, 0xd8d0eb, 0xffffff);

      // Plump basal snowdrift mound hugging the planet surface around the trunk
      const baseDrift = new THREE.Mesh(new THREE.SphereGeometry(0.54, 12, 10), snowCapMat);
      baseDrift.scale.set(1.35, 0.42, 1.35);
      baseDrift.position.y = 0.08;
      addCartoonOutline(baseDrift, 0.035);
      treeGroup.add(baseDrift);

      // Sturdy Alpine Cedar Trunk
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.68, 10), trunkMat);
      trunk.position.y = 0.32;
      addCartoonOutline(trunk, 0.038);
      treeGroup.add(trunk);

      // 3 Stacked Evergreen Bough Tiers, Each Topped with a Thick, Pillowy White Snow Cap & Snow-Puff Bolsters
      const tiers = [
        { y: 0.72, r: 0.74, h: 0.78, capY: 0.84, capR: 0.68, capH: 0.54, puffs: 6 },
        { y: 1.18, r: 0.58, h: 0.68, capY: 1.29, capR: 0.53, capH: 0.48, puffs: 5 },
        { y: 1.58, r: 0.42, h: 0.58, capY: 1.68, capR: 0.39, capH: 0.44, puffs: 4 }
      ];

      tiers.forEach((t, tierIdx) => {
        // Deep Alpine Pine Bough Cone
        const pineCone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 12), foliageMat);
        pineCone.position.y = t.y;
        addCartoonOutline(pineCone, 0.042);
        treeGroup.add(pineCone);

        // Thick Pillowy White Snow-Cap Cone Draped Over the Pine Bough
        const snowCapCone = new THREE.Mesh(new THREE.ConeGeometry(t.capR, t.capH, 12), snowCapMat);
        snowCapCone.scale.set(1.06, 1.0, 1.06);
        snowCapCone.position.y = t.capY;
        addCartoonOutline(snowCapCone, 0.036);
        treeGroup.add(snowCapCone);

        // Overhanging Plump Rounded Snow-Puff Bolsters Along the Bough Rim
        for (let p = 0; p < t.puffs; p++) {
          const ang = (p / t.puffs) * Math.PI * 2 + tierIdx * 0.52;
          const puff = new THREE.Mesh(new THREE.SphereGeometry(t.capR * 0.32, 10, 8), snowCapMat);
          puff.scale.set(1.28, 0.68, 1.15);
          puff.position.set(
            Math.cos(ang) * (t.capR * 0.78),
            t.capY - t.capH * 0.42,
            Math.sin(ang) * (t.capR * 0.78)
          );
          addCartoonOutline(puff, 0.028);
          treeGroup.add(puff);
        }
      });

      // Plump Snowball Tuft Finial at the Very Peak of the Pine Tree
      const topSnowPuff = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), snowCapMat);
      topSnowPuff.scale.set(1.12, 0.92, 1.12);
      topSnowPuff.position.y = 1.92;
      addCartoonOutline(topSnowPuff, 0.03);
      treeGroup.add(topSnowPuff);

      treeGroup.scale.setScalar(variantScale);
      return treeGroup;
    }

    // Snow-capped street lamp: dark iron post, warm lamp box, little snowy roof
    function buildSnowStreetLampMesh(variantScale = 1.0) {
      const lampGroup = new THREE.Group();
      const snowCapMat = sakuraWhiteMat;

      const baseSnowDrift = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), snowCapMat);
      baseSnowDrift.scale.set(1.3, 0.38, 1.3);
      baseSnowDrift.position.y = 0.06;
      addCartoonOutline(baseSnowDrift, 0.034);
      lampGroup.add(baseSnowDrift);

      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.22, 10), darkInkMat);
      foot.position.y = 0.14;
      addCartoonOutline(foot, 0.034);
      lampGroup.add(foot);

      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 1.5, 10), darkInkMat);
      post.position.y = 0.95;
      addCartoonOutline(post, 0.034);
      lampGroup.add(post);

      // Red-and-white candy stripe bands on the post (winter festive touch)
      [0.55, 0.85, 1.15].forEach((yb) => {
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.03, 8, 16), redTrimMat);
        band.rotation.x = Math.PI / 2;
        band.position.y = yb;
        lampGroup.add(band);
      });

      const lampFrame = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.08, 6), darkInkMat);
      lampFrame.position.y = 1.72;
      lampGroup.add(lampFrame);

      const lampGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.16, 0.36, 6), landmarkLampMat);
      lampGlass.position.y = 1.93;
      addCartoonOutline(lampGlass, 0.03);
      lampGroup.add(lampGlass);

      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), goldMat);
      bulb.position.y = 1.93;
      lampGroup.add(bulb);
      snowyLandmarkLanternGlows.push(bulb);

      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.22, 6), darkInkMat);
      roof.position.y = 2.21;
      addCartoonOutline(roof, 0.034);
      lampGroup.add(roof);

      const roofSnow = new THREE.Mesh(new THREE.SphereGeometry(0.27, 12, 8), snowCapMat);
      roofSnow.scale.set(1.15, 0.5, 1.15);
      roofSnow.position.y = 2.3;
      addCartoonOutline(roofSnow, 0.03);
      lampGroup.add(roofSnow);

      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), goldMat);
      knob.position.y = 2.44;
      lampGroup.add(knob);

      lampGroup.scale.setScalar(variantScale);
      return lampGroup;
    }

    // Ice arch: a half ring of chunky ice blocks with a snow ridge on top
    function buildSnowIceArchMesh(variantScale = 1.0) {
      const archGroup = new THREE.Group();
      const snowCapMat = sakuraWhiteMat;
      const blocks = 9;
      const radius = 0.78;
      for (let i = 0; i < blocks; i++) {
        const t = i / (blocks - 1);
        const ang = Math.PI * t;
        const block = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.26, 0.34), landmarkIceMat);
        block.position.set(Math.cos(ang) * radius, Math.sin(ang) * radius + 0.12, 0);
        block.rotation.z = ang - Math.PI / 2;
        addCartoonOutline(block, 0.03);
        archGroup.add(block);
        if (i > 0 && i < blocks - 1) {
          const puff = new THREE.Mesh(new THREE.SphereGeometry(0.15, 9, 7), snowCapMat);
          puff.scale.set(1.2, 0.6, 1.2);
          puff.position.set(Math.cos(ang) * (radius + 0.17), Math.sin(ang) * (radius + 0.17) + 0.12, 0);
          archGroup.add(puff);
        }
      }
      [-1, 1].forEach((side) => {
        const drift = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), snowCapMat);
        drift.scale.set(1.3, 0.45, 1.3);
        drift.position.set(side * radius, 0.06, 0);
        addCartoonOutline(drift, 0.03);
        archGroup.add(drift);
      });
      const starTop = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), goldMat);
      starTop.scale.set(1, 1.3, 0.45);
      starTop.position.y = radius + 0.46;
      addCartoonOutline(starTop, 0.03);
      archGroup.add(starTop);
      archGroup.scale.setScalar(variantScale * 1.15);
      return archGroup;
    }

    // Snowman: three snowballs, coal eyes, carrot nose, red scarf, twig arms
    function buildSnowmanMesh(variantScale = 1.0) {
      const manGroup = new THREE.Group();
      const snowCapMat = sakuraWhiteMat;
      [[0.42, 0.34], [0.31, 0.92], [0.23, 1.36]].forEach(([r, y]) => {
        const ball = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), snowCapMat);
        ball.position.y = y;
        addCartoonOutline(ball, 0.034);
        manGroup.add(ball);
      });
      [-1, 1].forEach((side) => {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), darkInkMat);
        eye.position.set(side * 0.08, 1.42, 0.2);
        manGroup.add(eye);
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.55, 6), landmarkWoodMat);
        arm.position.set(side * 0.46, 1.04, 0);
        arm.rotation.z = side * -1.05;
        addCartoonOutline(arm, 0.02);
        manGroup.add(arm);
      });
      [0.98, 0.82, 0.66].forEach((y) => {
        const button = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), darkInkMat);
        button.position.set(0, y, 0.3 - Math.abs(y - 0.92) * 0.25);
        manGroup.add(button);
      });
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 8), landmarkCarrotMat);
      nose.rotation.x = Math.PI / 2;
      nose.position.set(0, 1.35, 0.3);
      manGroup.add(nose);
      const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.06, 8, 18), landmarkScarfMat);
      scarf.rotation.x = Math.PI / 2;
      scarf.position.y = 1.16;
      addCartoonOutline(scarf, 0.025);
      manGroup.add(scarf);
      const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.3, 0.05), landmarkScarfMat);
      scarfTail.position.set(0.12, 1.0, 0.22);
      scarfTail.rotation.z = 0.2;
      manGroup.add(scarfTail);
      const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.22, 12), darkInkMat);
      hat.position.y = 1.66;
      addCartoonOutline(hat, 0.025);
      manGroup.add(hat);
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.035, 14), darkInkMat);
      brim.position.y = 1.56;
      manGroup.add(brim);
      manGroup.scale.setScalar(variantScale);
      return manGroup;
    }

    // Wooden signpost with two arrow boards, snow on top
    function buildSnowSignpostMesh(variantScale = 1.0) {
      const signGroup = new THREE.Group();
      const snowCapMat = sakuraWhiteMat;
      const drift = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), snowCapMat);
      drift.scale.set(1.3, 0.4, 1.3);
      drift.position.y = 0.05;
      addCartoonOutline(drift, 0.03);
      signGroup.add(drift);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 1.6, 8), landmarkWoodMat);
      post.position.y = 0.8;
      addCartoonOutline(post, 0.03);
      signGroup.add(post);
      [[1.32, 1, 0.15], [1.0, -1, -0.25]].forEach(([y, dir, yaw]) => {
        const board = new THREE.Group();
        board.position.y = y;
        board.rotation.y = yaw;
        signGroup.add(board);
        const plank = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.2, 0.06), landmarkWoodMat);
        plank.position.x = dir * 0.36;
        addCartoonOutline(plank, 0.026);
        board.add(plank);
        const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.0, 0.142, 0.06, 4, 1), landmarkWoodMat);
        tip.rotation.set(Math.PI / 2, 0, dir * Math.PI / 2);
        tip.rotation.y = Math.PI / 4;
        tip.position.x = dir * 0.76;
        board.add(tip);
        const snowLine = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.07, 0.1), snowCapMat);
        snowLine.position.set(dir * 0.36, 0.13, 0);
        board.add(snowLine);
      });
      const topSnow = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), snowCapMat);
      topSnow.scale.set(1.1, 0.65, 1.1);
      topSnow.position.y = 1.62;
      signGroup.add(topSnow);
      signGroup.scale.setScalar(variantScale * 1.05);
      return signGroup;
    }

    function buildSnowyPlanetLandmarks(targetPlanetGroup = planetGroup) {
      const landmarksRoot = new THREE.Group();
      landmarksRoot.name = 'SnowyPlanetLandmarks';

      // 18 Curated Scenic Spherical Positions (Non-colliding: >22° clear of all 4 Racer & 4 Boss spawns)
      const LANDMARK_PLACEMENTS = [
        // North Polar & High-Alpine Crown Ring
        { type: 'PINE',    dir: [ 0.00,  0.97,  0.24], scale: 1.18, yaw: 0.4 },
        { type: 'LAMP',    dir: [ 0.26,  0.94, -0.22], scale: 1.05, yaw: 1.2 },
        { type: 'PINE',    dir: [-0.28,  0.93, -0.24], scale: 1.12, yaw: 2.5 },

        // Upper-Mid Scenic Horizon Ring (Interleaved between the 4 pilot spawns)
        { type: 'PINE',    dir: [ 0.56,  0.60,  0.57], scale: 1.22, yaw: 0.9 },
        { type: 'ARCH',    dir: [-0.56,  0.60,  0.57], scale: 1.10, yaw: 0.7 },
        { type: 'PINE',    dir: [ 0.56,  0.60, -0.57], scale: 1.16, yaw: 2.1 },
        { type: 'LAMP',    dir: [-0.56,  0.60, -0.57], scale: 1.08, yaw: 1.8 },

        // Equatorial Alpine Vista Belt
        { type: 'PINE',    dir: [ 0.34,  0.14,  0.93], scale: 1.24, yaw: 1.5 },
        { type: 'LAMP',    dir: [-0.34,  0.14,  0.93], scale: 1.06, yaw: 2.8 },
        { type: 'SNOWMAN', dir: [ 0.93,  0.12,  0.34], scale: 1.12, yaw: 1.1 },
        { type: 'PINE',    dir: [ 0.93,  0.12, -0.34], scale: 1.15, yaw: 0.3 },
        { type: 'PINE',    dir: [ 0.34,  0.14, -0.93], scale: 1.20, yaw: 2.4 },
        { type: 'LAMP',    dir: [-0.34,  0.14, -0.93], scale: 1.04, yaw: 0.6 },
        { type: 'PINE',    dir: [-0.93,  0.12, -0.34], scale: 1.18, yaw: 1.9 },
        { type: 'SIGN',    dir: [-0.93,  0.12,  0.34], scale: 1.08, yaw: 2.7 },

        // Southern Glacial Peaks & Polar Cap
        { type: 'PINE',    dir: [ 0.00, -0.84,  0.54], scale: 1.16, yaw: 0.8 },
        { type: 'LAMP',    dir: [ 0.00, -0.84, -0.54], scale: 1.08, yaw: 2.2 },
        { type: 'PINE',    dir: [ 0.00, -0.98,  0.18], scale: 1.25, yaw: 1.4 }
      ];

      const upVec = new THREE.Vector3(0, 1, 0);

      LANDMARK_PLACEMENTS.forEach((cfg, idx) => {
        const normal = new THREE.Vector3(cfg.dir[0], cfg.dir[1], cfg.dir[2]).normalize();
        const anchor = new THREE.Group();

        // Embed slightly into the snow blanket so basal snowdrifts blend seamlessly into the sphere
        anchor.position.copy(normal).multiplyScalar(PLANET_RADIUS + 0.02);
        anchor.quaternion.setFromUnitVectors(upVec, normal);
        anchor.rotateY(cfg.yaw || (idx * 1.17));

        let propMesh = null;
        if (cfg.type === 'PINE') {
          propMesh = buildSnowPineTreeMesh(cfg.scale);
          snowyLandmarkPineGroups.push({ mesh: propMesh, phase: idx * 0.85, baseScale: cfg.scale });
        } else if (cfg.type === 'LAMP') {
          propMesh = buildSnowStreetLampMesh(cfg.scale);
        } else if (cfg.type === 'ARCH') {
          propMesh = buildSnowIceArchMesh(cfg.scale);
        } else if (cfg.type === 'SNOWMAN') {
          propMesh = buildSnowmanMesh(cfg.scale);
        } else {
          propMesh = buildSnowSignpostMesh(cfg.scale);
        }

        anchor.add(propMesh);
        landmarksRoot.add(anchor);
      });

      targetPlanetGroup.add(landmarksRoot);
      return landmarksRoot;
    }

    const snowyPlanetLandmarks = buildSnowyPlanetLandmarks(planetGroup);

    function updateDriftingSnowflakes(dt, elapsed) {
      // Sync shader time & pixel ratio for crystalline snowflake shimmer
      snowflakeMat.uniforms.uTime.value = elapsed;
      snowflakeCloud.rotation.y = elapsed * 0.042;
      snowflakeCloud.rotation.z = Math.sin(elapsed * 0.24) * 0.045;

      const minR = PLANET_RADIUS + SNOWFLAKE_MIN_OFFSET;
      const maxR = PLANET_RADIUS + SNOWFLAKE_MAX_OFFSET;
      const spanR = maxR - minR;

      for (let s = 0; s < activeSnowflakeCount; s++) {
        const idx4 = s * 4;
        const idx3 = s * 3;

        let theta = snowflakeDriftData[idx4];
        const phi = snowflakeDriftData[idx4 + 1];
        let r     = snowflakeDriftData[idx4 + 2];
        const phase = snowflakeDriftData[idx4 + 3];

        // Steady winter blizzard descent + gentle tangential swirl around the snow globe
        r -= (0.85 + (s % 6) * 0.18) * dt;
        if (r < minR) {
          r += spanR;
        }
        theta += (0.052 + Math.sin(elapsed * 0.65 + phase) * 0.032) * dt;
        const swayPhi = phi + Math.sin(elapsed * 0.90 + phase) * 0.022;

        snowflakeDriftData[idx4]     = theta;
        snowflakeDriftData[idx4 + 2] = r;

        const sinPhi = Math.sin(swayPhi);
        snowflakePositions[idx3]     = r * sinPhi * Math.cos(theta);
        snowflakePositions[idx3 + 1] = r * Math.cos(swayPhi);
        snowflakePositions[idx3 + 2] = r * sinPhi * Math.sin(theta);
      }
      snowflakePosAttr.needsUpdate = true;

      // Subtle cozy winter breeze sway on snow-laden pine trees & warm bulb pulse in street lamps
      for (let i = 0; i < snowyLandmarkPineGroups.length; i++) {
        const entry = snowyLandmarkPineGroups[i];
        entry.mesh.rotation.z = Math.sin(elapsed * 1.45 + entry.phase) * 0.028;
        entry.mesh.rotation.x = Math.cos(elapsed * 1.15 + entry.phase) * 0.022;
      }
      for (let i = 0; i < snowyLandmarkLanternGlows.length; i++) {
        const bulb = snowyLandmarkLanternGlows[i];
        const pulse = 0.92 + 0.1 * Math.sin(elapsed * 2.4 + i * 1.3);
        bulb.scale.setScalar(pulse);
      }
    }

    /********************************************************************
     * DOMAIN 4 (48-ROUND FACE DE-CLASHING + 96-ROUND BLENDER-TO-THREE.JS
     * 98%-ACCURATE CHARACTERS & MULTI-DOF ANIMATRONICS):
     *   - Pilot 0: 🦊 CHIP (Game9K fox mascot)
     *   - Pilot 1: 🐻 KUMA-TETSU (Kodiak Beast-Bulldozer — Agent 02)
     *   - Pilot 2: 🐰 USAGI-NOVA (Jackrabbit Cyber-Skater — Agent 03)
     *   - Pilot 3: 🐸 GAMA-KAZE (Horned Toad Sage — Agent 04)
     ********************************************************************/
/********************************************************************
 * AGENT 04 (CHARACTER ROUNDS 37-48 OF 48):
 * 1. 4-TIER UPGRADEABLE SNOW-AUGER RIGS (ROUNDS 37-40)
 * 2. TOWED REAR GIANT SNOWBALL ASSEMBLY & LEADER CROWN (ROUNDS 41-44)
 * 3. UNIFIED 60FPS CHARACTER ANIMATION CONTROLLER (ROUNDS 45-48)
 ********************************************************************/

// Pre-allocated Scratch Math Objects for Zero-GC 60fps Animation
const _animUp = new THREE.Vector3();
const _animFwd = new THREE.Vector3();
const _animRight = new THREE.Vector3();
const _animAxis = new THREE.Vector3();
const _animWorldPos = new THREE.Vector3();
const _animAugerPos = new THREE.Vector3();
const _animQuat = new THREE.Quaternion();
const _animTargetQuat = new THREE.Quaternion();
const _animBasisMat = new THREE.Matrix4();

const spinningParts = [];

/**
 * ROUNDS 37-40: 4-TIER UPGRADEABLE SNOW-AUGER RIGS
 * Builds all 4 distinct snow-clearing rigs on a pilot's `augerMount`:
 *  - Lv.1: Curved Alpine Dozer Blade + Tumbling Snow-Curl
 *  - Lv.2: Dual-Stage Helical Auger + Directional Snow-Chute
 *  - Lv.3: Heavy Alpine V-Wedge Highway Snowplow + Twin Snow-Curls
 *  - Lv.4: Cryo-Thermal Blizzard Melter + Twin 6-Fin Rotary Turbines
 */
// buildTier1Rig (optional): a pilot's own tier-1 tool, e.g. Chip's curved 9KPlow
// blade. It receives registerSpinner and returns a THREE.Group; tiers 2-6 stay shared.
function buildAugerRigsForMount(targetMount, primaryMat = crimsonRedMat, accentMat = goldMat, buildTier1Rig = null) {
  const mountRigs = [];
  const mountSpinningDrums = [];

  // Ground-Hugging Swath Indicator Ring (Round 37)
  const swathRingGeo = new THREE.RingGeometry(0.92, 1.06, 36);
  swathRingGeo.rotateX(-Math.PI / 2);
  const swathRingMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.68
  });
  const localSwathRing = new THREE.Mesh(swathRingGeo, swathRingMat);
  localSwathRing.position.set(0, -0.20, 0.12);
  targetMount.add(localSwathRing);

  const registerSpinner = (mesh, axis, speed) => {
    const entry = { mesh, axis, speed };
    spinningParts.push(entry);
    mountSpinningDrums.push(entry);
  };

  // ==================================================================
  // RIG LV.1 (ROUND 37): CURVED ALPINE DOZER BLADE + TUMBLING SNOW-CURL
  // ==================================================================
  const rig1 = buildTier1Rig ? buildTier1Rig(registerSpinner) : new THREE.Group();
  if (!buildTier1Rig) {
    // Central Concave Dozer Moldboard
    const bladeCenter1 = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.56, 0.14), accentMat);
    bladeCenter1.position.set(0, 0.14, 0.10);
    addCartoonOutline(bladeCenter1, 0.055);
    rig1.add(bladeCenter1);

    // Upper Spill-Guard Lip & Lower Hardened Scraper Edge
    const topSpillLip1 = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.10, 0.22), primaryMat);
    topSpillLip1.position.set(0, 0.42, 0.16);
    topSpillLip1.rotation.x = 0.28;
    addCartoonOutline(topSpillLip1, 0.045);
    rig1.add(topSpillLip1);

    const scraperEdge1 = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.09, 0.18), darkInkMat);
    scraperEdge1.position.set(0, -0.12, 0.18);
    addCartoonOutline(scraperEdge1, 0.04);
    rig1.add(scraperEdge1);

    // Twin Rear Hydraulic Push-Cylinders
    [-0.42, 0.42].forEach(xOff => {
      const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.36, 10), darkInkMat);
      piston.rotation.x = Math.PI / 2;
      piston.position.set(xOff, 0.08, -0.08);
      addCartoonOutline(piston, 0.035);
      rig1.add(piston);
    });

    // Angled Side Collector Wings
    [-0.70, 0.70].forEach(xOff => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.58, 0.28), primaryMat);
      wing.position.set(xOff, 0.14, 0.22);
      wing.rotation.y = xOff > 0 ? -0.38 : 0.38;
      addCartoonOutline(wing, 0.055);
      rig1.add(wing);
    });

    // Tumbling 3D Snow-Curl Cylinder + Spiral Snow Ribs inside the Blade Curve
    const snowRollGroup1 = new THREE.Group();
    snowRollGroup1.position.set(0, 0.06, 0.30);
    const snowRoll1 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.30, 14), sakuraWhiteMat);
    snowRoll1.rotation.z = Math.PI / 2;
    addCartoonOutline(snowRoll1, 0.045);
    snowRollGroup1.add(snowRoll1);

    [-0.42, 0, 0.42].forEach((rx, rIdx) => {
      const curlRib = new THREE.Mesh(
        new THREE.TorusGeometry(0.25, 0.045, 8, 14),
        rIdx === 1 ? cyanGlowMat : sakuraWhiteMat
      );
      curlRib.rotation.y = Math.PI / 2 + 0.22;
      curlRib.position.x = rx;
      addCartoonOutline(curlRib, 0.03);
      snowRollGroup1.add(curlRib);
    });
    rig1.add(snowRollGroup1);
    registerSpinner(snowRollGroup1, 'x', 18);
  }

  mountRigs.push(rig1);
  targetMount.add(rig1);

  // ==================================================================
  // RIG LV.2 (ROUND 38): DUAL-STAGE HELICAL AUGER + DIRECTIONAL SNOW-CHUTE
  // ==================================================================
  const rig2 = new THREE.Group();
  rig2.visible = false;

  // Heavy Snow-Blower Intake Housing & Side Skid Shoes
  const housing2 = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.64, 0.44), primaryMat);
  housing2.position.set(0, 0.18, 0.05);
  addCartoonOutline(housing2, 0.055);
  rig2.add(housing2);

  [-0.86, 0.86].forEach(xOff => {
    const sidePlate = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.66, 0.56), accentMat);
    sidePlate.position.set(xOff, 0.16, 0.14);
    addCartoonOutline(sidePlate, 0.045);
    rig2.add(sidePlate);
  });

  // Directional Snow-Chute Chimney + Upper Deflector Hood
  const chuteGroup2 = new THREE.Group();
  chuteGroup2.position.set(0.36, 0.52, 0.05);
  chuteGroup2.rotation.z = -0.32;

  const chuteBaseRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.045, 8, 14), darkInkMat);
  chuteBaseRing2.rotation.x = Math.PI / 2;
  chuteGroup2.add(chuteBaseRing2);

  const chute2 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.20, 0.64, 12), accentMat);
  chute2.position.y = 0.30;
  addCartoonOutline(chute2, 0.05);
  chuteGroup2.add(chute2);

  const chuteHood2 = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.18, 0.32), primaryMat);
  chuteHood2.position.set(-0.06, 0.64, 0.04);
  chuteHood2.rotation.z = -0.42;
  addCartoonOutline(chuteHood2, 0.045);
  chuteGroup2.add(chuteHood2);
  rig2.add(chuteGroup2);

  // Dual-Stage Helical Auger Drum + Central Torque Shaft + 7 Flights + Impeller
  const augerSpiral2 = new THREE.Group();
  augerSpiral2.position.set(0, 0.12, 0.30);

  const augerShaft2 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.62, 12), darkInkMat);
  augerShaft2.rotation.z = Math.PI / 2;
  addCartoonOutline(augerShaft2, 0.035);
  augerSpiral2.add(augerShaft2);

  for (let i = 0; i < 7; i++) {
    const xPos = (i - 3) * 0.22;
    const flight = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.26, 0.12, 12),
      i === 3 ? accentMat : cyanGlowMat
    );
    flight.rotation.z = Math.PI / 2 + (i < 3 ? 0.24 : i > 3 ? -0.24 : 0);
    flight.rotation.x = i * 0.9;
    flight.position.x = xPos;
    addCartoonOutline(flight, 0.042);
    augerSpiral2.add(flight);
  }
  rig2.add(augerSpiral2);
  registerSpinner(augerSpiral2, 'x', 22);

  mountRigs.push(rig2);
  targetMount.add(rig2);

  // ==================================================================
  // RIG LV.3 (ROUND 39): HEAVY ALPINE V-WEDGE HIGHWAY SNOWPLOW + TWIN SNOW-CURLS
  // ==================================================================
  const rig3 = new THREE.Group();
  rig3.visible = false;

  // Swept Left & Right V-Moldboards + Upper Deflector Brow Plates
  [-1, 1].forEach(side => {
    const vWing = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.66, 0.18), accentMat);
    vWing.position.set(side * 0.52, 0.16, 0.22);
    vWing.rotation.y = -side * 0.46;
    addCartoonOutline(vWing, 0.055);
    rig3.add(vWing);

    const browDeflector = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.12, 0.24), primaryMat);
    browDeflector.position.set(side * 0.52, 0.50, 0.26);
    browDeflector.rotation.y = -side * 0.46;
    browDeflector.rotation.x = 0.35;
    addCartoonOutline(browDeflector, 0.045);
    rig3.add(browDeflector);
  });

  // Central Reinforced V-Splitter Nose & Ice-Cleaver Crest
  const vNose = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.72, 8), primaryMat);
  vNose.position.set(0, 0.18, 0.50);
  addCartoonOutline(vNose, 0.055);
  rig3.add(vNose);

  const vCrest = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), cyanGlowMat);
  vCrest.position.set(0, 0.56, 0.52);
  addCartoonOutline(vCrest, 0.04);
  rig3.add(vCrest);

  // Twin Outbound Tumbling Snow-Curls at the V-Wedge Wingtips
  [-0.84, 0.84].forEach(xOff => {
    const curlCluster = new THREE.Group();
    curlCluster.position.set(xOff, 0.08, 0.36);

    const mainCurl = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), sakuraWhiteMat);
    addCartoonOutline(mainCurl, 0.045);
    curlCluster.add(mainCurl);

    const subSwirl = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 8, 12), cyanGlowMat);
    subSwirl.rotation.y = Math.PI / 2;
    addCartoonOutline(subSwirl, 0.03);
    curlCluster.add(subSwirl);

    rig3.add(curlCluster);
    registerSpinner(curlCluster, 'x', 20);
  });

  mountRigs.push(rig3);
  targetMount.add(rig3);

  // ==================================================================
  // RIG LV.4 (ROUND 40): CRYO-THERMAL BLIZZARD MELTER + TWIN 6-FIN ROTARY TURBINES
  // ==================================================================
  const rig4 = new THREE.Group();
  rig4.visible = false;

  // Wide Industrial Twin-Turbine Manifold Frame
  const twinFrame4 = new THREE.Mesh(new THREE.BoxGeometry(2.20, 0.70, 0.46), darkInkMat);
  twinFrame4.position.set(0, 0.20, 0.08);
  addCartoonOutline(twinFrame4, 0.055);
  rig4.add(twinFrame4);

  // Glowing Cryo-Thermal Melter Core Bars + Front Serrated Ice-Breaker Teeth
  const melterBar4 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.04, 12), primaryMat);
  melterBar4.rotation.z = Math.PI / 2;
  melterBar4.position.set(0, 0.56, 0.24);
  addCartoonOutline(melterBar4, 0.04);
  rig4.add(melterBar4);

  for (let t = -3; t <= 3; t++) {
    const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.20, 4), accentMat);
    tooth.rotation.x = Math.PI / 2;
    tooth.position.set(t * 0.28, -0.10, 0.34);
    addCartoonOutline(tooth, 0.03);
    rig4.add(tooth);
  }

  // Twin Outbound Chutes + Counter-Rotating 6-Fin Rotary Snow-Turbines
  [-0.56, 0.56].forEach((xOff, tIdx) => {
    const chute = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, 0.78, 12), accentMat);
    chute.position.set(xOff, 0.76, 0.08);
    chute.rotation.z = xOff > 0 ? -0.32 : 0.32;
    addCartoonOutline(chute, 0.055);
    rig4.add(chute);

    const chuteCap = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), primaryMat);
    chuteCap.position.set(xOff * 1.22, 1.12, 0.08);
    addCartoonOutline(chuteCap, 0.04);
    rig4.add(chuteCap);

    // Turbine Shroud Ring
    const shroud = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 10, 20), accentMat);
    shroud.position.set(xOff, 0.18, 0.32);
    addCartoonOutline(shroud, 0.035);
    rig4.add(shroud);

    // 6-Fin Rotary Turbine Rotor + Central Spinner Cone
    const rotor = new THREE.Group();
    rotor.position.set(xOff, 0.18, 0.36);
    for (let b = 0; b < 6; b++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 0.18), cyanGlowMat);
      fin.rotation.z = (b * Math.PI) / 3;
      addCartoonOutline(fin, 0.045);
      rotor.add(fin);
    }
    const hubCone = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.24, 10), primaryMat);
    hubCone.rotation.x = Math.PI / 2;
    hubCone.position.z = 0.10;
    addCartoonOutline(hubCone, 0.035);
    rotor.add(hubCone);

    rig4.add(rotor);
    registerSpinner(rotor, 'z', tIdx === 0 ? 28 : -28);
  });

  mountRigs.push(rig4);
  targetMount.add(rig4);


  // ==================================================================
  // RIG LV.5: ARCTIC MAMMOTH DUAL-DRUM QUAD-CHUTE EXCAVATOR
  // ==================================================================
  const rig5 = new THREE.Group();
  rig5.visible = false;

  const mammothFrame5 = new THREE.Mesh(new THREE.BoxGeometry(2.64, 0.78, 0.54), darkInkMat);
  mammothFrame5.position.set(0, 0.24, 0.10);
  addCartoonOutline(mammothFrame5, 0.055);
  rig5.add(mammothFrame5);

  const topShield5 = new THREE.Mesh(new THREE.BoxGeometry(2.70, 0.16, 0.42), primaryMat);
  topShield5.position.set(0, 0.66, 0.18);
  topShield5.rotation.x = 0.28;
  addCartoonOutline(topShield5, 0.048);
  rig5.add(topShield5);

  // Twin Curved Golden Mammoth Breaker Tusks
  [-1.18, 1.18].forEach(xOff => {
    const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.68, 10), accentMat);
    tusk.rotation.x = Math.PI * 0.42;
    tusk.rotation.z = xOff > 0 ? -0.18 : 0.18;
    tusk.position.set(xOff, 0.12, 0.48);
    addCartoonOutline(tusk, 0.042);
    rig5.add(tusk);
  });

  // Quad Directional Snow-Throw Chutes
  [-0.84, -0.28, 0.28, 0.84].forEach((xOff, cIdx) => {
    const chute5 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.18, 0.82, 12),
      cIdx % 2 === 0 ? accentMat : primaryMat
    );
    chute5.position.set(xOff, 0.84, 0.06);
    chute5.rotation.z = xOff > 0 ? -0.26 : 0.26;
    addCartoonOutline(chute5, 0.045);
    rig5.add(chute5);
  });

  // Dual Stacked Helical Crusher Drums
  [0.08, 0.42].forEach((yDrum, dIdx) => {
    const drumGroup5 = new THREE.Group();
    drumGroup5.position.set(0, yDrum, 0.38);
    const shaft5 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.48, 14), sakuraWhiteMat);
    shaft5.rotation.z = Math.PI / 2;
    addCartoonOutline(shaft5, 0.04);
    drumGroup5.add(shaft5);

    for (let f = -4; f <= 4; f++) {
      const blade5 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, 0.10, 12),
        (f + dIdx) % 2 === 0 ? cyanGlowMat : accentMat
      );
      blade5.rotation.z = Math.PI / 2 + (f < 0 ? 0.28 : -0.28);
      blade5.position.x = f * 0.26;
      addCartoonOutline(blade5, 0.038);
      drumGroup5.add(blade5);
    }
    rig5.add(drumGroup5);
    registerSpinner(drumGroup5, 'x', dIdx === 0 ? 28 : -32);
  });

  mountRigs.push(rig5);
  targetMount.add(rig5);

  // ==================================================================
  // RIG LV.6: PLANETARY GIGA-BORE OMEGA HARVESTER (TRIPLE TURBINE)
  // ==================================================================
  const rig6 = new THREE.Group();
  rig6.visible = false;

  const omegaFrame6 = new THREE.Mesh(new THREE.BoxGeometry(3.12, 0.86, 0.60), accentMat);
  omegaFrame6.position.set(0, 0.28, 0.12);
  addCartoonOutline(omegaFrame6, 0.058);
  rig6.add(omegaFrame6);

  const omegaCoreBar6 = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 3.04, 16), cyanGlowMat);
  omegaCoreBar6.rotation.z = Math.PI / 2;
  omegaCoreBar6.position.set(0, 0.74, 0.28);
  addCartoonOutline(omegaCoreBar6, 0.045);
  rig6.add(omegaCoreBar6);

  // 9 Front Diamond-Titanium Ice Cleaver Teeth
  for (let t = -4; t <= 4; t++) {
    const cleaver = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.28, 4), cyanGlowMat);
    cleaver.rotation.x = Math.PI / 2;
    cleaver.position.set(t * 0.34, -0.12, 0.44);
    addCartoonOutline(cleaver, 0.032);
    rig6.add(cleaver);
  }

  // Triple High-RPM 8-Fin Omega Cryo-Turbines + 3 Golden Exhaust Stacks
  [-0.96, 0.0, 0.96].forEach((xOff, tIdx) => {
    const stack6 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.96, 14), primaryMat);
    stack6.position.set(xOff, 0.92, 0.06);
    stack6.rotation.z = xOff === 0 ? 0 : (xOff > 0 ? -0.34 : 0.34);
    addCartoonOutline(stack6, 0.05);
    rig6.add(stack6);

    const shroud6 = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.06, 10, 24), accentMat);
    shroud6.position.set(xOff, 0.24, 0.42);
    addCartoonOutline(shroud6, 0.04);
    rig6.add(shroud6);

    const rotor6 = new THREE.Group();
    rotor6.position.set(xOff, 0.24, 0.46);
    for (let b = 0; b < 8; b++) {
      const fin6 = new THREE.Mesh(
        new THREE.BoxGeometry(0.84, 0.14, 0.20),
        b % 2 === 0 ? cyanGlowMat : sakuraWhiteMat
      );
      fin6.rotation.z = (b * Math.PI) / 4;
      addCartoonOutline(fin6, 0.04);
      rotor6.add(fin6);
    }
    const hub6 = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), accentMat);
    hub6.position.z = 0.12;
    addCartoonOutline(hub6, 0.035);
    rotor6.add(hub6);

    rig6.add(rotor6);
    registerSpinner(rotor6, 'z', tIdx === 1 ? -38 : 38);
  });

  mountRigs.push(rig6);
  targetMount.add(rig6);

  return {
    augerRigs: mountRigs,
    swathRingMesh: localSwathRing,
    swathRingMat,
    spinningDrums: mountSpinningDrums
  };
}


/**
 * ROUNDS 17-22 & 41-44: TOWED REAR GIANT SNOWBALL ASSEMBLY, DUAL HELICAL
 * COMPACTION STREAM RIBBONS, SLAM-READY ORBITING FROST AURA & 3D LEADER CROWN
 */
function buildRearSnowballTowAssembly(visualGroup, primaryMatOrHex = crimsonRedMat, accentMat = goldMat) {
  const resolvedPrimaryMat = (typeof primaryMatOrHex === 'number')
    ? createAnimeToonMaterial(primaryMatOrHex, 0x261a42, 0xffffff)
    : (primaryMatOrHex || crimsonRedMat);

  const snowballAnchor = new THREE.Group();
  snowballAnchor.position.set(0, 0.45 * 0.78, -(1.15 + 0.45 * 0.90));
  visualGroup.add(snowballAnchor);

  // Round 41: Telescopic Rear Tow Struts & Magnetic Cryo-Clamp Harness
  const towHarnessGroup = new THREE.Group();
  snowballAnchor.add(towHarnessGroup);

  const hitchCrossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.78, 10), darkInkMat);
  hitchCrossbar.rotation.z = Math.PI / 2;
  hitchCrossbar.position.set(0, 0.08, 0.92);
  addCartoonOutline(hitchCrossbar, 0.03);
  towHarnessGroup.add(hitchCrossbar);

  const towStruts = [];
  [-0.36, 0.36].forEach(tx => {
    const strutPivot = new THREE.Group();
    strutPivot.position.set(tx, 0.0, 0.56);

    // Outer Gold Hydraulic Sleeve
    const outerSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.68, 10), accentMat);
    outerSleeve.rotation.x = Math.PI / 2;
    outerSleeve.position.z = 0.24;
    addCartoonOutline(outerSleeve, 0.028);
    strutPivot.add(outerSleeve);

    // Inner Telescoping Piston Rod
    const innerRod = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.85, 8), darkInkMat);
    innerRod.rotation.x = Math.PI / 2;
    innerRod.position.z = -0.12;
    addCartoonOutline(innerRod, 0.022);
    strutPivot.add(innerRod);

    // Curved Cryo-Clamp Pad hugging the Snowball Equator
    const cryoClamp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.26), cyanGlowMat);
    cryoClamp.position.set(0, 0, -0.48);
    addCartoonOutline(cryoClamp, 0.03);
    strutPivot.add(cryoClamp);

    towHarnessGroup.add(strutPivot);
    towStruts.push({ strutPivot, innerRod, cryoClamp });
  });

  // Round 17: Dual Helical Snow-Stream Ribbons (Kept hidden so real 3D powder particles handle snow spray)
  const compactionRibbonGroup = new THREE.Group();
  compactionRibbonGroup.visible = false;
  snowballAnchor.add(compactionRibbonGroup);
  const compactionRibbons = [];

  // Round 42: Rolling Snowball Core + Soft Organic Powdery Snow Clumps (No Spiky Cones!)
  const snowballRollGroup = new THREE.Group();
  snowballAnchor.add(snowballRollGroup);

  const sbCoreMat = createAnimeToonMaterial(0xffffff, 0xd4e7f7, 0xffffff);
  const sbCoreMesh = new THREE.Mesh(new THREE.SphereGeometry(1.0, 24, 20), sbCoreMat);
  addCartoonOutline(sbCoreMesh, 0.055);
  snowballRollGroup.add(sbCoreMesh);

  // 10 Soft Rounded Powder-Snow Surface Cushions (No angular dodecahedrons or spiky octahedrons)
  const snowClumpDirs = [
    new THREE.Vector3(1.0, 0.2, 0.0).normalize(),
    new THREE.Vector3(-0.85, 0.45, 0.28).normalize(),
    new THREE.Vector3(0.22, -0.92, 0.32).normalize(),
    new THREE.Vector3(0.35, 0.42, -0.84).normalize(),
    new THREE.Vector3(-0.42, -0.45, -0.78).normalize(),
    new THREE.Vector3(0.0, 0.96, 0.24).normalize(),
    new THREE.Vector3(-0.62, -0.68, 0.38).normalize(),
    new THREE.Vector3(0.68, -0.25, 0.68).normalize(),
    new THREE.Vector3(-0.28, 0.78, -0.54).normalize(),
    new THREE.Vector3(0.54, 0.66, 0.48).normalize()
  ];
  snowClumpDirs.forEach((dir, cIdx) => {
    const clump = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10), sbCoreMat);
    clump.scale.set(1.18, 0.72, 1.18);
    clump.position.copy(dir).multiplyScalar(0.82);
    clump.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    addCartoonOutline(clump, 0.035);
    snowballRollGroup.add(clump);
  });

  // Round 20: Orbiting Frost-Crystal Aura Ring when `snowballRadius >= 1.15` (Slam Ready!)
  const frostAuraGroup = new THREE.Group();
  frostAuraGroup.visible = false;
  snowballAnchor.add(frostAuraGroup);

  const frostOuterTorusMat = new THREE.MeshBasicMaterial({
    color: 0x4deeea,
    transparent: true,
    opacity: 0.0,
    depthWrite: false
  });
  const frostOuterTorus = new THREE.Mesh(new THREE.TorusGeometry(1.28, 0.032, 8, 36), frostOuterTorusMat);
  frostOuterTorus.rotation.x = Math.PI * 0.44;
  frostAuraGroup.add(frostOuterTorus);

  const frostInnerTorusMat = new THREE.MeshBasicMaterial({
    color: 0xffd23f,
    transparent: true,
    opacity: 0.0,
    depthWrite: false
  });
  const frostInnerTorus = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.020, 8, 36), frostInnerTorusMat);
  frostInnerTorus.rotation.x = -Math.PI * 0.42;
  frostInnerTorus.rotation.y = 0.28;
  frostAuraGroup.add(frostInnerTorus);

  const frostOrbitCrystals = [];
  const orbitCrystalGeo = new THREE.OctahedronGeometry(0.145, 0);
  for (let c = 0; c < 8; c++) {
    const cMat = c % 2 === 0 ? cyanGlowMat : accentMat;
    const cMesh = new THREE.Mesh(orbitCrystalGeo, cMat);
    const baseAngle = (c / 8) * Math.PI * 2;
    cMesh.position.set(Math.cos(baseAngle) * 1.32, 0, Math.sin(baseAngle) * 1.32);
    addCartoonOutline(cMesh, 0.028);
    frostAuraGroup.add(cMesh);
    frostOrbitCrystals.push({ mesh: cMesh, baseAngle });
  }

  // Round 43: 3D Spinning Golden Leader Crown above #1 Largest Snowball
  const crownGroup = new THREE.Group();
  crownGroup.position.set(0, 1.55, 0);
  crownGroup.visible = false;

  const crownBand = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.35, 0.28, 6), goldMat);
  addCartoonOutline(crownBand, 0.045);
  crownGroup.add(crownBand);

  for (let p = 0; p < 6; p++) {
    const spikeMat = p % 2 === 0 ? resolvedPrimaryMat : cyanGlowMat;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 4), spikeMat);
    const ang = (p / 6) * Math.PI * 2;
    spike.position.set(Math.cos(ang) * 0.38, 0.24, Math.sin(ang) * 0.38);
    addCartoonOutline(spike, 0.03);
    crownGroup.add(spike);
  }

  const crownCenterGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), cyanGlowMat);
  crownCenterGem.position.set(0, 0.38, 0);
  addCartoonOutline(crownCenterGem, 0.03);
  crownGroup.add(crownCenterGem);

  snowballAnchor.add(crownGroup);

  return {
    snowballAnchor,
    towHarnessGroup,
    towStruts,
    compactionRibbonGroup,
    compactionRibbons,
    snowballRollGroup,
    sbCoreMat,
    sbCoreMesh,
    frostAuraGroup,
    frostOuterTorus,
    frostOuterTorusMat,
    frostInnerTorus,
    frostInnerTorusMat,
    frostOrbitCrystals,
    frostAuraBlend: 0.0,
    compactionStreamEnergy: 0.0,
    compactionPulse: 0.0,
    slamWakeAccum: 0.0,
    crownGroup,
    crownCenterGem
  };
}


function attachPilotBespokeSecondaryRig(
  racerId,
  visualGroup,
  headGroup,
  primaryMat,
  accentMat,
  darkMat = darkInkMat,
  whiteMat = sakuraWhiteMat
) {
  const bespoke = {
    // Shared Knockback Dizzy Stars Halo
    dizzyHalo: null,
    // Chip (id === 0)
    tailRootGroup: null,
    tailSeg2Group: null,
    tailTipGroup: null,
    leftEarGroup: null,
    rightEarGroup: null,
    // Kuma-Tetsu (id === 1)
    leftPauldron: null,
    rightPauldron: null,
    cyberMonocle: null,
    exhaustStacks: [],
    exhaustSmokePuffs: [],
    // Usagi-Nova (id === 2)
    leftEarBase: null,
    leftEarUpper: null,
    rightEarBase: null,
    rightEarUpper: null,
    puffTail: null,
    leftThrusterFlame: null,
    rightThrusterFlame: null,
    // Gama-Kaze (id === 3)
    throatSacMesh: null,
    scarfSegments: [],
    backScrollGroup: null
  };

  // Overhead 3D Dizzy Stars Halo (Visible during Knockback / Back-Fall)
  const dizzyHalo = new THREE.Group();
  dizzyHalo.position.set(0, 0.68, 0);
  dizzyHalo.visible = false;
  for (let s = 0; s < 3; s++) {
    const star = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.115, 0),
      s % 2 === 0 ? goldMat : cyanGlowMat
    );
    const ang = (s / 3) * Math.PI * 2;
    star.position.set(Math.cos(ang) * 0.46, 0, Math.sin(ang) * 0.46);
    addCartoonOutline(star, 0.04);
    dizzyHalo.add(star);
  }
  headGroup.add(dizzyHalo);
  bespoke.dizzyHalo = dizzyHalo;

  if (racerId === 0) {
    // PILOT 0: CHIP — tail and ears are bound by buildChipRacerMesh().
  } else if (racerId === 1) {
    // ----------------------------------------------------------------
    // PILOT 1: KUMA-TETSU (Spiked Pauldrons & Smoking Twin Exhaust Stacks)
    // ----------------------------------------------------------------
    [-0.38, 0.38].forEach((xOff, pIdx) => {
      const pauldronGroup = new THREE.Group();
      pauldronGroup.position.set(xOff, 0.98, 0.0);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 12), accentMat);
      addCartoonOutline(dome, 0.045);
      pauldronGroup.add(dome);

      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.22, 6), whiteMat);
      spike.position.set(xOff > 0 ? 0.14 : -0.14, 0.14, 0);
      spike.rotation.z = xOff > 0 ? -0.65 : 0.65;
      addCartoonOutline(spike, 0.03);
      pauldronGroup.add(spike);

      visualGroup.add(pauldronGroup);
      if (pIdx === 0) bespoke.leftPauldron = pauldronGroup;
      else bespoke.rightPauldron = pauldronGroup;
    });

    // Twin Diesel Exhaust Stacks + Pooled 3D Chugging Smoke Puffs
    [-0.19, 0.19].forEach((xOff, sIdx) => {
      const stackGroup = new THREE.Group();
      stackGroup.position.set(xOff, 0.94, -0.34);

      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.66, 10), darkMat);
      addCartoonOutline(pipe, 0.045);
      stackGroup.add(pipe);

      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.025, 8, 12), accentMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.33;
      stackGroup.add(rim);

      // 2 Pooled Smoke Puffs per Exhaust Stack
      for (let p = 0; p < 2; p++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), whiteMat);
        puff.position.set(0, 0.42 + p * 0.22, -0.05);
        addCartoonOutline(puff, 0.03);
        stackGroup.add(puff);
        bespoke.exhaustSmokePuffs.push({
          mesh: puff,
          phaseOffset: sIdx * 0.5 + p * 0.5
        });
      }

      visualGroup.add(stackGroup);
      bespoke.exhaustStacks.push(stackGroup);
    });

  } else if (racerId === 2) {
    // ----------------------------------------------------------------
    // PILOT 2: USAGI-NOVA (2-Segment Jackrabbit Ears & Ankle Jet-Thrusters)
    // ----------------------------------------------------------------
    [-0.19, 0.19].forEach((xOff, eIdx) => {
      const earBase = new THREE.Group();
      earBase.position.set(xOff, 0.36, -0.06);
      earBase.rotation.x = -0.32;
      earBase.rotation.z = xOff > 0 ? -0.18 : 0.18;

      const lowerSeg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.105, 0.44, 12), primaryMat);
      lowerSeg.position.y = 0.22;
      addCartoonOutline(lowerSeg, 0.045);
      earBase.add(lowerSeg);

      const earUpper = new THREE.Group();
      earUpper.position.set(0, 0.42, 0);
      earUpper.rotation.x = -0.22;

      const upperSeg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.075, 0.44, 12), primaryMat);
      upperSeg.position.y = 0.22;
      addCartoonOutline(upperSeg, 0.045);
      earUpper.add(upperSeg);

      const upperTip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.16, 10), accentMat);
      upperTip.position.y = 0.48;
      addCartoonOutline(upperTip, 0.035);
      earUpper.add(upperTip);

      earBase.add(earUpper);
      headGroup.add(earBase);

      if (eIdx === 0) {
        bespoke.leftEarBase = earBase;
        bespoke.leftEarUpper = earUpper;
      } else {
        bespoke.rightEarBase = earBase;
        bespoke.rightEarUpper = earUpper;
      }
    });

    // Fluffy Cotton Puff Tail
    const puffTail = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), whiteMat);
    puffTail.position.set(0, 0.46, -0.36);
    addCartoonOutline(puffTail, 0.045);
    visualGroup.add(puffTail);
    bespoke.puffTail = puffTail;

    // Dual Ankle Jet-Thruster Nozzles + Pulsing Plasma Afterburner Cones
    [-0.22, 0.22].forEach((xOff, tIdx) => {
      const thrusterGroup = new THREE.Group();
      thrusterGroup.position.set(xOff, 0.24, -0.16);

      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.085, 0.20, 10), darkMat);
      nozzle.rotation.x = Math.PI / 2;
      addCartoonOutline(nozzle, 0.03);
      thrusterGroup.add(nozzle);

      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.34, 8), cyanGlowMat);
      flame.rotation.x = -Math.PI / 2;
      flame.position.z = -0.24;
      addCartoonOutline(flame, 0.025);
      thrusterGroup.add(flame);

      visualGroup.add(thrusterGroup);
      if (tIdx === 0) bespoke.leftThrusterFlame = flame;
      else bespoke.rightThrusterFlame = flame;
    });

  } else if (racerId === 3) {
    // ----------------------------------------------------------------
    // PILOT 3: GAMA-KAZE (Pulsing Vocal Sac, 4-Segment Scarf & Scroll)
    // ----------------------------------------------------------------
    const throatSacMesh = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 14), whiteMat);
    throatSacMesh.scale.set(1.22, 0.72, 1.15);
    throatSacMesh.position.set(0, -0.14, 0.24);
    addCartoonOutline(throatSacMesh, 0.045);
    headGroup.add(throatSacMesh);
    bespoke.throatSacMesh = throatSacMesh;

    // 4-Segment Articulated Billowing Shinobi Scarf
    let parentScarfNode = visualGroup;
    for (let s = 0; s < 4; s++) {
      const segPivot = new THREE.Group();
      segPivot.position.set(0, s === 0 ? 1.04 : 0.0, s === 0 ? -0.30 : -0.34);

      const segMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.30 - s * 0.035, 0.08, 0.38),
        s % 2 === 0 ? whiteMat : accentMat
      );
      segMesh.position.z = -0.18;
      addCartoonOutline(segMesh, 0.032);
      segPivot.add(segMesh);

      parentScarfNode.add(segPivot);
      bespoke.scarfSegments.push(segPivot);
      parentScarfNode = segPivot;
    }

    // Bobbing Back Scroll
    const backScrollGroup = new THREE.Group();
    backScrollGroup.position.set(0, 0.88, -0.38);
    const scrollBody = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.88, 14), accentMat);
    scrollBody.rotation.z = Math.PI / 2;
    addCartoonOutline(scrollBody, 0.05);
    backScrollGroup.add(scrollBody);

    [-0.46, 0.46].forEach(sx => {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.08, 12), darkMat);
      cap.rotation.z = Math.PI / 2;
      cap.position.x = sx;
      addCartoonOutline(cap, 0.035);
      backScrollGroup.add(cap);
    });
    visualGroup.add(backScrollGroup);
    bespoke.backScrollGroup = backScrollGroup;
  }

  return bespoke;
}

/**
 * ROUNDS 41-48: UNIFIED 60FPS CHARACTER ANIMATION & TOWED SNOWBALL CONTROLLER
 * Updates:
 *  1. 3D Crescent Slash Wave + Auger Thrust + Spinning Drums/Turbines
 *  2. 3-Stage Knockback Tumble -> Flat Back-Fall + Dizzy Stars -> Kip-Up Handspring
 *  3. Towed Rear Giant Snowball Growth, Telescopic Struts, Leader Crown & Bowling Slam (+Z)
 *  4. All 4 Pilots' Bespoke Secondary Animations (Chip, Kuma-Tetsu, Usagi-Nova, Gama-Kaze)
 */
function updateCharacterAnimationSystem(racer, idx, dt, rawDt, elapsed) {
  if (!racer) return;

  const dashProg = racer.dashAttackTimer > 0 ? (racer.dashAttackTimer / 0.42) : 0.0;
  const dashWave = Math.sin(dashProg * Math.PI);
  const recoilWave = racer.recoilTimer > 0 ? Math.sin((racer.recoilTimer / 0.28) * Math.PI) : 0.0;

  // ------------------------------------------------------------------
  // 1. AUGER MOUNT THRUST, CRESCENT SLASH ARCS & SWATH RING GAUGE
  // ------------------------------------------------------------------
  if (racer.augerMount) {
    racer.augerMount.position.z = 1.42 + dashWave * 0.58;
  }
  if (racer.strikeArcMat) {
    racer.strikeArcMat.opacity = racer.dashAttackTimer > 0 ? 0.95 : 0.0;
  }
  if (racer.strikeCrossArcMat) {
    racer.strikeCrossArcMat.opacity = racer.dashAttackTimer > 0 ? 0.92 : 0.0;
  }
  if (racer.swathRingMesh) {
    const swathScale = [0, 1.0, 1.32, 1.66, 2.04, 2.46, 2.92][racer.rigTier || 1];
    racer.swathRingMesh.scale.setScalar(swathScale);
  }
  if (racer.augerRigs) {
    const activeTierIdx = Math.max(0, Math.min(5, (racer.rigTier || 1) - 1));
    for (let t = 0; t < racer.augerRigs.length; t++) {
      racer.augerRigs[t].visible = (t === activeTierIdx);
    }
  }
  if (racer.spinningDrums) {
    const spinBoost = (racer.isPlowingSnow || dashWave > 0.05) ? (1.0 + (racer.speed || 0) * 0.14 + dashWave * 1.6) : 0.0;
    for (let d = 0; d < racer.spinningDrums.length; d++) {
      const part = racer.spinningDrums[d];
      if (part.mesh && part.axis) {
        part.mesh.rotation[part.axis] += part.speed * spinBoost * dt;
      } else if (part.rotation) {
        part.rotation.x += (racer.speed * 1.8 + 6.0) * dt;
      }
    }
  }

  // ------------------------------------------------------------------


  // ------------------------------------------------------------------
  // 2. TOWED REAR GIANT SNOWBALL ASSEMBLY (3X LARGER MAX SCALE CAP = 8.0!)
  // ------------------------------------------------------------------
  if (racer.snowballAnchor && racer.snowballRollGroup) {
    racer.snowballRadius = Math.max(0.55, racer.snowballRadius || 0.55);
    const sbScale = racer.snowballRadius;
    // 3x Larger 3D visual scale cap: grows from 0.45 up to 8.0 local (3x larger than the old 2.65 cap!)
    const MAX_SNOWBALL_VISUAL_SCALE = 8.0;
    const rawVisualSbScale = Math.min(MAX_SNOWBALL_VISUAL_SCALE, 0.45 + (sbScale - 0.55) * 0.68);
    const visualSbScale = (typeof matchState !== 'undefined' && matchState === 'SELECT')
      ? Math.min(0.62, rawVisualSbScale)
      : rawVisualSbScale;
    racer.visualSbScale = visualSbScale;

    // Squash-and-stretch during forward Universal Snowball Smash (+Z) or Boss Impact Recoil
    const squash = 1.0 + dashWave * 0.28 - recoilWave * 0.16;
    racer.snowballRollGroup.scale.set(visualSbScale * squash, visualSbScale / squash, visualSbScale * squash);

    // Angular rolling velocity inversely proportional to snowball radius
    const linearRollSpeed = (racer.speed || 0) + dashWave * 30.0;
    racer.snowballRollGroup.rotation.x += (linearRollSpeed * dt) / Math.max(0.55, sbScale);
    racer.snowballRollGroup.rotation.z = Math.sin(elapsed * 3.2 + idx) * 0.06;

    // Spherical-tangency Tow Position (-Z) lerping smoothly to Forward Universal Smash (+Z) on [Space / Click]
    // Use 1.28x radius clearance so outer snow clumps (1.19x) never swallow or occlude the character
    const towZ = -(1.38 + visualSbScale * 1.28);
    const slamZ = 2.35 + visualSbScale * 1.18;
    const targetSurfR = PLANET_RADIUS + visualSbScale * 0.95 + 0.10;
    const towY = Math.sqrt(Math.max(1.0, targetSurfR * targetSurfR - towZ * towZ)) - PLANET_RADIUS;
    const slamY = Math.sqrt(Math.max(1.0, targetSurfR * targetSurfR - slamZ * slamZ)) - PLANET_RADIUS + 0.34;
    racer.snowballAnchor.position.set(
      0,
      THREE.MathUtils.lerp(towY, slamY, dashWave),
      THREE.MathUtils.lerp(towZ, slamZ, dashWave)
    );

    // Adjust Telescopic Rear Tow Struts to bridge Pilot Waist <-> 3x Giant Snowball Equator
    if (racer.towStruts) {
      const strutScaleZ = THREE.MathUtils.clamp(0.68 + visualSbScale * 0.52, 0.72, 5.2);
      for (let s = 0; s < racer.towStruts.length; s++) {
        const st = racer.towStruts[s];
        st.strutPivot.position.x = (s === 0 ? -1 : 1) * (0.28 + Math.min(2.4, visualSbScale * 0.24));
        st.strutPivot.scale.z = strutScaleZ * (1.0 - dashWave * 0.35);
      }
    }

    // Dual Helical Snow-Stream Compaction Ribbons when actively plowing snow
    if (racer.compactionRibbons) {
      const targetEnergy = (racer.isPlowingSnow && matchState === 'PLAYING') ? 0.72 : 0.0;
      racer.compactionStreamEnergy = THREE.MathUtils.lerp(racer.compactionStreamEnergy || 0, targetEnergy, Math.min(1.0, dt * 8.0));
      for (let rIdx = 0; rIdx < racer.compactionRibbons.length; rIdx++) {
        const rib = racer.compactionRibbons[rIdx];
        if (rib.mat) {
          rib.mat.opacity = racer.compactionStreamEnergy * (0.65 + 0.35 * Math.sin(elapsed * 14.0 + rIdx * Math.PI));
        }
      }
    }

    // Orbiting Frost-Crystal Aura Ring when snowballRadius >= 1.5
    if (racer.frostAuraGroup) {
      const showAura = sbScale >= 1.50 && matchState === 'PLAYING';
      racer.frostAuraGroup.visible = showAura;
      if (showAura) {
        racer.frostAuraGroup.scale.setScalar(visualSbScale);
        if (racer.frostOuterTorus) racer.frostOuterTorus.rotation.z = elapsed * 1.8;
        if (racer.frostInnerTorus) racer.frostInnerTorus.rotation.z = -elapsed * 2.4;
        if (racer.frostOuterTorusMat) racer.frostOuterTorusMat.opacity = 0.38;
        if (racer.frostInnerTorusMat) racer.frostInnerTorusMat.opacity = 0.32;
        if (racer.frostOrbitCrystals) {
          for (let c = 0; c < racer.frostOrbitCrystals.length; c++) {
            const fc = racer.frostOrbitCrystals[c];
            const ang = fc.baseAngle + elapsed * 2.2;
            fc.mesh.position.set(Math.cos(ang) * 1.32, Math.sin(elapsed * 4.0 + c) * 0.10, Math.sin(ang) * 1.32);
            fc.mesh.rotation.y = elapsed * 3.5;
          }
        }
      }
    }

    // 3D Spinning Golden Leader Crown above #1 Largest Snowball
    if (racer.crownGroup && racer.crownGroup.visible) {
      racer.crownGroup.position.y = visualSbScale + 0.48 + Math.sin(elapsed * 5.0) * 0.08;
      racer.crownGroup.rotation.y = elapsed * 2.4;
      racer.crownGroup.rotation.z = Math.sin(elapsed * 3.0) * 0.08;
      if (racer.crownCenterGem) {
        racer.crownCenterGem.rotation.y = -elapsed * 4.8;
      }
    }
  }

  // 3. KNOCKBACK TUMBLE -> BACK-FALL + DIZZY STARS -> KIP-UP HANDSPRING
  // ------------------------------------------------------------------
  const dizzyNode = (racer.bespoke && racer.bespoke.dizzyHalo) || racer.dizzyHalo;

  if (racer.knockbackState && racer.knockbackState !== 'NONE') {
    racer.knockbackTimer -= dt;
    racer.speed = 0;

    if (racer.knockbackTimer > 0.55) {
      // Spherical Knockback Slide along Great Circle
      const slideDecay = Math.max(0, (racer.knockbackTimer - 0.55) / 1.0);
      const kbStep = (8.8 * slideDecay * dt) / PLANET_RADIUS;
      _animAxis.crossVectors(racer.normal, racer.knockbackVel).normalize();
      if (_animAxis.lengthSq() > 0.001) {
        _animQuat.setFromAxisAngle(_animAxis, kbStep);
        racer.normal.applyQuaternion(_animQuat).normalize();
        racer.forward.applyQuaternion(_animQuat).normalize();
      }

      // Phase 1 (Airborne Arc) -> Phase 2 (Flat on Back in Snow)
      const fallProg = Math.min(1.0, (1.55 - racer.knockbackTimer) / 0.45);
      const airArc = racer.knockbackTimer > 1.05
        ? Math.sin(((1.55 - racer.knockbackTimer) / 0.50) * Math.PI) * 0.95
        : 0.10;

      racer.visualGroup.position.y = airArc;
      racer.visualGroup.rotation.x = -Math.PI * 0.48 * fallProg;
      racer.visualGroup.rotation.z = Math.sin(elapsed * 18.0) * 0.08 * (1.0 - fallProg);

      // Orbiting 3D Overhead Dizzy Stars
      if (dizzyNode) {
        dizzyNode.visible = true;
        dizzyNode.rotation.y += dt * 9.5;
        dizzyNode.position.y = 0.68 + Math.sin(elapsed * 7.0) * 0.06;
      }

      // Frantic Flailing Arms & Boots while Flat on Back
      const flail = Math.sin(elapsed * 26.0) * 0.78;
      if (racer.leftLeg && racer.rightLeg) {
        racer.leftLeg.rotation.x = flail;
        racer.rightLeg.rotation.x = -flail;
      }
      if (racer.leftArm && racer.rightArm) {
        racer.leftArm.rotation.x = Math.PI * 0.5 + flail * 0.65;
        racer.rightArm.rotation.x = Math.PI * 0.5 - flail * 0.65;
      }

    } else if (racer.knockbackTimer > 0) {
      // Phase 3: Acrobatic Anime Kip-Up Handspring Recovery (0.55s -> 0.0s)
      racer.knockbackState = 'RECOVERING';
      const recProg = 1.0 - (racer.knockbackTimer / 0.55);
      const handspringVault = Math.sin(recProg * Math.PI) * 0.68;

      racer.visualGroup.position.y = handspringVault;
      racer.visualGroup.rotation.x = -Math.PI * 0.48 * (1.0 - recProg) + Math.sin(recProg * Math.PI) * 0.35;
      racer.visualGroup.rotation.z = 0;

      if (racer.leftLeg && racer.rightLeg) {
        const tuck = Math.sin(recProg * Math.PI) * 0.85;
        racer.leftLeg.rotation.x = -tuck;
        racer.rightLeg.rotation.x = -tuck;
      }
      if (racer.leftArm && racer.rightArm) {
        racer.leftArm.rotation.x = Math.PI / 3;
        racer.rightArm.rotation.x = Math.PI / 3;
      }
    } else {
      // Fully Recovered & Upright!
      racer.knockbackState = 'NONE';
      racer.knockbackTimer = 0;
      racer.visualGroup.position.set(0, 0, 0);
      racer.visualGroup.rotation.set(0, 0, 0);
      if (dizzyNode) dizzyNode.visible = false;
      if (racer.leftLeg && racer.rightLeg) {
        racer.leftLeg.rotation.x = 0;
        racer.rightLeg.rotation.x = 0;
        racer.leftLeg.position.y = 0.21;
        racer.rightLeg.position.y = 0.21;
      }
    }
    return;
  }

  if (dizzyNode && dizzyNode.visible) {
    dizzyNode.visible = false;
  }

  // ------------------------------------------------------------------
  // 4. ACTIVE LOCOMOTION GAIT & BESPOKE PER-PILOT SECONDARY ANIMATIONS
  // ------------------------------------------------------------------
  const speed = racer.speed || 0;
  const speedRatio = THREE.MathUtils.clamp(speed / 14.0, 0.0, 1.5);
  racer.walkCycle = (racer.walkCycle || 0) + speed * dt * 3.2;
  racer.walkPhase = racer.walkCycle;
  const wc = racer.walkCycle;

  // Forward Aerodynamic Dash Lunge Pose
  racer.visualGroup.rotation.x = dashWave * 0.30 + speedRatio * 0.08;

  if (speed > 0.2) {
    const strideSin = Math.sin(wc);
    if (racer.leftLeg && racer.rightLeg) {
      racer.leftLeg.rotation.x = strideSin * 0.58;
      racer.rightLeg.rotation.x = -strideSin * 0.58;
      racer.leftLeg.position.y = 0.21 + Math.max(0, strideSin) * 0.16;
      racer.rightLeg.position.y = 0.21 + Math.max(0, -strideSin) * 0.16;
    }
    if (racer.leftArm && racer.rightArm) {
      racer.leftArm.rotation.x = Math.PI / 3.1 + dashWave * 0.62 - strideSin * 0.14;
      racer.rightArm.rotation.x = Math.PI / 3.1 + dashWave * 0.62 + strideSin * 0.14;
    }
    racer.visualGroup.position.y = Math.abs(strideSin) * 0.12;
  } else {
    if (racer.leftLeg && racer.rightLeg) {
      racer.leftLeg.rotation.x = THREE.MathUtils.lerp(racer.leftLeg.rotation.x, 0, 0.2);
      racer.rightLeg.rotation.x = THREE.MathUtils.lerp(racer.rightLeg.rotation.x, 0, 0.2);
      racer.leftLeg.position.y = 0.21;
      racer.rightLeg.position.y = 0.21;
    }
    if (racer.leftArm && racer.rightArm) {
      racer.leftArm.rotation.x = Math.PI / 3.1 + dashWave * 0.62;
      racer.rightArm.rotation.x = Math.PI / 3.1 + dashWave * 0.62;
    }
    racer.visualGroup.position.y = Math.sin(elapsed * 3.2 + idx) * 0.035;
  }

  // Shared Whipping Hero Scarf (if present on racer)
  const scarfList = (racer.bespoke && racer.bespoke.scarfSegments && racer.bespoke.scarfSegments.length > 0)
    ? racer.bespoke.scarfSegments
    : racer.scarfSegments;
  if (scarfList) {
    for (let sIdx = 0; sIdx < scarfList.length; sIdx++) {
      const seg = scarfList[sIdx];
      seg.rotation.y = Math.sin(elapsed * (8.2 + speed * 0.85) - sIdx * 0.72) * (0.18 + sIdx * 0.08);
      seg.rotation.x = 0.12 + Math.min(0.48, speed * 0.038);
    }
  }

  // Bespoke Species-Specific Secondary Animations (Rounds 45-46)
  const b = racer.bespoke || {};

  if (racer.id === 0) {
    // 🦊 CHIP: Fluffy Fox Tail + Fox Ears
    const tailRoot = b.tailRootGroup || null;
    const tailMid = b.tailSeg2Group || (typeof tailSeg2Group !== 'undefined' ? tailSeg2Group : null);
    const tailTipNode = b.tailTipGroup || (typeof tailTip !== 'undefined' ? tailTip : null);
    const earL = b.leftEarGroup || (typeof leftEarGroup !== 'undefined' ? leftEarGroup : null);
    const earR = b.rightEarGroup || (typeof rightEarGroup !== 'undefined' ? rightEarGroup : null);

    if (speed > 0.2) {
      if (tailRoot) {
        tailRoot.rotation.y = Math.sin(wc * 1.6) * 0.40;
        tailRoot.rotation.x = 0.18 + Math.abs(Math.cos(wc)) * 0.16;
      }
      if (tailMid) {
        tailMid.rotation.y = Math.sin(wc * 1.6 - 0.6) * 0.44;
      }
      if (tailTipNode) {
        tailTipNode.rotation.z = Math.sin(wc * 1.6 - 1.15) * 0.28;
      }
      if (earL && earR) {
        earL.rotation.z = 0.28 + Math.sin(wc * 2.0) * 0.13;
        earR.rotation.z = -0.28 - Math.sin(wc * 2.0) * 0.13;
        earL.rotation.x = 0.12 - speedRatio * 0.24;
        earR.rotation.x = 0.12 - speedRatio * 0.24;
      }
    } else {
      if (tailRoot) tailRoot.rotation.y = Math.sin(elapsed * 2.2) * 0.16;
      if (tailMid) tailMid.rotation.y = Math.sin(elapsed * 2.2 - 0.55) * 0.20;
      if (earL && earR) {
        earL.rotation.z = 0.28 + Math.sin(elapsed * 3.1) * 0.05;
        earR.rotation.z = -0.28 - Math.sin(elapsed * 3.1) * 0.05;
      }
    }


  } else if (racer.id === 1) {
    // 🐻 KUMA-TETSU: Heavy Ursine Stomp Body Roll + Pauldron Heave + Smoking Exhaust Stacks
    racer.visualGroup.rotation.z = speed > 0.2 ? Math.sin(wc) * 0.085 : 0;

    if (b.leftPauldron && b.rightPauldron) {
      const heave = speed > 0.2 ? Math.sin(wc) * 0.06 : Math.sin(elapsed * 2.8) * 0.02;
      b.leftPauldron.position.y = 0.98 + heave;
      b.rightPauldron.position.y = 0.98 - heave;
    }

    if (b.exhaustSmokePuffs) {
      const puffRate = 2.6 + speedRatio * 3.5 + (racer.abilityActiveTimer > 0 ? 3.0 : 0);
      for (let p = 0; p < b.exhaustSmokePuffs.length; p++) {
        const puffObj = b.exhaustSmokePuffs[p];
        const cycle = (elapsed * puffRate + puffObj.phaseOffset) % 1.0;
        puffObj.mesh.position.y = 0.36 + cycle * 0.65;
        puffObj.mesh.position.z = -cycle * 0.28;
        const s = Math.sin(cycle * Math.PI) * (0.9 + speedRatio * 0.55);
        puffObj.mesh.scale.setScalar(Math.max(0.01, s));
      }
    }

  } else if (racer.id === 2) {
    // 🐰 USAGI-NOVA: 2-Segment Swept-Back Jackrabbit Ears + Skating Hip-Swivel + Ankle Thrusters
    racer.visualGroup.rotation.y = speed > 0.2 ? Math.sin(wc) * 0.10 : 0;

    if (b.leftEarBase && b.rightEarBase) {
      const aeroSweep = -0.32 - speedRatio * 0.30;
      b.leftEarBase.rotation.x = aeroSweep + Math.sin(wc * 2.0) * 0.08;
      b.rightEarBase.rotation.x = aeroSweep + Math.cos(wc * 2.0) * 0.08;
    }
    if (b.leftEarUpper && b.rightEarUpper) {
      b.leftEarUpper.rotation.x = -0.22 + Math.sin(wc * 2.0 - 0.85) * 0.18;
      b.rightEarUpper.rotation.x = -0.22 + Math.cos(wc * 2.0 - 0.85) * 0.18;
    }
    if (b.puffTail) {
      b.puffTail.position.x = Math.sin(wc * 2.4) * 0.06;
      b.puffTail.position.y = 0.46 + Math.abs(Math.cos(wc * 2.4)) * 0.05;
    }
    if (b.leftThrusterFlame && b.rightThrusterFlame) {
      const jetBoost = 0.75 + speedRatio * 0.65 + dashWave * 0.85 + (racer.abilityActiveTimer > 0 ? 0.6 : 0);
      const flicker = 1.0 + Math.sin(elapsed * 45.0) * 0.25;
      b.leftThrusterFlame.scale.set(1.0, jetBoost * flicker, 1.0);
      b.rightThrusterFlame.scale.set(1.0, jetBoost * (2.0 - flicker), 1.0);
    }

  } else if (racer.id === 3) {
    // 🐸 GAMA-KAZE: Pulsing Amphibious Vocal Sac + Billowing Scarf + Levitating Back Scroll
    if (b.throatSacMesh) {
      const sacPulse = 1.0 + Math.sin(elapsed * 4.8) * 0.22 + (racer.abilityActiveTimer > 0 ? 0.38 : 0);
      b.throatSacMesh.scale.set(1.22 * sacPulse, 0.72 * sacPulse, 1.15 * sacPulse);
    }
    if (b.backScrollGroup) {
      b.backScrollGroup.position.y = 0.88 + Math.sin(elapsed * 3.8) * 0.06;
      b.backScrollGroup.rotation.x = Math.sin(elapsed * 2.6) * 0.14;
    }
  }
}

    /**
     * Merges meshes that share one material into a single geometry, so a
     * part built from many toon pieces costs one draw call (plus one for its
     * outline). Each mesh's own position/rotation/scale is baked in. Keeps
     * position, normal and uv (the toon shader reads all three).
     */
    function mergeToonParts(meshes) {
      const pos = [], nor = [], uv = [], idx = [];
      let offset = 0;
      meshes.forEach((m) => {
        m.updateMatrix();
        const g = m.geometry.clone();
        g.applyMatrix4(m.matrix);
        const p = g.attributes.position, n = g.attributes.normal, t = g.attributes.uv;
        for (let i = 0; i < p.count; i++) {
          pos.push(p.getX(i), p.getY(i), p.getZ(i));
          nor.push(n.getX(i), n.getY(i), n.getZ(i));
          uv.push(t ? t.getX(i) : 0, t ? t.getY(i) : 0);
        }
        if (g.index) {
          for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + offset);
        } else {
          for (let i = 0; i < p.count; i++) idx.push(i + offset);
        }
        offset += p.count;
        g.dispose();
        m.geometry.dispose();
      });
      const merged = new THREE.BufferGeometry();
      merged.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      merged.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      merged.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      merged.setIndex(idx);
      return merged;
    }

    /**
     * Extrudes a side-profile shape (u = forward +Z, v = up +Y) across the X
     * axis, centred on x = 0, with a small rounded bevel for the toon look.
     */
    function extrudeSideProfile(shape, width, bevel = 0.035) {
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: width - bevel * 2,
        bevelEnabled: bevel > 0,
        bevelThickness: bevel,
        bevelSize: bevel,
        bevelOffset: -bevel,
        bevelSegments: 2,
        curveSegments: 6
      });
      geo.rotateY(-Math.PI / 2);
      geo.translate(width / 2 - bevel, 0, 0);
      return geo;
    }

    function roundedProfile(u0, v0, u1, v1, rTop, rBottom = 0) {
      const s = new THREE.Shape();
      s.moveTo(u0 + rBottom, v0);
      s.lineTo(u1 - rBottom, v0);
      if (rBottom) s.quadraticCurveTo(u1, v0, u1, v0 + rBottom);
      s.lineTo(u1, v1 - rTop);
      s.quadraticCurveTo(u1, v1, u1 - rTop, v1);
      s.lineTo(u0 + rTop, v1);
      s.quadraticCurveTo(u0, v1, u0, v1 - rTop);
      s.lineTo(u0, v0 + rBottom);
      if (rBottom) s.quadraticCurveTo(u0, v0, u0 + rBottom, v0);
      return s;
    }

    function buildChipRacerMesh(cfg) {
      /********************************************************************
       * PILOT 0: 🦊 CHIP DRIVING 9KPLOW (hướng A "Xe Ủi Lưỡi Cong").
       *
       * Vehicle: the approved 2D drawing PLOWS.a (tools/brand/9kship/ships.cjs,
       * public/brand/chip-items/plow.svg) turned into a toy-like 3D tracked
       * dozer: two night tracks with cream road wheels and a blue sprocket,
       * cream cab at the back with fox ears on the roof, cream hood with the
       * blue 9K badge and an exhaust stack, a fox-tail flag on a blue pole and
       * a curved Chip-orange blade pushing a pile of snow. Classic paint:
       * cream hull, orange trim, blue band. Chip stands in the roof hatch so
       * the high chase camera always sees Chip, ears, scarf and tail.
       *
       * Chip: the approved fox avatar (src/components/chat/mascot.tsx,
       * public/brand/chip-fox/*.svg): wide head (1.24 : 1), cream mask with two
       * lobes under the eyes, pointed cream cheek tufts, tall ears with cream
       * insides and brown tips, big night eyes with a gold star glint, cream
       * brow spots, coral cheeks, blue scarf with the gold star pin, fluffy
       * tail with a cream tip, brown paws.
       *
       * Upright (+Y = surface normal, +Z = forward, +X = right). Static parts
       * are merged per material to keep draw calls low on phones.
       ********************************************************************/
      const playerRigGroup = new THREE.Group();
      scene.add(playerRigGroup);

      const chipVisual = new THREE.Group();
      chipVisual.scale.setScalar(1.22);
      playerRigGroup.add(chipVisual);

      const chipOrangeMat = createAnimeToonMaterial(0xf97316, 0xc2410c, 0xffd23f);
      const chipCreamMat  = createAnimeToonMaterial(0xfff7ed, 0xe9d3bd, 0xffffff);
      const chipBrownMat  = createAnimeToonMaterial(0x7c2d12, 0x45170a, 0xffd23f);
      const chipBlueMat   = createAnimeToonMaterial(0x2563eb, 0x1e3a8a, 0x93c5fd);
      const chipGoldMat   = createAnimeToonMaterial(0xfbbf24, 0xd97706, 0xffffff);
      const chipCoralMat  = createAnimeToonMaterial(0xfb7185, 0xe11d48, 0xffffff);
      const chipNightMat  = createAnimeToonMaterial(0x1e1b4b, 0x0f0d2a, 0x6366f1);
      const chipWhiteMat  = createAnimeToonMaterial(0xffffff, 0xf1f5f9, 0xffffff);
      const plowHullMat   = createAnimeToonMaterial(0xfff7ed, 0xdcc6b0, 0xffffff);
      const plowGlassMat  = createAnimeToonMaterial(0xdbeafe, 0x93c5fd, 0xffffff);
      const plowSnowMat   = createAnimeToonMaterial(0xffffff, 0xc7d7ee, 0xffffff);
      const goldMat       = chipGoldMat;
      const cyanGlowMat   = createAnimeToonMaterial(0x4deeea, 0x1e8b99, 0xffffff);

      // Four-point "ngôi sao chạm" star, as a thin extruded plate (scarf pin, badge)
      function makeStarGeometry(r, depth) {
        const k = r * 0.28;
        const shape = new THREE.Shape();
        shape.moveTo(0, r);
        shape.quadraticCurveTo(k, k, r, 0);
        shape.quadraticCurveTo(k, -k, 0, -r);
        shape.quadraticCurveTo(-k, -k, -r, 0);
        shape.quadraticCurveTo(-k, k, 0, r);
        const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 4 });
        geo.translate(0, 0, -depth / 2);
        return geo;
      }

      // Collects static pieces by material, then merges them into one mesh each.
      const plowParts = new Map();
      function plowPart(mat, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
        const m = new THREE.Mesh(geo, mat);
        m.position.set(x, y, z);
        m.rotation.set(rx, ry, rz);
        m.scale.set(sx, sy, sz);
        if (!plowParts.has(mat)) plowParts.set(mat, []);
        plowParts.get(mat).push(m);
        return m;
      }
      function flushPlowParts(parent, outlines) {
        plowParts.forEach((meshes, mat) => {
          const mesh = new THREE.Mesh(mergeToonParts(meshes), mat);
          const t = outlines.get(mat);
          if (t) addCartoonOutline(mesh, t);
          parent.add(mesh);
        });
        plowParts.clear();
      }

      // ====================================================================
      // A. 9KPLOW CHASSIS: TWIN TRACKS, ROAD WHEELS, SPROCKETS
      // ====================================================================
      const TRACK_X = 0.5, TRACK_W = 0.28, TRACK_Z0 = -0.95, TRACK_Z1 = 1.0, TRACK_H = 0.44;
      const trackShape = roundedProfile(TRACK_Z0, 0, TRACK_Z1, TRACK_H, TRACK_H / 2, TRACK_H / 2);
      [-1, 1].forEach((side) => {
        const g = extrudeSideProfile(trackShape, TRACK_W, 0.03);
        g.translate(side * TRACK_X, 0, 0);
        plowPart(chipNightMat, g);
        // cream road wheels + blue drive sprocket on the outer face (2D: x 40..136, 158)
        [-0.7, -0.29, 0.12, 0.53].forEach((z) => {
          plowPart(plowHullMat, new THREE.CylinderGeometry(0.105, 0.105, 0.05, 12), side * (TRACK_X + TRACK_W / 2 + 0.005), 0.22, z, 0, 0, Math.PI / 2);
        });
        plowPart(chipBlueMat, new THREE.CylinderGeometry(0.15, 0.15, 0.06, 16), side * (TRACK_X + TRACK_W / 2 + 0.01), 0.22, 0.81, 0, 0, Math.PI / 2);
      });
      // chassis deck between the tracks
      plowPart(chipNightMat, new THREE.BoxGeometry(0.76, 0.26, 1.8), 0, 0.3, 0.02);

      // Moving tread cleats on the top run (one merged mesh, slides +Z while driving)
      const cleatGeos = [];
      [-1, 1].forEach((side) => {
        for (let z = -0.72; z <= 0.62; z += 0.16) {
          const c = new THREE.Mesh(new THREE.BoxGeometry(TRACK_W - 0.02, 0.035, 0.055));
          c.position.set(side * TRACK_X, TRACK_H + 0.012, z);
          cleatGeos.push(c);
        }
      });
      const trackCleats = new THREE.Mesh(mergeToonParts(cleatGeos), chipBlueMat);
      chipVisual.add(trackCleats);

      // ====================================================================
      // B. CREAM CAB (BACK) WITH ROOF HATCH, WINDOWS AND FOX EARS
      // ====================================================================
      const CAB_Z0 = -0.92, CAB_Z1 = 0.12, CAB_Y0 = 0.4, CAB_Y1 = 1.24, CAB_W = 1.1;
      const HATCH_Z = -0.4;
      plowPart(plowHullMat, extrudeSideProfile(roundedProfile(CAB_Z0, CAB_Y0, CAB_Z1, CAB_Y1, 0.2), CAB_W, 0.05));

      // Window panes + blue frames (front window faces the hood, one per side)
      const frontPane = roundedProfile(-0.34, -0.15, 0.34, 0.15, 0.1, 0.1);
      const paneGeo = new THREE.ShapeGeometry(frontPane, 6);
      const frameShape = roundedProfile(-0.4, -0.21, 0.4, 0.21, 0.15, 0.15);
      frameShape.holes.push(roundedProfile(-0.33, -0.14, 0.33, 0.14, 0.09, 0.09));
      const frameGeo = new THREE.ExtrudeGeometry(frameShape, { depth: 0.05, bevelEnabled: false, curveSegments: 6 });
      plowPart(plowGlassMat, paneGeo.clone(), 0, 0.88, CAB_Z1 + 0.006);
      plowPart(chipBlueMat, frameGeo.clone(), 0, 0.88, CAB_Z1 - 0.02);
      [-1, 1].forEach((side) => {
        plowPart(plowGlassMat, paneGeo.clone(), side * (CAB_W / 2 + 0.006), 0.88, HATCH_Z, 0, side * Math.PI / 2, 0, 0.92, 1, 1);
        plowPart(chipBlueMat, frameGeo.clone(), side * (CAB_W / 2 - 0.02), 0.88, HATCH_Z, 0, side * Math.PI / 2, 0, 0.92, 1, 1);
      });

      // Roof hatch: blue ring around a dark opening Chip stands up through
      plowPart(chipNightMat, new THREE.CylinderGeometry(0.34, 0.34, 0.03, 24), 0, CAB_Y1 + 0.005, HATCH_Z);
      plowPart(chipBlueMat, new THREE.TorusGeometry(0.37, 0.06, 8, 28), 0, CAB_Y1 + 0.02, HATCH_Z, Math.PI / 2, 0, 0);

      // Fox ears on the cab roof (outer orange, cream inside, brown tip). They
      // splay out and lean back so the high chase camera sees their faces.
      [-1, 1].forEach((side) => {
        const base = new THREE.Vector3(side * 0.4, CAB_Y1 - 0.03, -0.74);
        const rot = new THREE.Euler(-0.5, 0, side * -0.5);
        const at = (y, z) => new THREE.Vector3(0, y, z).applyEuler(rot).add(base);
        const ear = (mat, geo, y, z, sz) => {
          const p = at(y, z);
          plowPart(mat, geo, p.x, p.y, p.z, rot.x, rot.y, rot.z, 1, 1, sz);
        };
        ear(chipOrangeMat, new THREE.ConeGeometry(0.21, 0.54, 4), 0.26, 0, 0.5);
        ear(chipCreamMat, new THREE.ConeGeometry(0.12, 0.33, 4), 0.2, 0.045, 0.5);
        ear(chipBrownMat, new THREE.ConeGeometry(0.088, 0.18, 4), 0.45, 0, 0.56);
      });

      // ====================================================================
      // C. CREAM HOOD (FRONT): GRILLE LINES, 9K BADGE, HEADLIGHTS, EXHAUST
      // ====================================================================
      const HOOD_Z0 = 0.08, HOOD_Z1 = 0.95, HOOD_Y1 = 0.84, HOOD_W = 0.98;
      plowPart(plowHullMat, extrudeSideProfile(roundedProfile(HOOD_Z0, CAB_Y0, HOOD_Z1, HOOD_Y1, 0.14), HOOD_W, 0.045));
      [-1, 1].forEach((side) => {
        [0.6, 0.69].forEach((y) => {
          plowPart(chipNightMat, new THREE.BoxGeometry(0.02, 0.028, 0.62), side * (HOOD_W / 2 + 0.006), y, 0.5);
        });
        plowPart(goldMat, new THREE.SphereGeometry(0.07, 12, 8), side * 0.3, 0.66, HOOD_Z1 + 0.01, 0, 0, 0, 1, 1, 0.55);
      });
      // 9K badge on the hood: the blue app-icon square with its gold star
      plowPart(chipBlueMat, new THREE.BoxGeometry(0.3, 0.04, 0.3), 0, HOOD_Y1 + 0.02, 0.56);
      plowPart(goldMat, makeStarGeometry(0.1, 0.03), 0, HOOD_Y1 + 0.05, 0.56, -Math.PI / 2, 0, 0);
      // exhaust stack (2D bar at x 126)
      plowPart(chipNightMat, new THREE.CylinderGeometry(0.055, 0.06, 0.4, 10), 0.3, HOOD_Y1 + 0.18, 0.26);
      plowPart(chipNightMat, new THREE.CylinderGeometry(0.085, 0.085, 0.05, 10), 0.3, HOOD_Y1 + 0.38, 0.26);

      // ====================================================================
      // D. FOX-TAIL FLAG ON A BLUE POLE (BACK LEFT), WAVES IN THE WIND
      // ====================================================================
      const POLE_X = -0.44, POLE_Z = -0.84, POLE_TOP = 2.2;
      plowPart(chipBlueMat, new THREE.CylinderGeometry(0.03, 0.035, POLE_TOP - CAB_Y1 + 0.05, 8), POLE_X, (POLE_TOP + CAB_Y1) / 2, POLE_Z);
      plowPart(goldMat, new THREE.SphereGeometry(0.055, 10, 8), POLE_X, POLE_TOP + 0.02, POLE_Z);

      flushPlowParts(chipVisual, new Map([
        [chipNightMat, 0.03],
        [plowHullMat, 0.04],
        [chipBlueMat, 0.025],
        [chipOrangeMat, 0.035],
        [chipBrownMat, 0.03],
        [goldMat, 0.02]
      ]));

      const tailFlagPivot = new THREE.Group();
      tailFlagPivot.position.set(POLE_X, POLE_TOP - 0.12, POLE_Z);
      chipVisual.add(tailFlagPivot);
      // the cloth streams half flat, so the high chase camera sees the fox tail
      const tailFlagCloth = new THREE.Group();
      tailFlagCloth.rotation.z = 0.75;
      tailFlagPivot.add(tailFlagCloth);
      {
        // 2D path: M34 66C10 60 0 76 8 86C16 80 26 78 34 78Z, cream tip M8 86C2 78 6 68 14 65C12 72 12 78 8 86Z
        const s = 0.022, P = (x, y) => [(34 - x) * s, (72 - y) * s];
        const flag = new THREE.Shape();
        flag.moveTo(...P(34, 66));
        flag.bezierCurveTo(...P(10, 60), ...P(0, 76), ...P(8, 86));
        flag.bezierCurveTo(...P(16, 80), ...P(26, 78), ...P(34, 78));
        flag.closePath();
        const tip = new THREE.Shape();
        tip.moveTo(...P(8, 86));
        tip.bezierCurveTo(...P(2, 78), ...P(6, 68), ...P(14, 65));
        tip.bezierCurveTo(...P(12, 72), ...P(12, 78), ...P(8, 86));
        const flagGeo = (shape, depth) => {
          const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 1, curveSegments: 10 });
          g.translate(0, 0, -depth / 2);
          g.rotateY(Math.PI / 2);
          return g;
        };
        const flagMesh = new THREE.Mesh(flagGeo(flag, 0.04), chipOrangeMat);
        addCartoonOutline(flagMesh, 0.02);
        tailFlagCloth.add(flagMesh);
        const flagTip = new THREE.Mesh(flagGeo(tip, 0.06), chipCreamMat);
        addCartoonOutline(flagTip, 0.015);
        tailFlagCloth.add(flagTip);
      }

      // ====================================================================
      // E. CHIP, STANDING IN THE ROOF HATCH (rig keeps its own coordinates:
      //    feet at y 0, head at y 1.35, so the animatronics stay unchanged)
      // ====================================================================
      const chipBody = new THREE.Group();
      chipBody.position.set(0, 0.45, HATCH_Z);
      chipVisual.add(chipBody);

      // 1. ROUND CHIBI BODY: ORANGE TORSO + CREAM BELLY
      const torso = new THREE.Mesh(new THREE.SphereGeometry(0.33, 20, 16), chipOrangeMat);
      torso.scale.set(0.98, 1.08, 0.92);
      torso.position.y = 0.74;
      addCartoonOutline(torso, 0.05);
      chipBody.add(torso);

      const belly = new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 14), chipCreamMat);
      belly.scale.set(1.0, 1.18, 0.5);
      belly.position.set(0, 0.8, 0.2);
      chipBody.add(belly);

      // 2. BLUE SCARF + GOLD STAR PIN + TWO SWAYING SCARF ENDS
      const scarfGroup = new THREE.Group();
      scarfGroup.position.set(0, 1.04, 0.02);
      scarfGroup.rotation.x = 0.12;
      chipBody.add(scarfGroup);

      const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.078, 10, 24), chipBlueMat);
      scarfRing.rotation.x = Math.PI / 2;
      addCartoonOutline(scarfRing, 0.04);
      scarfGroup.add(scarfRing);

      const starPin = new THREE.Mesh(makeStarGeometry(0.09, 0.035), chipGoldMat);
      starPin.position.set(-0.11, -0.02, 0.32);
      starPin.rotation.y = -0.3;
      addCartoonOutline(starPin, 0.016);
      scarfGroup.add(starPin);

      const scarfTails = [];
      [[0.1, 0.27, 0.0], [0.2, 0.2, 0.4]].forEach(([x, z, yaw], idx) => {
        const pivot = new THREE.Group();
        pivot.position.set(x, -0.04, z);
        pivot.rotation.y = yaw;
        scarfGroup.add(pivot);
        const tail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.3 - idx * 0.05, 0.045), chipBlueMat);
        tail.position.y = -0.15 + idx * 0.02;
        addCartoonOutline(tail, 0.022);
        pivot.add(tail);
        scarfTails.push(pivot);
      });

      // 3. WIDE HEAD (avatar head is 1.24 : 1): CREAM MASK WITH TWO LOBES,
      //    POINTED CHEEK TUFTS, STAR-GLINT EYES, BROW SPOTS, CORAL CHEEKS,
      //    ROUNDED NOSE AND "w" MOUTH
      const headGroup = new THREE.Group();
      headGroup.position.set(0, 1.35, 0.04);
      chipBody.add(headGroup);

      const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.36, 26, 20), chipOrangeMat);
      headMesh.scale.set(1.17, 0.94, 0.97);
      addCartoonOutline(headMesh, 0.05);
      headGroup.add(headMesh);

      // Cream mask: a low band plus one lobe under each eye (avatar path
      // M48 102C58 90 80 88 100 100C120 88 142 90 152 102), merged.
      const maskPieces = [];
      const maskBand = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 12));
      maskBand.scale.set(1.22, 0.5, 0.9);
      maskBand.position.set(0, -0.155, 0.085);
      maskPieces.push(maskBand);
      [-1, 1].forEach((side) => {
        const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12));
        lobe.scale.set(1.3, 0.78, 0.6);
        lobe.position.set(side * 0.16, -0.09, 0.255);
        maskPieces.push(lobe);
      });
      const faceMask = new THREE.Mesh(mergeToonParts(maskPieces), chipCreamMat);
      headGroup.add(faceMask);

      const cheekPieces = [];
      const blushPieces = [];
      [-1, 1].forEach((side) => {
        const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.27, 10));
        tuft.position.set(side * 0.4, -0.16, 0.04);
        tuft.rotation.z = side * -2.0;
        tuft.scale.set(1, 1, 0.7);
        cheekPieces.push(tuft);

        const blush = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 8));
        blush.scale.set(1.35, 0.7, 0.3);
        blush.position.set(side * 0.262, -0.112, 0.302);
        blush.rotation.y = side * 0.62;
        blushPieces.push(blush);
      });
      const cheekTufts = new THREE.Mesh(mergeToonParts(cheekPieces), chipCreamMat);
      addCartoonOutline(cheekTufts, 0.035);
      headGroup.add(cheekTufts);
      headGroup.add(new THREE.Mesh(mergeToonParts(blushPieces), chipCoralMat));

      function buildChipEye(side) {
        const eyeGroup = new THREE.Group();
        eyeGroup.position.set(side * 0.15, -0.01, 0.305);
        eyeGroup.rotation.y = side * 0.38;
        headGroup.add(eyeGroup);

        const irisGroup = new THREE.Group();
        eyeGroup.add(irisGroup);
        const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.084, 16, 12), chipNightMat);
        pupil.scale.set(0.84, 1.08, 0.42);
        irisGroup.add(pupil);
        const glint = new THREE.Mesh(makeStarGeometry(0.036, 0.01), chipGoldMat);
        glint.position.set(0.022, 0.036, 0.034);
        irisGroup.add(glint);
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), chipWhiteMat);
        dot.position.set(-0.027, -0.038, 0.029);
        irisGroup.add(dot);

        const lid = new THREE.Mesh(new THREE.SphereGeometry(0.078, 14, 10), chipOrangeMat);
        lid.position.set(0, 0.052, 0.006);
        lid.scale.set(1.1, 0.08, 0.48);
        lid.visible = false;
        eyeGroup.add(lid);

        const brow = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 8), chipCreamMat);
        brow.scale.set(1.4, 0.6, 0.5);
        brow.position.set(0, 0.112, -0.006);
        eyeGroup.add(brow);

        return { irisGroup, lid, brow };
      }
      const leftEye = buildChipEye(-1);
      const rightEye = buildChipEye(1);
      const leftEyelid = leftEye.lid;
      const rightEyelid = rightEye.lid;
      const leftBrow = leftEye.brow;
      const rightBrow = rightEye.brow;
      const leftIrisGroup = leftEye.irisGroup;
      const rightIrisGroup = rightEye.irisGroup;
      const hairBangsGroup = null;
      const ahogePivot = null;

      // Rounded-triangle nose (wider on top) and the small "w" mouth, merged
      const facePieces = [];
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.065, 3));
      nose.rotation.set(Math.PI / 2 + 0.25, Math.PI, Math.PI);
      nose.scale.set(1.35, 1, 0.75);
      nose.position.set(0, -0.098, 0.37);
      facePieces.push(nose);
      [-1, 1].forEach((side) => {
        const mouthArc = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.008, 6, 10, Math.PI));
        mouthArc.rotation.z = Math.PI;
        mouthArc.position.set(side * 0.028, -0.148, 0.352);
        facePieces.push(mouthArc);
      });
      headGroup.add(new THREE.Mesh(mergeToonParts(facePieces), chipNightMat));

      // 4. TALL TRIANGLE EARS (avatar: tip leans out ~0.5 rad, brown last third)
      function buildChipEar(side) {
        const earGroup = new THREE.Group();
        earGroup.position.set(side * 0.21, 0.22, -0.02);
        earGroup.rotation.z = side * -0.32;
        earGroup.rotation.x = 0.08;
        headGroup.add(earGroup);

        const earLean = new THREE.Group();
        earLean.rotation.z = side * -0.14;
        earGroup.add(earLean);

        const earOuter = new THREE.Mesh(new THREE.ConeGeometry(0.165, 0.46, 16), chipOrangeMat);
        earOuter.scale.set(1, 1, 0.55);
        earOuter.position.y = 0.2;
        addCartoonOutline(earOuter, 0.045);
        earLean.add(earOuter);

        const earInner = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.28, 12), chipCreamMat);
        earInner.scale.set(1, 1, 0.4);
        earInner.position.set(0, 0.14, 0.06);
        earLean.add(earInner);

        const earTip = new THREE.Mesh(new THREE.ConeGeometry(0.078, 0.17, 12), chipBrownMat);
        earTip.scale.set(1, 1, 0.62);
        earTip.position.set(0, 0.35, 0.002);
        earLean.add(earTip);

        return earGroup;
      }
      const leftEarGroup  = buildChipEar(-1);
      const rightEarGroup = buildChipEar(1);

      const chipDizzyHalo = new THREE.Group();
      chipDizzyHalo.position.set(0, 0.68, 0);
      chipDizzyHalo.visible = false;
      for (let s = 0; s < 3; s++) {
        const ang = (s / 3) * Math.PI * 2;
        const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.115, 0), goldMat);
        star.position.set(Math.cos(ang) * 0.46, 0, Math.sin(ang) * 0.46);
        addCartoonOutline(star, 0.045);
        chipDizzyHalo.add(star);

        const sparkAng = ang + Math.PI / 3;
        const spark = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), cyanGlowMat);
        spark.position.set(Math.cos(sparkAng) * 0.42, 0.04, Math.sin(sparkAng) * 0.42);
        chipDizzyHalo.add(spark);
      }
      headGroup.add(chipDizzyHalo);

      // 5. ONE BIG FLUFFY FOX TAIL WITH A CREAM TIP (2-JOINT WAVE), rising
      //    out of the hatch behind Chip
      const tailRootGroup = new THREE.Group();
      tailRootGroup.position.set(0, 0.84, -0.24);
      chipBody.add(tailRootGroup);

      const tailSpec = { yaw: 0.0, pitch: 0.5, roll: 0.0 };
      const tailBasePivot = new THREE.Group();
      tailBasePivot.rotation.set(tailSpec.pitch, tailSpec.yaw, tailSpec.roll);
      tailBasePivot.scale.setScalar(1.02);
      tailRootGroup.add(tailBasePivot);

      const tailSeg1 = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 14), chipOrangeMat);
      tailSeg1.scale.set(0.95, 0.95, 1.5);
      tailSeg1.position.set(0, 0.06, -0.24);
      addCartoonOutline(tailSeg1, 0.048);
      tailBasePivot.add(tailSeg1);

      const tailMidPivot = new THREE.Group();
      tailMidPivot.position.set(0, 0.14, -0.46);
      tailBasePivot.add(tailMidPivot);

      const tailSeg2 = new THREE.Mesh(new THREE.SphereGeometry(0.27, 18, 14), chipOrangeMat);
      tailSeg2.scale.set(1.0, 1.08, 1.3);
      tailSeg2.position.set(0, 0.14, -0.16);
      addCartoonOutline(tailSeg2, 0.048);
      tailMidPivot.add(tailSeg2);

      const tailTipMesh = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), chipCreamMat);
      tailTipMesh.scale.set(0.95, 1.05, 1.12);
      tailTipMesh.position.set(0, 0.3, -0.42);
      addCartoonOutline(tailTipMesh, 0.048);
      tailMidPivot.add(tailTipMesh);

      const tailFan = [{ basePivot: tailBasePivot, midPivot: tailMidPivot, tipMesh: tailTipMesh, spec: tailSpec }];

      // 6. ARMS: ORANGE FUR, BROWN PAWS GRIPPING THE FRONT OF THE HATCH RING
      const chipArms = [];
      [-1, 1].forEach(side => {
        const armGroup = new THREE.Group();
        armGroup.position.set(side * 0.28, 0.92, 0.06);
        armGroup.rotation.x = Math.PI / 3.1;
        chipBody.add(armGroup);

        const armPoseCompensation = new THREE.Group();
        armPoseCompensation.rotation.x = -Math.PI / 3.1;
        armGroup.add(armPoseCompensation);

        const armAimGroup = new THREE.Group();
        armAimGroup.rotation.x = -1.25;
        armAimGroup.rotation.z = side * 0.18;
        armPoseCompensation.add(armAimGroup);

        const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.072, 0.3, 12), chipOrangeMat);
        upperArm.position.set(0, -0.15, 0);
        addCartoonOutline(upperArm, 0.045);
        armAimGroup.add(upperArm);

        const paw = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 12), chipBrownMat);
        paw.scale.set(0.95, 1.1, 0.95);
        paw.position.set(0, -0.34, 0);
        addCartoonOutline(paw, 0.045);
        armAimGroup.add(paw);

        chipArms.push(armGroup);
      });
      const leftArmGroup  = chipArms[0];
      const rightArmGroup = chipArms[1];

      // ====================================================================
      // F. CURVED 9KPLOW BLADE (TIER 1) ON PUSH ARMS, ABILITY VFX
      // ====================================================================
      const augerMount = new THREE.Group();
      augerMount.position.set(0, 0.32, 1.42);
      chipVisual.add(augerMount);

      // Push arms + lift ram stay with every tier, sliding out of the hood on dash.
      [-1, 1].forEach((side) => {
        plowPart(chipNightMat, new THREE.CylinderGeometry(0.055, 0.055, 1.3, 10), side * 0.36, 0.1, -0.68, Math.PI / 2, 0, 0);
      });
      plowPart(goldMat, new THREE.CylinderGeometry(0.05, 0.05, 0.62, 10), 0, 0.42, -0.36, Math.PI / 2 - 0.12, 0, 0);
      flushPlowParts(augerMount, new Map([[chipNightMat, 0.03], [goldMat, 0.025]]));

      function build9KPlowBlade(registerSpinner) {
        const rig = new THREE.Group();
        // 2D blade M162 116Q200 124 198 170Q196 198 180 206H166Q184 172 166 124Z,
        // u forward from the blade root, v up from the ground (mount sits 0.32 up).
        const s = 0.0096, P = (x, y) => [(x - 170) * s, (206 - y) * s - 0.32];
        const blade = new THREE.Shape();
        blade.moveTo(...P(162, 116));
        blade.quadraticCurveTo(...P(200, 124), ...P(198, 170));
        blade.quadraticCurveTo(...P(196, 198), ...P(180, 206));
        blade.lineTo(...P(166, 206));
        blade.quadraticCurveTo(...P(184, 172), ...P(166, 124));
        blade.closePath();
        const bladeMesh = new THREE.Mesh(extrudeSideProfile(blade, 1.62, 0.012), chipOrangeMat);
        addCartoonOutline(bladeMesh, 0.045);
        rig.add(bladeMesh);

        // blue cutting edge (2D: M170 204H180) and a blue brace across the back
        const [eu] = P(173, 206);
        plowPart(chipBlueMat, new THREE.BoxGeometry(1.66, 0.05, 0.16), 0, -0.3, eu);
        plowPart(chipBlueMat, new THREE.BoxGeometry(1.2, 0.09, 0.09), 0, 0.1, 0.0);
        flushPlowParts(rig, new Map([[chipBlueMat, 0.025]]));

        // Snow pile pushed in front of the blade (2D: three round lumps)
        const pileGroup = new THREE.Group();
        pileGroup.position.set(0, -0.32, 0.34);
        const lumps = [[-0.55, 0.1, 0.0, 0.17], [-0.25, 0.14, 0.05, 0.21], [0.08, 0.12, 0.0, 0.2], [0.4, 0.13, 0.04, 0.22], [0.66, 0.09, -0.02, 0.15], [-0.08, 0.27, -0.04, 0.15], [0.3, 0.28, -0.03, 0.13]];
        lumps.forEach(([x, y, z, r]) => plowPart(plowSnowMat, new THREE.SphereGeometry(r, 10, 7), x, y, z, 0, 0, 0, 1, 0.82, 1));
        flushPlowParts(pileGroup, new Map([[plowSnowMat, 0.03]]));
        rig.add(pileGroup);
        rig.userData.snowPile = pileGroup;
        return rig;
      }

      const chipAuraGeo = new THREE.RingGeometry(1.15, 1.58, 32);
      chipAuraGeo.rotateX(-Math.PI / 2);
      const chipAuraMat = new THREE.MeshBasicMaterial({
        color: 0xffcf33,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.0
      });
      const chipAuraRing = new THREE.Mesh(chipAuraGeo, chipAuraMat);
      chipAuraRing.position.y = 0.15;
      chipVisual.add(chipAuraRing);

      const chipRigData = buildAugerRigsForMount(augerMount, chipOrangeMat, goldMat, build9KPlowBlade);
      const bladeSnowPile = chipRigData.augerRigs[0].userData.snowPile || null;

      const arcGeo = new THREE.RingGeometry(1.05, 2.05, 24, 1, -Math.PI * 0.45, Math.PI * 0.90);
      arcGeo.rotateX(-Math.PI / 2);
      arcGeo.rotateY(Math.PI / 2);
      const strikeArcMat = new THREE.MeshBasicMaterial({
        color: 0x4deeea,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.0
      });
      const strikeArcMesh = new THREE.Mesh(arcGeo, strikeArcMat);
      strikeArcMesh.position.set(0, 0.28, 0.65);
      strikeArcMesh.rotation.z = -0.34;
      augerMount.add(strikeArcMesh);

      const strikeCrossArcMat = new THREE.MeshBasicMaterial({
        color: 0xffd23f,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.0
      });
      const strikeCrossArcMesh = new THREE.Mesh(arcGeo, strikeCrossArcMat);
      strikeCrossArcMesh.position.set(0, 0.30, 0.68);
      strikeCrossArcMesh.rotation.z = 0.36;
      augerMount.add(strikeCrossArcMesh);

      const overdriveGroup = new THREE.Group();
      overdriveGroup.visible = false;
      chipVisual.add(overdriveGroup);
      const overdriveParts = [];
      [0xff5e97, 0xff9f1c, 0xffd23f].forEach((hex, idx) => {
        const tMesh = new THREE.Mesh(
          new THREE.TorusGeometry(1.22 + idx * 0.42, 0.08, 10, 28),
          new THREE.MeshBasicMaterial({ color: hex })
        );
        tMesh.rotation.x = Math.PI / 2;
        tMesh.position.y = 0.36 + idx * 0.48;
        overdriveGroup.add(tMesh);
        overdriveParts.push(tMesh);
      });

      return {
        group: playerRigGroup,
        visualGroup: chipVisual,
        headGroup,
        hairBangsGroup,
        ahogePivot,
        leftEyelid,
        rightEyelid,
        leftBrow,
        rightBrow,
        leftIrisGroup,
        rightIrisGroup,
        leftEarGroup,
        rightEarGroup,
        tailRootGroup,
        tailFan,
        tailSeg2Group: tailMidPivot,
        tailTip: tailTipMesh,
        scarfGroup,
        scarfTails,
        leftArm: leftArmGroup,
        rightArm: rightArmGroup,
        // Chip stands in the hatch: no legs to swing (the shared gait code skips null legs).
        leftLeg: null,
        rightLeg: null,
        dizzyHalo: chipDizzyHalo,
        augerMount,
        augerRigs: chipRigData.augerRigs,
        spinningDrums: chipRigData.spinningDrums,
        swathRingMesh: chipRigData.swathRingMesh,
        strikeArcMesh,
        strikeArcMat,
        strikeCrossArcMesh,
        strikeCrossArcMat,
        auraRing: chipAuraRing,
        auraMat: chipAuraMat,
        overdriveGroup,
        overdriveParts,
        plowTrackCleats: trackCleats,
        plowTailFlag: tailFlagPivot,
        plowSnowPile: bladeSnowPile,
        blinkState: {
          timer: 2.4,
          duration: 0.15,
          progress: 0,
          isBlinking: false,
          doubleBlinkPending: false
        },
        bespoke: {
          tailRootGroup,
          tailFan,
          tailSeg2Group: tailMidPivot,
          tailTipGroup: tailTipMesh,
          leftEarGroup,
          rightEarGroup,
          scarfTails,
          dizzyHalo: chipDizzyHalo
        }
      };
    }

    function updateChipAnimatronics(racer, dt, elapsed) {
      if (!racer || racer.id !== 0) return;

      const speed = racer.speed || 0;
      const isMoving = speed > 0.22;
      const speedRatio = THREE.MathUtils.clamp(speed / 12.0, 0.0, 1.5);
      const isSpecial = (racer.abilityActiveTimer > 0) || (racer.dashAttackTimer > 0);
      const wc = racer.walkCycle || 0;

      // 1. NATURAL PERIODIC EYE-BLINKING (Every 2.8–4.5s + Occasional Double-Blink)
      if (!racer.blinkState) {
        racer.blinkState = {
          timer: 2.8,
          duration: 0.14,
          progress: 0,
          isBlinking: false,
          doubleBlinkPending: false
        };
      }
      const bs = racer.blinkState;
      bs.timer -= dt;
      if (bs.timer <= 0 && !bs.isBlinking) {
        bs.isBlinking = true;
        bs.progress = 0;
        bs.duration = 0.13 + Math.random() * 0.04;
      }

      let blinkAmount = 0;
      if (bs.isBlinking) {
        bs.progress += dt / bs.duration;
        if (bs.progress >= 1.0) {
          bs.isBlinking = false;
          bs.progress = 0;
          if (bs.doubleBlinkPending) {
            bs.doubleBlinkPending = false;
            bs.timer = 2.8 + Math.random() * 1.7;
          } else if (Math.random() < 0.26) {
            bs.doubleBlinkPending = true;
            bs.timer = 0.11;
          } else {
            bs.timer = 2.8 + Math.random() * 1.7;
          }
        } else {
          blinkAmount = Math.sin(bs.progress * Math.PI);
        }
      }

      if (racer.leftEyelid && racer.rightEyelid) {
        const showLid = blinkAmount > 0.04;
        racer.leftEyelid.visible = showLid;
        racer.rightEyelid.visible = showLid;
        if (showLid) {
          const lidScaleY = 0.08 + blinkAmount * 0.96;
          const lidPosY = 0.052 - blinkAmount * 0.048;
          racer.leftEyelid.scale.set(1.10, lidScaleY, 0.48);
          racer.rightEyelid.scale.set(1.10, lidScaleY, 0.48);
          racer.leftEyelid.position.y = lidPosY;
          racer.rightEyelid.position.y = lidPosY;
        }
      }

      // 2. EYE-GAZE TRACKING & EXPRESSIVE HEAD TILTS
      if (racer.leftIrisGroup && racer.rightIrisGroup) {
        const gazeX = isMoving
          ? Math.sin(elapsed * 1.8) * 0.008
          : Math.sin(elapsed * 1.15) * 0.012;
        const gazeY = isMoving
          ? 0.003
          : Math.cos(elapsed * 0.9) * 0.006;
        racer.leftIrisGroup.position.set(gazeX, gazeY, 0);
        racer.rightIrisGroup.position.set(gazeX, gazeY, 0);
      }

      if (racer.headGroup && racer.knockbackState === 'NONE') {
        const headBob = isMoving
          ? Math.sin(wc * 2.0) * 0.025
          : Math.sin(elapsed * 2.6) * 0.012;
        const headYaw = isMoving
          ? Math.sin(wc * 0.5) * 0.06
          : Math.sin(elapsed * 1.4) * 0.085;
        const headRoll = isMoving
          ? Math.cos(wc) * 0.045
          : Math.sin(elapsed * 1.9) * 0.04;
        racer.headGroup.position.y = 1.35 + headBob;
        racer.headGroup.rotation.y = headYaw;
        racer.headGroup.rotation.z = headRoll;
        racer.headGroup.rotation.x = isSpecial ? 0.10 : (isMoving ? 0.04 * speedRatio : Math.sin(elapsed * 2.1) * 0.025);
      }

      // 3. EXPRESSIVE OVAL EYEBROWS (leftBrow, rightBrow)
      if (racer.leftBrow && racer.rightBrow) {
        const browLift = isSpecial
          ? -0.010
          : (isMoving ? Math.sin(wc * 2.0) * 0.006 : Math.sin(elapsed * 2.4) * 0.008 + 0.004);
        const browTilt = isSpecial ? 0.28 : (isMoving ? 0.20 : 0.14 + Math.sin(elapsed * 1.7) * 0.04);
        racer.leftBrow.position.y = 0.112 + browLift;
        racer.rightBrow.position.y = 0.112 + browLift;
        racer.leftBrow.rotation.z = browTilt;
        racer.rightBrow.rotation.z = -browTilt;
      }

      // 4. FRONT ORANGE HAIR BANGS & TOP AHOGE CURL BOUNCE
      if (racer.hairBangsGroup) {
        const bangBounce = isMoving
          ? Math.sin(wc * 2.0 - 0.45) * (0.045 + speedRatio * 0.03)
          : Math.sin(elapsed * 2.6 - 0.4) * 0.018;
        racer.hairBangsGroup.rotation.x = bangBounce;
      }
      if (racer.ahogePivot) {
        const ahogeWave = isMoving
          ? Math.sin(wc * 2.0 - 0.8) * 0.22
          : Math.sin(elapsed * 3.4) * 0.10;
        racer.ahogePivot.rotation.z = ahogeWave;
        racer.ahogePivot.rotation.x = -speedRatio * 0.18;
      }

      // 5. INDEPENDENT FOX EAR FLICKS & AERODYNAMIC SWEEP
      if (racer.leftEarGroup && racer.rightEarGroup) {
        const earFlickL = Math.pow(Math.max(0, Math.sin(elapsed * 3.7)), 12) * 0.16;
        const earFlickR = Math.pow(Math.max(0, Math.sin(elapsed * 4.3 + 1.9)), 12) * 0.16;
        const moveBounce = isMoving ? Math.sin(wc * 2.0) * 0.09 : Math.sin(elapsed * 2.5) * 0.035;
        racer.leftEarGroup.rotation.z = 0.32 + moveBounce + earFlickL;
        racer.rightEarGroup.rotation.z = -0.32 - moveBounce - earFlickR;
        racer.leftEarGroup.rotation.x = 0.08 - speedRatio * 0.20;
        racer.rightEarGroup.rotation.x = 0.08 - speedRatio * 0.20;
      }

      // 6. FLUFFY TAIL TRAVELING WAVE (tailFan)
      if (racer.tailFan && racer.tailFan.length > 0) {
        const waveFreq = isMoving ? wc * 1.65 : elapsed * 2.4;
        const waveAmp = isMoving ? 0.28 + speedRatio * 0.12 : 0.14;
        racer.tailFan.forEach((tailItem, tIdx) => {
          const phase = waveFreq - tIdx * 0.65;
          tailItem.basePivot.rotation.y = tailItem.spec.yaw + Math.sin(phase) * waveAmp;
          tailItem.basePivot.rotation.x = tailItem.spec.pitch + Math.cos(phase * 1.2) * (waveAmp * 0.45);
          if (tailItem.midPivot) {
            tailItem.midPivot.rotation.y = Math.sin(phase - 0.65) * (waveAmp * 1.15);
            tailItem.midPivot.rotation.x = Math.cos(phase - 0.5) * (waveAmp * 0.35);
          }
        });
      }

      // 7. BLUE SCARF ENDS FLUTTER (scarfTails)
      if (racer.scarfTails && racer.scarfTails.length === 2) {
        const scarfLag = isMoving
          ? Math.sin(wc * 2.0 - 0.55) * (0.22 + speedRatio * 0.1)
          : Math.sin(elapsed * 2.8 - 0.5) * 0.06;
        racer.scarfTails[0].rotation.z = 0.06 + scarfLag;
        racer.scarfTails[1].rotation.z = 0.14 + scarfLag * 0.8;
        racer.scarfTails[0].rotation.x = isMoving ? -0.25 - speedRatio * 0.3 : -0.05;
        racer.scarfTails[1].rotation.x = isMoving ? -0.3 - speedRatio * 0.35 : -0.08;
      }

      // 8. 9KPLOW: TREAD CLEATS ROLL, FOX-TAIL FLAG FLUTTERS, SNOW PILE GROWS WHILE PLOWING
      if (racer.plowTrackCleats) {
        racer.plowTrackPhase = ((racer.plowTrackPhase || 0) + speed * dt * 0.42) % 0.16;
        racer.plowTrackCleats.position.z = racer.plowTrackPhase;
      }
      if (racer.plowTailFlag) {
        const flagWave = isMoving ? 0.22 + speedRatio * 0.16 : 0.12;
        racer.plowTailFlag.rotation.y = Math.sin(elapsed * (isMoving ? 7.5 : 3.2)) * flagWave;
        racer.plowTailFlag.rotation.x = isMoving ? -0.08 - speedRatio * 0.1 : 0;
      }
      if (racer.plowSnowPile) {
        const pileTarget = (racer.isPlowingSnow || isMoving) ? 1.0 : 0.55;
        const pile = racer.plowSnowPile;
        const s = THREE.MathUtils.lerp(pile.scale.x, pileTarget, Math.min(1, dt * 3.0));
        pile.scale.set(s, s * (1.0 + (isMoving ? Math.sin(elapsed * 14.0) * 0.05 : 0)), s);
      }
    }

    /********************************************************************
     * AGENT 02 (48-ROUND FACE DE-CLASHING + 96-ROUND BLENDER-TO-THREE.JS):
     * 🐻 KUMA-TETSU — COZY PLOW KODIAK BULLDOZER & FULL ANIMATRONICS
     ********************************************************************/
    function buildKumaTetsuRacerMesh(cfg, mats) {
      const m = mats || {};
      const toonFn = m.createAnimeToonMaterial || (typeof createAnimeToonMaterial === 'function'
        ? createAnimeToonMaterial
        : (hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.55 }));
      const outlineFn = m.addCartoonOutline || (typeof addCartoonOutline === 'function'
        ? addCartoonOutline
        : () => null);

      const rigGroup = new THREE.Group();
      const visualGroup = new THREE.Group();
      // Broad, huggable yet powerhouse 1.26x Kodiak stature matching cozy_plow_kuma_tetsu_1791323921877.jpg
      visualGroup.scale.setScalar(1.26);
      rigGroup.add(visualGroup);

      // ====================================================================
      // 98%-ACCURATE COZY PLOW PALETTE (MATCHED TO REFERENCE & BLENDER MODEL)
      // ====================================================================
      const bearBlueMat    = m.bearBlueMat    || toonFn(0x78b0d6, 0x3b6d94, 0xffffff); // Frost-Blue Kodiak Fur
      const bearBlueDkMat  = toonFn(0x4e82a8, 0x294c69, 0xdff4ff);                     // Arched Brow & Darker Fur Accent
      const sakuraWhiteMat = m.sakuraWhiteMat || toonFn(0xf5efe4, 0xc9beae, 0xffffff); // Smooth Cream-White Muzzle Dome
      const darkInkMat     = m.darkInkMat     || toonFn(0x181e26, 0x0a0d12, 0x4deeea); // Glossy Black Bear Nose / Liner
      const goldMat        = m.goldMat        || toonFn(0xe0ab46, 0x8f5e14, 0xfff5d6); // Gold Vest Piping & Pauldron Trim
      const augerSteelMat  = m.augerSteelMat  || toonFn(0x8a99a8, 0x495663, 0xffffff); // Brushed Steel Heater Backpack & Monocle Rim
      const steelDarkMat   = toonFn(0x39434c, 0x1c2229, 0x8a99a8);                     // Dark Machined Steel Mounts & Boot Sole
      const navyVestMat    = toonFn(0x27456e, 0x132642, 0x78b0d6);                     // Quilted Navy-Blue Puffer Vest & Pauldrons
      const navySeamMat    = toonFn(0x162944, 0x0b1524, 0x27456e);                     // Recessed Puffer Baffle Seams
      const scarfBrownMat  = toonFn(0x7c4322, 0x45210d, 0xeaa93e);                     // Warm Chestnut-Brown Knit Scarf
      const scarfGoldMat   = toonFn(0xeaa93e, 0x9c6214, 0xfff3d1);                     // Nordic Jacquard Gold Knit Pattern
      const scarfCreamMat  = toonFn(0xf4dfb8, 0xb89e72, 0xffffff);                     // Nordic Snowflake Cream Knit Pattern
      const mittTanMat     = toonFn(0xa4967e, 0x635847, 0xf5efe4);                     // Thick Tan Insulated Winter Mitts
      const fleeceCuffMat  = toonFn(0xede6da, 0xb8afa0, 0xffffff);                     // Cream Shearling Fleece Cuffs
      const leatherBrnMat  = toonFn(0x6e472b, 0x3b2211, 0xe0ab46);                     // Brown Leather Straps & Pocket Flaps
      const bootBrownMat   = toonFn(0x6a4830, 0x382315, 0xc99b72);                     // Sturdy Lace-Up Brown Snow Boots
      const slatePantsMat  = toonFn(0x4b6b82, 0x263b4a, 0x9ac4f8);                     // Slate-Blue Winter Snow Pants
      const tanEarMat      = toonFn(0x8c735b, 0x524030, 0xd4b89b);                     // Warm Tan Inner Ear Recess
      const patchBeigeMat  = toonFn(0xb8a996, 0x756857, 0xf5efe4);                     // Left Ear Stitched Fabric Patch
      const copperPipeMat  = toonFn(0xb86b43, 0x6e381d, 0xffd23f);                     // Copper Heater Pipe Manifold
      const woodShaftMat   = toonFn(0x9e6b43, 0x5c3a20, 0xe0ab46);                     // Hardwood Snow Shovel Shaft
      const shovelBlueMat  = toonFn(0x5682a8, 0x2c4a66, 0xdff4ff);                     // Blue Steel Snow Shovel Scoop

      const amberIrisMat   = new THREE.MeshBasicMaterial({ color: 0xa85c22 });
      const whiteShineMat  = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const redGaugeMat    = new THREE.MeshBasicMaterial({ color: 0xe63946 });
      const greenGaugeMat  = new THREE.MeshBasicMaterial({ color: 0x2ec4b6 });
      const cyanHoloLensMat = new THREE.MeshBasicMaterial({
        color: 0x4deeea,
        transparent: true,
        opacity: 0.54,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const cyanHoloSolidMat = new THREE.MeshBasicMaterial({
        color: 0x6ff7f2,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide
      });
      const smokePuffMat = toonFn(0xf4f9ff, 0xc2d6eb, 0xffffff);

      // ====================================================================
      // 1. QUILTED NAVY-BLUE WINTER PUFFER VEST, GOLD PIPING & CHEST BADGE
      // ====================================================================
      const torsoGroup = new THREE.Group();
      visualGroup.add(torsoGroup);

      // Core Navy Puffer Torso Volume (Single clean silhouette outline)
      const vestCore = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.45, 0.76, 24), navyVestMat);
      vestCore.scale.set(1.08, 1.0, 0.92);
      vestCore.position.set(0, 0.73, 0.02);
      outlineFn(vestCore, 0.048);
      torsoGroup.add(vestCore);

      // 4 Horizontal Quilted Down Puffer Baffles + Recessed Dark-Navy Seam Grooves
      const baffleSpecs = [
        { y: 0.45, r: 0.445, h: 0.19 },
        { y: 0.62, r: 0.440, h: 0.19 },
        { y: 0.79, r: 0.415, h: 0.18 },
        { y: 0.94, r: 0.375, h: 0.15 }
      ];
      baffleSpecs.forEach((b, idx) => {
        const baffle = new THREE.Mesh(new THREE.TorusGeometry(b.r * 0.76, b.h * 0.58, 12, 24), navyVestMat);
        baffle.rotation.x = Math.PI / 2;
        baffle.scale.set(1.12, 0.95, 0.88);
        baffle.position.set(0, b.y, 0.025);
        torsoGroup.add(baffle);

        if (idx < 3) {
          const seamRing = new THREE.Mesh(new THREE.TorusGeometry(b.r * 0.96, 0.014, 8, 24), navySeamMat);
          seamRing.rotation.x = Math.PI / 2;
          seamRing.scale.set(1.08, 0.92, 1.0);
          seamRing.position.set(0, b.y + b.h * 0.46, 0.025);
          torsoGroup.add(seamRing);
        }
      });

      // Gold Bottom Hem Piping + Upper Chest Gold Horizontal Piping
      const hemGoldRing = new THREE.Mesh(new THREE.TorusGeometry(0.445, 0.024, 10, 26), goldMat);
      hemGoldRing.rotation.x = Math.PI / 2;
      hemGoldRing.scale.set(1.09, 0.93, 1.0);
      hemGoldRing.position.set(0, 0.37, 0.025);
      torsoGroup.add(hemGoldRing);

      const chestGoldLine = new THREE.Mesh(new THREE.TorusGeometry(0.395, 0.018, 10, 26), goldMat);
      chestGoldLine.rotation.x = Math.PI / 2;
      chestGoldLine.scale.set(1.08, 0.93, 1.0);
      chestGoldLine.position.set(0, 0.87, 0.03);
      torsoGroup.add(chestGoldLine);

      // Center Vertical Gold Zipper Trim Placket (Twin Gold Strips + Dark Center Zipper Seam)
      [-0.028, 0.028].forEach(xZip => {
        const zipGold = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.54, 0.035), goldMat);
        zipGold.position.set(xZip, 0.63, 0.425);
        zipGold.rotation.x = -0.08;
        torsoGroup.add(zipGold);
      });
      const zipCenter = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.54, 0.038), navySeamMat);
      zipCenter.position.set(0, 0.63, 0.428);
      zipCenter.rotation.x = -0.08;
      torsoGroup.add(zipCenter);

      // Angled Brown Leather Welt Pocket Flaps with Brass Snap Buttons
      [-1, 1].forEach(sideSign => {
        const flapGroup = new THREE.Group();
        flapGroup.position.set(sideSign * 0.25, 0.54, 0.38);
        flapGroup.rotation.y = sideSign * 0.48;
        flapGroup.rotation.z = sideSign * -0.52;

        const flapMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.055, 0.032), leatherBrnMat);
        flapGroup.add(flapMesh);

        const snapBtn = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), goldMat);
        snapBtn.position.set(-sideSign * 0.035, 0, 0.018);
        flapGroup.add(snapBtn);

        torsoGroup.add(flapGroup);
      });

      // "KUMA'S COZY PLOW" Shield Patch on Left Chest (x = -0.17 in pilot local space, viewer's right)
      const chestBadgeGroup = new THREE.Group();
      chestBadgeGroup.position.set(-0.175, 0.76, 0.395);
      chestBadgeGroup.rotation.y = -0.32;
      chestBadgeGroup.rotation.x = -0.08;

      const badgeGoldRim = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.022, 6), goldMat);
      badgeGoldRim.rotation.x = Math.PI / 2;
      badgeGoldRim.scale.set(0.95, 1.0, 1.12);
      chestBadgeGroup.add(badgeGoldRim);

      const badgeNavyPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.074, 0.026, 6), navySeamMat);
      badgeNavyPlate.rotation.x = Math.PI / 2;
      badgeNavyPlate.scale.set(0.95, 1.0, 1.12);
      chestBadgeGroup.add(badgeNavyPlate);

      // 3 Crisp Cream Text Bars ("KUMA'S / COZY / PLOW") inside Shield Badge
      [0.026, 0.0, -0.026].forEach((yRow, rIdx) => {
        const textBar = new THREE.Mesh(
          new THREE.BoxGeometry(0.082 - rIdx * 0.012, 0.013, 0.012),
          sakuraWhiteMat
        );
        textBar.position.set(0, yRow, 0.012);
        chestBadgeGroup.add(textBar);
      });
      torsoGroup.add(chestBadgeGroup);

      // Brown Leather Backpack Shoulder Straps & Gold Rectangular Buckles
      [-1, 1].forEach(sideSign => {
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.42, 0.34), leatherBrnMat);
        strap.position.set(sideSign * 0.28, 0.83, 0.16);
        strap.rotation.z = sideSign * 0.16;
        strap.rotation.x = 0.22;
        torsoGroup.add(strap);

        const buckleRim = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.013, 8, 16), goldMat);
        buckleRim.scale.set(1.15, 0.85, 1.0);
        buckleRim.position.set(sideSign * 0.295, 0.82, 0.34);
        buckleRim.rotation.y = sideSign * 0.35;
        torsoGroup.add(buckleRim);

        const bucklePin = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.045, 0.014), goldMat);
        bucklePin.position.set(sideSign * 0.295, 0.82, 0.345);
        torsoGroup.add(bucklePin);
      });

      // High Padded Navy & Gold Storm Collar Cradling the Knit Scarf
      const stormCollarNavy = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.068, 12, 24), navyVestMat);
      stormCollarNavy.rotation.x = Math.PI / 2 + 0.15;
      stormCollarNavy.scale.set(1.08, 0.96, 1.15);
      stormCollarNavy.position.set(0, 1.04, 0.01);
      torsoGroup.add(stormCollarNavy);

      const stormCollarGold = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.024, 10, 24), goldMat);
      stormCollarGold.rotation.x = Math.PI / 2 + 0.15;
      stormCollarGold.scale.set(1.08, 0.96, 1.0);
      stormCollarGold.position.set(0, 1.07, 0.015);
      torsoGroup.add(stormCollarGold);

      // Slate-Blue Winter Snow Pants Pelvis Base (Under Puffer Vest Hem)
      const pantsPelvis = new THREE.Mesh(new THREE.SphereGeometry(0.41, 20, 16), slatePantsMat);
      pantsPelvis.scale.set(1.08, 0.55, 0.88);
      pantsPelvis.position.set(0, 0.34, 0.01);
      torsoGroup.add(pantsPelvis);

      // ====================================================================
      // 2. ROUNDED NAVY & GOLD SHOULDER PAULDRONS (leftPauldronGroup, rightPauldronGroup)
      // ====================================================================
      function createCozyShoulderPauldron(sideSign) {
        const pGroup = new THREE.Group();
        pGroup.position.set(sideSign * 0.44, 0.96, 0.02);

        // Curved Navy Armor Cap (Zero spikes — faithful to cozy_plow_kuma_tetsu_1791323921877.jpg)
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.205, 18, 14), navyVestMat);
        dome.scale.set(1.16, 0.82, 1.06);
        dome.rotation.z = sideSign * -0.38;
        outlineFn(dome, 0.044);
        pGroup.add(dome);

        // Thick Gold Border Trim Ring
        const goldRim = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.026, 10, 22), goldMat);
        goldRim.rotation.x = Math.PI / 2;
        goldRim.rotation.y = sideSign * -0.38;
        goldRim.position.set(sideSign * 0.02, -0.04, 0);
        pGroup.add(goldRim);

        // Brass Perimeter Rivets
        [-0.09, 0.09].forEach(zRiv => {
          const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), goldMat);
          rivet.position.set(sideSign * 0.14, -0.04, zRiv);
          pGroup.add(rivet);
        });

        // Circular "KUMA'S COZY PLOW" Insignia Patch on Left Pauldron
        if (sideSign < 0) {
          const patchRim = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.024, 16), goldMat);
          patchRim.rotation.z = Math.PI / 2 + 0.38;
          patchRim.position.set(-0.13, 0.04, 0.03);
          pGroup.add(patchRim);

          const patchCore = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.028, 16), navySeamMat);
          patchCore.rotation.z = Math.PI / 2 + 0.38;
          patchCore.position.set(-0.135, 0.04, 0.03);
          pGroup.add(patchCore);
        }

        visualGroup.add(pGroup);
        return pGroup;
      }
      const leftPauldronGroup  = createCozyShoulderPauldron(-1);
      const rightPauldronGroup = createCozyShoulderPauldron(1);

      // ====================================================================
      // 3. THICK PATTERNED BROWN-AND-GOLD KNIT WINTER SCARF (kumaScarfGroup)
      //    WITH TWO ARTICULATED HANGING FRINGED TAILS
      // ====================================================================
      const kumaScarfGroup = new THREE.Group();
      kumaScarfGroup.position.set(0, 1.05, 0.04);
      visualGroup.add(kumaScarfGroup);

      // Lower & Upper Thick Knit Neck Coils
      const scarfCoilLower = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.088, 14, 26), scarfBrownMat);
      scarfCoilLower.rotation.x = Math.PI / 2 + 0.18;
      scarfCoilLower.scale.set(1.06, 0.98, 0.95);
      kumaScarfGroup.add(scarfCoilLower);

      const scarfCoilUpper = new THREE.Mesh(new THREE.TorusGeometry(0.295, 0.078, 14, 26), scarfBrownMat);
      scarfCoilUpper.rotation.x = Math.PI / 2 + 0.14;
      scarfCoilUpper.rotation.y = -0.06;
      scarfCoilUpper.position.set(0, 0.08, 0.01);
      scarfCoilUpper.scale.set(1.04, 0.96, 0.92);
      kumaScarfGroup.add(scarfCoilUpper);

      // Nordic Gold & Cream Jacquard Pattern Blocks along Neck Coils
      for (let mIdx = 0; mIdx < 10; mIdx++) {
        const ang = -0.95 + mIdx * 0.21;
        const motif = new THREE.Mesh(
          new THREE.BoxGeometry(0.036, 0.068, 0.042),
          mIdx % 2 === 0 ? scarfGoldMat : scarfCreamMat
        );
        motif.position.set(
          Math.sin(ang) * 0.335,
          -Math.cos(ang) * 0.05 + (mIdx % 2) * 0.04,
          Math.cos(ang) * 0.325
        );
        motif.rotation.y = ang;
        kumaScarfGroup.add(motif);
      }

      // Primary Hanging Front Scarf Tail (2-Segment Articulated Chain + 7 Knit Fringe Tassels)
      const scarfTailUpper = new THREE.Group();
      scarfTailUpper.position.set(0.03, -0.06, 0.36);
      kumaScarfGroup.add(scarfTailUpper);

      const tailUpperCloth = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.20, 0.062), scarfBrownMat);
      tailUpperCloth.position.set(0, -0.09, 0.01);
      tailUpperCloth.rotation.x = -0.08;
      scarfTailUpper.add(tailUpperCloth);

      // Gold Chevron & Nordic Snowflake Star on Upper Tail
      [-0.04, -0.14].forEach((yBand, bIdx) => {
        const band = new THREE.Mesh(
          new THREE.BoxGeometry(0.19, 0.026, 0.066),
          bIdx % 2 === 0 ? scarfGoldMat : scarfCreamMat
        );
        band.position.set(0, yBand, 0.012);
        band.rotation.x = -0.08;
        scarfTailUpper.add(band);
      });

      const nordicStarA = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.058, 0.068), scarfCreamMat);
      nordicStarA.position.set(0, -0.09, 0.014);
      nordicStarA.rotation.z = Math.PI / 4;
      scarfTailUpper.add(nordicStarA);

      const nordicStarB = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.058, 0.068), scarfGoldMat);
      nordicStarB.position.set(0, -0.09, 0.013);
      scarfTailUpper.add(nordicStarB);

      // Lower Articulated Scarf Tail Segment + 7 Swaying Tassel Fringes
      const scarfTailLower = new THREE.Group();
      scarfTailLower.position.set(0, -0.18, 0.018);
      scarfTailUpper.add(scarfTailLower);

      const tailLowerCloth = new THREE.Mesh(new THREE.BoxGeometry(0.195, 0.17, 0.058), scarfBrownMat);
      tailLowerCloth.position.set(0, -0.08, 0);
      scarfTailLower.add(tailLowerCloth);

      [-0.035, -0.09, -0.135].forEach((yBand, bIdx) => {
        const band = new THREE.Mesh(
          new THREE.BoxGeometry(0.20, 0.024, 0.062),
          bIdx % 2 === 0 ? scarfGoldMat : scarfCreamMat
        );
        band.position.set(0, yBand, 0.002);
        scarfTailLower.add(band);
      });

      const scarfFringes = [];
      for (let fIdx = 0; fIdx < 7; fIdx++) {
        const fringePivot = new THREE.Group();
        fringePivot.position.set(-0.084 + fIdx * 0.028, -0.165, 0);
        const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.010, 0.095, 8), scarfBrownMat);
        tassel.position.y = -0.045;
        fringePivot.add(tassel);
        scarfTailLower.add(fringePivot);
        scarfFringes.push(fringePivot);
      }

      // Secondary Under-Layered Scarf Tail End (Peeking beneath the main tail for authentic layered knit depth)
      const scarfSecondaryTail = new THREE.Group();
      scarfSecondaryTail.position.set(-0.055, -0.08, 0.33);
      scarfSecondaryTail.rotation.z = -0.14;
      kumaScarfGroup.add(scarfSecondaryTail);

      const secTailCloth = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.05), scarfBrownMat);
      secTailCloth.position.set(0, -0.11, 0);
      scarfSecondaryTail.add(secTailCloth);

      const secTailStripe = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.028, 0.054), scarfGoldMat);
      secTailStripe.position.set(0, -0.16, 0.002);
      scarfSecondaryTail.add(secTailStripe);

      for (let sf = 0; sf < 5; sf++) {
        const sfTassel = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.009, 0.075, 8), scarfBrownMat);
        sfTassel.position.set(-0.052 + sf * 0.026, -0.255, 0);
        scarfSecondaryTail.add(sfTassel);
      }

      const scarfSegments = [scarfTailUpper, scarfTailLower, scarfSecondaryTail];

      // ====================================================================
      // 4. PATH 1 (48 ROUNDS): NATURAL DE-CLASHED KODIAK BEAR HEAD,
      //    CREAM-WHITE MUZZLE DOME, GLOSSY OVAL NOSE, WARM SMILE,
      //    BLINKING AMBER EYES, CYAN HOLOGRAPHIC MONOCLE & PATCHED LEFT EAR
      // ====================================================================
      const headGroup = new THREE.Group();
      headGroup.position.set(0, 1.38, 0.05);
      visualGroup.add(headGroup);

      // Broad Frost-Blue Kodiak Cranium (ONLY the main cranium shell gets an outline — zero internal clash!)
      const headCranium = new THREE.Mesh(new THREE.SphereGeometry(0.39, 28, 24), bearBlueMat);
      headCranium.scale.set(1.12, 0.98, 1.05);
      outlineFn(headCranium, 0.048);
      headGroup.add(headCranium);

      // Plush Lower Cheek Fullness (No outline so it merges seamlessly with headCranium)
      const cheekFullness = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 18), bearBlueMat);
      cheekFullness.scale.set(1.24, 0.68, 0.96);
      cheekFullness.position.set(0, -0.09, 0.03);
      headGroup.add(cheekFullness);

      // Lateral Fluffy Kodiak Cheek Fur Tufts (3 per cheek, zero internal outline clash)
      [-1, 1].forEach(sideSign => {
        [
          { y: -0.02, x: 0.41, z: 0.02, rz: 1.15 },
          { y: -0.09, x: 0.43, z: 0.04, rz: 1.30 },
          { y: -0.16, x: 0.39, z: 0.03, rz: 1.45 }
        ].forEach(t => {
          const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.16, 10), bearBlueMat);
          tuft.position.set(sideSign * t.x, t.y, t.z);
          tuft.rotation.z = sideSign * -t.rz;
          tuft.rotation.y = sideSign * 0.22;
          headGroup.add(tuft);
        });
      });

      // Top Head Fluffy Fur Tufts
      [
        { x: -0.02, y: 0.39, z: 0.04, rz: 0.28 },
        { x: 0.05, y: 0.38, z: 0.02, rz: -0.22 }
      ].forEach(ct => {
        const crownTuft = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.13, 10), bearBlueMat);
        crownTuft.position.set(ct.x, ct.y, ct.z);
        crownTuft.rotation.z = ct.rz;
        crownTuft.rotation.x = 0.20;
        headGroup.add(crownTuft);
      });

      // Rounded Kodiak Bear Ears (leftEarGroup, rightEarGroup) + Cute Stitched Patch on Left Ear
      function createKodiakEar(sideSign) {
        const earGroup = new THREE.Group();
        earGroup.position.set(sideSign * 0.30, 0.30, -0.02);
        earGroup.rotation.z = sideSign * -0.32;

        // Outer Frost-Blue Ear Cup
        const earOuter = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 14), bearBlueMat);
        earOuter.scale.set(1.06, 1.04, 0.62);
        earOuter.position.y = 0.05;
        outlineFn(earOuter, 0.042);
        earGroup.add(earOuter);

        // Warm Tan Inner Ear Recess (No outline — clean inset)
        const earInner = new THREE.Mesh(new THREE.SphereGeometry(0.092, 14, 12), tanEarMat);
        earInner.scale.set(1.0, 1.0, 0.46);
        earInner.position.set(0, 0.045, 0.048);
        earGroup.add(earInner);

        // Cute Stitched Beige Fabric Patch on Left Ear (matching cozy_plow_kuma_tetsu_1791323921877.jpg!)
        if (sideSign < 0) {
          const earPatchGroup = new THREE.Group();
          earPatchGroup.position.set(-0.078, 0.105, 0.022);
          earPatchGroup.rotation.z = 0.42;

          const patchPad = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.088, 0.065), patchBeigeMat);
          earPatchGroup.add(patchPad);

          // 4 Crisp Cross-Stitch Marks along Patch Seam
          [-0.026, 0.0, 0.026].forEach(ySt => {
            const stitch = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.009, 0.070), darkInkMat);
            stitch.position.set(0.042, ySt, 0);
            stitch.rotation.z = 0.18;
            earPatchGroup.add(stitch);
          });
          earGroup.add(earPatchGroup);
        }

        headGroup.add(earGroup);
        return earGroup;
      }
      const leftEarGroup  = createKodiakEar(-1);
      const rightEarGroup = createKodiakEar(1);



      // Smooth Protruding Cream-White Bear Snout + Glossy Black Bear Nose Tip (ZERO eyes, ZERO mouth, ZERO monocle!)
      const muzzleDome = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.24, 0.40, 16), sakuraWhiteMat);
      muzzleDome.rotation.x = Math.PI / 2;
      muzzleDome.position.set(0, -0.06, 0.34);
      outlineFn(muzzleDome, 0.044);
      headGroup.add(muzzleDome);

      const bearNose = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 14), darkInkMat);
      bearNose.scale.set(1.25, 0.88, 0.95);
      bearNose.position.set(0, 0.01, 0.55);
      headGroup.add(bearNose);

      const leftEyelidMesh = null;
      const rightEyelidMesh = null;
      const leftBrowRidge = null;
      const rightBrowRidge = null;
      const smileCurveGroup = null;
      const monocleGroup = null;
      const monocleReticle = null;
      const monocleLens = null;
      const monocleHudTop = null;
      const monocleHudBottom = null;

      // ====================================================================
      // 5. TWIN-PIPE PERFORATED DIESEL HEATER BACKPACK (exhaustStacks)
      //    WITH SIDE PRESSURE GAUGE, COPPER PIPING & RISING 3D SMOKE PUFFS
      // ====================================================================
      const exhaustStacksGroup = new THREE.Group();
      exhaustStacksGroup.position.set(0, 0.80, -0.34);
      visualGroup.add(exhaustStacksGroup);
      const exhaustStacks = exhaustStacksGroup;

      // Brushed Steel Heater Backpack Housing + Rounded Top Cap
      const heaterBody = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.26), augerSteelMat);
      outlineFn(heaterBody, 0.045);
      exhaustStacksGroup.add(heaterBody);

      // Twin Brown Leather Backpack Straps Wrapping the Heater Box
      [-0.13, 0.13].forEach(xStrap => {
        const bpStrap = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.46, 0.28), leatherBrnMat);
        bpStrap.position.set(xStrap, 0.01, 0);
        exhaustStacksGroup.add(bpStrap);
      });

      // Right-Side Circular Pressure Gauge (pressureGaugeGroup) with Animated Needle
      const pressureGaugeGroup = new THREE.Group();
      pressureGaugeGroup.position.set(-0.24, 0.06, 0.02);
      pressureGaugeGroup.rotation.y = -Math.PI / 2;
      exhaustStacksGroup.add(pressureGaugeGroup);

      const gaugeBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.036, 18), steelDarkMat);
      gaugeBezel.rotation.x = Math.PI / 2;
      pressureGaugeGroup.add(gaugeBezel);

      const gaugeFace = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.040, 18), sakuraWhiteMat);
      gaugeFace.rotation.x = Math.PI / 2;
      pressureGaugeGroup.add(gaugeFace);

      const gaugeRedZone = new THREE.Mesh(
        new THREE.RingGeometry(0.045, 0.068, 12, 1, 0.2, 1.2),
        redGaugeMat
      );
      gaugeRedZone.position.z = 0.022;
      pressureGaugeGroup.add(gaugeRedZone);

      const gaugeGreenZone = new THREE.Mesh(
        new THREE.RingGeometry(0.045, 0.068, 12, 1, 1.5, 1.3),
        greenGaugeMat
      );
      gaugeGreenZone.position.z = 0.022;
      pressureGaugeGroup.add(gaugeGreenZone);

      const gaugeNeedle = new THREE.Group();
      gaugeNeedle.position.z = 0.024;
      const needleBar = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.058, 0.008), redGaugeMat);
      needleBar.position.y = 0.022;
      gaugeNeedle.add(needleBar);
      pressureGaugeGroup.add(gaugeNeedle);

      // Side Copper Pipe Manifold & Filter Canister
      const copperPipeVert = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.28, 12), copperPipeMat);
      copperPipeVert.position.set(-0.30, -0.04, -0.02);
      exhaustStacksGroup.add(copperPipeVert);

      const copperElbow = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.026, 10, 14, Math.PI / 2), copperPipeMat);
      copperElbow.position.set(-0.255, 0.09, -0.02);
      exhaustStacksGroup.add(copperElbow);

      const filterCanister = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.11, 14), steelDarkMat);
      filterCanister.position.set(-0.30, -0.14, -0.02);
      exhaustStacksGroup.add(filterCanister);

      // Twin Vertical Perforated Steel Exhaust Chimneys with Curved Top Elbows & 3D Smoke Puffs
      const exhaustSmokePuffs = [];
      function createPerforatedDieselStack(sideSign, stackIdx) {
        const sGroup = new THREE.Group();
        sGroup.position.set(sideSign * 0.12, 0.22, -0.02);

        // Base Mounting Collar
        const baseCollar = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.014, 8, 16), steelDarkMat);
        baseCollar.rotation.x = Math.PI / 2;
        baseCollar.position.y = 0.02;
        sGroup.add(baseCollar);

        // Vertical Perforated Steel Pipe
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.056, 0.42, 16), augerSteelMat);
        pipe.position.y = 0.22;
        outlineFn(pipe, 0.038);
        sGroup.add(pipe);

        // 3 Rows of Perforated Cooling Holes around Stack
        [0.12, 0.22, 0.32].forEach(yHole => {
          for (let h = 0; h < 6; h++) {
            const ha = (h / 6) * Math.PI * 2;
            const holeDot = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 6), darkInkMat);
            holeDot.position.set(Math.sin(ha) * 0.052, yHole, Math.cos(ha) * 0.052);
            sGroup.add(holeDot);
          }
        });

        // Curved Top Exhaust Elbow Sweeping Aft/Outward
        const topElbow = new THREE.Mesh(
          new THREE.TorusGeometry(0.052, 0.048, 12, 16, Math.PI * 0.58),
          augerSteelMat
        );
        topElbow.position.set(-0.048, 0.42, 0);
        topElbow.rotation.z = -0.15;
        sGroup.add(topElbow);

        const sootMouth = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.03, 12), darkInkMat);
        sootMouth.position.set(-0.075, 0.465, 0);
        sootMouth.rotation.z = 0.85;
        sGroup.add(sootMouth);

        // Primary Stack Smoke Puff + Multi-Puff Rising Plume
        const primaryPuff = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 10), smokePuffMat);
        primaryPuff.position.set(-0.09, 0.56, -0.02);
        sGroup.add(primaryPuff);

        for (let p = 0; p < 2; p++) {
          const puffMesh = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 10), smokePuffMat);
          puffMesh.position.set(-0.09, 0.58 + p * 0.16, -0.04);
          sGroup.add(puffMesh);
          exhaustSmokePuffs.push({
            mesh: puffMesh,
            phaseOffset: stackIdx * 0.5 + p * 0.25
          });
        }

        exhaustStacksGroup.add(sGroup);
        return { sGroup, smokePuff: primaryPuff };
      }

      const leftStackData  = createPerforatedDieselStack(-1, 0);
      const rightStackData = createPerforatedDieselStack(1, 1);
      const leftStackGroup  = leftStackData.sGroup;
      const rightStackGroup = rightStackData.sGroup;

      // Round Frost-Blue Kodiak Pom-Pom Tail (bearTailGroup)
      const bearTailGroup = new THREE.Group();
      bearTailGroup.position.set(0, 0.40, -0.42);
      visualGroup.add(bearTailGroup);

      const tailPom = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 14), bearBlueMat);
      tailPom.position.set(0, 0.02, -0.05);
      outlineFn(tailPom, 0.042);
      bearTailGroup.add(tailPom);

      // ====================================================================
      // 6. FROST-BLUE ARMS, THICK TAN WINTER MITTS WITH CREAM FLEECE CUFFS
      //    & COZY SNOW SHOVEL PROP
      // ====================================================================
      function createKumaWinterArm(sideSign) {
        const armGroup = new THREE.Group();
        armGroup.position.set(sideSign * 0.42, 0.82, 0.18);
        armGroup.rotation.x = Math.PI / 3.1;
        armGroup.rotation.z = sideSign * -0.12;

        // Frost-Blue Furry Upper Arm
        const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.125, 0.34, 16), bearBlueMat);
        upperArm.position.y = 0.08;
        outlineFn(upperArm, 0.045);
        armGroup.add(upperArm);

        // 3 Fluffy Elbow Fur Tufts on Outer Arm
        [-0.04, 0.02, 0.08].forEach(yTuft => {
          const armTuft = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.11, 8), bearBlueMat);
          armTuft.position.set(sideSign * 0.13, yTuft, -0.02);
          armTuft.rotation.z = sideSign * -1.25;
          armGroup.add(armTuft);
        });

        // Forearm & Thick Tan Winter Mitt Sub-Group
        const forearmGroup = new THREE.Group();
        forearmGroup.position.set(0, -0.08, 0.02);
        armGroup.add(forearmGroup);

        // Cream Shearling Fleece Cuff Ring
        const fleeceCuff = new THREE.Mesh(new THREE.TorusGeometry(0.132, 0.042, 10, 18), fleeceCuffMat);
        fleeceCuff.rotation.x = Math.PI / 2;
        fleeceCuff.position.y = 0.03;
        forearmGroup.add(fleeceCuff);

        // Tan Insulated Mitt Gauntlet
        const mittGauntlet = new THREE.Mesh(new THREE.CylinderGeometry(0.128, 0.138, 0.20, 16), mittTanMat);
        mittGauntlet.position.y = -0.08;
        outlineFn(mittGauntlet, 0.044);
        forearmGroup.add(mittGauntlet);

        // Brown Leather Wrist Strap + Gold Buckle
        const wristStrap = new THREE.Mesh(new THREE.TorusGeometry(0.134, 0.020, 8, 18), leatherBrnMat);
        wristStrap.rotation.x = Math.PI / 2;
        wristStrap.position.y = -0.14;
        forearmGroup.add(wristStrap);

        const wristBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.042, 0.024), goldMat);
        wristBuckle.position.set(sideSign * 0.125, -0.14, 0.04);
        wristBuckle.rotation.y = sideSign * 0.4;
        forearmGroup.add(wristBuckle);

        // Rounded Padded Tan Winter Mitt Palm + Articulated Thumb
        const mittPalm = new THREE.Mesh(new THREE.SphereGeometry(0.148, 16, 14), mittTanMat);
        mittPalm.scale.set(1.04, 1.15, 0.96);
        mittPalm.position.set(0, -0.25, 0.02);
        outlineFn(mittPalm, 0.044);
        forearmGroup.add(mittPalm);

        const mittThumb = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), mittTanMat);
        mittThumb.scale.set(0.88, 1.28, 0.92);
        mittThumb.position.set(-sideSign * 0.115, -0.21, 0.065);
        mittThumb.rotation.z = sideSign * 0.48;
        forearmGroup.add(mittThumb);

        visualGroup.add(armGroup);
        return { armGroup, forearmGroup };
      }

      const leftArmData  = createKumaWinterArm(-1);
      const rightArmData = createKumaWinterArm(1);
      const leftArm  = leftArmData.armGroup;
      const rightArm = rightArmData.armGroup;
      const leftForearmGroup  = leftArmData.forearmGroup;
      const rightForearmGroup = rightArmData.forearmGroup;

      // Cozy Blue-and-Hardwood Snow Shovel Prop (Mounted beside Right Hand / Backpack)
      const cozyShovelGroup = new THREE.Group();
      cozyShovelGroup.position.set(0.32, 0.86, -0.24);
      cozyShovelGroup.rotation.z = -0.22;
      cozyShovelGroup.rotation.x = -0.12;
      visualGroup.add(cozyShovelGroup);

      const shovelShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.92, 10), woodShaftMat);
      cozyShovelGroup.add(shovelShaft);

      const shovelDGrip = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.018, 8, 14), shovelBlueMat);
      shovelDGrip.position.y = 0.48;
      cozyShovelGroup.add(shovelDGrip);

      const shovelWoodHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.12, 8), woodShaftMat);
      shovelWoodHandle.rotation.z = Math.PI / 2;
      shovelWoodHandle.position.y = 0.54;
      cozyShovelGroup.add(shovelWoodHandle);

      const shovelBlade = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.30, 0.028), shovelBlueMat);
      shovelBlade.position.set(0, -0.46, 0.02);
      shovelBlade.rotation.x = 0.18;
      outlineFn(shovelBlade, 0.036);
      cozyShovelGroup.add(shovelBlade);

      // ====================================================================
      // 7. STURDY BROWN LACE-UP SNOW BOOTS WITH SHEARLING CUFFS (leftLeg, rightLeg)
      // ====================================================================
      function createKumaLaceUpSnowBoot(sideSign) {
        const legGroup = new THREE.Group();
        legGroup.position.set(sideSign * 0.21, 0.21, 0.04);

        // Upper Slate-Blue Winter Snow Pants Cuff
        const pantsCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.145, 0.22, 16), slatePantsMat);
        pantsCuff.position.y = 0.14;
        outlineFn(pantsCuff, 0.044);
        legGroup.add(pantsCuff);

        // Cream Shearling Fleece Boot Top Cuff
        const bootFurCuff = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.038, 10, 18), fleeceCuffMat);
        bootFurCuff.rotation.x = Math.PI / 2;
        bootFurCuff.position.y = 0.04;
        legGroup.add(bootFurCuff);

        // Sturdy Brown Leather Boot Shaft
        const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.148, 0.22, 16), bootBrownMat);
        bootShaft.position.y = -0.06;
        outlineFn(bootShaft, 0.045);
        legGroup.add(bootShaft);

        // Rounded Brown Leather Boot Foot + Toe Box
        const bootFoot = new THREE.Mesh(new THREE.SphereGeometry(0.155, 16, 14), bootBrownMat);
        bootFoot.scale.set(0.96, 0.68, 1.32);
        bootFoot.position.set(0, -0.13, 0.065);
        outlineFn(bootFoot, 0.045);
        legGroup.add(bootFoot);

        // Dark Lugged Rubber Boot Sole
        const bootSole = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.055, 0.38), steelDarkMat);
        bootSole.position.set(0, -0.185, 0.055);
        legGroup.add(bootSole);

        // 3 Crossed Dark Bootlaces + Brass Eyelets across Boot Instep
        [-0.02, -0.065, -0.11].forEach((yLace, lIdx) => {
          const zLace = 0.135 + lIdx * 0.018;
          [-1, 1].forEach(crossSign => {
            const lace = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.014, 0.014), darkInkMat);
            lace.position.set(0, yLace, zLace);
            lace.rotation.z = crossSign * 0.28;
            legGroup.add(lace);
          });
          [-0.058, 0.058].forEach(xEye => {
            const eyelet = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 6), goldMat);
            eyelet.position.set(xEye, yLace, zLace - 0.005);
            legGroup.add(eyelet);
          });
        });

        // Cozy Snow Clump on Boot Toe (matching cozy_plow_kuma_tetsu_1791323921877.jpg!)
        const toeSnow = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), sakuraWhiteMat);
        toeSnow.scale.set(1.15, 0.45, 0.85);
        toeSnow.position.set(sideSign * 0.02, -0.075, 0.195);
        legGroup.add(toeSnow);

        visualGroup.add(legGroup);
        return legGroup;
      }

      const leftLeg  = createKumaLaceUpSnowBoot(-1);
      const rightLeg = createKumaLaceUpSnowBoot(1);

      // ====================================================================
      // 8. OVERHEAD DIZZY HALO, HANDLEBAR STRUTS & 4-TIER AUGER MOUNT
      // ====================================================================
      const dizzyHalo = new THREE.Group();
      dizzyHalo.position.set(0, 0.68, 0);
      dizzyHalo.visible = false;
      for (let s = 0; s < 4; s++) {
        const star = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.11, 0),
          s % 2 === 0 ? goldMat : (m.cyanGlowMat || cyanHoloSolidMat)
        );
        const ang = (s / 4) * Math.PI * 2;
        star.position.set(Math.cos(ang) * 0.48, 0, Math.sin(ang) * 0.48);
        outlineFn(star, 0.035);
        dizzyHalo.add(star);
      }
      headGroup.add(dizzyHalo);

      // Dual Reinforced Handlebar Struts connecting Mitts to Snow-Auger Mount
      [-0.26, 0.26].forEach(xOff => {
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 1.32, 10), steelDarkMat);
        strut.rotation.x = Math.PI / 3.0;
        strut.position.set(xOff, 0.54, 0.84);
        outlineFn(strut, 0.036);
        visualGroup.add(strut);
      });

      const augerMount = new THREE.Group();
      augerMount.position.set(0, 0.32, 1.46);
      visualGroup.add(augerMount);

      const rivalRigData = typeof buildAugerRigsForMount === 'function'
        ? buildAugerRigsForMount(augerMount, m.cyanGlowMat || bearBlueMat, bearBlueMat)
        : { augerRigs: [], spinningDrums: [], swathRingMesh: new THREE.Group() };

      // 3D Crescent Slash Wave for [E / CLICK] Snow-Strike Dash & Attack
      const strikeArcGeo = new THREE.RingGeometry(0.95, 1.95, 24, 1, -Math.PI * 0.44, Math.PI * 0.88);
      strikeArcGeo.rotateX(-Math.PI / 2);
      strikeArcGeo.rotateY(Math.PI / 2);
      const strikeArcMat = new THREE.MeshBasicMaterial({
        color: 0x4deeea,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.0
      });
      const strikeArcMesh = new THREE.Mesh(strikeArcGeo, strikeArcMat);
      strikeArcMesh.position.set(0, 0.25, 0.55);
      augerMount.add(strikeArcMesh);

      const strikeCrossArcMat = new THREE.MeshBasicMaterial({
        color: 0xffd23f,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.0
      });
      const strikeCrossArcMesh = new THREE.Mesh(strikeArcGeo, strikeCrossArcMat);
      strikeCrossArcMesh.position.set(0, 0.28, 0.58);
      strikeCrossArcMesh.rotation.z = 0.36;
      augerMount.add(strikeCrossArcMesh);

      // Giga-Stomp Seismic Shockwave Aura Ring
      const auraGeo = new THREE.RingGeometry(1.20, 1.68, 32);
      auraGeo.rotateX(-Math.PI / 2);
      const auraMat = new THREE.MeshBasicMaterial({
        color: (cfg && (cfg.accentHex || cfg.accentColor)) || 0x4deeea,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.0
      });
      const auraRing = new THREE.Mesh(auraGeo, auraMat);
      auraRing.position.y = 0.15;
      visualGroup.add(auraRing);

      return {
        group: rigGroup,
        rigGroup,
        visualGroup,
        headGroup,
        leftEarGroup,
        rightEarGroup,
        leftEyelidMesh,
        rightEyelidMesh,
        leftBrowRidge,
        rightBrowRidge,
        smileCurveGroup,
        monocleGroup,
        monocleReticle,
        monocleLens,
        monocleHudTop,
        monocleHudBottom,
        kumaScarfGroup,
        scarfTailUpper,
        scarfTailLower,
        scarfSecondaryTail,
        scarfFringes,
        scarfSegments,
        leftPauldronGroup,
        rightPauldronGroup,
        exhaustStacks,
        exhaustStacksGroup,
        leftStackGroup,
        rightStackGroup,
        leftExhaustPuff: leftStackData.smokePuff,
        rightExhaustPuff: rightStackData.smokePuff,
        exhaustSmokePuffs,
        pressureGaugeGroup,
        gaugeNeedle,
        bearTailGroup,
        leftLeg,
        rightLeg,
        leftArm,
        rightArm,
        leftForearmGroup,
        rightForearmGroup,
        cozyShovelGroup,
        dizzyHalo,
        augerMount,
        augerRigs: rivalRigData.augerRigs,
        spinningDrums: rivalRigData.spinningDrums,
        swathRingMesh: rivalRigData.swathRingMesh,
        strikeArcMesh,
        strikeArcMat,
        strikeCrossArcMesh,
        strikeCrossArcMat,
        auraRing,
        auraMat,
        bespoke: {
          dizzyHalo,
          leftPauldron: leftPauldronGroup,
          rightPauldron: rightPauldronGroup,
          scarfSegments,
          exhaustSmokePuffs
        }
      };
    }

    /********************************************************************
     * AGENT 02 (96-ROUND ANIMATRONICS CONTROLLER):
     * Periodic Left-Eye Blink, Rotating/Pulsing Cyan Holographic Monocle,
     * Ear Wiggle, Swaying Knit Scarf Tails, Chugging Diesel Exhaust Stacks
     * + Pressure Gauge Needle + Rising 3D Smoke Puffs & Heavy Kodiak Stride
     ********************************************************************/
    function updateKumaTetsuAnimation(kuma, dt, elapsed) {
      if (!kuma || kuma.id !== 1) return;

      // 1. Periodic Natural Left & Right Eye Blink + Expressive Brow Micro-Motion
      const blinkCycle = elapsed % 3.6;
      let blinkWeight = 0.0;
      if (blinkCycle > 3.15 && blinkCycle < 3.30) {
        blinkWeight = Math.sin(((blinkCycle - 3.15) / 0.15) * Math.PI);
      } else if (blinkCycle > 3.36 && blinkCycle < 3.50) {
        blinkWeight = Math.sin(((blinkCycle - 3.36) / 0.14) * Math.PI);
      }
      if (kuma.leftEyelidMesh && kuma.rightEyelidMesh) {
        const lidScaleY = 0.08 + blinkWeight * 0.96;
        const lidPosY   = 0.042 - blinkWeight * 0.038;
        kuma.leftEyelidMesh.scale.y  = lidScaleY;
        kuma.leftEyelidMesh.position.y = lidPosY;
        kuma.rightEyelidMesh.scale.y = lidScaleY;
        kuma.rightEyelidMesh.position.y = lidPosY;
      }
      if (kuma.leftBrowRidge && kuma.rightBrowRidge) {
        const browFocus = (kuma.dashAttackTimer > 0 || kuma.abilityActiveTimer > 0) ? -0.015 : Math.sin(elapsed * 2.4) * 0.008;
        kuma.leftBrowRidge.position.y  = 0.165 + browFocus - blinkWeight * 0.012;
        kuma.rightBrowRidge.position.y = 0.182 + browFocus - blinkWeight * 0.012;
      }

      // 2. Rotating & Pulsing Cyan Holographic Monocle Reticle + Hovering HUD Brackets
      if (kuma.monocleReticle) {
        const spinRate = kuma.abilityActiveTimer > 0 ? 8.5 : (kuma.dashAttackTimer > 0 ? 5.5 : 2.6);
        kuma.monocleReticle.rotation.z += dt * spinRate;
        const reticlePulse = 1.0 + Math.sin(elapsed * 7.5) * 0.08;
        kuma.monocleReticle.scale.setScalar(reticlePulse);
      }
      if (kuma.monocleLens && kuma.monocleLens.material) {
        kuma.monocleLens.material.opacity = 0.48 + Math.sin(elapsed * 5.2) * 0.10;
      }
      if (kuma.monocleHudTop && kuma.monocleHudBottom) {
        kuma.monocleHudTop.position.y    = 0.142 + Math.sin(elapsed * 4.5) * 0.008;
        kuma.monocleHudBottom.position.y = -0.142 - Math.sin(elapsed * 4.5 + 1.2) * 0.008;
      }

      // 3. Chugging Diesel Heater Exhaust Stacks, Pressure Gauge Needle & Rising 3D Smoke Puffs
      const revFactor = kuma.abilityActiveTimer > 0
        ? 2.4
        : (kuma.dashAttackTimer > 0 ? 1.95 : (kuma.speed > 0.2 ? 1.45 : 0.78));
      const chugPhase = elapsed * 26.0 * revFactor;

      if (kuma.leftStackGroup && kuma.rightStackGroup) {
        kuma.leftStackGroup.position.y  = 0.22 + Math.sin(chugPhase) * 0.018 * revFactor;
        kuma.rightStackGroup.position.y = 0.22 - Math.sin(chugPhase) * 0.018 * revFactor;
        kuma.leftStackGroup.rotation.z  = Math.cos(chugPhase * 0.5) * 0.022 * revFactor;
        kuma.rightStackGroup.rotation.z = -Math.cos(chugPhase * 0.5) * 0.022 * revFactor;
      }
      if (kuma.gaugeNeedle) {
        kuma.gaugeNeedle.rotation.z = -0.55 - (revFactor - 0.75) * 0.65 + Math.sin(chugPhase * 1.4) * 0.12;
      }
      if (kuma.leftExhaustPuff && kuma.rightExhaustPuff) {
        const puffA = (elapsed * 3.8 * revFactor) % 1.0;
        const puffB = ((elapsed * 3.8 * revFactor) + 0.5) % 1.0;
        kuma.leftExhaustPuff.position.y  = 0.50 + puffA * 0.42;
        kuma.leftExhaustPuff.position.z  = -0.02 - puffA * 0.18;
        kuma.leftExhaustPuff.scale.setScalar(Math.max(0.01, Math.sin(puffA * Math.PI) * (0.85 + 0.35 * revFactor)));

        kuma.rightExhaustPuff.position.y = 0.50 + puffB * 0.42;
        kuma.rightExhaustPuff.position.z = -0.02 - puffB * 0.18;
        kuma.rightExhaustPuff.scale.setScalar(Math.max(0.01, Math.sin(puffB * Math.PI) * (0.85 + 0.35 * revFactor)));
      }
      if (kuma.exhaustSmokePuffs) {
        for (let p = 0; p < kuma.exhaustSmokePuffs.length; p++) {
          const item = kuma.exhaustSmokePuffs[p];
          const cyc = (elapsed * 3.2 * revFactor + item.phaseOffset) % 1.0;
          item.mesh.position.y = 0.52 + cyc * 0.52;
          item.mesh.position.z = -0.03 - cyc * 0.24;
          item.mesh.scale.setScalar(Math.max(0.01, Math.sin(cyc * Math.PI) * (0.78 + 0.38 * revFactor)));
        }
      }

      // 4. Swaying Patterned Knit Scarf Tails & Individual Fringe Tassels
      const windSpeed = Math.min(1.5, (kuma.speed || 0) / 10.0) + (kuma.dashAttackTimer > 0 ? 0.65 : 0);
      const scarfWave = elapsed * (5.2 + windSpeed * 4.5);
      if (kuma.scarfTailUpper && kuma.scarfTailLower) {
        kuma.scarfTailUpper.rotation.z = Math.sin(scarfWave) * (0.08 + windSpeed * 0.11);
        kuma.scarfTailUpper.rotation.x = -0.06 - windSpeed * 0.10 + Math.cos(scarfWave * 0.8) * 0.04;
        kuma.scarfTailLower.rotation.z = Math.sin(scarfWave - 0.85) * (0.12 + windSpeed * 0.16);
        kuma.scarfTailLower.rotation.x = Math.sin(scarfWave - 0.65) * 0.08;
      }
      if (kuma.scarfSecondaryTail) {
        kuma.scarfSecondaryTail.rotation.z = -0.14 + Math.cos(scarfWave - 0.4) * (0.07 + windSpeed * 0.10);
      }
      if (kuma.scarfFringes) {
        for (let f = 0; f < kuma.scarfFringes.length; f++) {
          const tassel = kuma.scarfFringes[f];
          tassel.rotation.z = Math.sin(scarfWave * 1.35 - f * 0.45) * (0.14 + windSpeed * 0.18);
          tassel.rotation.x = Math.cos(scarfWave * 1.15 - f * 0.35) * 0.10;
        }
      }

      // 5. Knockback Override Guard
      if (kuma.knockbackState && kuma.knockbackState !== 'NONE') {
        return;
      }

      // 6. Giga-Stomp Hydraulic Leap & Two-Mitt Ground-Slam Pose (First 0.65s of abilityActiveTimer: 3.8 -> 3.15)
      const stompElapsed = 3.8 - (kuma.abilityActiveTimer || 0);
      if (kuma.abilityActiveTimer > 0 && stompElapsed >= 0 && stompElapsed < 0.65) {
        const stompProg = stompElapsed / 0.65;
        if (stompProg < 0.45) {
          const windUp = Math.sin((stompProg / 0.45) * (Math.PI / 2));
          kuma.visualGroup.position.y = windUp * 0.92;
          kuma.visualGroup.rotation.x = -0.22 * windUp;
          if (kuma.leftArm && kuma.rightArm) {
            kuma.leftArm.rotation.x  = THREE.MathUtils.lerp(Math.PI / 3.1, -0.95, windUp);
            kuma.rightArm.rotation.x = THREE.MathUtils.lerp(Math.PI / 3.1, -0.95, windUp);
          }
        } else {
          const slamProg = (stompProg - 0.45) / 0.55;
          kuma.visualGroup.position.y = Math.max(0, (1.0 - slamProg * 1.8) * 0.92);
          kuma.visualGroup.rotation.x = 0.32 * Math.sin(slamProg * Math.PI);
          if (kuma.leftArm && kuma.rightArm) {
            kuma.leftArm.rotation.x  = Math.PI / 2.2;
            kuma.rightArm.rotation.x = Math.PI / 2.2;
          }
        }
        if (kuma.auraRing) {
          kuma.auraRing.scale.setScalar(1.0 + Math.sin(stompProg * Math.PI) * 1.85);
        }
        return;
      } else if (kuma.auraRing) {
        kuma.auraRing.scale.setScalar(1.0 + Math.sin(elapsed * 10.0) * 0.12);
      }

      // 7. Heavy Kodiak Stride, Shoulder Pauldron Heave, Ear Wiggle & Lace-Up Boot Stomp
      if (kuma.speed > 0.2) {
        const wc = kuma.walkCycle || 0;
        const strideSin = Math.sin(wc);
        const strideCos = Math.cos(wc);

        kuma.visualGroup.rotation.z = strideSin * 0.082;
        if (kuma.dashAttackTimer <= 0) {
          kuma.visualGroup.rotation.x = 0.10 + Math.abs(strideCos) * 0.045;
        }
        if (kuma.headGroup) {
          kuma.headGroup.rotation.z = -strideSin * 0.045;
          kuma.headGroup.rotation.y = strideCos * 0.05;
        }

        if (kuma.leftLeg && kuma.rightLeg) {
          const leftLift  = Math.max(0, strideSin);
          const rightLift = Math.max(0, -strideSin);
          kuma.leftLeg.position.y  = 0.21 + Math.pow(leftLift, 0.75) * 0.20;
          kuma.rightLeg.position.y = 0.21 + Math.pow(rightLift, 0.75) * 0.20;
          kuma.leftLeg.rotation.x  = -strideCos * 0.28;
          kuma.rightLeg.rotation.x = strideCos * 0.28;
        }

        if (kuma.leftArm && kuma.rightArm) {
          const dashPunch = kuma.dashAttackTimer > 0 ? 0.35 : 0.0;
          kuma.leftArm.rotation.x  = (Math.PI / 3.1) + dashPunch + strideSin * 0.20;
          kuma.rightArm.rotation.x = (Math.PI / 3.1) + dashPunch - strideSin * 0.20;
        }

        if (kuma.leftPauldronGroup && kuma.rightPauldronGroup) {
          kuma.leftPauldronGroup.position.y  = 0.96 + strideSin * 0.042;
          kuma.rightPauldronGroup.position.y = 0.96 - strideSin * 0.042;
          kuma.leftPauldronGroup.rotation.z  = strideSin * 0.09;
          kuma.rightPauldronGroup.rotation.z = strideSin * 0.09;
        }

        if (kuma.leftEarGroup && kuma.rightEarGroup) {
          kuma.leftEarGroup.rotation.z  = 0.32 + Math.sin(wc * 2.0) * 0.09;
          kuma.rightEarGroup.rotation.z = -0.32 - Math.sin(wc * 2.0 + 0.5) * 0.09;
        }

        if (kuma.bearTailGroup) {
          kuma.bearTailGroup.rotation.y = strideSin * 0.34;
          kuma.bearTailGroup.rotation.x = Math.abs(strideCos) * 0.18;
        }
      } else {
        // Cozy Breathing Idle Stance
        kuma.visualGroup.rotation.z = THREE.MathUtils.lerp(kuma.visualGroup.rotation.z, 0, 0.18);
        const breath = Math.sin(elapsed * 2.6);

        if (kuma.headGroup) {
          kuma.headGroup.rotation.z = Math.sin(elapsed * 1.5) * 0.025;
          kuma.headGroup.rotation.y = Math.cos(elapsed * 1.1) * 0.04;
        }
        if (kuma.leftPauldronGroup && kuma.rightPauldronGroup) {
          kuma.leftPauldronGroup.position.y  = 0.96 + breath * 0.02;
          kuma.rightPauldronGroup.position.y = 0.96 + breath * 0.02;
          kuma.leftPauldronGroup.rotation.z  = 0;
          kuma.rightPauldronGroup.rotation.z = 0;
        }
        if (kuma.leftEarGroup && kuma.rightEarGroup) {
          const earTwitch = Math.pow(Math.max(0, Math.sin(elapsed * 3.8)), 6.0) * 0.14;
          kuma.leftEarGroup.rotation.z  = 0.32 + earTwitch;
          kuma.rightEarGroup.rotation.z = -0.32 - Math.sin(elapsed * 2.7) * 0.04;
        }
        if (kuma.bearTailGroup) {
          kuma.bearTailGroup.rotation.y = Math.sin(elapsed * 3.2) * 0.14;
          kuma.bearTailGroup.rotation.x = 0;
        }
      }
    }

    /********************************************************************
     * AGENT 03 (48-ROUND FACE DE-CLASHING + 96-ROUND BLENDER-TO-THREE.JS):
     * 🐰 USAGI-NOVA — JACKRABBIT CYBER-SKATER & FULL ANIMATRONICS
     ********************************************************************/
    function buildUsagiNovaRacerMesh(cfg) {
      const rigGroup = new THREE.Group();
      scene.add(rigGroup);

      const visualGroup = new THREE.Group();
      visualGroup.scale.setScalar(1.22);
      rigGroup.add(visualGroup);

      const lilacFurMat   = createAnimeToonMaterial(0xe3dbf7, 0x9b89cc, 0xffffff);
      const sakuraPinkMat = createAnimeToonMaterial(0xff5e97, 0xb52b65, 0xffd23f);
      const pastelPinkMat = createAnimeToonMaterial(0xffa6c9, 0xc96992, 0xffffff);
      const snowWhiteMat  = createAnimeToonMaterial(0xfff9fc, 0xd5cee8, 0xffffff);
      const cyberCyanMat  = createAnimeToonMaterial(0x4deeea, 0x168594, 0xffffff);
      const darkTechMat   = createAnimeToonMaterial(0x231d36, 0x0e0a1a, 0x4deeea);
      const goldTrimMat   = createAnimeToonMaterial(0xffd23f, 0xb87314, 0xffffff);
      const rubyEyeMat    = createAnimeToonMaterial(0xff2a6d, 0x8f0d38, 0xffd23f);

      // 1. Cropped Cyber-Snow Parka Torso & Pleated Holographic Skater Skirt
      const torsoMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.21, 0.31, 0.58, 22),
        sakuraPinkMat
      );
      torsoMesh.position.y = 0.78;
      addCartoonOutline(torsoMesh, 0.048);
      visualGroup.add(torsoMesh);

      // White Tech-Panel Chest V-Insert + Gold Star Zipper Emblem
      const chestPanel = new THREE.Mesh(
        new THREE.ConeGeometry(0.14, 0.34, 4),
        snowWhiteMat
      );
      chestPanel.rotation.x = Math.PI;
      chestPanel.rotation.y = Math.PI / 4;
      chestPanel.position.set(0, 0.84, 0.22);
      visualGroup.add(chestPanel);

      const starBadge = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.065, 0),
        goldTrimMat
      );
      starBadge.position.set(0, 0.85, 0.275);
      addCartoonOutline(starBadge, 0.025);
      visualGroup.add(starBadge);

      // Puffy White Cloud-Collar Ring
      const collarTorus = new THREE.Mesh(
        new THREE.TorusGeometry(0.22, 0.075, 12, 24),
        snowWhiteMat
      );
      collarTorus.rotation.x = Math.PI / 2;
      collarTorus.position.set(0, 1.05, 0.02);
      addCartoonOutline(collarTorus, 0.042);
      visualGroup.add(collarTorus);

      // Pleated Cyber-Skater Skirt with Cyan Neon Hem Trim
      const skirtMesh = new THREE.Mesh(
        new THREE.ConeGeometry(0.39, 0.30, 18),
        darkTechMat
      );
      skirtMesh.position.y = 0.50;
      addCartoonOutline(skirtMesh, 0.046);
      visualGroup.add(skirtMesh);

      const skirtNeonHem = new THREE.Mesh(
        new THREE.TorusGeometry(0.365, 0.022, 8, 24),
        cyberCyanMat
      );
      skirtNeonHem.rotation.x = Math.PI / 2;
      skirtNeonHem.position.y = 0.37;
      visualGroup.add(skirtNeonHem);

      // Fluffy Cotton-Puff Bunny Tail
      const puffTail = new THREE.Mesh(
        new THREE.SphereGeometry(0.21, 14, 14),
        snowWhiteMat
      );
      puffTail.position.set(0, 0.48, -0.35);
      addCartoonOutline(puffTail, 0.044);
      visualGroup.add(puffTail);

      // Twin Rear Cryo-Battery Wing Stabilizers on Back
      const wingPackGroup = new THREE.Group();
      wingPackGroup.position.set(0, 0.84, -0.26);
      visualGroup.add(wingPackGroup);

      const corePod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.34, 12),
        darkTechMat
      );
      addCartoonOutline(corePod, 0.038);
      wingPackGroup.add(corePod);

      const wingFins = [];
      [-1, 1].forEach(side => {
        const finPivot = new THREE.Group();
        finPivot.position.set(side * 0.10, 0.06, -0.04);
        finPivot.rotation.z = side * -0.38;
        finPivot.rotation.y = side * -0.28;

        const finBlade = new THREE.Mesh(
          new THREE.BoxGeometry(0.42, 0.14, 0.04),
          cyberCyanMat
        );
        finBlade.position.x = side * 0.20;
        addCartoonOutline(finBlade, 0.032);
        finPivot.add(finBlade);

        wingPackGroup.add(finPivot);
        wingFins.push(finPivot);
      });

      // 2. De-Clashed Bunny Head, Ruby Anime Eyes, Cyber Visor & 2-Segment Articulated Ears
      const headGroup = new THREE.Group();
      headGroup.position.set(0, 1.33, 0.03);
      visualGroup.add(headGroup);

      const headDome = new THREE.Mesh(
        new THREE.SphereGeometry(0.33, 24, 22),
        lilacFurMat
      );
      headDome.scale.set(1.06, 0.96, 1.02);
      addCartoonOutline(headDome, 0.050);
      headGroup.add(headDome);

      // Soft Cream Cheek Muzzle Cushion (z = +0.295, cleanly in front of headDome)
      const muzzlePuff = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 14, 12),
        snowWhiteMat
      );
      muzzlePuff.scale.set(1.38, 0.72, 0.65);
      muzzlePuff.position.set(0, -0.075, 0.285);
      headGroup.add(muzzlePuff);

      // Dainty Pink Triangle Bunny Nose (z = +0.385, zero clash)
      const bunnyNose = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.036, 0),
        sakuraPinkMat
      );
      bunnyNose.scale.set(1.2, 0.85, 0.75);
      bunnyNose.position.set(0, -0.042, 0.382);
      headGroup.add(bunnyNose);

      // Zero facial features (no eyes, no eyelashes, no eyelids, no mouth, no blush, no visor goggles)
      const leftEyelid = null;
      const rightEyelid = null;

      [-0.34, 0.34].forEach(xEarCan => {
        const can = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.11, 0.08, 14),
          sakuraPinkMat
        );
        can.rotation.z = Math.PI / 2;
        can.position.set(xEarCan, 0.02, 0.02);
        addCartoonOutline(can, 0.034);
        headGroup.add(can);

        const canRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.08, 0.016, 8, 16),
          cyberCyanMat
        );
        canRing.rotation.y = Math.PI / 2;
        canRing.position.set(xEarCan + (xEarCan > 0 ? 0.042 : -0.042), 0.02, 0.02);
        headGroup.add(canRing);
      });

      // 2-Segment Articulated Long Jackrabbit Ears
      let leftEarBase = null, leftEarUpper = null;
      let rightEarBase = null, rightEarUpper = null;
      [-1, 1].forEach(side => {
        const earBase = new THREE.Group();
        earBase.position.set(side * 0.16, 0.28, -0.04);
        earBase.rotation.x = -0.26;
        earBase.rotation.z = side * -0.18;

        const lowerSeg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.072, 0.098, 0.42, 14),
          lilacFurMat
        );
        lowerSeg.position.y = 0.21;
        addCartoonOutline(lowerSeg, 0.044);
        earBase.add(lowerSeg);

        const innerStrip = new THREE.Mesh(
          new THREE.BoxGeometry(0.055, 0.34, 0.025),
          pastelPinkMat
        );
        innerStrip.position.set(0, 0.21, 0.072);
        earBase.add(innerStrip);

        const earUpper = new THREE.Group();
        earUpper.position.set(0, 0.40, 0);
        earUpper.rotation.x = -0.24;

        const upperSeg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.044, 0.072, 0.42, 14),
          lilacFurMat
        );
        upperSeg.position.y = 0.21;
        addCartoonOutline(upperSeg, 0.042);
        earUpper.add(upperSeg);

        const earTip = new THREE.Mesh(
          new THREE.ConeGeometry(0.056, 0.18, 12),
          sakuraPinkMat
        );
        earTip.position.y = 0.47;
        addCartoonOutline(earTip, 0.036);
        earUpper.add(earTip);

        earBase.add(earUpper);
        headGroup.add(earBase);

        if (side < 0) {
          leftEarBase = earBase;
          leftEarUpper = earUpper;
        } else {
          rightEarBase = earBase;
          rightEarUpper = earUpper;
        }
      });

      // Overhead Dizzy Halo (for knockback recovery)
      const dizzyHalo = new THREE.Group();
      dizzyHalo.position.set(0, 0.72, 0);
      dizzyHalo.visible = false;
      for (let s = 0; s < 3; s++) {
        const star = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.11, 0),
          s % 2 === 0 ? goldTrimMat : cyberCyanMat
        );
        const ang = (s / 3) * Math.PI * 2;
        star.position.set(Math.cos(ang) * 0.44, 0, Math.sin(ang) * 0.44);
        addCartoonOutline(star, 0.035);
        dizzyHalo.add(star);
      }
      headGroup.add(dizzyHalo);

      // 3. Arms & White Cyber-Gloves Gripping the Plow Handlebar
      const arms = [];
      [-1, 1].forEach(side => {
        const armGroup = new THREE.Group();
        armGroup.position.set(side * 0.26, 0.90, 0.06);
        armGroup.rotation.x = Math.PI / 3.1;
        visualGroup.add(armGroup);

        const sleeve = new THREE.Mesh(
          new THREE.CylinderGeometry(0.068, 0.088, 0.36, 12),
          snowWhiteMat
        );
        sleeve.position.set(0, -0.16, 0);
        addCartoonOutline(sleeve, 0.042);
        armGroup.add(sleeve);

        const glove = new THREE.Mesh(
          new THREE.SphereGeometry(0.088, 12, 12),
          sakuraPinkMat
        );
        glove.position.set(0, -0.36, 0);
        addCartoonOutline(glove, 0.040);
        armGroup.add(glove);

        arms.push(armGroup);
      });
      const leftArm = arms[0];
      const rightArm = arms[1];

      // 4. Cyber-Skater Legs, Knee Guards, Neon Ice-Blades & Ankle Plasma Thrusters
      let leftThrusterFlame = null;
      let rightThrusterFlame = null;
      const legs = [];
      [-1, 1].forEach(side => {
        const legGroup = new THREE.Group();
        legGroup.position.set(side * 0.16, 0.21, 0.03);

        const thigh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.082, 0.076, 0.22, 12),
          lilacFurMat
        );
        thigh.position.set(0, 0.12, 0);
        addCartoonOutline(thigh, 0.042);
        legGroup.add(thigh);

        const skateBoot = new THREE.Mesh(
          new THREE.CylinderGeometry(0.088, 0.102, 0.22, 14),
          snowWhiteMat
        );
        skateBoot.position.set(0, -0.05, 0.01);
        addCartoonOutline(skateBoot, 0.045);
        legGroup.add(skateBoot);

        const skateBlade = new THREE.Mesh(
          new THREE.BoxGeometry(0.04, 0.05, 0.34),
          cyberCyanMat
        );
        skateBlade.position.set(0, -0.19, 0.05);
        addCartoonOutline(skateBlade, 0.03);
        legGroup.add(skateBlade);

        // Ankle Plasma Thruster Nozzle + Flame Cone
        const nozzle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.052, 0.072, 0.16, 10),
          darkTechMat
        );
        nozzle.rotation.x = Math.PI / 2;
        nozzle.position.set(side * 0.06, -0.06, -0.14);
        addCartoonOutline(nozzle, 0.028);
        legGroup.add(nozzle);

        const flame = new THREE.Mesh(
          new THREE.ConeGeometry(0.065, 0.30, 8),
          cyberCyanMat
        );
        flame.rotation.x = -Math.PI / 2;
        flame.position.set(side * 0.06, -0.06, -0.32);
        legGroup.add(flame);

        if (side < 0) leftThrusterFlame = flame;
        else rightThrusterFlame = flame;

        visualGroup.add(legGroup);
        legs.push(legGroup);
      });
      const leftLeg = legs[0];
      const rightLeg = legs[1];

      // 5. Handlebar Struts, Auger Mount & Strike Arcs
      [-0.23, 0.23].forEach(xOff => {
        const strut = new THREE.Mesh(
          new THREE.CylinderGeometry(0.036, 0.036, 1.30, 10),
          darkTechMat
        );
        strut.rotation.x = Math.PI / 3.0;
        strut.position.set(xOff, 0.54, 0.84);
        addCartoonOutline(strut, 0.038);
        visualGroup.add(strut);
      });

      const augerMount = new THREE.Group();
      augerMount.position.set(0, 0.32, 1.44);
      visualGroup.add(augerMount);

      const usagiRigData = buildAugerRigsForMount(augerMount, sakuraPinkMat, cyberCyanMat);

      const arcGeo = new THREE.RingGeometry(1.05, 2.02, 24, 1, -Math.PI * 0.45, Math.PI * 0.90);
      arcGeo.rotateX(-Math.PI / 2);
      arcGeo.rotateY(Math.PI / 2);
      const strikeArcMat = new THREE.MeshBasicMaterial({
        color: 0x4deeea,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.0
      });
      const strikeArcMesh = new THREE.Mesh(arcGeo, strikeArcMat);
      strikeArcMesh.position.set(0, 0.26, 0.62);
      augerMount.add(strikeArcMesh);

      const strikeCrossArcMat = new THREE.MeshBasicMaterial({
        color: 0xff5e97,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.0
      });
      const strikeCrossArcMesh = new THREE.Mesh(arcGeo, strikeCrossArcMat);
      strikeCrossArcMesh.position.set(0, 0.28, 0.65);
      strikeCrossArcMesh.rotation.z = 0.35;
      augerMount.add(strikeCrossArcMesh);

      const auraGeo = new THREE.RingGeometry(1.15, 1.60, 32);
      auraGeo.rotateX(-Math.PI / 2);
      const auraMat = new THREE.MeshBasicMaterial({
        color: 0x4deeea,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.0
      });
      const auraRing = new THREE.Mesh(auraGeo, auraMat);
      auraRing.position.y = 0.15;
      visualGroup.add(auraRing);

      return {
        group: rigGroup,
        rigGroup,
        visualGroup,
        headGroup,
        leftEyelid,
        rightEyelid,
        leftEarBase,
        leftEarUpper,
        rightEarBase,
        rightEarUpper,
        puffTail,
        wingFins,
        leftThrusterFlame,
        rightThrusterFlame,
        leftArm,
        rightArm,
        leftLeg,
        rightLeg,
        dizzyHalo,
        augerMount,
        augerRigs: usagiRigData.augerRigs,
        spinningDrums: usagiRigData.spinningDrums,
        swathRingMesh: usagiRigData.swathRingMesh,
        strikeArcMesh,
        strikeArcMat,
        strikeCrossArcMesh,
        strikeCrossArcMat,
        auraRing,
        auraMat,
        bespoke: {
          dizzyHalo,
          leftEarBase,
          leftEarUpper,
          rightEarBase,
          rightEarUpper,
          puffTail,
          leftThrusterFlame,
          rightThrusterFlame
        }
      };
    }

    function updateUsagiNovaAnimatronics(racer, dt, elapsed) {
      if (!racer || racer.id !== 2) return;
      const blinkPhase = elapsed % 3.1;
      const isBlinking = blinkPhase > 2.92 && blinkPhase < 3.06;
      if (racer.leftEyelid && racer.rightEyelid) {
        racer.leftEyelid.visible = isBlinking;
        racer.rightEyelid.visible = isBlinking;
        if (isBlinking) {
          const w = Math.sin(((blinkPhase - 2.92) / 0.14) * Math.PI);
          racer.leftEyelid.scale.y = 0.08 + w * 0.95;
          racer.rightEyelid.scale.y = 0.08 + w * 0.95;
        }
      }
      if (racer.wingFins && racer.wingFins.length === 2) {
        const flutter = Math.sin(elapsed * (racer.abilityActiveTimer > 0 ? 18.0 : 6.0)) * 0.12;
        racer.wingFins[0].rotation.y = 0.28 + flutter;
        racer.wingFins[1].rotation.y = -0.28 - flutter;
      }
    }

    /********************************************************************
     * AGENT 04 (48-ROUND FACE DE-CLASHING + 96-ROUND BLENDER-TO-THREE.JS):
     * 🐸 GAMA-KAZE — HORNED TOAD SAGE & FULL ANIMATRONICS
     ********************************************************************/
    function buildGamaKazeRacerMesh(cfg) {
      const rigGroup = new THREE.Group();
      scene.add(rigGroup);

      const visualGroup = new THREE.Group();
      visualGroup.scale.setScalar(1.24);
      rigGroup.add(visualGroup);

      const frogMintMat   = createAnimeToonMaterial(0x7fd1ae, 0x3b8c6e, 0xffd23f);
      const frogDarkMat   = createAnimeToonMaterial(0x3b8c6e, 0x1d4d3b, 0xa3f0d8);
      const creamBellyMat = createAnimeToonMaterial(0xfcf6e8, 0xcfc4ae, 0xffffff);
      const indigoCoatMat = createAnimeToonMaterial(0x283558, 0x131a2e, 0x4deeea);
      const crimsonScarfMat = createAnimeToonMaterial(0xe63956, 0x8c192b, 0xffd23f);
      const bambooStrawMat  = createAnimeToonMaterial(0xe3b869, 0x997029, 0xfff5d6);
      const goldTrimMat   = createAnimeToonMaterial(0xffd23f, 0xb87314, 0xffffff);
      const darkInkMat    = createAnimeToonMaterial(0x1b162a, 0x090710, 0x4deeea);
      const snowWhiteMat  = createAnimeToonMaterial(0xfffdf9, 0xd8d0eb, 0xffffff);
      const cyanGlowMat   = createAnimeToonMaterial(0x4deeea, 0x1e8b99, 0xffffff);

      // 1. Wide Amphibian Shinobi Haori Coat & Plump Cream Belly
      const coatTorso = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.42, 0.62, 22),
        indigoCoatMat
      );
      coatTorso.position.y = 0.72;
      addCartoonOutline(coatTorso, 0.052);
      visualGroup.add(coatTorso);

      const creamBelly = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 16, 14),
        creamBellyMat
      );
      creamBelly.scale.set(1.05, 0.95, 0.62);
      creamBelly.position.set(0, 0.68, 0.24);
      visualGroup.add(creamBelly);

      // Gold Rope Obi Belt & Knot
      const obiBelt = new THREE.Mesh(
        new THREE.TorusGeometry(0.35, 0.048, 10, 24),
        goldTrimMat
      );
      obiBelt.rotation.x = Math.PI / 2;
      obiBelt.position.y = 0.54;
      addCartoonOutline(obiBelt, 0.040);
      visualGroup.add(obiBelt);

      // Giant Map Scroll on Back
      const backScrollGroup = new THREE.Group();
      backScrollGroup.position.set(0, 0.88, -0.38);
      visualGroup.add(backScrollGroup);

      const scrollBody = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.15, 0.88, 16),
        crimsonScarfMat
      );
      scrollBody.rotation.z = Math.PI / 2;
      addCartoonOutline(scrollBody, 0.048);
      backScrollGroup.add(scrollBody);

      const scrollCenterBand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.158, 0.158, 0.24, 16),
        creamBellyMat
      );
      scrollCenterBand.rotation.z = Math.PI / 2;
      backScrollGroup.add(scrollCenterBand);

      [-0.46, 0.46].forEach(xEnd => {
        const cap = new THREE.Mesh(
          new THREE.CylinderGeometry(0.175, 0.175, 0.08, 14),
          goldTrimMat
        );
        cap.rotation.z = Math.PI / 2;
        cap.position.x = xEnd;
        addCartoonOutline(cap, 0.036);
        backScrollGroup.add(cap);
      });

      // 4-Segment Billowing Crimson Shinobi Scarf
      const scarfSegments = [];
      let parentScarfNode = visualGroup;
      for (let s = 0; s < 4; s++) {
        const segPivot = new THREE.Group();
        segPivot.position.set(0, s === 0 ? 1.02 : 0.0, s === 0 ? -0.28 : -0.32);

        const segMesh = new THREE.Mesh(
          new THREE.BoxGeometry(0.30 - s * 0.035, 0.075, 0.36),
          s % 2 === 0 ? crimsonScarfMat : goldTrimMat
        );
        segMesh.position.z = -0.17;
        addCartoonOutline(segMesh, 0.032);
        segPivot.add(segMesh);

        parentScarfNode.add(segPivot);
        scarfSegments.push(segPivot);
        parentScarfNode = segPivot;
      }

      // 2. De-Clashed Toad Sage Head, Pulsing Vocal Sac, Raised Frog Eyes & Snow-Capped Sedge Hat
      const headGroup = new THREE.Group();
      headGroup.position.set(0, 1.24, 0.05);
      visualGroup.add(headGroup);

      const toadHead = new THREE.Mesh(
        new THREE.SphereGeometry(0.35, 22, 20),
        frogMintMat
      );
      toadHead.scale.set(1.22, 0.84, 1.06);
      addCartoonOutline(toadHead, 0.052);
      headGroup.add(toadHead);

      // Pulsing Cream Vocal Throat Sac (z = +0.26, cleanly in front of lower chin)
      const throatSacMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 16, 14),
        creamBellyMat
      );
      throatSacMesh.scale.set(1.24, 0.72, 1.05);
      throatSacMesh.position.set(0, -0.13, 0.22);
      addCartoonOutline(throatSacMesh, 0.042);
      headGroup.add(throatSacMesh);

      // Zero facial features (no eyes, no mouth)
      const leftEyelid = null;
      const rightEyelid = null;

      // Conical Bamboo Sedge Hat (Sugegasa) with Pillowy White Snow-Cap
      const kasaGroup = new THREE.Group();
      kasaGroup.position.set(0, 0.34, -0.02);
      kasaGroup.rotation.x = -0.10;
      headGroup.add(kasaGroup);

      const strawHat = new THREE.Mesh(
        new THREE.ConeGeometry(0.64, 0.26, 20),
        bambooStrawMat
      );
      addCartoonOutline(strawHat, 0.046);
      kasaGroup.add(strawHat);

      const hatSnowCap = new THREE.Mesh(
        new THREE.ConeGeometry(0.58, 0.22, 18),
        snowWhiteMat
      );
      hatSnowCap.position.y = 0.05;
      addCartoonOutline(hatSnowCap, 0.036);
      kasaGroup.add(hatSnowCap);

      // Overhead Dizzy Halo
      const dizzyHalo = new THREE.Group();
      dizzyHalo.position.set(0, 0.74, 0);
      dizzyHalo.visible = false;
      for (let s = 0; s < 3; s++) {
        const star = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.11, 0),
          s % 2 === 0 ? goldTrimMat : cyanGlowMat
        );
        const ang = (s / 3) * Math.PI * 2;
        star.position.set(Math.cos(ang) * 0.45, 0, Math.sin(ang) * 0.45);
        addCartoonOutline(star, 0.035);
        dizzyHalo.add(star);
      }
      headGroup.add(dizzyHalo);

      // 3. Arms & Webbed Amphibian Gauntlets
      const arms = [];
      [-1, 1].forEach(side => {
        const armGroup = new THREE.Group();
        armGroup.position.set(side * 0.30, 0.88, 0.08);
        armGroup.rotation.x = Math.PI / 3.1;
        visualGroup.add(armGroup);

        const sleeve = new THREE.Mesh(
          new THREE.ConeGeometry(0.15, 0.34, 14),
          indigoCoatMat
        );
        sleeve.position.set(0, -0.16, 0);
        addCartoonOutline(sleeve, 0.044);
        armGroup.add(sleeve);

        const hand = new THREE.Mesh(
          new THREE.SphereGeometry(0.095, 12, 12),
          frogMintMat
        );
        hand.position.set(0, -0.36, 0);
        addCartoonOutline(hand, 0.040);
        armGroup.add(hand);

        arms.push(armGroup);
      });
      const leftArm = arms[0];
      const rightArm = arms[1];

      // 4. Toad Legs & Wooden Snow Sandals
      const legs = [];
      [-1, 1].forEach(side => {
        const legGroup = new THREE.Group();
        legGroup.position.set(side * 0.18, 0.21, 0.04);

        const leg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.095, 0.085, 0.24, 12),
          frogMintMat
        );
        leg.position.set(0, 0.08, 0);
        addCartoonOutline(leg, 0.042);
        legGroup.add(leg);

        const getaBase = new THREE.Mesh(
          new THREE.BoxGeometry(0.22, 0.07, 0.30),
          bambooStrawMat
        );
        getaBase.position.set(0, -0.14, 0.04);
        addCartoonOutline(getaBase, 0.042);
        legGroup.add(getaBase);

        visualGroup.add(legGroup);
        legs.push(legGroup);
      });
      const leftLeg = legs[0];
      const rightLeg = legs[1];

      // 5. Handlebar Struts, Auger Mount & Strike Arcs
      [-0.24, 0.24].forEach(xOff => {
        const strut = new THREE.Mesh(
          new THREE.CylinderGeometry(0.038, 0.038, 1.30, 10),
          darkInkMat
        );
        strut.rotation.x = Math.PI / 3.0;
        strut.position.set(xOff, 0.54, 0.84);
        addCartoonOutline(strut, 0.038);
        visualGroup.add(strut);
      });

      const augerMount = new THREE.Group();
      augerMount.position.set(0, 0.32, 1.44);
      visualGroup.add(augerMount);

      const gamaRigData = buildAugerRigsForMount(augerMount, frogMintMat, goldTrimMat);

      const arcGeo = new THREE.RingGeometry(1.05, 2.02, 24, 1, -Math.PI * 0.45, Math.PI * 0.90);
      arcGeo.rotateX(-Math.PI / 2);
      arcGeo.rotateY(Math.PI / 2);
      const strikeArcMat = new THREE.MeshBasicMaterial({
        color: 0xa3f0d8,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.0
      });
      const strikeArcMesh = new THREE.Mesh(arcGeo, strikeArcMat);
      strikeArcMesh.position.set(0, 0.26, 0.62);
      augerMount.add(strikeArcMesh);

      const strikeCrossArcMat = new THREE.MeshBasicMaterial({
        color: 0xffd23f,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.0
      });
      const strikeCrossArcMesh = new THREE.Mesh(arcGeo, strikeCrossArcMat);
      strikeCrossArcMesh.position.set(0, 0.28, 0.65);
      strikeCrossArcMesh.rotation.z = 0.35;
      augerMount.add(strikeCrossArcMesh);

      const auraGeo = new THREE.RingGeometry(1.18, 1.65, 32);
      auraGeo.rotateX(-Math.PI / 2);
      const auraMat = new THREE.MeshBasicMaterial({
        color: 0x7fd1ae,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.0
      });
      const auraRing = new THREE.Mesh(auraGeo, auraMat);
      auraRing.position.y = 0.15;
      visualGroup.add(auraRing);

      return {
        group: rigGroup,
        rigGroup,
        visualGroup,
        headGroup,
        leftEyelid,
        rightEyelid,
        throatSacMesh,
        scarfSegments,
        backScrollGroup,
        kasaGroup,
        leftArm,
        rightArm,
        leftLeg,
        rightLeg,
        dizzyHalo,
        augerMount,
        augerRigs: gamaRigData.augerRigs,
        spinningDrums: gamaRigData.spinningDrums,
        swathRingMesh: gamaRigData.swathRingMesh,
        strikeArcMesh,
        strikeArcMat,
        strikeCrossArcMesh,
        strikeCrossArcMat,
        auraRing,
        auraMat,
        bespoke: {
          dizzyHalo,
          throatSacMesh,
          scarfSegments,
          backScrollGroup
        }
      };
    }

    function updateGamaKazeAnimatronics(racer, dt, elapsed) {
      if (!racer || racer.id !== 3) return;
      const blinkPhase = elapsed % 3.9;
      const isBlinking = blinkPhase > 3.70 && blinkPhase < 3.86;
      if (racer.leftEyelid && racer.rightEyelid) {
        racer.leftEyelid.visible = isBlinking;
        racer.rightEyelid.visible = isBlinking;
        if (isBlinking) {
          const w = Math.sin(((blinkPhase - 3.70) / 0.16) * Math.PI);
          racer.leftEyelid.scale.y = 0.10 + w * 0.92;
          racer.rightEyelid.scale.y = 0.10 + w * 0.92;
        }
      }
      if (racer.kasaGroup) {
        racer.kasaGroup.rotation.z = Math.sin(elapsed * 2.8) * 0.035;
      }
    }

    /********************************************************************
     * DOMAIN 5: PILOT CONFIGS, 4 RACERS INSTANTIATION & BOSSES/ENEMIES
     ********************************************************************/
    const PILOT_CONFIGS = [
      {
        id: 0,
        name: 'Chip',
        icon: '🦊',
        role: 'Xoáy lửa sưởi',
        abilityName: 'Xoáy lửa',
        abilityIcon: '🔥',
        explainerSpace: 'Ai cũng có. Ném quả bóng tuyết đang kéo về phía trước: bóng càng to đánh càng mạnh, đào hố tuyết càng rộng!',
        explainerE: 'Chiêu của Chip: vòng xoáy lửa sưởi 360° làm tan cả vùng tuyết rộng và đánh trùm ở gần!',
        primaryHex: 0xff6b35,
        accentHex: 0xffd23f,
        primaryMat: foxOrangeMat,
        accentMat: goldMat,
        spawnNormal: new THREE.Vector3(0.0, 0.60, 0.80).normalize(),
        spawnForward: new THREE.Vector3(0.0, -0.80, 0.60).normalize()
      },
      {
        id: 1,
        name: 'Kuma-Tetsu',
        icon: '🐻',
        role: 'Xe ủi hạng nặng',
        abilityName: 'Dậm đất',
        abilityIcon: '💥',
        explainerSpace: 'Ai cũng có. Ném quả bóng tuyết đang kéo về phía trước: bóng càng to đánh càng mạnh, đào hố tuyết càng rộng!',
        explainerE: 'Chiêu của Kuma-Tetsu: dậm đất thuỷ lực tạo sóng chấn động, phá tuyết và làm choáng trùm quanh mình!',
        primaryHex: 0x5b9bd5,
        accentHex: 0x4deeea,
        primaryMat: bearBlueMat,
        accentMat: cyanGlowMat,
        spawnNormal: new THREE.Vector3(0.80, 0.60, 0.0).normalize(),
        spawnForward: new THREE.Vector3(-0.60, -0.80, 0.0).normalize()
      },
      {
        id: 2,
        name: 'Usagi-Nova',
        icon: '🐰',
        role: 'Lướt cực quang',
        abilityName: 'Phóng cực quang',
        abilityIcon: '⚡',
        explainerSpace: 'Ai cũng có. Ném quả bóng tuyết đang kéo về phía trước: bóng càng to đánh càng mạnh, đào hố tuyết càng rộng!',
        explainerE: 'Chiêu của Usagi-Nova: phóng trượt cực quang, nhanh gấp đôi và cày một dải tuyết rộng!',
        primaryHex: 0xff5e97,
        accentHex: 0x4deeea,
        primaryMat: sakuraPinkMat,
        accentMat: cyanGlowMat,
        spawnNormal: new THREE.Vector3(-0.80, 0.60, 0.0).normalize(),
        spawnForward: new THREE.Vector3(0.60, -0.80, 0.0).normalize()
      },
      {
        id: 3,
        name: 'Gama-Kaze',
        icon: '🐸',
        role: 'Lốc xoáy cóc',
        abilityName: 'Lốc cóc',
        abilityIcon: '🌀',
        explainerSpace: 'Ai cũng có. Ném quả bóng tuyết đang kéo về phía trước: bóng càng to đánh càng mạnh, đào hố tuyết càng rộng!',
        explainerE: 'Chiêu của Gama-Kaze: gọi lốc xoáy hút tuyết xung quanh vào quả bóng của bạn!',
        primaryHex: 0x7fd1ae,
        accentHex: 0xffd23f,
        primaryMat: frogMintMat,
        accentMat: goldMat,
        spawnNormal: new THREE.Vector3(0.0, 0.60, -0.80).normalize(),
        spawnForward: new THREE.Vector3(0.0, -0.80, -0.60).normalize()
      }
    ];

    const worldFloatingHudEl = document.getElementById('world-floating-hud');
    const mangaFxLayerEl = document.getElementById('manga-fx-layer');

    const racersList = [];
    let activeRacerIdx = 0;
    let selectedPilotIdx = 0;

    function orthogonalizeForward(normal, forward) {
      forward.addScaledVector(normal, -forward.dot(normal));
      if (forward.lengthSq() < 1e-6) {
        forward.set(1, 0, 0);
        forward.addScaledVector(normal, -forward.dot(normal));
      }
      forward.normalize();
    }

    function syncEntityTransformOnSphere(group, normal, forward, heightOffset = 0.0) {
      orthogonalizeForward(normal, forward);
      _animRight.crossVectors(normal, forward).normalize();
      _animBasisMat.makeBasis(_animRight, normal, forward);
      group.position.copy(normal).multiplyScalar(PLANET_RADIUS + heightOffset);
      group.quaternion.setFromRotationMatrix(_animBasisMat);
    }

    // Instantiate all 4 Pilot Racers on the Snow Globe
    PILOT_CONFIGS.forEach((cfg, idx) => {
      let meshData = null;
      if (idx === 0) {
        meshData = buildChipRacerMesh(cfg);
      } else if (idx === 1) {
        meshData = buildKumaTetsuRacerMesh(cfg);
        scene.add(meshData.group);
      } else if (idx === 2) {
        meshData = buildUsagiNovaRacerMesh(cfg);
      } else {
        meshData = buildGamaKazeRacerMesh(cfg);
      }

      const towData = buildRearSnowballTowAssembly(
        meshData.visualGroup,
        cfg.primaryMat,
        cfg.accentMat
      );

      const normal = cfg.spawnNormal.clone().normalize();
      const forward = cfg.spawnForward.clone();
      orthogonalizeForward(normal, forward);

      const racer = Object.assign({}, meshData, towData, {
        id: cfg.id,
        name: cfg.name,
        icon: cfg.icon,
        role: cfg.role,
        abilityName: cfg.abilityName,
        abilityIcon: cfg.abilityIcon,
        cfg,
        isPlayer: idx === 0,
        normal,
        forward,
        speed: 0,
        baseSpeed: 8.8,
        turnRate: 2.8,
        rigTier: 1,
        speedTier: 1,
        aiCoins: 120,
        aiUpgradeCooldown: 2.0 + idx * 0.8,
        snowballRadius: 1.10,
        peakSnowballRadius: 1.10,
        tuftsCleared: 0,
        score: 0,
        bossKills: 0,
        totalDamageDealt: 0,
        hitsTaken: 0,
        dashAttackTimer: 0,
        dashCooldown: idx === 0 ? 0 : (3.5 + idx * 1.2),
        abilityActiveTimer: 0,
        abilityCooldown: idx === 0 ? 0 : (7.0 + idx * 1.8),
        recoilTimer: 0,
        knockbackState: 'NONE',
        knockbackTimer: 0,
        knockbackVel: new THREE.Vector3(0, 0, 1),
        walkCycle: 0,
        isPlowingSnow: false,
        aiSteerAngle: 0,
        aiDecisionTimer: 0.5 + idx * 0.35,
        isRemotePlayer: false,
        remotePlayerId: null,
        remoteName: null,
        targetNormal: normal.clone(),
        targetForward: forward.clone(),
        friendTagEl: null,
        floatTagEl: null,
        floatPillEl: null,
        floatBadgeEl: null
      });

      const friendTag = document.createElement('div');
      friendTag.className = 'friend-world-tag';
      if (worldFloatingHudEl) worldFloatingHudEl.appendChild(friendTag);
      racer.friendTagEl = friendTag;

      syncEntityTransformOnSphere(racer.group, racer.normal, racer.forward, 0.0);
      racersList.push(racer);
    });

    /********************************************************************
     * DOMAIN 5: BIPEDAL SNOW-BRUTE BOSS MONSTERS ON FOOT
     * (NO PLOW BLADE, NO AUGER — PURE ARTICULATED ANIME BOSS BRAWLERS)
     ********************************************************************/
    const BOSS_ARCHETYPES = [
      { name: 'Trùm Sừng Đỏ', icon: '🐂', variant: 'brute',  baseHp: 2031, bodyHex: 0xd9385a, shadowHex: 0x7a122b, hornHex: 0xffd23f, trimHex: 0x28213d, scale: 2.85 },
      { name: 'Khổng Lồ Băng', icon: '🧊', variant: 'golem',  baseHp: 2544, bodyHex: 0x5b9bd5, shadowHex: 0x2b578a, hornHex: 0x4deeea, trimHex: 0xfffdf9, scale: 3.00 },
      { name: 'Trùm Cánh Bão', icon: '🦅', variant: 'storm',  baseHp: 3048, bodyHex: 0x28213d, shadowHex: 0x0e0816, hornHex: 0xe63956, trimHex: 0xffd23f, scale: 3.10 },
      { name: 'Đại Tướng Tuyết', icon: '👑', variant: 'shogun', baseHp: 3656, bodyHex: 0xffd23f, shadowHex: 0xc47700, hornHex: 0xd9385a, trimHex: 0x4deeea, scale: 3.25 }
    ];

    function buildOniDozerBossMesh(arch) {
      const rootGroup = new THREE.Group();
      scene.add(rootGroup);

      const visualGroup = new THREE.Group();
      visualGroup.scale.setScalar(arch.scale || 2.85);
      rootGroup.add(visualGroup);

      const oniSkinMat  = createAnimeToonMaterial(arch.bodyHex || 0xd9385a, arch.shadowHex || 0x7a122b, 0xffd23f);
      const oniObsidMat = createAnimeToonMaterial(0x28213d, 0x0e0816, 0xff5e97);
      const oniTrimMat  = createAnimeToonMaterial(arch.trimHex || 0xe63956, 0x8c192b, 0xffd23f);
      const oniGoldMat  = createAnimeToonMaterial(arch.hornHex || 0xffd23f, 0xc47700, 0xffffff);
      const oniManeMat  = createAnimeToonMaterial(0xfffdf9, 0xd8d0eb, 0xffffff);
      const oniCyanMat  = createAnimeToonMaterial(0x4deeea, 0x1e8b99, 0xffffff);
      const oniDarkMat  = createAnimeToonMaterial(0x1b1429, 0x090610, 0x4deeea);

      const hitFlashMats = [
        oniSkinMat, oniObsidMat, oniTrimMat, oniGoldMat,
        oniManeMat, oniCyanMat, oniDarkMat
      ];

      // 1. Bipedal Muscular Legs & Armored War-Sandals (Geta / Greaves)
      const legs = [];
      [-0.35, 0.35].forEach((xSide) => {
        const legGroup = new THREE.Group();
        legGroup.position.set(xSide, 0.38, 0.0);

        const thigh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.19, 0.16, 0.42, 14),
          oniSkinMat
        );
        thigh.position.y = 0.12;
        addCartoonOutline(thigh, 0.045);
        legGroup.add(thigh);

        const shinGuard = new THREE.Mesh(
          new THREE.CylinderGeometry(0.17, 0.19, 0.32, 12),
          oniObsidMat
        );
        shinGuard.position.set(0, -0.14, 0.02);
        addCartoonOutline(shinGuard, 0.044);
        legGroup.add(shinGuard);

        const ankleRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.18, 0.035, 8, 14),
          oniGoldMat
        );
        ankleRing.rotation.x = Math.PI / 2;
        ankleRing.position.set(0, -0.22, 0.02);
        legGroup.add(ankleRing);

        const foot = new THREE.Mesh(
          new THREE.BoxGeometry(0.30, 0.14, 0.44),
          oniObsidMat
        );
        foot.position.set(0, -0.31, 0.08);
        addCartoonOutline(foot, 0.042);
        legGroup.add(foot);

        visualGroup.add(legGroup);
        legs.push(legGroup);
      });
      const leftLeg = legs[0];
      const rightLeg = legs[1];

      // 2. Broad Muscular Torso, Tiger-Stripe Loincloth & Rope Belt
      const torsoGroup = new THREE.Group();
      torsoGroup.position.set(0, 0.92, 0);
      visualGroup.add(torsoGroup);

      const chestBarrel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.58, 0.45, 0.84, 20),
        oniSkinMat
      );
      addCartoonOutline(chestBarrel, 0.056);
      torsoGroup.add(chestBarrel);

      // Variant Chest Details (Frost Crystal Core / Wings / Chunky Knit Scarf)
      if (arch.variant === 'golem') {
        const iceCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), oniCyanMat);
        iceCore.position.set(0, 0.08, 0.48);
        addCartoonOutline(iceCore, 0.036);
        torsoGroup.add(iceCore);
        [-0.38, 0.38].forEach((sx) => {
          const backSpire = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.68, 6), oniCyanMat);
          backSpire.position.set(sx, 0.38, -0.36);
          backSpire.rotation.x = -0.45;
          backSpire.rotation.z = -sx * 0.6;
          addCartoonOutline(backSpire, 0.036);
          torsoGroup.add(backSpire);
        });
      } else if (arch.variant === 'storm') {
        // Feathered Tempest Wings on Back
        [-1, 1].forEach((side) => {
          const wing = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.88, 0.08), oniGoldMat);
          wing.position.set(side * 0.54, 0.18, -0.42);
          wing.rotation.z = side * -0.38;
          wing.rotation.y = side * 0.28;
          addCartoonOutline(wing, 0.04);
          torsoGroup.add(wing);
        });
      } else {
        // Chunky Knit Winter Scarf around the Neck
        const knitScarf = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.11, 10, 24), oniGoldMat);
        knitScarf.rotation.x = Math.PI / 2 - 0.15;
        knitScarf.position.set(0, 0.36, 0.02);
        addCartoonOutline(knitScarf, 0.03);
        torsoGroup.add(knitScarf);
      }

      // White Rope Belt & Tiger-Pelted Waist Tassets
      const ropeBelt = new THREE.Mesh(
        new THREE.TorusGeometry(0.48, 0.085, 10, 24),
        oniManeMat
      );
      ropeBelt.rotation.x = Math.PI / 2;
      ropeBelt.position.y = -0.34;
      addCartoonOutline(ropeBelt, 0.042);
      torsoGroup.add(ropeBelt);

      for (let t = 0; t < 6; t++) {
        const ang = (t / 6) * Math.PI * 2;
        const tasset = new THREE.Mesh(
          new THREE.BoxGeometry(0.32, 0.30, 0.08),
          t % 2 === 0 ? oniGoldMat : oniObsidMat
        );
        tasset.position.set(Math.sin(ang) * 0.49, -0.50, Math.cos(ang) * 0.49);
        tasset.rotation.y = ang;
        tasset.rotation.x = -0.20;
        addCartoonOutline(tasset, 0.036);
        torsoGroup.add(tasset);
      }

      // 3. Faceless Anime Brute Head, Wild Kabuki Mane & Curved Bull-Horns
      const headGroup = new THREE.Group();
      headGroup.position.set(0, 1.56, 0.06);
      visualGroup.add(headGroup);

      const oniHead = new THREE.Mesh(
        new THREE.SphereGeometry(0.43, 22, 20),
        oniSkinMat
      );
      oniHead.scale.set(1.12, 0.98, 1.05);
      addCartoonOutline(oniHead, 0.054);
      headGroup.add(oniHead);

      // Wild Spiky White Kabuki Mane
      [-0.28, -0.14, 0.0, 0.14, 0.28].forEach((xMane, mIdx) => {
        const spike = new THREE.Mesh(
          new THREE.ConeGeometry(0.16, 0.54, 8),
          oniManeMat
        );
        spike.position.set(xMane, 0.18 + (mIdx % 2) * 0.08, -0.34);
        spike.rotation.x = -1.05;
        spike.rotation.z = -xMane * 0.85;
        addCartoonOutline(spike, 0.040);
        headGroup.add(spike);
      });

      // Curved Bull-Horns (Faces Removed)
      [-1, 1].forEach((side) => {
        const hornPivot = new THREE.Group();
        hornPivot.position.set(side * 0.26, 0.30, 0.14);
        hornPivot.rotation.z = side * -0.42;
        hornPivot.rotation.x = 0.28;
        headGroup.add(hornPivot);

        const hornBaseRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.115, 0.032, 8, 14),
          oniObsidMat
        );
        hornBaseRing.rotation.x = Math.PI / 2;
        hornPivot.add(hornBaseRing);

        const hornCone = new THREE.Mesh(
          new THREE.ConeGeometry(0.115, 0.58, 12),
          oniGoldMat
        );
        hornCone.position.y = 0.29;
        addCartoonOutline(hornCone, 0.042);
        hornPivot.add(hornCone);
      });

      if (arch.variant === 'shogun') {
        // Golden Shogun Crescent Crest (Kuwagata)
        const crest = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 8, 20, Math.PI * 1.25), oniGoldMat);
        crest.position.set(0, 0.48, 0.26);
        crest.rotation.z = Math.PI * 0.88;
        addCartoonOutline(crest, 0.032);
        headGroup.add(crest);
      }

      // Overhead 3D Spinning Stun Stars Halo (Visible when STUNNED)
      const stunHaloGroup = new THREE.Group();
      stunHaloGroup.position.set(0, 0.76, 0);
      stunHaloGroup.visible = false;
      for (let s = 0; s < 4; s++) {
        const star = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.14, 0),
          s % 2 === 0 ? oniGoldMat : oniCyanMat
        );
        const ang = (s / 4) * Math.PI * 2;
        star.position.set(Math.cos(ang) * 0.56, 0, Math.sin(ang) * 0.56);
        addCartoonOutline(star, 0.035);
        stunHaloGroup.add(star);
      }
      headGroup.add(stunHaloGroup);

      // 4. Muscular Arms, Spiked Shoulder Pauldrons & Giant Spiked Iron Kanabo War-Club
      const arms = [];
      let kanaboGroup = null;
      [-1, 1].forEach((side) => {
        const armGroup = new THREE.Group();
        armGroup.position.set(side * 0.65, 1.16, 0.06);
        visualGroup.add(armGroup);

        const pauldron = new THREE.Mesh(
          new THREE.SphereGeometry(0.28, 14, 12),
          oniObsidMat
        );
        pauldron.scale.set(1.15, 0.82, 1.12);
        addCartoonOutline(pauldron, 0.046);
        armGroup.add(pauldron);

        const pauldronSpike = new THREE.Mesh(
          new THREE.ConeGeometry(0.09, 0.30, 8),
          oniGoldMat
        );
        pauldronSpike.position.set(side * 0.22, 0.18, 0);
        pauldronSpike.rotation.z = side * -0.58;
        addCartoonOutline(pauldronSpike, 0.034);
        armGroup.add(pauldronSpike);

        const forearm = new THREE.Mesh(
          new THREE.CylinderGeometry(0.15, 0.17, 0.50, 12),
          oniSkinMat
        );
        forearm.position.set(side * 0.06, -0.26, 0.14);
        forearm.rotation.x = 0.52;
        addCartoonOutline(forearm, 0.044);
        armGroup.add(forearm);

        const fist = new THREE.Mesh(
          new THREE.SphereGeometry(0.17, 12, 10),
          oniObsidMat
        );
        fist.position.set(side * 0.06, -0.46, 0.28);
        addCartoonOutline(fist, 0.042);
        armGroup.add(fist);

        if (side > 0) {
          kanaboGroup = new THREE.Group();
          kanaboGroup.position.set(0.06, -0.46, 0.32);
          kanaboGroup.rotation.x = Math.PI / 3.2;
          armGroup.add(kanaboGroup);

          const clubHandle = new THREE.Mesh(
            new THREE.CylinderGeometry(0.068, 0.068, 0.44, 10),
            oniTrimMat
          );
          clubHandle.position.y = 0.16;
          addCartoonOutline(clubHandle, 0.032);
          kanaboGroup.add(clubHandle);

          const clubBody = new THREE.Mesh(
            new THREE.CylinderGeometry(0.24, 0.13, 1.16, 8),
            arch.variant === 'golem' ? oniCyanMat : oniObsidMat
          );
          clubBody.position.y = 0.86;
          addCartoonOutline(clubBody, 0.050);
          kanaboGroup.add(clubBody);

          const clubCap = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.23, 0),
            oniGoldMat
          );
          clubCap.position.y = 1.44;
          addCartoonOutline(clubCap, 0.038);
          kanaboGroup.add(clubCap);

          for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 4; c++) {
              const stud = new THREE.Mesh(
                new THREE.ConeGeometry(0.07, 0.20, 4),
                oniGoldMat
              );
              const ang = (c / 4) * Math.PI * 2 + r * 0.4;
              const rad = 0.16 + r * 0.025;
              stud.position.set(Math.cos(ang) * rad, 0.54 + r * 0.30, Math.sin(ang) * rad);
              stud.rotation.z = -Math.cos(ang) * (Math.PI / 2);
              stud.rotation.x = Math.sin(ang) * (Math.PI / 2);
              addCartoonOutline(stud, 0.025);
              kanaboGroup.add(stud);
            }
          }
        }

        arms.push(armGroup);
      });
      const leftArm = arms[0];
      const rightArm = arms[1];

      // 5. Ground Telegraph Warning Ring & Danger Disc (Visible during WINDUP / CHARGE)
      const teleGeo = new THREE.RingGeometry(1.38, 1.95, 36);
      teleGeo.rotateX(-Math.PI / 2);
      const teleMat = new THREE.MeshBasicMaterial({
        color: 0xffd23f,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.0
      });
      const telegraphRing = new THREE.Mesh(teleGeo, teleMat);
      telegraphRing.position.y = 0.10;
      visualGroup.add(telegraphRing);

      const teleFillGeo = new THREE.CircleGeometry(1.38, 32);
      teleFillGeo.rotateX(-Math.PI / 2);
      const teleFillMat = new THREE.MeshBasicMaterial({
        color: 0xff5e97,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.0
      });
      const telegraphFill = new THREE.Mesh(teleFillGeo, teleFillMat);
      telegraphFill.position.y = 0.08;
      visualGroup.add(telegraphFill);

      return {
        group: rootGroup,
        visualGroup,
        torsoGroup,
        headGroup,
        leftLeg,
        rightLeg,
        leftArm,
        rightArm,
        kanaboGroup,
        stunHaloGroup,
        telegraphRing,
        teleMat,
        telegraphFill,
        teleFillMat,
        hitFlashMats,
        bodyMat: oniSkinMat
      };
    }

    const enemiesList = [];
    let stageBossTotal = 1;
    let stageBossKilled = 0;
    let stageSpawnGraceTimer = 4.0;

    function clearAllEnemies() {
      while (enemiesList.length > 0) {
        const e = enemiesList.pop();
        if (e.group) scene.remove(e.group);
        if (e.floatHudEl && e.floatHudEl.parentNode) {
          e.floatHudEl.parentNode.removeChild(e.floatHudEl);
        }
      }
    }

    function spawnStageBosses(stageNum = 1, loopNum = 1) {
      clearAllEnemies();
      const count = Math.min(4, 1 + Math.floor((stageNum - 1) + (loopNum - 1) * 2));
      stageBossTotal = count;
      stageBossKilled = 0;
      stageSpawnGraceTimer = 0.0;

      // Safe initial spawn positions (~55° to 75° away from the player's starting position —
      // ONLY used at the moment of spawning so bosses don't spawn on top of you, then move freely!)
      const farSpawnDirs = [
        new THREE.Vector3( 0.58, -0.10,  0.81).normalize(),
        new THREE.Vector3(-0.62, -0.15,  0.77).normalize(),
        new THREE.Vector3( 0.65, -0.42,  0.63).normalize(),
        new THREE.Vector3(-0.65, -0.42,  0.63).normalize()
      ];

      const player = racersList[activeRacerIdx];

      for (let i = 0; i < count; i++) {
        const arch = BOSS_ARCHETYPES[(i + stageNum - 1) % BOSS_ARCHETYPES.length];
        const hpScale = 1.0 + (stageNum - 1) * 0.44 + (loopNum - 1) * 0.94;
        const maxHp = Math.round(arch.baseHp * hpScale);

        const meshParts = buildOniDozerBossMesh(arch);
        const normal = farSpawnDirs[i % farSpawnDirs.length].clone();

        // Spawn-time only check: if player happens to be right at this spawn coordinate, offset it ~60° away
        if (player && normal.dot(player.normal) > 0.72) {
          const sideSign = (i % 2 === 0 ? 1 : -1);
          normal.copy(player.normal).add(new THREE.Vector3(0.85 * sideSign, -0.65, -0.35)).normalize();
        }

        // Orient initial heading toward the player so the boss immediately marches into action
        const forward = player
          ? player.normal.clone().sub(normal)
          : new THREE.Vector3(0, 1, 0);
        orthogonalizeForward(normal, forward);

        const floatHud = document.createElement('div');
        floatHud.className = 'world-float-hud world-float-tag enemy-float-hud world-enemy-tag';
        floatHud.innerHTML = `
          <div class="wfh-header world-enemy-header">
            <span>${arch.icon} ${arch.name}</span>
            <span class="wfh-hp-text">${maxHp} máu</span>
          </div>
          <div class="wfh-bar-track world-enemy-hp-track">
            <div class="wfh-bar-ghost world-enemy-hp-ghost" style="width:100%"></div>
            <div class="wfh-bar-fill world-enemy-hp-fill" style="width:100%"></div>
          </div>
          <div class="wfh-telegraph-pill world-enemy-telegraph">⚠️ TRÙM VUNG TAY — NÉM NGAY ĐỂ PHẢN ĐÒN!</div>
        `;
        if (worldFloatingHudEl) worldFloatingHudEl.appendChild(floatHud);

        const enemy = Object.assign({}, meshParts, {
          id: i,
          name: arch.name,
          icon: arch.icon,
          scale: arch.scale || 2.85,
          hp: maxHp,
          maxHp: maxHp,
          ghostHp: maxHp,
          alive: true,
          state: 'PATROL',
          stateTimer: 2.0 + i * 0.6,
          attackCooldown: 0.95,
          hitFlashTimer: 0,
          walkCycle: i * 1.4,
          normal,
          forward,
          speed: 4.2,
          floatHudEl: floatHud,
          hpTextEl: floatHud.querySelector('.wfh-hp-text'),
          hpFillEl: floatHud.querySelector('.wfh-bar-fill'),
          hpGhostEl: floatHud.querySelector('.wfh-bar-ghost'),
          telegraphEl: floatHud.querySelector('.wfh-telegraph-pill')
        });

        syncEntityTransformOnSphere(enemy.group, enemy.normal, enemy.forward, 0.0);
        enemiesList.push(enemy);
      }
    }

    /********************************************************************
     * DOMAIN 6: 3D SNOW SPRAY PARTICLES, SHOCKWAVES & FLOATING POPUPS
     ********************************************************************/
    const mangaPopPool = [];
    const MANGA_POP_POOL_SIZE = 18;
    for (let i = 0; i < MANGA_POP_POOL_SIZE; i++) {
      const pop = document.createElement('div');
      pop.className = 'manga-pop';
      if (mangaFxLayerEl) mangaFxLayerEl.appendChild(pop);
      mangaPopPool.push({ el: pop, timer: 0, worldPos: new THREE.Vector3() });
    }
    let mangaPopCursor = 0;

    function spawnMangaPopup(worldPos, text, variantClass = 'manga-pop--slam') {
      const item = mangaPopPool[mangaPopCursor % MANGA_POP_POOL_SIZE];
      mangaPopCursor++;
      item.worldPos.copy(worldPos);
      item.timer = 0.88;
      item.el.className = `manga-pop ${variantClass}`;
      // Force reflow so CSS animation restarts cleanly
      void item.el.offsetWidth;
      item.el.textContent = text;
      item.el.classList.add('active');
    }

    // 3D Powdery Snow-Spray & Wake Particle Pool (with Spherical Gravity & Air Drag)
    const PARTICLE_POOL_COUNT = 260;
    const particlePool = [];
    const sharedSnowPuffGeo = new THREE.SphereGeometry(0.15, 10, 8);
    const powderFrostMat = createAnimeToonMaterial(0xf4f9ff, 0xcbe0f7, 0xffffff);

    for (let p = 0; p < PARTICLE_POOL_COUNT; p++) {
      const mesh = new THREE.Mesh(
        sharedSnowPuffGeo,
        p % 3 === 0 ? powderFrostMat : sakuraWhiteMat
      );
      mesh.visible = false;
      scene.add(mesh);
      particlePool.push({
        mesh,
        active: false,
        vel: new THREE.Vector3(),
        normal: new THREE.Vector3(0, 1, 0),
        gravity: 14.5,
        drag: 2.2,
        life: 0,
        maxLife: 0.55,
        baseScale: 1.0
      });
    }
    let particleCursor = 0;
    const _sprayRight = new THREE.Vector3();

    function spawnSnowBurstParticles(worldPos, normal, count = 6, spreadSpeed = 6.2, scaleMul = 1.0) {
      for (let c = 0; c < count; c++) {
        const p = particlePool[particleCursor % PARTICLE_POOL_COUNT];
        particleCursor++;
        p.active = true;
        p.maxLife = 0.42 + Math.random() * 0.28;
        p.life = p.maxLife;
        p.baseScale = (0.55 + Math.random() * 0.65) * scaleMul;
        p.normal.copy(normal).normalize();
        p.gravity = 14.8;
        p.drag = 2.1;
        p.mesh.position.copy(worldPos).addScaledVector(p.normal, 0.24 + Math.random() * 0.18);
        p.vel.set(
          (Math.random() - 0.5) * spreadSpeed,
          (Math.random() - 0.5) * spreadSpeed,
          (Math.random() - 0.5) * spreadSpeed
        ).addScaledVector(p.normal, spreadSpeed * (0.58 + Math.random() * 0.38));
        p.mesh.scale.setScalar(p.baseScale);
        p.mesh.visible = true;
      }
    }

    function spawnSnowPlowSpray(racer, plowPos, newlyCarved) {
      if (!racer) return;
      _sprayRight.crossVectors(racer.normal, racer.forward).normalize();
      const swath = RIG_SWATH_RADII[racer.rigTier || 1] * 0.68;
      const speedFactor = Math.min(1.4, Math.max(0.45, (racer.speed || 6.0) / 9.5));
      const puffCount = Math.min(6, 2 + Math.floor(newlyCarved * 0.35));

      for (let c = 0; c < puffCount; c++) {
        const sideSign = (c % 2 === 0) ? 1 : -1;
        const p = particlePool[particleCursor % PARTICLE_POOL_COUNT];
        particleCursor++;
        p.active = true;
        p.maxLife = 0.36 + Math.random() * 0.26;
        p.life = p.maxLife;
        p.baseScale = (0.48 + Math.random() * 0.54) * (0.85 + (racer.rigTier || 1) * 0.06);
        p.normal.copy(racer.normal).normalize();
        p.gravity = 15.5;
        p.drag = 2.6;

        // Emit along the plow blade wings, curling upward & outward in a real powdery snow plume
        const wingOffset = (0.35 + Math.random() * 0.65) * swath * sideSign;
        p.mesh.position.copy(plowPos)
          .addScaledVector(_sprayRight, wingOffset)
          .addScaledVector(racer.normal, 0.14 + Math.random() * 0.16);

        const outSpeed = (2.8 + Math.random() * 2.6) * speedFactor * sideSign;
        const upSpeed  = (3.4 + Math.random() * 2.8) * speedFactor;
        const backSpeed = -(1.2 + Math.random() * 2.2) * speedFactor;

        p.vel.copy(_sprayRight).multiplyScalar(outSpeed)
          .addScaledVector(racer.normal, upSpeed)
          .addScaledVector(racer.forward, backSpeed);

        p.mesh.scale.setScalar(p.baseScale * 0.5);
        p.mesh.visible = true;
      }
    }

    function updateParticlePool(dt) {
      for (let i = 0; i < PARTICLE_POOL_COUNT; i++) {
        const p = particlePool[i];
        if (!p.active) continue;
        p.life -= dt;
        if (p.life <= 0) {
          p.active = false;
          p.mesh.visible = false;
          continue;
        }
        // Apply air resistance & spherical planet gravity so snow powder arcs and settles naturally
        p.vel.multiplyScalar(Math.max(0.0, 1.0 - (p.drag || 2.2) * dt));
        p.vel.addScaledVector(p.normal, -(p.gravity || 14.5) * dt);
        p.mesh.position.addScaledVector(p.vel, dt);

        // Keep powder puffs above planet surface
        const distFromCenter = p.mesh.position.length();
        if (distFromCenter < PLANET_RADIUS + 0.06) {
          p.mesh.position.setLength(PLANET_RADIUS + 0.06);
          p.vel.multiplyScalar(0.4);
        }

        const ageRatio = 1.0 - Math.max(0.0, p.life / p.maxLife);
        const puffEnvelope = Math.sin(Math.min(1.0, ageRatio * 1.15) * Math.PI) * (0.85 + ageRatio * 0.45);
        p.mesh.scale.set(
          Math.max(0.01, p.baseScale * puffEnvelope * 1.15),
          Math.max(0.01, p.baseScale * puffEnvelope * 0.85),
          Math.max(0.01, p.baseScale * puffEnvelope * 1.15)
        );
      }
    }

    const _projVec = new THREE.Vector3();
    const _camToTarget = new THREE.Vector3();

    function projectWorldToScreen(worldPos, outObj) {
      _projVec.copy(worldPos);
      _camToTarget.subVectors(_projVec, camera.position);
      // Occlude tags on the back hemisphere of the planet
      const camDistSq = camera.position.lengthSq();
      const targetDotCam = worldPos.dot(camera.position);
      if (targetDotCam < PLANET_RADIUS * 6.5 && _camToTarget.lengthSq() > camDistSq) {
        outObj.visible = false;
        return outObj;
      }
      _projVec.project(camera);
      if (_projVec.z > 1.0 || _projVec.z < -1.0) {
        outObj.visible = false;
        return outObj;
      }
      outObj.visible = true;
      outObj.x = (_projVec.x * 0.5 + 0.5) * window.innerWidth;
      outObj.y = (-_projVec.y * 0.5 + 0.5) * window.innerHeight;
      return outObj;
    }

    /********************************************************************
     * DOMAIN 7, 8, 9 & 10: SPHERICAL PHYSICS, COMBAT, UPGRADE ECONOMY,
     * LIVE LEADERBOARD, ACHIEVEMENTS, CAMERA & 60FPS MAIN LOOP
     ********************************************************************/
    let matchState = 'SELECT'; // Starts on the Start Screen (Select Pilot or Join Room)
    document.body.classList.add('hud-hidden');
    let countdownTimer = 0;
    let countdownLastStep = 4;
    let hitstopTimer = 0;
    let cameraShakeIntensity = 0;

    let coins = 120;
    let stageIndex = 1;
    let loopCount = 1;
    let stageClearedToastShown = false;

    const RIG_UPGRADE_COSTS = [0, 450, 780, 1260, 1950, 2850];
    const RIG_NAMES = ['', 'Lưỡi ủi', 'Trục xoắn', 'Ủi chữ V', 'Máy làm tan', 'Mũi khoan', 'Omega'];
    const RIG_SWATH_RADII = [0, 1.15, 1.48, 1.84, 2.22, 2.65, 3.12];

    const SPEED_UPGRADE_COSTS = [0, 360, 660, 1080, 1620, 2400];
    const SPEED_VALUES = [0, 8.8, 9.7, 10.6, 11.7, 12.9, 14.2];

    const achievementsUnlocked = {
      'ach-ball-3': false,
      'ach-ball-6': false,
      'ach-ball-10': false,
      'ach-ball-15': false,
      'ach-loop-2': false,
      'ach-boss-5': false,
      'ach-stage-1': false,
      'ach-rig-6': false
    };

    // Keyboard & Touch Joystick State
    const keysDown = {
      up: false,
      down: false,
      left: false,
      right: false,
      lastVert: 1,
      lastHoriz: 1
    };
    const joystickInput = { active: false, x: 0, y: 0 };

    // DOM References
    const charSelectOverlayEl = document.getElementById('char-select-overlay');
    const countdownOverlayEl = document.getElementById('countdown-overlay');
    const countdownNumeralEl = document.getElementById('countdown-numeral');
    const explainerSpaceEl = document.getElementById('explainer-space');
    const explainerEEl = document.getElementById('explainer-e');
    const startMissionBtnEl = document.getElementById('start-mission-btn');
    const coinCountEl = document.getElementById('coin-count');
    const coinPillEl = document.getElementById('coin-pill');
    const upgRigEl = document.getElementById('upg-rig');
    const rigNameEl = document.getElementById('rig-name');
    const rigLvlEl = document.getElementById('rig-lvl');
    const rigCostEl = document.getElementById('rig-cost');
    const rigProgEl = document.getElementById('rig-prog');
    const upgSpeedEl = document.getElementById('upg-speed');
    const speedLvlEl = document.getElementById('speed-lvl');
    const speedCostEl = document.getElementById('speed-cost');
    const speedProgEl = document.getElementById('speed-prog');
    const dashAttackBtnEl = document.getElementById('dash-attack-btn');
    const dashSnowballSizeEl = document.getElementById('dash-snowball-size');
    const abilityBtnEl = document.getElementById('ability-btn');
    const abilityIconEl = document.getElementById('ability-icon');
    const abilityLabelEl = document.getElementById('ability-label');
    const abilityStatusTagEl = document.getElementById('ability-status-tag');
    const progressTextEl = document.getElementById('progress-text');
    const progressFillEl = document.getElementById('progress-fill');
    const bossBadgeEl = document.getElementById('boss-badge');
    const lockedEnemyHudEl = document.getElementById('locked-enemy-hud');
    const lockedEnemyNameEl = document.getElementById('locked-enemy-name');
    const lockedEnemyStateEl = document.getElementById('locked-enemy-state');
    const lockedEnemyHpFillEl = document.getElementById('locked-enemy-hp-fill');
    const racerRowsContainerEl = document.getElementById('racer-rows-container');
    const celebrationBannerEl = document.getElementById('celebration-banner');
    const bannerLaunchBtnEl = document.getElementById('banner-launch-btn');
    const animeOverlayEl = document.getElementById('anime-overlay');
    const speedLinesEl = document.getElementById('speed-lines');
    const infiniteCardEl = document.getElementById('infinite-achievements-card');
    const infiniteLoopBadgeEl = document.getElementById('infinite-loop-badge');
    const biggestBallRecordEl = document.getElementById('biggest-ball-record');
    const enemyThreatLabelEl = document.getElementById('enemy-threat-label');
    const penaltyRuleLabelEl = document.getElementById('penalty-rule-label');
    const playerMeasuredAtkValEl = document.getElementById('player-measured-atk-val');
    const runSummaryModalEl = document.getElementById('run-summary-modal');

    function getSnowballDamageMultiplier(racer) {
      const r = Math.max(0.55, racer.snowballRadius || 1.1);
      return Math.max(0.75, +(0.65 + r * 0.32).toFixed(2));
    }

    function getMeasuredUniversalDamage(racer) {
      return Math.round(100 * getSnowballDamageMultiplier(racer));
    }

    function getMeasuredSpecialDamage(racer) {
      return Math.round(145 * getSnowballDamageMultiplier(racer));
    }

    function switchPlanetTheme(themeIdx) {
      currentPlanetIdx = ((themeIdx % PLANET_THEMES.length) + PLANET_THEMES.length) % PLANET_THEMES.length;
      const theme = PLANET_THEMES[currentPlanetIdx];
      document.body.style.background = theme.skyBg;
      coreMaterial.uniforms.uBaseColor.value.setHex(theme.coreBase);
      coreMaterial.uniforms.uShadowColor.value.setHex(theme.coreShadow);
      snowShaderMat.uniforms.uSnowTopColor.value.setHex(theme.snowTop);
      snowShaderMat.uniforms.uSnowMidColor.value.setHex(theme.snowMid);
      snowShaderMat.uniforms.uSnowBaseColor.value.setHex(theme.snowShadow);
      planetAtmoHaloMat.uniforms.uAtmoInnerColor.value.set(theme.atmoInnerHex);
      planetAtmoHaloMat.uniforms.uAtmoRimColor.value.set(theme.atmoRimHex);
      snowflakeMat.color.setHex(theme.snowflakeHex);

      document.querySelectorAll('.planet-chip').forEach((chip, idx) => {
        chip.classList.toggle('active', idx === currentPlanetIdx);
      });
    }

    function selectPilot(pilotIdx, fromServer = false) {
      const wantedPilot = ((pilotIdx % PILOT_CONFIGS.length) + PILOT_CONFIGS.length) % PILOT_CONFIGS.length;
      if (!fromServer && coopPilotTaken(wantedPilot)) {
        coopToast('Phi công này đang có bạn lái');
        return;
      }
      if (!fromServer && coopShared() && (matchState === 'PLAYING' || matchState === 'COUNTDOWN')) return;
      selectedPilotIdx = ((pilotIdx % PILOT_CONFIGS.length) + PILOT_CONFIGS.length) % PILOT_CONFIGS.length;
      activeRacerIdx = selectedPilotIdx;

      racersList.forEach((r, idx) => {
        r.isPlayer = (idx === activeRacerIdx);
        if (r.isPlayer) {
          r.isRemotePlayer = false;
          r.remotePlayerId = null;
        }
        if (matchState === 'SELECT') {
          r.normal.copy(PILOT_CONFIGS[idx].spawnNormal).normalize();
          r.group.visible = (idx === activeRacerIdx);
        } else {
          r.group.visible = true;
        }
        if (r.floatPillEl) {
          r.floatPillEl.classList.toggle('is-player', r.isPlayer);
        }
      });

      const player = racersList[activeRacerIdx];
      if (player && typeof _camTangentUp !== 'undefined') {
        _camTangentUp.set(0, 1, 0).addScaledVector(player.normal, -player.normal.y);
        if (_camTangentUp.lengthSq() < 1e-5) _camTangentUp.set(0, 0, -1);
        _camTangentUp.normalize();
        syncCameraTangentBasis(player.normal);
        if (matchState === 'SELECT') {
          // Face a 3/4 front showcase angle toward the camera so the player model is clearly visible in the center
          player.forward.copy(_camTangentUp).multiplyScalar(-0.86).addScaledVector(_camTangentRight, 0.50);
          orthogonalizeForward(player.normal, player.forward);
          syncEntityTransformOnSphere(player.group, player.normal, player.forward, 0.0);

          // Immediately snap camera to the selected character's showcase position so no wrong character ever appears
          const pSurf = player.normal.clone().multiplyScalar(PLANET_RADIUS);
          camera.position.copy(pSurf).addScaledVector(player.normal, 4.6).addScaledVector(_camTangentUp, -6.8);
          _camCurrentLook.copy(pSurf).addScaledVector(player.normal, 0.98);
          _camUpVec.copy(_camTangentUp);
          camera.up.copy(_camUpVec);
          camera.lookAt(_camCurrentLook);
          camera.updateMatrixWorld();
        } else {
          player.forward.copy(_camTangentUp);
          orthogonalizeForward(player.normal, player.forward);
          syncEntityTransformOnSphere(player.group, player.normal, player.forward, 0.0);
        }
      }

      const cfg = PILOT_CONFIGS[activeRacerIdx];
      if (explainerSpaceEl) explainerSpaceEl.textContent = cfg.explainerSpace;
      if (explainerEEl) explainerEEl.textContent = cfg.explainerE;
      if (abilityIconEl) abilityIconEl.textContent = cfg.abilityIcon;
      if (abilityLabelEl) abilityLabelEl.textContent = cfg.abilityName;

      document.querySelectorAll('.pilot-select-card').forEach((card, idx) => {
        card.classList.toggle('selected', idx === activeRacerIdx);
      });
      document.querySelectorAll('.mp-pilot-choice').forEach((btn, idx) => {
        btn.classList.toggle('active', idx === activeRacerIdx);
      });
      // player:select_pilot: phòng biết mình lái phi công nào (presence).
      // Presence chỉ cập nhật khi người chơi dừng chọn (lướt ←/→ qua 4 phi công chỉ thành một lần).
      if (!fromServer && mpState && mpState.room) {
        window.clearTimeout(mpState.pilotTimer);
        mpState.pilotTimer = window.setTimeout(() => { if (mpState.room) mpState.room.setMeta({ p: activeRacerIdx }); }, 700);
      }
      if (mpState && mpState.room) coopApplyRoster();

    }

    let hasMatchStartedOnce = false;

    function startMatchCountdownRaw() {
      audio.init();
      const mobileSheetBackdropDom = document.getElementById('mobile-start-sheet-backdrop');
      if (mobileSheetBackdropDom) mobileSheetBackdropDom.classList.remove('open');
      if (charSelectOverlayEl) charSelectOverlayEl.classList.add('hidden');
      document.body.classList.remove('hud-hidden');

      if (!hasMatchStartedOnce) {
        hasMatchStartedOnce = true;
        coins = 120;
        if (!mpState.connected || mpState.players.length <= 1) {
          resetAllPlanetSnow();
        }
        racersList.forEach((r, idx) => {
          r.group.visible = true;
          if (!r.isRemotePlayer) {
            r.normal.copy(PILOT_CONFIGS[idx].spawnNormal).normalize();
            r.forward.copy(PILOT_CONFIGS[idx].spawnForward);
            orthogonalizeForward(r.normal, r.forward);
            r.speed = 0;
            r.rigTier = 1;
            r.speedTier = 1;
            r.baseSpeed = SPEED_VALUES[1];
            r.aiCoins = 120;
            r.aiUpgradeCooldown = 2.5 + idx * 0.8;
            r.snowballRadius = 1.10;
            r.peakSnowballRadius = 1.10;
            r.tuftsCleared = 0;
            r.score = 0;
            r.bossKills = 0;
            r.totalDamageDealt = 0;
            r.hitsTaken = 0;
            r.dashAttackTimer = 0;
            r.abilityActiveTimer = 0;
            r.dashCooldown = r.isPlayer ? 0 : (3.5 + idx * 1.2);
            r.abilityCooldown = r.isPlayer ? 0 : (7.0 + idx * 1.8);
            r.knockbackState = 'NONE';
            r.knockbackTimer = 0;
            syncEntityTransformOnSphere(r.group, r.normal, r.forward, 0.0);
          }
        });
      } else {
        racersList.forEach((r) => {
          r.group.visible = true;
        });
      }

      matchState = 'PLAYING';
      const player = racersList[activeRacerIdx];
      if (player) {
        _camTangentUp.set(0, 1, 0).addScaledVector(player.normal, -player.normal.y).normalize();
        syncCameraTangentBasis(player.normal);
        player.forward.copy(_camTangentUp);
        orthogonalizeForward(player.normal, player.forward);
        syncEntityTransformOnSphere(player.group, player.normal, player.forward, 0.0);
      }
    }

    function upgradePlayerRig() {
      const player = racersList[activeRacerIdx];
      if (!player || player.rigTier >= 6) return;
      const cost = RIG_UPGRADE_COSTS[player.rigTier];
      if (coins < cost) return;
      coins -= cost;
      player.rigTier++;
      audio.playUpgradeFanfare();
      spawnMangaPopup(
        player.normal.clone().multiplyScalar(PLANET_RADIUS + 2.2),
        `⚙️ ${RIG_NAMES[player.rigTier]} cấp ${player.rigTier}!`,
        'manga-pop--upgrade'
      );
      if (coinPillEl) {
        coinPillEl.classList.add('pulse');
        setTimeout(() => coinPillEl.classList.remove('pulse'), 220);
      }
    }

    function upgradePlayerSpeed() {
      const player = racersList[activeRacerIdx];
      if (!player || player.speedTier >= 6) return;
      const cost = SPEED_UPGRADE_COSTS[player.speedTier];
      if (coins < cost) return;
      coins -= cost;
      player.speedTier++;
      player.baseSpeed = SPEED_VALUES[player.speedTier];
      audio.playUpgradeFanfare();
      spawnMangaPopup(
        player.normal.clone().multiplyScalar(PLANET_RADIUS + 2.2),
        `⚡ Tốc độ cấp ${player.speedTier}!`,
        'manga-pop--upgrade'
      );
    }

    function damageEnemy(enemy, dmg, attacker, isCounter = false, fromNetwork = false) {
      if (!enemy || !enemy.alive) return;
      if (!fromNetwork && attacker && attacker.isPlayer) coopQueueEvent('h', [enemy.id, +dmg.toFixed(1), isCounter ? 1 : 0]);
      enemy.hp = Math.max(0, enemy.hp - dmg);
      enemy.hitFlashTimer = 0.28;
      if (attacker) {
        attacker.totalDamageDealt = (attacker.totalDamageDealt || 0) + dmg;
        attacker.score += Math.round(dmg * 1.5);
      }

      const enemyWorldPos = enemy.normal.clone().multiplyScalar(PLANET_RADIUS + 2.2);
      if (isCounter) {
        enemy.state = 'STUNNED';
        enemy.stateTimer = 2.55;
        audio.playCounterBreaker();
        hitstopTimer = 0.085;
        cameraShakeIntensity = 0.42;
        if (animeOverlayEl) {
          animeOverlayEl.classList.add('vfx-counter-flash');
          setTimeout(() => animeOverlayEl.classList.remove('vfx-counter-flash'), 280);
        }
        spawnMangaPopup(enemyWorldPos, `⚡ PHẢN ĐÒN! -${dmg}`, 'manga-pop--counter');
      } else {
        spawnMangaPopup(enemyWorldPos, `💥 -${dmg}`, 'manga-pop--slam');
      }

      spawnSnowBurstParticles(enemyWorldPos, enemy.normal, 12, 9.5, 1.35);

      if (lockedEnemyHudEl && attacker && attacker.isPlayer) {
        lockedEnemyHudEl.classList.add('hit-flash');
        setTimeout(() => lockedEnemyHudEl.classList.remove('hit-flash'), 180);
      }

      if (enemy.hp <= 0) {
        enemy.alive = false;
        enemy.group.visible = false;
        if (enemy.floatHudEl) enemy.floatHudEl.style.opacity = '0';
        stageBossKilled++;
        if (attacker) {
          attacker.bossKills = (attacker.bossKills || 0) + 1;
          attacker.score += 500;
          if (attacker.isPlayer) {
            coins += 180;
          } else {
            attacker.aiCoins = (attacker.aiCoins || 0) + 180;
          }
        }
        audio.playRescueChord();
        spawnMangaPopup(enemyWorldPos, `👑 Hạ ${enemy.name}! +180✦`, 'manga-pop--ko');
      }
    }

    function triggerUniversalSmash(racer, fromNetwork = false) {
      if (!racer || (!fromNetwork && (racer.dashCooldown > 0 || racer.knockbackState !== 'NONE'))) return;
      if (matchState !== 'PLAYING') return;

      racer.dashAttackTimer = 0.42;
      racer.dashCooldown = 0.95;
      if (!fromNetwork && racer.isPlayer) coopQueueEvent('x', 'SMASH');


      const mult = getSnowballDamageMultiplier(racer);
      const baseDmg = getMeasuredUniversalDamage(racer);
      if (racer.isPlayer) {
        audio.playSnowballSlam(mult);
        cameraShakeIntensity = Math.min(0.35, 0.14 * mult);
      }

      // Carve a giant snow crater ahead at the snowball impact point
      const impactDir = racer.normal.clone()
        .multiplyScalar(PLANET_RADIUS)
        .addScaledVector(racer.forward, 2.6 + Math.min(3.5, racer.snowballRadius * 0.45))
        .normalize();
      const impactWorldPos = impactDir.clone().multiplyScalar(PLANET_RADIUS);
      const smashRadius = Math.min(4.8, 1.85 + racer.snowballRadius * 0.36);
      const cleared = carveSnowAtWorldPos(impactWorldPos, smashRadius, true);
      if (cleared > 0) {
        racer.tuftsCleared += cleared;
        racer.snowballRadius += cleared * 0.00100;
        if (racer.snowballRadius > racer.peakSnowballRadius) {
          racer.peakSnowballRadius = racer.snowballRadius;
        }
        racer.score += cleared * 2;
        const coinBonus = Math.max(1, Math.round(cleared * 0.38));
        if (racer.isPlayer) coins += coinBonus;
        else racer.aiCoins = (racer.aiCoins || 0) + coinBonus;
      }

      spawnSnowBurstParticles(impactWorldPos, impactDir, 10, 8.2, 1.25);

      // Check Boss hits within smash reach (scaled for giant 2.85x-3.25x bosses)
      const hitCos = Math.cos((smashRadius + 3.4) / PLANET_RADIUS);
      for (let i = 0; i < enemiesList.length; i++) {
        const enemy = enemiesList[i];
        if (!enemy.alive) continue;
        const dot = enemy.normal.dot(impactDir);
        if (dot >= hitCos) {
          const isCounter = (enemy.state === 'WINDUP' || enemy.state === 'CHARGE');
          const finalDmg = isCounter ? Math.round(baseDmg * 1.85) : baseDmg;
          damageEnemy(enemy, finalDmg, racer, isCounter);
          racer.recoilTimer = 0.28;
        }
      }
    }

    function triggerPilotSpecial(racer, fromNetwork = false) {
      if (!racer || (!fromNetwork && (racer.abilityCooldown > 0 || racer.knockbackState !== 'NONE'))) return;
      if (matchState !== 'PLAYING') return;

      racer.abilityActiveTimer = 3.8;
      racer.abilityCooldown = 6.5;
      if (!fromNetwork && racer.isPlayer) coopQueueEvent('x', 'SPECIAL');


      const specialDmg = getMeasuredSpecialDamage(racer);
      const worldPos = racer.normal.clone().multiplyScalar(PLANET_RADIUS);

      if (racer.isPlayer) {
        audio.playSnowballSlam(1.45);
        cameraShakeIntensity = 0.30;
        if (speedLinesEl) speedLinesEl.classList.add('active');
        document.body.classList.add('vfx-cinema-active');
        setTimeout(() => {
          if (speedLinesEl) speedLinesEl.classList.remove('active');
          document.body.classList.remove('vfx-cinema-active');
        }, 1200);
        spawnMangaPopup(
          worldPos.clone().addScaledVector(racer.normal, 2.2),
          `${racer.abilityIcon} ${racer.abilityName.toUpperCase()}!`,
          'manga-pop--mega'
        );
      }

      if (racer.overdriveGroup) racer.overdriveGroup.visible = true;
      if (racer.auraMat) racer.auraMat.opacity = 0.85;

      // Immediate AOE Snow Carve & Boss Strike around Pilot
      const aoeRadius = Math.min(4.2, 2.0 + racer.snowballRadius * 0.28);
      const cleared = carveSnowAtWorldPos(worldPos, aoeRadius, true);
      if (cleared > 0) {
        racer.tuftsCleared += cleared;
        racer.snowballRadius += cleared * 0.00100;
        if (racer.snowballRadius > racer.peakSnowballRadius) {
          racer.peakSnowballRadius = racer.snowballRadius;
        }
        racer.score += cleared * 2;
        const coinBonus = Math.max(1, Math.round(cleared * 0.38));
        if (racer.isPlayer) coins += coinBonus;
        else racer.aiCoins = (racer.aiCoins || 0) + coinBonus;
      }

      const hitCos = Math.cos((aoeRadius + 3.5) / PLANET_RADIUS);
      for (let i = 0; i < enemiesList.length; i++) {
        const enemy = enemiesList[i];
        if (!enemy.alive) continue;
        if (enemy.normal.dot(racer.normal) >= hitCos) {
          const isCounter = (enemy.state === 'WINDUP' || enemy.state === 'CHARGE');
          damageEnemy(enemy, isCounter ? Math.round(specialDmg * 1.6) : specialDmg, racer, isCounter);
        }
      }
    }

    const REQUIRED_SNOW_CLEAR_PCT = 90;
    const _camTangentUp = new THREE.Vector3(0, 0.80, -0.60).normalize();
    const _camTangentRight = new THREE.Vector3(1, 0, 0);
    const _desiredForward = new THREE.Vector3();
    const _turnCross = new THREE.Vector3();

    function getSnowClearedPct() {
      const rawRatio = THREE.MathUtils.clamp(clearedTuftCount / TUFT_COUNT, 0.0, 1.0);
      return Math.min(100, Math.floor(Math.pow(rawRatio, 1.25) * 100));
    }

    function isStageClearReady() {
      return getSnowClearedPct() >= REQUIRED_SNOW_CLEAR_PCT && stageBossKilled >= stageBossTotal;
    }

    function syncCameraTangentBasis(pNormal) {
      _camTangentUp.addScaledVector(pNormal, -_camTangentUp.dot(pNormal));
      if (_camTangentUp.lengthSq() < 1e-5) {
        _camTangentUp.set(0, 1, 0).addScaledVector(pNormal, -pNormal.y);
        if (_camTangentUp.lengthSq() < 1e-5) {
          _camTangentUp.set(0, 0, -1).addScaledVector(pNormal, pNormal.z);
        }
      }
      _camTangentUp.normalize();
      _camTangentRight.crossVectors(_camTangentUp, pNormal).normalize();
    }

    function advanceToNextStage(fromNetwork = false) {
      audio.init();
      const snowPct = getSnowClearedPct();
      if (!fromNetwork && !isStageClearReady()) {
        const player = racersList[activeRacerIdx];
        if (player) {
          spawnMangaPopup(
            player.normal.clone().multiplyScalar(PLANET_RADIUS + 2.3),
            `🔒 Cần dọn 90% tuyết (${snowPct}%) và hạ trùm (${stageBossKilled}/${stageBossTotal})!`,
            'manga-pop--danger'
          );
        }
        return;
      }

      audio.playUpgradeFanfare();
      stageClearedToastShown = false;
      if (celebrationBannerEl) celebrationBannerEl.classList.remove('visible');
      if (runSummaryModalEl) runSummaryModalEl.classList.remove('visible');

      if (!fromNetwork) {
        stageIndex++;
        if (stageIndex > 3) {
          stageIndex = 1;
          loopCount++;
        }
        coopSend('stage:change', { st: stageIndex, lp: loopCount, th: (stageIndex - 1) % PLANET_THEMES.length, reset: 1 });
      }
      if (mpState) mpState.carvedLog.length = 0;
      switchPlanetTheme((stageIndex - 1) % PLANET_THEMES.length);
      resetAllPlanetSnow();


      racersList.forEach((r, idx) => {
        r.normal.copy(PILOT_CONFIGS[idx].spawnNormal).normalize();
        r.forward.copy(PILOT_CONFIGS[idx].spawnForward);
        orthogonalizeForward(r.normal, r.forward);
        r.knockbackState = 'NONE';
        r.knockbackTimer = 0;
        r.invulnTimer = 2.5;
        syncEntityTransformOnSphere(r.group, r.normal, r.forward, 0.0);
      });

      const player = racersList[activeRacerIdx];
      if (player) {
        _camTangentUp.set(0, 1, 0).addScaledVector(player.normal, -player.normal.y).normalize();
        syncCameraTangentBasis(player.normal);
        player.forward.copy(_camTangentUp);
        orthogonalizeForward(player.normal, player.forward);
        syncEntityTransformOnSphere(player.group, player.normal, player.forward, 0.0);
      }

      spawnStageBosses(stageIndex, loopCount);

      if (player) {
        spawnMangaPopup(
          player.normal.clone().multiplyScalar(PLANET_RADIUS + 2.3),
          `❄️ Vòng ${loopCount} · Màn ${stageIndex}!`,
          'manga-pop--mega'
        );
      }
    }

    function restartFullRun(fromNetwork = false) {
      audio.init();
      stageIndex = 1;
      loopCount = 1;
      coins = 120;
      stageClearedToastShown = false;
      if (celebrationBannerEl) celebrationBannerEl.classList.remove('visible');
      if (runSummaryModalEl) runSummaryModalEl.classList.remove('visible');

      switchPlanetTheme(0);
      resetAllPlanetSnow();


      racersList.forEach((r, idx) => {
        r.normal.copy(PILOT_CONFIGS[idx].spawnNormal).normalize();
        r.forward.copy(PILOT_CONFIGS[idx].spawnForward);
        orthogonalizeForward(r.normal, r.forward);
        r.speed = 0;
        r.rigTier = 1;
        r.speedTier = 1;
        r.aiCoins = 120;
        r.aiUpgradeCooldown = 2.0 + idx * 0.8;
        r.baseSpeed = SPEED_VALUES[1];
        r.snowballRadius = 1.10;
        r.peakSnowballRadius = 1.10;
        r.tuftsCleared = 0;
        r.score = 0;
        r.bossKills = 0;
        r.totalDamageDealt = 0;
        r.hitsTaken = 0;
        r.knockbackState = 'NONE';
        r.knockbackTimer = 0;
        r.dashAttackTimer = 0;
        r.abilityActiveTimer = 0;
        r.dashCooldown = r.isPlayer ? 0 : (3.5 + idx * 1.2);
        r.abilityCooldown = r.isPlayer ? 0 : (7.0 + idx * 1.8);
        r.invulnTimer = 2.5;
        syncEntityTransformOnSphere(r.group, r.normal, r.forward, 0.0);
      });

      const player = racersList[activeRacerIdx];
      if (player) {
        _camTangentUp.set(0, 1, 0).addScaledVector(player.normal, -player.normal.y).normalize();
        syncCameraTangentBasis(player.normal);
        player.forward.copy(_camTangentUp);
        orthogonalizeForward(player.normal, player.forward);
        syncEntityTransformOnSphere(player.group, player.normal, player.forward, 0.0);
      }

      spawnStageBosses(1, 1);
      matchState = 'PLAYING';
    }

    function updateRacers(dt, rawDt, elapsed) {
      let maxScore = -1;
      let maxBallTie = -1;
      let leaderIdx = 0;
      for (let i = 0; i < racersList.length; i++) {
        const s = racersList[i].score || 0;
        const b = racersList[i].snowballRadius || 0;
        if (s > maxScore || (s === maxScore && b > maxBallTie)) {
          maxScore = s;
          maxBallTie = b;
          leaderIdx = i;
        }
      }

      for (let i = 0; i < racersList.length; i++) {
        const racer = racersList[i];
        if (racer.crownGroup) {
          racer.crownGroup.visible = (i === leaderIdx && matchState === 'PLAYING');
        }

        if (racer.dashAttackTimer > 0) racer.dashAttackTimer = Math.max(0, racer.dashAttackTimer - dt);
        if (racer.dashCooldown > 0) racer.dashCooldown = Math.max(0, racer.dashCooldown - dt);
        if (racer.recoilTimer > 0) racer.recoilTimer = Math.max(0, racer.recoilTimer - dt);
        if (racer.invulnTimer > 0) racer.invulnTimer = Math.max(0, racer.invulnTimer - dt);

        if (racer.abilityActiveTimer > 0) {
          racer.abilityActiveTimer = Math.max(0, racer.abilityActiveTimer - dt);
          if (racer.overdriveParts) {
            for (let p = 0; p < racer.overdriveParts.length; p++) {
              racer.overdriveParts[p].rotation.z += dt * (6.0 + p * 3.0);
            }
          }
          if (racer.abilityActiveTimer <= 0) {
            if (racer.overdriveGroup) racer.overdriveGroup.visible = false;
            if (racer.auraMat) racer.auraMat.opacity = 0.0;
          }
        }
        if (racer.abilityCooldown > 0) {
          racer.abilityCooldown = Math.max(0, racer.abilityCooldown - dt);
        }

        if (matchState !== 'PLAYING') {
          racer.speed = 0;
          racer.isPlowingSnow = false;
          if (matchState === 'SELECT') {
            racer.normal.copy(PILOT_CONFIGS[i].spawnNormal).normalize();
            racer.group.visible = (i === activeRacerIdx);
            if (!hasMatchStartedOnce && !racer.isRemotePlayer) {
              racer.score = 0;
              racer.snowballRadius = 1.10;
              racer.peakSnowballRadius = 1.10;
            }
          } else {
            racer.group.visible = true;
          }
          if (racer.isPlayer && matchState === 'SELECT') {
            syncCameraTangentBasis(racer.normal);
            const sway = 0.42 + Math.sin(elapsed * 0.95) * 0.22;
            racer.forward.copy(_camTangentUp).multiplyScalar(-0.88).addScaledVector(_camTangentRight, sway);
            orthogonalizeForward(racer.normal, racer.forward);
          }
          syncEntityTransformOnSphere(racer.group, racer.normal, racer.forward, 0.0);
          updateCharacterAnimationSystem(racer, i, dt, rawDt, elapsed);
          if (racer.id === 0) updateChipAnimatronics(racer, dt, elapsed);
          else if (racer.id === 1) updateKumaTetsuAnimation(racer, dt, elapsed);
          else if (racer.id === 2) updateUsagiNovaAnimatronics(racer, dt, elapsed);
          else if (racer.id === 3) updateGamaKazeAnimatronics(racer, dt, elapsed);
          continue;
        }
        racer.group.visible = true;

        // If in Knockback state, let updateCharacterAnimationSystem handle spherical slide & recovery
        if (racer.knockbackState && racer.knockbackState !== 'NONE') {
          updateCharacterAnimationSystem(racer, i, dt, rawDt, elapsed);
          syncEntityTransformOnSphere(racer.group, racer.normal, racer.forward, 0.0);
          if (racer.isPlayer) syncCameraTangentBasis(racer.normal);
          continue;
        }

        // 8-Way Screen-Space Directional Navigation for Player ([W]=Up, [S]=Turn Around & Go Down, [A]=Left, [D]=Right)
        let throttle = 0;

        if (racer.isPlayer) {
          syncCameraTangentBasis(racer.normal);

          let moveX = 0;
          let moveY = 0;
          if (keysDown.left && keysDown.right) {
            moveX = keysDown.lastHoriz;
          } else {
            if (keysDown.left)  moveX -= 1.0;
            if (keysDown.right) moveX += 1.0;
          }

          if (keysDown.up && keysDown.down) {
            moveY = keysDown.lastVert;
          } else {
            if (keysDown.up)    moveY += 1.0;
            if (keysDown.down)  moveY -= 1.0;
          }

          if (joystickInput.active) {
            moveX += joystickInput.x;
            moveY -= joystickInput.y;
          }

          const inputMag = Math.hypot(moveX, moveY);
          if (inputMag > 0.05) {
            moveX /= inputMag;
            moveY /= inputMag;

            _desiredForward.copy(_camTangentRight).multiplyScalar(moveX)
              .addScaledVector(_camTangentUp, moveY);
            orthogonalizeForward(racer.normal, _desiredForward);

            // Compute signed angle around racer.normal so even 180° turns (pressing S from W) whip around cleanly!
            _turnCross.crossVectors(racer.forward, _desiredForward);
            const sinAng = _turnCross.dot(racer.normal);
            const cosAng = THREE.MathUtils.clamp(racer.forward.dot(_desiredForward), -1.0, 1.0);
            let angleDiff = Math.atan2(sinAng, cosAng);

            // Deterministic 180° turn-around tie-breaker so pressing S always pivots cleanly in one direction
            if (cosAng < -0.82 && Math.abs(sinAng) < 0.56) {
              angleDiff = Math.abs(sinAng) < 0.06 ? Math.PI : (sinAng >= 0 ? Math.abs(angleDiff) : -Math.abs(angleDiff));
            }

            const maxTurnStep = 20.0 * dt;
            const appliedAngle = THREE.MathUtils.clamp(angleDiff, -maxTurnStep, maxTurnStep);
            _animQuat.setFromAxisAngle(racer.normal, appliedAngle);
            racer.forward.applyQuaternion(_animQuat).normalize();
            orthogonalizeForward(racer.normal, racer.forward);

            // Pivot crisply on the spot during sharp 180° turn-arounds before accelerating full-speed
            const postCos = racer.forward.dot(_desiredForward);
            const turnAlign = Math.max(0.20, (postCos + 1.0) * 0.5);
            throttle = Math.min(1.0, inputMag) * turnAlign;
          } else {
            throttle = 0;
          }
        } else if (racer.isRemotePlayer) {
          // Bạn chơi cùng qua mạng: nội suy giữa hai tin (DOMAIN 11, coopFollowPose).
          if (!coopFollowPose(racer) && racer.targetNormal && racer.targetForward) {
            racer.normal.lerp(racer.targetNormal, Math.min(1.0, dt * 14.0)).normalize();
            racer.forward.lerp(racer.targetForward, Math.min(1.0, dt * 14.0)).normalize();
            orthogonalizeForward(racer.normal, racer.forward);
          }
          syncEntityTransformOnSphere(racer.group, racer.normal, racer.forward, 0.0);
          racer.isPlowingSnow = (racer.speed || 0) > 0.25;
          updateCharacterAnimationSystem(racer, i, dt, rawDt, elapsed);
          if (racer.id === 0) updateChipAnimatronics(racer, dt, elapsed);
          else if (racer.id === 1) updateKumaTetsuAnimation(racer, dt, elapsed);
          else if (racer.id === 2) updateUsagiNovaAnimatronics(racer, dt, elapsed);
          else if (racer.id === 3) updateGamaKazeAnimatronics(racer, dt, elapsed);
          continue;
        } else if (typeof mpState !== 'undefined' && mpState.connected && !mpState.isHost && mpState.players.length > 1) {
          // Non-host in multiplayer room: smoothly follow host-authoritative AI racer state
          if (!coopFollowPose(racer) && racer.targetNormal && racer.targetForward) {
            racer.normal.lerp(racer.targetNormal, Math.min(1.0, dt * 10.0)).normalize();
            racer.forward.lerp(racer.targetForward, Math.min(1.0, dt * 10.0)).normalize();
            orthogonalizeForward(racer.normal, racer.forward);
          }
          syncEntityTransformOnSphere(racer.group, racer.normal, racer.forward, 0.0);
          racer.isPlowingSnow = (racer.speed || 0) > 0.25;
          updateCharacterAnimationSystem(racer, i, dt, rawDt, elapsed);
          if (racer.id === 0) updateChipAnimatronics(racer, dt, elapsed);
          else if (racer.id === 1) updateKumaTetsuAnimation(racer, dt, elapsed);
          else if (racer.id === 2) updateUsagiNovaAnimatronics(racer, dt, elapsed);
          else if (racer.id === 3) updateGamaKazeAnimatronics(racer, dt, elapsed);
          continue;
        } else {
          // Competitive AI Companion: Active Unplowed-Snow Seeking, Full-Speed Driving & Self-Leveling (Plow + Speed)
          racer.aiDecisionTimer -= dt;
          racer.aiUpgradeCooldown = Math.max(0, (racer.aiUpgradeCooldown || 0) - dt);

          // Level up Plow Rig & Drive Speed as soon as AI has enough coins
          if (racer.aiUpgradeCooldown <= 0) {
            const canRig = racer.rigTier < 6 && (racer.aiCoins || 0) >= RIG_UPGRADE_COSTS[racer.rigTier];
            const canSpd = racer.speedTier < 6 && (racer.aiCoins || 0) >= SPEED_UPGRADE_COSTS[racer.speedTier];
            if (canRig && (!canSpd || racer.rigTier <= racer.speedTier)) {
              racer.aiCoins -= RIG_UPGRADE_COSTS[racer.rigTier];
              racer.rigTier++;
              racer.aiUpgradeCooldown = 1.6;
            } else if (canSpd) {
              racer.aiCoins -= SPEED_UPGRADE_COSTS[racer.speedTier];
              racer.speedTier++;
              racer.baseSpeed = SPEED_VALUES[racer.speedTier];
              racer.aiUpgradeCooldown = 1.6;
            }
          }

          if (racer.aiDecisionTimer <= 0) {
            racer.aiDecisionTimer = 0.38 + Math.random() * 0.45;

            // Sample 5 lookahead directions to actively steer toward unplowed snow patches
            let bestAngle = (Math.random() - 0.5) * 0.65;
            let bestSnowScore = -1.0;
            const candidateAngles = [-0.95, -0.45, 0.0, 0.45, 0.95];
            for (let c = 0; c < candidateAngles.length; c++) {
              const candAng = candidateAngles[c];
              _animQuat.setFromAxisAngle(racer.normal, candAng);
              _animFwd.copy(racer.forward).applyQuaternion(_animQuat).normalize();
              // Look ~4.2m ahead on the sphere
              _animWorldPos.copy(racer.normal).multiplyScalar(PLANET_RADIUS).addScaledVector(_animFwd, 4.2).normalize();
              const approxIdx = Math.min(
                TUFT_COUNT - 1,
                Math.max(0, Math.floor(((1.0 - _animWorldPos.y) * 0.5) * (TUFT_COUNT - 1)))
              );
              // Average a small neighborhood in the latitude band to gauge snow density ahead
              let snowSum = 0;
              for (let k = -8; k <= 8; k++) {
                const sampleIdx = Math.min(TUFT_COUNT - 1, Math.max(0, approxIdx + k * 13));
                const idx3 = sampleIdx * 3;
                const dot = instanceNormals[idx3] * _animWorldPos.x +
                            instanceNormals[idx3 + 1] * _animWorldPos.y +
                            instanceNormals[idx3 + 2] * _animWorldPos.z;
                if (dot > 0.97 && snowHeightArray[sampleIdx] > 0.25) {
                  snowSum += snowHeightArray[sampleIdx] * 2.5;
                }
              }
              // Slight preference for continuing forward when snow is equally dense
              const score = snowSum - Math.abs(candAng) * 0.35 + Math.random() * 0.4;
              if (score > bestSnowScore) {
                bestSnowScore = score;
                bestAngle = candAng;
              }
            }
            racer.aiSteerAngle = bestAngle;
          }

          throttle = 1.0;
          _animQuat.setFromAxisAngle(racer.normal, racer.aiSteerAngle * racer.turnRate * dt);
          racer.forward.applyQuaternion(_animQuat).normalize();

          // Trigger Universal Smash or Pilot Special when near a boss or plowing dense snow
          for (let e = 0; e < enemiesList.length; e++) {
            const en = enemiesList[e];
            if (en.alive && en.normal.dot(racer.normal) > 0.955) {
              if (racer.dashCooldown <= 0) triggerUniversalSmash(racer);
              if (racer.abilityCooldown <= 0) triggerPilotSpecial(racer);
              break;
            }
          }
          if (racer.abilityCooldown <= 0 && racer.isPlowingSnow && Math.random() < 0.015) {
            triggerPilotSpecial(racer);
          }
        }

        // Compute Target Speed (with 10% Dash & Special Ability Speed Boosts)
        const boostMul = (racer.abilityActiveTimer > 0 ? 1.10 : 1.0) + (racer.dashAttackTimer > 0 ? 0.10 : 0.0);
        const activeThrottle = (racer.dashAttackTimer > 0 || racer.abilityActiveTimer > 0) ? Math.max(0.85, throttle) : throttle;
        const targetSpeed = Math.max(0, activeThrottle) * racer.baseSpeed * boostMul;
        racer.speed = THREE.MathUtils.lerp(racer.speed, targetSpeed, Math.min(1.0, dt * 10.0));

        // Advance along Great Circle on the Sphere
        if (racer.speed > 0.02) {
          const angularStep = (racer.speed * dt) / PLANET_RADIUS;
          _animAxis.crossVectors(racer.normal, racer.forward).normalize();
          if (_animAxis.lengthSq() > 0.0001) {
            _animQuat.setFromAxisAngle(_animAxis, angularStep);
            racer.normal.applyQuaternion(_animQuat).normalize();
            racer.forward.applyQuaternion(_animQuat).normalize();
          }
        }

        if (racer.isPlayer) {
          syncCameraTangentBasis(racer.normal);
        }

        syncEntityTransformOnSphere(racer.group, racer.normal, racer.forward, 0.0);

        // Carve Alpine Snow at the Front Plow Auger Position (Equal Trail Tread Width & Snow Collection for All Pilots)
        let newlyCarved = 0;
        if (racer.speed > 0.15 || racer.abilityActiveTimer > 0) {
          const plowPos = racer.normal.clone()
            .multiplyScalar(PLANET_RADIUS)
            .addScaledVector(racer.forward, 1.45);
          const baseSwath = RIG_SWATH_RADII[racer.rigTier || 1] * (racer.abilityActiveTimer > 0 ? 1.35 : 1.0);
          const swathRadius = baseSwath;
          newlyCarved = carveSnowAtWorldPos(plowPos, swathRadius, true);

          if (newlyCarved > 0) {
            racer.tuftsCleared += newlyCarved;
            const growthRate = 0.00100 * (1.0 + (racer.rigTier - 1) * 0.12);
            racer.snowballRadius += newlyCarved * growthRate;
            if (racer.snowballRadius > racer.peakSnowballRadius) {
              racer.peakSnowballRadius = racer.snowballRadius;
            }
            racer.score += newlyCarved * 2;

            const coinGain = Math.max(1, Math.round(newlyCarved * 0.38));
            if (racer.isPlayer) {
              coins += coinGain;
              if (Math.random() < 0.35) audio.playStarChime();
            } else {
              racer.aiCoins = (racer.aiCoins || 0) + coinGain;
            }

            if (racer.isPlayer || Math.random() < 0.55) {
              spawnSnowPlowSpray(racer, plowPos, newlyCarved);
            }
          }
        }

        racer.isPlowingSnow = newlyCarved > 0;
        if (racer.isPlayer) {
          audio.updatePlowNoise(racer.speed / 12.0, racer.isPlowingSnow);
        }

        // Update Character Locomotion & Species Animatronics
        updateCharacterAnimationSystem(racer, i, dt, rawDt, elapsed);
        if (racer.id === 0) updateChipAnimatronics(racer, dt, elapsed);
        else if (racer.id === 1) updateKumaTetsuAnimation(racer, dt, elapsed);
        else if (racer.id === 2) updateUsagiNovaAnimatronics(racer, dt, elapsed);
        else if (racer.id === 3) updateGamaKazeAnimatronics(racer, dt, elapsed);
      }
    }

    function updateEnemies(dt, elapsed) {
      const player = racersList[activeRacerIdx];

      for (let i = 0; i < enemiesList.length; i++) {
        const enemy = enemiesList[i];
        if (!enemy.alive) continue;

        enemy.ghostHp = THREE.MathUtils.lerp(enemy.ghostHp, enemy.hp, Math.min(1.0, dt * 4.5));

        const flashVal = enemy.hitFlashTimer > 0 ? (enemy.hitFlashTimer / 0.28) : 0.0;
        if (enemy.hitFlashTimer > 0) {
          enemy.hitFlashTimer = Math.max(0, enemy.hitFlashTimer - dt);
        }
        if (enemy.hitFlashMats) {
          for (let m = 0; m < enemy.hitFlashMats.length; m++) {
            const mat = enemy.hitFlashMats[m];
            if (mat && mat.uniforms && mat.uniforms.uHitFlash) {
              mat.uniforms.uHitFlash.value = flashVal;
            }
          }
        }

        if (matchState !== 'PLAYING') {
          syncEntityTransformOnSphere(enemy.group, enemy.normal, enemy.forward, 0.0);
          continue;
        }

        enemy.stateTimer -= dt;
        if (enemy.attackCooldown > 0) {
          enemy.attackCooldown = Math.max(0, enemy.attackCooldown - dt);
        }

        // Target closest human player (local or remote friend) in multiplayer!
        let targetHuman = player;
        let distDot = player ? enemy.normal.dot(player.normal) : -1;
        for (let r = 0; r < racersList.length; r++) {
          const cand = racersList[r];
          if (cand.isPlayer || cand.isRemotePlayer) {
            const d = enemy.normal.dot(cand.normal);
            if (d > distDot) {
              distDot = d;
              targetHuman = cand;
            }
          }
        }

        // Bosses are always slower than plowers (base speed 4.2 vs plower 8.8+),
        // with smooth, weighty angular tracking and a slight speed increase (1.25x = 5.25) when tracking/charging
        if (targetHuman && enemy.state !== 'STUNNED') {
          const toPlayer = targetHuman.normal.clone().sub(enemy.normal);
          toPlayer.addScaledVector(enemy.normal, -toPlayer.dot(enemy.normal));
          if (toPlayer.lengthSq() > 1e-5) {
            toPlayer.normalize();
            _turnCross.crossVectors(enemy.forward, toPlayer);
            const sinAng = _turnCross.dot(enemy.normal);
            const cosAng = THREE.MathUtils.clamp(enemy.forward.dot(toPlayer), -1.0, 1.0);
            const angleDiff = Math.atan2(sinAng, cosAng);
            const maxTurnRate = enemy.state === 'PATROL' ? 0.62 : (enemy.state === 'WINDUP' ? 0.82 : 0.32);
            const maxStep = maxTurnRate * dt;
            const clampedTurn = THREE.MathUtils.clamp(angleDiff, -maxStep, maxStep);
            _animQuat.setFromAxisAngle(enemy.normal, clampedTurn);
            enemy.forward.applyQuaternion(_animQuat).normalize();
            orthogonalizeForward(enemy.normal, enemy.forward);
          }
        }

        if (enemy.state === 'PATROL') {
          enemy.teleMat.opacity = 0.0;
          if (enemy.teleFillMat) enemy.teleFillMat.opacity = 0.0;
          if (enemy.stunHaloGroup) enemy.stunHaloGroup.visible = false;

          const step = (enemy.speed * dt) / PLANET_RADIUS;
          _animAxis.crossVectors(enemy.normal, enemy.forward).normalize();
          if (_animAxis.lengthSq() > 0.0001) {
            _animQuat.setFromAxisAngle(_animAxis, step);
            enemy.normal.applyQuaternion(_animQuat).normalize();
            enemy.forward.applyQuaternion(_animQuat).normalize();
            orthogonalizeForward(enemy.normal, enemy.forward);
          }

          // Bipedal Stomping Gait & Kanabo Carry Swing
          enemy.walkCycle = (enemy.walkCycle || 0) + enemy.speed * dt * 2.4;
          const wc = enemy.walkCycle;
          const strideSin = Math.sin(wc);
          if (enemy.leftLeg && enemy.rightLeg) {
            enemy.leftLeg.rotation.x = strideSin * 0.52;
            enemy.rightLeg.rotation.x = -strideSin * 0.52;
            enemy.leftLeg.position.y = 0.38 + Math.max(0, strideSin) * 0.14;
            enemy.rightLeg.position.y = 0.38 + Math.max(0, -strideSin) * 0.14;
          }
          if (enemy.leftArm && enemy.rightArm) {
            enemy.leftArm.rotation.x = -strideSin * 0.34;
            enemy.rightArm.rotation.x = strideSin * 0.34;
          }
          if (enemy.torsoGroup) {
            enemy.torsoGroup.rotation.z = strideSin * 0.06;
          }

          // Enter WINDUP when in range of the player and attack cooldown is ready
          if (enemy.attackCooldown <= 0 && distDot > 0.85) {
            enemy.state = 'WINDUP';
            enemy.stateTimer = 1.15;
            audio.playEnemyTelegraph();
          }
        } else if (enemy.state === 'WINDUP') {
          if (enemy.stunHaloGroup) enemy.stunHaloGroup.visible = false;
          enemy.teleMat.color.setHex(0xffd23f);
          enemy.teleMat.opacity = 0.55 + Math.sin(elapsed * 18.0) * 0.35;
          enemy.telegraphRing.scale.setScalar(1.0 + Math.sin(elapsed * 12.0) * 0.16);
          if (enemy.teleFillMat) {
            enemy.teleFillMat.color.setHex(0xff5e97);
            enemy.teleFillMat.opacity = 0.18 + Math.sin(elapsed * 18.0) * 0.10;
          }
          if (enemy.rightArm) {
            enemy.rightArm.rotation.x = THREE.MathUtils.lerp(enemy.rightArm.rotation.x, -1.65, Math.min(1.0, dt * 10.0));
          }
          if (enemy.leftArm) {
            enemy.leftArm.rotation.x = THREE.MathUtils.lerp(enemy.leftArm.rotation.x, -0.85, Math.min(1.0, dt * 10.0));
          }

          // Slow stalking forward during WINDUP
          const stalkStep = (enemy.speed * 0.45 * dt) / PLANET_RADIUS;
          _animAxis.crossVectors(enemy.normal, enemy.forward).normalize();
          if (_animAxis.lengthSq() > 0.0001) {
            _animQuat.setFromAxisAngle(_animAxis, stalkStep);
            enemy.normal.applyQuaternion(_animQuat).normalize();
            enemy.forward.applyQuaternion(_animQuat).normalize();
            orthogonalizeForward(enemy.normal, enemy.forward);
          }

          if (enemy.stateTimer <= 0) {
            enemy.state = 'CHARGE';
            enemy.stateTimer = 1.25;
          }
        } else if (enemy.state === 'CHARGE') {
          enemy.teleMat.color.setHex(0xff5e97);
          enemy.teleMat.opacity = 0.80;
          if (enemy.teleFillMat) enemy.teleFillMat.opacity = 0.26;
          if (enemy.rightArm) {
            enemy.rightArm.rotation.x = THREE.MathUtils.lerp(enemy.rightArm.rotation.x, 0.95, Math.min(1.0, dt * 16.0));
          }

          // Slightly faster than base speed when tracking/charging (4.2 * 1.25 = 5.25), still slower than plowers (8.8+)!
          const chargeStep = (enemy.speed * 1.25 * dt) / PLANET_RADIUS;
          _animAxis.crossVectors(enemy.normal, enemy.forward).normalize();
          if (_animAxis.lengthSq() > 0.0001) {
            _animQuat.setFromAxisAngle(_animAxis, chargeStep);
            enemy.normal.applyQuaternion(_animQuat).normalize();
            enemy.forward.applyQuaternion(_animQuat).normalize();
            orthogonalizeForward(enemy.normal, enemy.forward);
          }

          const hitCos = Math.cos(3.0 / PLANET_RADIUS);
          for (let r = 0; r < racersList.length; r++) {
            const racer = racersList[r];
            if (racer.knockbackState !== 'NONE' || (racer.invulnTimer || 0) > 0) continue;
            if (enemy.normal.dot(racer.normal) >= hitCos) {
              if (racer.dashAttackTimer > 0 || racer.abilityActiveTimer > 0) {
                damageEnemy(enemy, getMeasuredUniversalDamage(racer) * 2, racer, true);
                break;
              }
              racer.snowballRadius = Math.max(0.65, +(racer.snowballRadius * 0.50).toFixed(2));
              racer.hitsTaken = (racer.hitsTaken || 0) + 1;
              racer.knockbackState = 'TUMBLE';
              racer.knockbackTimer = 1.45;
              racer.invulnTimer = 2.6;
              racer.knockbackVel.copy(enemy.forward);
              if (racer.isPlayer) {
                cameraShakeIntensity = 0.44;
                spawnMangaPopup(
                  racer.normal.clone().multiplyScalar(PLANET_RADIUS + 2.1),
                  '⚠️ BÓNG TUYẾT -50%!',
                  'manga-pop--danger'
                );
              }
              enemy.state = 'PATROL';
              enemy.stateTimer = 1.9;
              enemy.attackCooldown = 2.0;
              break;
            }
          }

          if (enemy.stateTimer <= 0) {
            enemy.state = 'PATROL';
            enemy.stateTimer = 1.75;
            enemy.attackCooldown = 1.9;
          }
        } else if (enemy.state === 'STUNNED') {
          enemy.teleMat.color.setHex(0x4deeea);
          enemy.teleMat.opacity = 0.50;
          if (enemy.teleFillMat) {
            enemy.teleFillMat.color.setHex(0x4deeea);
            enemy.teleFillMat.opacity = 0.14;
          }
          if (enemy.stunHaloGroup) {
            enemy.stunHaloGroup.visible = true;
            enemy.stunHaloGroup.rotation.y += dt * 7.5;
          }
          enemy.visualGroup.rotation.y = Math.sin(elapsed * 14.0) * 0.18;
          if (enemy.stateTimer <= 0) {
            enemy.visualGroup.rotation.y = 0;
            if (enemy.stunHaloGroup) enemy.stunHaloGroup.visible = false;
            enemy.state = 'PATROL';
            enemy.stateTimer = 1.75;
            enemy.attackCooldown = 1.6;
          }
        }

        syncEntityTransformOnSphere(enemy.group, enemy.normal, enemy.forward, 0.0);
      }
    }

    const _screenProj = { visible: false, x: 0, y: 0 };

    let leaderboardOrderKey = '';
    let leaderboardCells = [];

    function updateHudAndLeaderboard(dt) {
      const player = racersList[activeRacerIdx];
      if (!player) return;

      // 1. Coin Count & Upgrade Cards
      if (coinCountEl) coinCountEl.textContent = String(coins);

      if (player.rigTier >= 6) {
        if (upgRigEl) {
          upgRigEl.classList.remove('affordable');
          upgRigEl.classList.add('maxed');
        }
        if (rigNameEl) rigNameEl.textContent = RIG_NAMES[6];
        if (rigLvlEl) rigLvlEl.textContent = 'TỐI ĐA';
        if (rigCostEl) rigCostEl.textContent = 'cấp 6';
        if (rigProgEl) rigProgEl.style.width = '100%';
      } else {
        const rigCost = RIG_UPGRADE_COSTS[player.rigTier];
        const canBuyRig = coins >= rigCost;
        if (upgRigEl) {
          upgRigEl.classList.toggle('affordable', canBuyRig);
          upgRigEl.classList.remove('maxed');
        }
        if (rigNameEl) rigNameEl.textContent = RIG_NAMES[player.rigTier];
        if (rigLvlEl) rigLvlEl.textContent = `cấp ${player.rigTier}`;
        if (rigCostEl) rigCostEl.textContent = String(rigCost);
        if (rigProgEl) rigProgEl.style.width = `${Math.min(100, Math.round((coins / rigCost) * 100))}%`;
      }

      if (player.speedTier >= 6) {
        if (upgSpeedEl) {
          upgSpeedEl.classList.remove('affordable');
          upgSpeedEl.classList.add('maxed');
        }
        if (speedLvlEl) speedLvlEl.textContent = 'TỐI ĐA';
        if (speedCostEl) speedCostEl.textContent = 'cấp 6';
        if (speedProgEl) speedProgEl.style.width = '100%';
      } else {
        const spdCost = SPEED_UPGRADE_COSTS[player.speedTier];
        const canBuySpd = coins >= spdCost;
        if (upgSpeedEl) {
          upgSpeedEl.classList.toggle('affordable', canBuySpd);
          upgSpeedEl.classList.remove('maxed');
        }
        if (speedLvlEl) speedLvlEl.textContent = `cấp ${player.speedTier}`;
        if (speedCostEl) speedCostEl.textContent = String(spdCost);
        if (speedProgEl) speedProgEl.style.width = `${Math.min(100, Math.round((coins / spdCost) * 100))}%`;
      }

      // 2. Action Buttons & Measured Damage
      const uniDmg = getMeasuredUniversalDamage(player);
      const specDmg = getMeasuredSpecialDamage(player);
      const mult = getSnowballDamageMultiplier(player);

      let anyBossInWindup = false;
      for (let i = 0; i < enemiesList.length; i++) {
        if (enemiesList[i].alive && enemiesList[i].state === 'WINDUP') {
          anyBossInWindup = true;
          break;
        }
      }

      if (dashAttackBtnEl) {
        dashAttackBtnEl.classList.toggle('on-cooldown', player.dashCooldown > 0.05);
        dashAttackBtnEl.classList.toggle('counter-ready', anyBossInWindup && player.dashCooldown <= 0.05);
      }
      if (dashSnowballSizeEl) {
        dashSnowballSizeEl.textContent = anyBossInWindup
          ? `⚡ PHẢN ĐÒN ${Math.round(uniDmg * 1.85)}`
          : `${uniDmg} (x${mult.toFixed(1)})`;
      }

      if (abilityBtnEl) {
        abilityBtnEl.classList.toggle('on-cooldown', player.abilityCooldown > 0.05 && player.abilityActiveTimer <= 0);
        abilityBtnEl.classList.toggle('is-active', player.abilityActiveTimer > 0);
      }
      if (abilityStatusTagEl) {
        if (player.abilityActiveTimer > 0) {
          abilityStatusTagEl.textContent = `ĐANG BẬT ${player.abilityActiveTimer.toFixed(1)}s`;
        } else if (player.abilityCooldown > 0.05) {
          abilityStatusTagEl.textContent = `${player.abilityCooldown.toFixed(1)}s`;
        } else {
          abilityStatusTagEl.textContent = `${specDmg}`;
        }
      }

      // 3. Planet Snow Progress (90% Required + All Bosses Defeated to Unlock Next Stage!)
      const snowPct = getSnowClearedPct();
      const stageReady = isStageClearReady();
      if (progressTextEl) {
        // Màn hẹp (điện thoại dọc): chữ ngắn để vẫn thấy đủ "x% / 90%" cạnh đồng hồ và "Trùm".
        const snowWord = window.innerWidth <= 420 ? 'Tuyết' : 'Tuyết đã dọn';
        progressTextEl.textContent = snowPct < REQUIRED_SNOW_CLEAR_PCT
          ? `${snowWord} ${snowPct}% / ${REQUIRED_SNOW_CLEAR_PCT}%`
          : `${snowWord} ${snowPct}% / 100%`;
      }
      if (progressFillEl) progressFillEl.style.width = `${Math.min(100, Math.round((snowPct / REQUIRED_SNOW_CLEAR_PCT) * 100))}%`;
      if (bossBadgeEl) bossBadgeEl.textContent = `Trùm: ${stageBossKilled}/${stageBossTotal}`;

      const nextStageBtnDom = document.getElementById('next-stage-top-btn');
      const nextStageTopLabelDom = document.getElementById('next-stage-top-label');
      const summaryNextBtnDom = document.getElementById('summary-next-stage-btn');
      if (nextStageBtnDom) {
        nextStageBtnDom.classList.toggle('locked-stage', !stageReady);
        nextStageBtnDom.classList.toggle('is-active', stageReady);
        nextStageBtnDom.title = stageReady
          ? 'Qua màn! Sang màn tiếp [N]'
          : `Cần dọn 90% tuyết (${snowPct}%) và hạ hết trùm (${stageBossKilled}/${stageBossTotal})`;
      }
      if (nextStageTopLabelDom) {
        nextStageTopLabelDom.textContent = stageReady ? '✦ Màn tiếp →' : '🔒 Màn tiếp';
      }
      if (summaryNextBtnDom) {
        summaryNextBtnDom.classList.toggle('locked-stage', !stageReady);
        summaryNextBtnDom.classList.toggle('is-active', stageReady);
        summaryNextBtnDom.textContent = stageReady
          ? '✦ Sang màn tiếp [N] →'
          : `🔒 Màn tiếp (${snowPct}%/90% tuyết)`;
      }

      if (stageReady && !stageClearedToastShown && matchState === 'PLAYING') {
        stageClearedToastShown = true;
        audio.playRescueChord();
        if (celebrationBannerEl) celebrationBannerEl.classList.add('visible');
      } else if (!stageReady && celebrationBannerEl) {
        celebrationBannerEl.classList.remove('visible');
      }

      // Closest Alive Boss for Top-Center Locked HUD
      let closestBoss = null;
      let bestDot = -2;
      for (let i = 0; i < enemiesList.length; i++) {
        const e = enemiesList[i];
        if (!e.alive) continue;
        const d = e.normal.dot(player.normal);
        if (d > bestDot) {
          bestDot = d;
          closestBoss = e;
        }
      }

      if (lockedEnemyHudEl) {
        if (closestBoss && matchState === 'PLAYING') {
          lockedEnemyHudEl.classList.add('engaged');
          if (lockedEnemyNameEl) lockedEnemyNameEl.textContent = `${closestBoss.icon} ${closestBoss.name}`;
          if (lockedEnemyStateEl) {
            lockedEnemyStateEl.className = `locked-enemy-state-badge state-${closestBoss.state.toLowerCase()}`;
            lockedEnemyStateEl.textContent = closestBoss.state === 'WINDUP'
              ? '⚠️ Sắp đánh: ném để phản đòn!'
              : (closestBoss.state === 'STUNNED' ? '💫 Choáng!' : `${closestBoss.hp}/${closestBoss.maxHp} máu`);
          }
          if (lockedEnemyHpFillEl) {
            lockedEnemyHpFillEl.style.width = `${Math.max(0, (closestBoss.hp / closestBoss.maxHp) * 100)}%`;
          }
        } else {
          lockedEnemyHudEl.classList.remove('engaged');
        }
      }

      // 4. Live Leaderboard Sorted by Points (Icon-only racer representation)
      if (racerRowsContainerEl) {
        const sorted = racersList.slice().sort((a, b) => (b.score - a.score) || (b.snowballRadius - a.snowballRadius));
        // Dựng lại hàng chỉ khi thứ hạng hoặc người chơi đổi; điểm và cỡ bóng đổi thì chỉ thay chữ của hàng đó.
        const orderKey = sorted.map((r) => `${r.id}|${r.isPlayer ? 1 : 0}|${r.isRemotePlayer ? r.remoteName || '' : '-'}`).join('\n');
        if (orderKey !== leaderboardOrderKey) {
          leaderboardOrderKey = orderKey;
          racerRowsContainerEl.innerHTML = sorted.map((r, rankIdx) => {
            const isLeader = rankIdx === 0;
            const isHumanOnline = r.isPlayer || r.isRemotePlayer;
            const titleLabel = r.isRemotePlayer ? `${r.remoteName} (${r.name})` : (r.isPlayer ? `${r.name} (Bạn)` : `${r.name} (máy lái)`);
            const safeTitle = escapeHtml(titleLabel);
            const safeId = escapeHtml(r.id);
            const safeIcon = escapeHtml(r.icon);
            const safeScore = Number(r.score) || 0;
            return `
              <div class="racer-row ${r.isPlayer ? 'active-player' : ''} ${isLeader ? 'is-leader' : ''}" data-racer-id="${safeId}" title="${safeTitle}">
                <div class="racer-left">
                  <span class="racer-rank">#${rankIdx + 1}</span>
                  <div class="racer-identity">
                    <div class="racer-name-line">
                      <span style="font-size: 16px; line-height: 1;">${safeIcon}</span>
                      ${isHumanOnline ? '<span class="racer-online-dot" title="Người chơi"></span>' : ''}
                      <span class="racer-who ${isHumanOnline ? '' : 'is-bot'}">${r.isPlayer ? 'Bạn' : r.isRemotePlayer ? escapeHtml(r.remoteName || 'Bạn') : 'máy'}</span>
                      ${isLeader ? '<span class="leader-crown-badge">👑</span>' : ''}
                    </div>
                  </div>
                </div>
                <div class="racer-metrics">
                  <span class="racer-pts-badge">${safeScore} đ</span>
                  <span class="racer-snowball-pill">⚪ ${r.snowballRadius.toFixed(1)}m</span>
                </div>
              </div>
            `;
          }).join('');
          leaderboardCells = Array.from(racerRowsContainerEl.querySelectorAll('.racer-row'), (row) => ({
            pts: row.querySelector('.racer-pts-badge'),
            ball: row.querySelector('.racer-snowball-pill'),
          }));
        } else {
          sorted.forEach((r, rankIdx) => {
            const cell = leaderboardCells[rankIdx];
            const pts = `${Number(r.score) || 0} đ`;
            const ball = `⚪ ${r.snowballRadius.toFixed(1)}m`;
            if (cell.pts.textContent !== pts) cell.pts.textContent = pts;
            if (cell.ball.textContent !== ball) cell.ball.textContent = ball;
          });
        }
      }

      // Project Floating Callsign Tags for Connected Friends
      for (let i = 0; i < racersList.length; i++) {
        const r = racersList[i];
        if (!r.friendTagEl) continue;
        // Game9K: phi công máy cũng có nhãn "máy" trên đầu, để không ai tưởng là người thật.
        if (r.isPlayer || matchState !== 'PLAYING') {
          r.friendTagEl.style.opacity = '0';
          continue;
        }
        const tagWorldPos = r.normal.clone().multiplyScalar(PLANET_RADIUS + 2.65);
        projectWorldToScreen(tagWorldPos, _screenProj);
        if (_screenProj.visible) {
          r.friendTagEl.style.opacity = '1';
          r.friendTagEl.style.transform = `translate3d(${_screenProj.x}px, ${_screenProj.y}px, 0) translate(-50%, -100%)`;
          r.friendTagEl.classList.toggle('is-bot', !r.isRemotePlayer);
          r.friendTagEl.textContent = r.isRemotePlayer ? `${r.icon} ${r.remoteName || ''} · ⚪${r.snowballRadius.toFixed(1)}m` : `${r.icon} máy`;
        } else {
          r.friendTagEl.style.opacity = '0';
        }
      }

      // 5. Infinite Stats & 8 Achievements Card
      if (infiniteLoopBadgeEl) infiniteLoopBadgeEl.textContent = `Vòng ${loopCount} · Màn ${stageIndex}`;
      if (biggestBallRecordEl) {
        biggestBallRecordEl.textContent = `Bóng: ⚪ ${player.snowballRadius.toFixed(1)}m (to nhất ${player.peakSnowballRadius.toFixed(1)}m)`;
      }
      if (enemyThreatLabelEl) enemyThreatLabelEl.textContent = `Trùm của màn: ${stageBossKilled} / ${stageBossTotal}`;
      if (penaltyRuleLabelEl) penaltyRuleLabelEl.textContent = `Bị trùm đánh: bóng -50% · ${player.hitsTaken || 0} lần`;
      if (playerMeasuredAtkValEl) {
        playerMeasuredAtkValEl.textContent = `Ném ${uniDmg} · Chiêu ${specDmg} (x${mult.toFixed(1)})`;
      }

      const checkAch = (id, cond) => {
        if (cond && !achievementsUnlocked[id]) {
          achievementsUnlocked[id] = true;
          const el = document.getElementById(id);
          if (el) el.classList.add('unlocked');
        }
      };
      checkAch('ach-ball-3', player.peakSnowballRadius >= 3.0);
      checkAch('ach-ball-6', player.peakSnowballRadius >= 6.0);
      checkAch('ach-ball-10', player.peakSnowballRadius >= 10.0);
      checkAch('ach-ball-15', player.peakSnowballRadius >= 15.0);
      checkAch('ach-loop-2', loopCount >= 2);
      checkAch('ach-boss-5', (player.bossKills || 0) >= 5);
      checkAch('ach-stage-1', stageClearedToastShown || stageIndex > 1 || loopCount > 1);
      checkAch('ach-rig-6', player.rigTier >= 6);

      // 6. Project 3D Floating Boss HUD & Manga Popups to 2D Screen Coordinates
      for (let i = 0; i < enemiesList.length; i++) {
        const e = enemiesList[i];
        if (!e.floatHudEl || !e.alive || matchState !== 'PLAYING') {
          if (e.floatHudEl) e.floatHudEl.style.opacity = '0';
          continue;
        }
        const bossTopOffset = 2.25 * (e.scale || 2.85);
        const eWorldPos = e.normal.clone().multiplyScalar(PLANET_RADIUS + bossTopOffset);
        projectWorldToScreen(eWorldPos, _screenProj);
        if (_screenProj.visible) {
          e.floatHudEl.style.opacity = '1';
          e.floatHudEl.style.transform = `translate3d(${_screenProj.x}px, ${_screenProj.y}px, 0) translate(-50%, -100%)`;
          e.floatHudEl.classList.toggle('windup', e.state === 'WINDUP');
          e.floatHudEl.classList.toggle('state-windup', e.state === 'WINDUP');
          e.floatHudEl.classList.toggle('stunned', e.state === 'STUNNED');
          e.floatHudEl.classList.toggle('state-stunned', e.state === 'STUNNED');
          if (e.hpTextEl) e.hpTextEl.textContent = `${e.hp} / ${e.maxHp} máu`;
          if (e.hpFillEl) e.hpFillEl.style.width = `${Math.max(0, (e.hp / e.maxHp) * 100)}%`;
          if (e.hpGhostEl) e.hpGhostEl.style.width = `${Math.max(0, (e.ghostHp / e.maxHp) * 100)}%`;
          if (e.telegraphEl) {
            e.telegraphEl.textContent = e.state === 'STUNNED'
              ? '💫 TRÙM CHOÁNG: NÉM NGAY!'
              : '⚠️ TRÙM VUNG TAY — NÉM NGAY ĐỂ PHẢN ĐÒN!';
          }
        } else {
          e.floatHudEl.style.opacity = '0';
        }
      }

      for (let i = 0; i < MANGA_POP_POOL_SIZE; i++) {
        const pop = mangaPopPool[i];
        if (pop.timer <= 0) continue;
        pop.timer -= dt;
        projectWorldToScreen(pop.worldPos, _screenProj);
        if (_screenProj.visible) {
          pop.el.style.left = `${_screenProj.x}px`;
          pop.el.style.top = `${_screenProj.y}px`;
        }
      }
    }

    function openRunSummaryModal() {
      endRound('player');
    }

    function openStartScreenOverlay() {
      if (g9kRound.active) return;
      audio.init();
      if (runSummaryModalEl) runSummaryModalEl.classList.remove('visible');
      const mobileHudSheetDom = document.getElementById('mobile-hud-sheet-backdrop');
      if (mobileHudSheetDom) mobileHudSheetDom.classList.remove('open');
      if (charSelectOverlayEl) charSelectOverlayEl.classList.remove('hidden');
      document.body.classList.add('hud-hidden');
      matchState = 'SELECT';
    }

    // Spherical Camera Controller:
    // Parallel-Transported 3/4 Overhead Spherical Follow Camera so [W]=Up, [S]=Turn Around & Down, [A]=Left, [D]=Right
    const _camDesiredPos = new THREE.Vector3(0, 22, 34);
    const _camDesiredLook = new THREE.Vector3(0, 18, 0);
    const _camCurrentLook = new THREE.Vector3(0, 18, 0);
    const _camUpVec = new THREE.Vector3(0, 1, 0);
    const _pilotTorsoPos = new THREE.Vector3();
    const _sbWorldPos = new THREE.Vector3();
    const _rayVec = new THREE.Vector3();
    const _toSbVec = new THREE.Vector3();
    const _closestPt = new THREE.Vector3();

    /**
     * Driving camera presets (docs/brand/chip-fox/snow-plow-camera.md). All keep the
     * screen-relative controls: up on the stick drives up the screen.
     * - near (default): about 45 degrees, half the old height, so the vehicles read
     *   as vehicles (tracks, curved blade, cab ears) and the snow ahead stays in view.
     * - high: the old near top-down view (whole hemisphere, tiny vehicles).
     * - chase: low and behind, the frame slowly turns to follow the heading. Only for
     *   comparison: a 180-degree turn spins the whole planet on screen.
     * Pick one for play-testing with ?cam=near|high|chase.
     */
    const CAMERA_PRESETS = {
      high:  { height: 17.8, heightPerBall: 3.6, back: 9.2,  backPerBall: 0.85, lookUp: 1.05, lookAhead: 1.35, follow: 0 },
      near:  { height: 10.6, heightPerBall: 3.0, back: 6.4,  backPerBall: 0.9,  lookUp: 1.0,  lookAhead: 1.6,  follow: 0 },
      chase: { height: 6.2,  heightPerBall: 2.4, back: 9.6,  backPerBall: 1.2,  lookUp: 1.1,  lookAhead: 3.4,  follow: 1.6 }
    };
    const cameraPresetName = (() => {
      const m = /[?&]cam=(near|high|chase)\b/.exec(location.search);
      return m ? m[1] : 'near';
    })();
    const cameraPreset = CAMERA_PRESETS[cameraPresetName];
    document.documentElement.dataset.cam = cameraPresetName;

    function updateCamera(dt, elapsed) {
      const player = racersList[activeRacerIdx];
      if (!player) return;

      const pNormal = player.normal;
      const pForward = player.forward;
      _animRight.crossVectors(pNormal, pForward).normalize();
      const playerSurfacePos = pNormal.clone().multiplyScalar(PLANET_RADIUS);

      // Parallel-Transported 3/4 Overhead Spherical Follow Camera:
      // Views from a stable elevated South-Tangent angle (-_camTangentUp) so W/A/S/D directions
      // never flip or spin, and pressing [S] cleanly turns the pilot around to drive Down on screen!
      if (cameraPreset.follow > 0 && matchState === 'PLAYING' && (player.speed || 0) > 0.6) {
        // chase preset: swing the screen frame toward the heading (never for a turn-around)
        if (pForward.dot(_camTangentUp) > -0.35) {
          _camTangentUp.lerp(pForward, Math.min(1.0, dt * cameraPreset.follow));
        }
      }
      syncCameraTangentBasis(pNormal);

      const vScale = player.visualSbScale || 0.85;
      const heightDist = cameraPreset.height + vScale * cameraPreset.heightPerBall;
      const southDist  = cameraPreset.back + vScale * cameraPreset.backPerBall;

      if (matchState === 'SELECT') {
        // Close-up 3D Character Showcase in the open center of the transparent menu
        _camDesiredPos.copy(playerSurfacePos)
          .addScaledVector(pNormal, 4.6)
          .addScaledVector(_camTangentUp, -6.8);
        _camDesiredLook.copy(playerSurfacePos)
          .addScaledVector(pNormal, 0.98);
      } else {
        // If the pilot is driving Up (+_camTangentUp), their towed snowball sits on the -_camTangentUp side;
        // add a smooth lateral shoulder offset so the pilot remains 100% visible beside the ball!
        const upAlignment = Math.max(0, pForward.dot(_camTangentUp));
        const sideOffset  = upAlignment * (1.85 + vScale * 0.78);

        _camDesiredPos.copy(playerSurfacePos)
          .addScaledVector(pNormal, heightDist)
          .addScaledVector(_camTangentUp, -southDist)
          .addScaledVector(_camTangentRight, sideOffset);

        _camDesiredLook.copy(playerSurfacePos)
          .addScaledVector(pNormal, cameraPreset.lookUp)
          .addScaledVector(pForward, cameraPreset.lookAhead);

        // Ray-Sphere Anti-Occlusion Guard between Camera and Pilot Torso
        if (player.snowballAnchor) {
          player.snowballAnchor.getWorldPosition(_sbWorldPos);
          _pilotTorsoPos.copy(playerSurfacePos).addScaledVector(pNormal, 1.15);
          _rayVec.subVectors(_camDesiredPos, _pilotTorsoPos);
          const rayLenSq = _rayVec.lengthSq();
          if (rayLenSq > 0.001) {
            _toSbVec.subVectors(_sbWorldPos, _pilotTorsoPos);
            const t = THREE.MathUtils.clamp(_toSbVec.dot(_rayVec) / rayLenSq, 0.0, 1.0);
            _closestPt.copy(_pilotTorsoPos).addScaledVector(_rayVec, t);
            const distToSbCenter = _closestPt.distanceTo(_sbWorldPos);
            const minSafeRadius = vScale * 1.45 + 1.25;
            if (distToSbCenter < minSafeRadius) {
              const pushOut = (minSafeRadius - distToSbCenter) + 0.45;
              _camDesiredPos.addScaledVector(pNormal, pushOut * 1.35)
                .addScaledVector(_camTangentRight, pushOut * 0.65);
            }
          }
        }
      }

      _camUpVec.lerp(_camTangentUp, Math.min(1.0, dt * 6.0)).normalize();

      if (cameraShakeIntensity > 0.005) {
        _camDesiredPos.x += (Math.random() - 0.5) * cameraShakeIntensity;
        _camDesiredPos.y += (Math.random() - 0.5) * cameraShakeIntensity;
        _camDesiredPos.z += (Math.random() - 0.5) * cameraShakeIntensity;
        cameraShakeIntensity = Math.max(0, cameraShakeIntensity - dt * 1.8);
      }

      camera.position.lerp(_camDesiredPos, Math.min(1.0, dt * 7.2));
      if (matchState === 'SELECT' && camera.position.length() < PLANET_RADIUS + 4.4) {
        camera.position.setLength(PLANET_RADIUS + 4.4);
      }
      _camCurrentLook.lerp(_camDesiredLook, Math.min(1.0, dt * 8.5));
      camera.up.copy(_camUpVec);
      camera.lookAt(_camCurrentLook);
      camera.updateMatrixWorld();
    }

    // UI Event Listeners & Keyboard Shortcuts
    document.querySelectorAll('.pilot-select-card').forEach((card) => {
      card.addEventListener('click', () => {
        audio.init();
        const pIdx = parseInt(card.getAttribute('data-pilot') || '0', 10);
        selectPilot(pIdx);
      });
    });

    if (startMissionBtnEl) {
      startMissionBtnEl.addEventListener('click', () => {
        // Chưa dựng xong cảnh thì cuối file này sẽ vào lượt (aria-busy, đặt trong snow-plow.html).
        if (window.snowPlowReady) startMatchCountdown();
      });
    }

    document.querySelectorAll('.planet-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        audio.init();
        const pIdx = parseInt(chip.getAttribute('data-planet') || '0', 10);
        switchPlanetTheme(pIdx);
        coopSend('stage:change', { st: stageIndex, lp: loopCount, th: pIdx, reset: 0 });
      });
    });

    if (racerRowsContainerEl) {
      racerRowsContainerEl.addEventListener('click', (e) => {
        const row = e.target.closest('.racer-row');
        if (row) {
          const id = parseInt(row.getAttribute('data-racer-id') || '0', 10);
          selectPilot(id);
        }
      });
    }

    const standingsToggleBtnEl = document.getElementById('standings-toggle-btn');
    const standingsChevronEl = document.getElementById('standings-chevron');
    const mpLeaderboardEl = document.getElementById('mp-leaderboard');
    if (standingsToggleBtnEl && mpLeaderboardEl) {
      standingsToggleBtnEl.addEventListener('click', () => {
        const isCollapsed = mpLeaderboardEl.classList.toggle('collapsed');
        if (standingsChevronEl) standingsChevronEl.textContent = isCollapsed ? '▸' : '▾';
      });
    }

    if (upgRigEl) upgRigEl.addEventListener('click', () => upgradePlayerRig());
    if (upgSpeedEl) upgSpeedEl.addEventListener('click', () => upgradePlayerSpeed());
    if (dashAttackBtnEl) dashAttackBtnEl.addEventListener('click', () => triggerUniversalSmash(racersList[activeRacerIdx]));
    if (abilityBtnEl) abilityBtnEl.addEventListener('click', () => triggerPilotSpecial(racersList[activeRacerIdx]));
    if (bannerLaunchBtnEl) bannerLaunchBtnEl.addEventListener('click', () => advanceToNextStage());
    const bannerFinishBtnEl = document.getElementById('banner-finish-btn');
    if (bannerFinishBtnEl) bannerFinishBtnEl.addEventListener('click', () => openRunSummaryModal());

    const soundToggleBtn = document.getElementById('sound-toggle');
    const soundToggleLabel = document.getElementById('sound-toggle-label');
    if (soundToggleBtn) {
      soundToggleBtn.addEventListener('click', () => {
        const on = audio.toggleMute();
        if (soundToggleLabel) soundToggleLabel.textContent = on ? '♪ Nhạc' : '✕ Tắt tiếng';
      });
    }

    const pilotsModalBtn = document.getElementById('pilots-modal-btn');
    if (pilotsModalBtn) {
      pilotsModalBtn.addEventListener('click', () => {
        openStartScreenOverlay();
      });
    }

    const toggleStatsBtn = document.getElementById('toggle-stats-btn');
    if (toggleStatsBtn && infiniteCardEl) {
      toggleStatsBtn.addEventListener('click', () => {
        const vis = infiniteCardEl.classList.toggle('visible');
        toggleStatsBtn.classList.toggle('is-active', vis);
      });
    }

    const nextStageTopBtn = document.getElementById('next-stage-top-btn');
    if (nextStageTopBtn) {
      nextStageTopBtn.addEventListener('click', () => {
        const mobileHudSheetDom = document.getElementById('mobile-hud-sheet-backdrop');
        if (mobileHudSheetDom) mobileHudSheetDom.classList.remove('open');
        advanceToNextStage();
      });
    }

    const finishRunBtn = document.getElementById('finish-run-btn');
    if (finishRunBtn) {
      finishRunBtn.addEventListener('click', () => {
        const mobileHudSheetDom = document.getElementById('mobile-hud-sheet-backdrop');
        if (mobileHudSheetDom) mobileHudSheetDom.classList.remove('open');
        openRunSummaryModal();
      });
    }

    const hideUiBtn = document.getElementById('hide-ui-btn');
    const showUiPill = document.getElementById('show-ui-pill');
    if (hideUiBtn) {
      hideUiBtn.addEventListener('click', () => {
        const mobileHudSheetDom = document.getElementById('mobile-hud-sheet-backdrop');
        if (mobileHudSheetDom) mobileHudSheetDom.classList.remove('open');
        document.body.classList.add('ui-hidden');
      });
    }
    if (showUiPill) {
      showUiPill.addEventListener('click', () => document.body.classList.remove('ui-hidden'));
    }

    const summaryRestartBtn = document.getElementById('summary-restart-btn');
    const summaryLobbyBtn = document.getElementById('summary-lobby-btn');
    if (summaryRestartBtn) summaryRestartBtn.addEventListener('click', () => startMatchCountdown());
    if (summaryLobbyBtn) summaryLobbyBtn.addEventListener('click', () => openStartScreenOverlay());

    // Cầm điện thoại: cần điều khiển ở ngón cái trái, nút Ném và Chiêu ra khỏi thanh dưới để nằm ở
    // ngón cái phải (CSS .touch-thumb-actions). Thanh dưới có transform nên phải đưa nút ra body thì
    // position: fixed mới tính theo màn hình.
    const combatBarEl = document.getElementById('combat-action-bar');
    if (combatBarEl && window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
      combatBarEl.classList.add('touch-thumb-actions', 'gameplay-hud-zone');
      document.body.appendChild(combatBarEl);
    }

    // Touch / Drag Thumbstick Events
    const joystickZoneEl = document.getElementById('joystick-zone');
    const joystickKnobEl = document.getElementById('joystick-knob');
    if (joystickZoneEl && joystickKnobEl) {
      const updateStick = (clientX, clientY) => {
        const rect = joystickZoneEl.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        const maxR = rect.width * 0.42;
        let dx = clientX - cx;
        let dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxR) {
          dx = (dx / dist) * maxR;
          dy = (dy / dist) * maxR;
        }
        joystickInput.x = dx / maxR;
        joystickInput.y = dy / maxR;
        joystickKnobEl.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      };

      const resetStick = () => {
        joystickInput.active = false;
        joystickInput.x = 0;
        joystickInput.y = 0;
        joystickKnobEl.style.transform = 'translate(-50%, -50%)';
      };

      joystickZoneEl.addEventListener('pointerdown', (e) => {
        audio.init();
        joystickInput.active = true;
        joystickZoneEl.setPointerCapture(e.pointerId);
        updateStick(e.clientX, e.clientY);
      });
      joystickZoneEl.addEventListener('pointermove', (e) => {
        if (!joystickInput.active) return;
        updateStick(e.clientX, e.clientY);
      });
      joystickZoneEl.addEventListener('pointerup', resetStick);
      joystickZoneEl.addEventListener('pointercancel', resetStick);
    }

    // Left-Click on 3D Canvas triggers Universal Smash during gameplay
    renderer.domElement.addEventListener('pointerdown', () => {
      audio.init();
      if (matchState === 'PLAYING') {
        triggerUniversalSmash(racersList[activeRacerIdx]);
      }
    });

    window.addEventListener('keydown', (e) => {
      if (coopPanelOpen()) {
        // Bảng "Chơi cùng bạn" đang mở: phím không lái xe; Esc đóng bảng.
        if (e.key === 'Escape') coopShowPanel(false);
        return;
      }
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      audio.init();
      const code = e.code;
      const key = (e.key || '').toLowerCase();

      if (code === 'KeyW' || code === 'ArrowUp' || key === 'w' || key === 'arrowup') {
        if (matchState === 'PLAYING') e.preventDefault();
        keysDown.up = true;
        keysDown.lastVert = 1;
      }
      if (code === 'KeyS' || code === 'ArrowDown' || key === 's' || key === 'arrowdown') {
        if (matchState === 'PLAYING') e.preventDefault();
        keysDown.down = true;
        keysDown.lastVert = -1;
      }
      if (code === 'KeyA' || code === 'ArrowLeft' || key === 'a' || key === 'arrowleft') {
        if (matchState === 'SELECT') {
          e.preventDefault();
          selectPilot(activeRacerIdx - 1);
          return;
        }
        if (matchState === 'PLAYING') e.preventDefault();
        keysDown.left = true;
        keysDown.lastHoriz = -1;
      }
      if (code === 'KeyD' || code === 'ArrowRight' || key === 'd' || key === 'arrowright') {
        if (matchState === 'SELECT') {
          e.preventDefault();
          selectPilot(activeRacerIdx + 1);
          return;
        }
        if (matchState === 'PLAYING') e.preventDefault();
        keysDown.right = true;
        keysDown.lastHoriz = 1;
      }

      if (code === 'Enter' && (matchState === 'SELECT' || matchState === 'ENDED')) {
        e.preventDefault();
        startMatchCountdown();
      } else if (code === 'Space') {
        e.preventDefault();
        if (matchState === 'SELECT') startMatchCountdown();
        else triggerUniversalSmash(racersList[activeRacerIdx]);
      } else if (code === 'KeyE') {
        triggerPilotSpecial(racersList[activeRacerIdx]);
      } else if (code === 'Digit1') {
        upgradePlayerRig();
      } else if (code === 'Digit2') {
        upgradePlayerSpeed();
      } else if (code === 'F1') {
        e.preventDefault();
        selectPilot(0);
      } else if (code === 'F2') {
        e.preventDefault();
        selectPilot(1);
      } else if (code === 'F3') {
        e.preventDefault();
        selectPilot(2);
      } else if (code === 'F4') {
        e.preventDefault();
        selectPilot(3);
      } else if (code === 'KeyM') {
        const on = audio.toggleMute();
        if (soundToggleLabel) soundToggleLabel.textContent = on ? '♪ Nhạc' : '✕ Tắt tiếng';
      } else if (code === 'KeyC') {
        if (matchState === 'SELECT') startMatchCountdown();
        else if (matchState === 'ENDED') openStartScreenOverlay();
      } else if (code === 'KeyI') {
        if (infiniteCardEl && toggleStatsBtn) {
          const vis = infiniteCardEl.classList.toggle('visible');
          toggleStatsBtn.classList.toggle('is-active', vis);
        }
      } else if (code === 'KeyN') {
        if (matchState === 'PLAYING') advanceToNextStage();
      } else if (code === 'KeyQ') {
        if (matchState === 'PLAYING') openRunSummaryModal();
      } else if (code === 'KeyR') {
        if (matchState === 'ENDED') startMatchCountdown();
      } else if (code === 'KeyH') {
        document.body.classList.toggle('ui-hidden');
      } else if (code === 'Escape') {
        const mobileHudSheetDom = document.getElementById('mobile-hud-sheet-backdrop');
        if (mobileHudSheetDom && mobileHudSheetDom.classList.contains('open')) {
          mobileHudSheetDom.classList.remove('open');
          return;
        }
        const mobileSheetBackdropDom = document.getElementById('mobile-start-sheet-backdrop');
        if (mobileSheetBackdropDom && mobileSheetBackdropDom.classList.contains('open')) {
          mobileSheetBackdropDom.classList.remove('open');
          return;
        }
        if (matchState === 'SELECT') startMatchCountdown();
      }
    });

    window.addEventListener('keyup', (e) => {
      const code = e.code;
      const key = (e.key || '').toLowerCase();
      if (code === 'KeyW' || code === 'ArrowUp' || key === 'w' || key === 'arrowup') {
        keysDown.up = false;
        if (keysDown.down) keysDown.lastVert = -1;
      }
      if (code === 'KeyS' || code === 'ArrowDown' || key === 's' || key === 'arrowdown') {
        keysDown.down = false;
        if (keysDown.up) keysDown.lastVert = 1;
      }
      if (code === 'KeyA' || code === 'ArrowLeft' || key === 'a' || key === 'arrowleft') {
        keysDown.left = false;
        if (keysDown.right) keysDown.lastHoriz = 1;
      }
      if (code === 'KeyD' || code === 'ArrowRight' || key === 'd' || key === 'arrowright') {
        keysDown.right = false;
        if (keysDown.left) keysDown.lastHoriz = -1;
      }
    });

    window.addEventListener('blur', () => {
      keysDown.up = false;
      keysDown.down = false;
      keysDown.left = false;
      keysDown.right = false;
    });

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
    /********************************************************************
     * DOMAIN 11 (Game9K): CHƠI CÙNG BẠN, tối đa 4 người một phòng.
     * Bản gốc đi qua máy chủ riêng (server.ts); Game9K chạy trên
     * Vercel nên phòng đi qua Supabase Realtime (snow-plow-net.js, chỉ tải khi
     * vào phòng). Tên tin giữ như bản gốc: room:join/room:init, player:update,
     * player:action, snow:carve, boss:damage, world:sync (chỉ chủ phòng),
     * stage:change; player:select_pilot là cập nhật presence.
     * Chủ phòng = người vào sớm nhất còn ở lại; chủ phòng điều khiển trùm và
     * các phi công máy, như bản gốc. Mỗi người vẫn chơi lượt 3 phút của mình và
     * báo điểm riêng qua G9K. Mất mạng: tự về chơi một mình, lượt không mất.
     * docs/nghiep-vu/18-game-xe-ui-tuyet.md mục 8.
     ********************************************************************/
    var mpState = {
      connected: false,
      isHost: true,
      clientId: null,
      hostId: null,
      roomCode: '',
      room: null,
      players: [], // [{ id, name, pilotIdx }], gồm cả mình
      pendingSnowSpots: [],
      pendingActions: [],
      pendingHits: [],
      carvedLog: [],
      lastTick: 0,
      lastKey: '',
      lastWorld: 0,
      lastWorldSent: { b: {}, ai: {} },
      askedInit: false,
      busyUntil: 0,
      pilotTimer: 0,
    };
    // Nhịp mạng (mục 13.4 của tài liệu: hạn mức Supabase Realtime).
    const COOP_TICK_MS = 250;
    const COOP_IDLE_MS = 2000;
    const COOP_WORLD_MS = 1000;
    const COOP_TICK_SPOTS = 40;
    const COOP_INIT_SPOTS = 900;
    const COOP_PLAY_PATH = '/play/g9k-snow-plow';
    // Chỉ cho test đo lưu lượng (tests/coop): ?net=local&draw=0 bỏ bước vẽ, mọi logic game vẫn chạy.
    // Không có tác dụng với Supabase thật.
    const COOP_BUSY_TEXT = 'Phòng chơi chung đang đông, bạn chơi tiếp một mình nhé';
    // Công tắc trong public/g/realtime-config.js (tải trước game): false = ẩn mọi nút "Chơi cùng bạn".
    const COOP_ENABLED = !window.G9K_REALTIME || window.G9K_REALTIME.coopEnabled !== false;
    const COOP_NAME_KEY = 'g9k-snowplow-name';
    const coopEls = {
      panel: document.getElementById('coop-panel'),
      status: document.getElementById('coop-status'),
      code: document.getElementById('coop-code'),
      qr: document.getElementById('coop-qr'),
      link: document.getElementById('coop-link'),
      name: document.getElementById('coop-name'),
      count: document.getElementById('coop-count'),
      roster: document.getElementById('coop-roster'),
      group: document.getElementById('coop-group'),
      send: document.getElementById('coop-send'),
      pill: document.getElementById('coop-pill'),
      pillText: document.getElementById('coop-pill-text'),
      toast: document.getElementById('coop-toast'),
      joinForm: document.getElementById('coop-join-form'),
      joinInput: document.getElementById('coop-join'),
      leave: document.getElementById('coop-leave'),
      lbTitle: document.querySelector('#standings-toggle-btn span'),
    };
    const coopNet = (() => {
      let params = new URLSearchParams(location.search);
      try {
        // Trang /play/... của Game9K bọc game trong iframe cùng nguồn: đọc ?room= của trang ngoài.
        if (!params.has('room') && window.parent !== window) params = new URLSearchParams(window.parent.location.search);
      } catch (_e) { /* khác nguồn: chỉ đọc link của chính game */ }
      // Đường mạng: mặc định P2P (WebRTC qua PeerJS), không nối được thì Supabase (realtime-config.js: p2p).
      // ?net=local|p2p|supabase và ?fallback=local chỉ dùng cho test (tests/coop).
      const own = new URLSearchParams(location.search);
      const asked = own.get('net');
      const cfgP2p = !window.G9K_REALTIME || window.G9K_REALTIME.p2p !== false;
      const net = asked === 'local' || asked === 'supabase' || asked === 'p2p' ? asked : cfgP2p ? 'p2p' : 'supabase';
      return { room: params.get('room') || '', net, fallback: own.get('fallback') === 'local' ? 'local' : 'supabase', name: params.get('name') || '' };
    })();
    const COOP_TEST_NET = coopNet.net === 'local' || coopNet.fallback === 'local';
    // Chơi cùng qua mạng (chủ dự án 20/12/2026, src/lib/coop/online.ts): PeerJS, STUN và Supabase
    // thấy địa chỉ IP người chơi, nên chỉ người lớn đã đăng nhập và khai năm sinh mới dùng được.
    // Trẻ em, khách, người chưa khai năm sinh chơi trên một máy. Máy chủ trả lời ở /api/coop/allowed.
    const COOP_ADULT_TEXT = 'Chơi cùng bạn qua mạng chỉ dành cho người lớn đã đăng nhập và khai năm sinh. Bạn chơi trên máy này nhé';
    let coopAllowedAsk = null;
    function coopAllowed() {
      // ?net=local (chỉ test): mọi thứ ở trong máy, không có kết nối ra ngoài.
      if (coopNet.net === 'local') return Promise.resolve(true);
      if (!coopAllowedAsk) {
        coopAllowedAsk = fetch('/api/coop/allowed', { credentials: 'same-origin', headers: { Accept: 'application/json' } })
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => !!data && data.allowed === true)
          .catch(() => false);
      }
      return coopAllowedAsk;
    }
    const COOP_NO_DRAW = COOP_TEST_NET && /[?&]draw=0\b/.test(location.search);
    let coopScripts = null;
    let coopToastTimer = 0;
    let coopGroup = null;

    /** Hai đối tượng có thể chưa kịp tạo khi mã cũ hỏi tới: luôn kiểm tra qua đây. */
    function coopShared() {
      return Boolean(mpState && mpState.connected && mpState.players.length > 1);
    }

    function coopToast(text) {
      if (!coopEls.toast) return;
      coopEls.toast.textContent = text;
      coopEls.toast.classList.add('show');
      window.clearTimeout(coopToastTimer);
      coopToastTimer = window.setTimeout(() => coopEls.toast.classList.remove('show'), 3200);
    }

    function loadScript(src) {
      return new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = src;
        s.async = false;
        s.onload = () => resolve();
        s.onerror = () => reject(new Error(src));
        document.head.appendChild(s);
      });
    }

    function loadCoopScripts() {
      if (!coopScripts) {
        // realtime-config.js đã có trong trang (công tắc coopEnabled); ở đây chỉ phần mạng và QR.
        coopScripts = Promise.all([
          loadScript('snow-plow-net.js'),
          loadScript('vendor/qrcode-generator.min.js'),
          // PeerJS (MIT, ~87 kB): chỉ khi phòng đi đường P2P.
          ...(coopNet.net === 'p2p' ? [loadScript('vendor/peerjs.min.js')] : []),
        ]).catch((err) => {
          coopScripts = null;
          throw err;
        });
      }
      return coopScripts;
    }

    function coopInviteUrl(code) {
      return `${location.origin}${COOP_PLAY_PATH}?room=${encodeURIComponent(code)}`;
    }

    function coopDefaultName() {
      let stored = '';
      try { stored = localStorage.getItem(COOP_NAME_KEY) || ''; } catch (_e) { /* chế độ riêng tư */ }
      const net = window.SnowPlowNet;
      return (net && net.cleanName(coopNet.name || stored)) || `Bạn ${10 + Math.floor(Math.random() * 90)}`;
    }

    function coopSetStatus(text, warn = false) {
      if (!coopEls.status) return;
      coopEls.status.textContent = text;
      coopEls.status.classList.toggle('is-warn', warn);
    }

    function coopPanelOpen() {
      return Boolean(coopEls.panel && !coopEls.panel.hidden);
    }

    function coopShowPanel(show) {
      if (!coopEls.panel) return;
      coopEls.panel.hidden = !show;
      if (show) {
        releaseControlsSafe();
        const close = document.getElementById('coop-close');
        if (close) close.focus({ preventScroll: true });
      }
    }

    function releaseControlsSafe() {
      keysDown.up = keysDown.down = keysDown.left = keysDown.right = false;
    }

    function coopRenderShare() {
      const code = mpState.roomCode;
      if (coopEls.code) coopEls.code.textContent = code || '········';
      const url = code ? coopInviteUrl(code) : '';
      if (coopEls.link) coopEls.link.textContent = url;
      if (coopEls.qr) {
        coopEls.qr.innerHTML = '';
        if (url && typeof window.qrcode === 'function') {
          const qr = window.qrcode(0, 'M');
          qr.addData(url);
          qr.make();
          coopEls.qr.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
        }
      }
      if (coopEls.send) coopEls.send.hidden = typeof navigator.share !== 'function';
    }

    function coopRenderRoster() {
      const list = mpState.players.length ? mpState.players : [{ id: 'local', name: coopEls.name ? coopEls.name.value : '', pilotIdx: activeRacerIdx }];
      if (coopEls.count) coopEls.count.textContent = String(list.length);
      if (coopEls.roster) {
        coopEls.roster.innerHTML = list.map((p) => {
          const cfg = PILOT_CONFIGS[p.pilotIdx] || PILOT_CONFIGS[0];
          const self = p.id === mpState.clientId || p.id === 'local';
          const host = p.id === mpState.hostId && list.length > 1;
          const tag = [self ? 'Bạn' : '', host ? 'Chủ phòng' : ''].filter(Boolean).join(' · ');
          return `<li class="${self ? 'is-self' : ''}"><span aria-hidden="true">${escapeHtml(cfg.icon)}</span><span>${escapeHtml(p.name)}</span><span class="coop-tag">${escapeHtml(tag)}</span></li>`;
        }).join('');
      }
      const n = mpState.players.length;
      if (coopEls.pill) {
        coopEls.pill.hidden = !mpState.room;
        coopEls.pill.classList.toggle('is-off', !mpState.connected);
      }
      if (coopEls.pillText) coopEls.pillText.textContent = mpState.connected ? `${mpState.roomCode} · ${Math.max(1, n)}/4` : `${mpState.roomCode} · đang nối lại`;
      if (coopEls.lbTitle) coopEls.lbTitle.textContent = coopShared() ? `Bảng điểm phòng · ${n} người${n < 4 ? ` + ${4 - n} máy` : ''}` : 'Bảng điểm (bạn và 3 phi công máy)';
      if (coopEls.joinForm) coopEls.joinForm.hidden = matchState === 'PLAYING' || matchState === 'COUNTDOWN';
    }

    /** Ghép người trong phòng vào 4 phi công: mình lái xe của mình, bạn lái xe của bạn, chỗ trống là máy lái. */
    function coopApplyRoster() {
      const remoteByPilot = new Map();
      if (mpState.connected) {
        mpState.players.forEach((p) => { if (p.id !== mpState.clientId) remoteByPilot.set(p.pilotIdx, p); });
      }
      racersList.forEach((r, idx) => {
        if (idx === activeRacerIdx) {
          r.isPlayer = true;
          r.isRemotePlayer = false;
          r.remotePlayerId = null;
          r.remoteName = null;
        } else if (remoteByPilot.has(idx)) {
          const rem = remoteByPilot.get(idx);
          if (!r.isRemotePlayer) {
            r.targetNormal = r.targetNormal || r.normal.clone();
            r.targetForward = r.targetForward || r.forward.clone();
            r.targetNormal.copy(r.normal);
            r.targetForward.copy(r.forward);
          }
          r.isPlayer = false;
          r.isRemotePlayer = true;
          r.remotePlayerId = rem.id;
          r.remoteName = rem.name;
          if (matchState !== 'SELECT') r.group.visible = true;
        } else {
          if (r.isRemotePlayer) {
            // Bạn rời phòng: phi công máy lái tiếp từ chỗ xe đang đứng.
            r.snowballRadius = 1.1;
            r.peakSnowballRadius = 1.1;
            r.score = 0;
          }
          r.isPlayer = false;
          r.isRemotePlayer = false;
          r.remotePlayerId = null;
          r.remoteName = null;
        }
      });
      coopRenderRoster();
    }

    function coopRacerOf(id) {
      const p = mpState.players.find((x) => x.id === id);
      if (!p) return null;
      const r = racersList[p.pilotIdx];
      return r && r.isRemotePlayer && r.remotePlayerId === id ? r : null;
    }

    function coopPilotTaken(idx) {
      return coopShared() && mpState.players.some((p) => p.id !== mpState.clientId && p.pilotIdx === idx);
    }

    function coopSend(event, payload) {
      if (!coopShared() || !mpState.room) return;
      mpState.room.send(event, payload);
    }

    function coopResetToSolo() {
      mpState.connected = false;
      mpState.players = [];
      mpState.hostId = null;
      mpState.isHost = true;
      mpState.pendingSnowSpots.length = 0;
      mpState.pendingActions.length = 0;
      mpState.pendingHits.length = 0;
      racersList.forEach((r) => { r.netT0 = 0; });
      coopApplyRoster();
    }

    /** Thanh địa chỉ của trang Game9K giữ ?room=MÃ: tải lại trang thì vào lại đúng phòng, chép link là link mời. */
    function coopSyncParentUrl(code) {
      try {
        const w = window.parent !== window ? window.parent : window;
        const url = new URL(w.location.href);
        if (w !== window && !url.pathname.startsWith('/play/')) return;
        if (code) url.searchParams.set('room', code);
        else url.searchParams.delete('room');
        if (url.href !== w.location.href) w.history.replaceState(w.history.state, '', url.href);
      } catch (_e) { /* khác nguồn: bỏ qua */ }
    }

    function coopForget() {
      coopSyncParentUrl('');
      mpState.room = null;
      mpState.roomCode = '';
      mpState.clientId = null;
      mpState.carvedLog.length = 0;
      coopResetToSolo();
      coopRenderShare();
    }

    function coopJoin(code, fresh = false) {
      const net = window.SnowPlowNet;
      if (!net) return;
      if (mpState.room) mpState.room.leave();
      coopForget();
      const name = net.cleanName(coopEls.name && coopEls.name.value) || coopDefaultName();
      if (coopEls.name) coopEls.name.value = name;
      mpState.roomCode = code;
      mpState.askedInit = false;
      const room = new net.Room({ code, name, pilot: activeRacerIdx, net: coopNet.net, fallback: coopNet.fallback, fresh, onEvent: coopOnEvent });
      mpState.lastVia = '';
      mpState.room = room;
      mpState.clientId = room.id;
      coopSyncParentUrl(code);
      coopSetStatus('Đang vào phòng…');
      coopRenderShare();
      coopRenderRoster();
      room.connect();
    }

    function coopOnEvent(type, a, b, c) {
      const room = mpState.room;
      if (!room) return;
      if (type === 'live') {
        coopSetStatus('Đã mở phòng. Gửi mã hoặc QR cho bạn.');
      } else if (type === 'roster') {
        const before = new Map(mpState.players.map((p) => [p.id, p]));
        const wasHost = mpState.isHost;
        mpState.connected = true;
        mpState.hostId = a.hostId;
        mpState.isHost = a.isHost;
        mpState.players = a.members.map((m) => ({ id: m.id, name: m.n, pilotIdx: m.pilot }));
        // Có người vào/ra: lần world:sync tới gửi đủ, không chỉ phần đổi.
        mpState.lastWorldSent = { b: {}, ai: {} };
        if (a.myPilot !== activeRacerIdx && matchState !== 'PLAYING' && matchState !== 'COUNTDOWN') {
          selectPilot(a.myPilot, true);
        }
        coopApplyRoster();
        const n = mpState.players.length;
        // Ghi đường đã vào phòng (P2P hay Supabase) để đo: trang /play ghi sự kiện coop_join.
        const via = room.via();
        if (via !== mpState.lastVia) {
          mpState.lastVia = via;
          try { if (window.parent !== window) window.parent.postMessage({ type: 'g9k:coop', via, players: n }, location.origin); } catch (_e) { /* không trong Game9K */ }
        }
        coopSetStatus(n > 1 ? `Đang chơi cùng ${n - 1} bạn.` : 'Đã mở phòng. Gửi mã hoặc QR cho bạn.');
        mpState.players.forEach((p) => {
          if (p.id !== mpState.clientId && before.size && !before.has(p.id)) coopToast(`${(PILOT_CONFIGS[p.pilotIdx] || PILOT_CONFIGS[0]).icon} ${p.name} vào phòng`);
        });
        before.forEach((p, id) => {
          if (id !== mpState.clientId && !mpState.players.some((x) => x.id === id)) coopToast(`${p.name} đã rời phòng`);
        });
        if (before.size && !wasHost && mpState.isHost && n > 1) coopToast('Bạn là chủ phòng mới');
        // Người mới hỏi chủ phòng trạng thái hành tinh (màn, trùm, chỗ tuyết đã dọn).
        if (!mpState.askedInit && !mpState.isHost && n > 1) {
          mpState.askedInit = true;
          room.send('room:join', {});
        }
      } else if (type === 'message') {
        coopHandle(a, b, c);
      } else if (type === 'full') {
        coopForget();
        coopSetStatus('Phòng đã đủ 4 người. Bạn chơi một mình hoặc mở phòng mới.', true);
        coopToast('Phòng đầy (4/4)');
      } else if (type === 'offline') {
        coopResetToSolo();
        mpState.room = room;
        coopSetStatus(a === 'handover' ? 'Người giữ phòng vừa rời, đang nối lại với cả phòng…' : 'Mất kết nối, đang thử nối lại… Bạn vẫn chơi được.', true);
        coopRenderRoster();
      } else if (type === 'gone') {
        coopForget();
        coopSetStatus('Không nối lại được. Bạn chơi một mình, lượt vẫn tính điểm.', true);
        coopToast('Mất kết nối: bạn chơi tiếp một mình');
      } else if (type === 'busy') {
        // Realtime từ chối vì hạn mức: chơi một mình, không nối lại; 2 phút sau mới cho mở phòng lại.
        coopForget();
        mpState.busyUntil = Date.now() + 120000;
        coopSetStatus(COOP_BUSY_TEXT, true);
        coopToast(COOP_BUSY_TEXT);
      } else if (type === 'left') {
        coopForget();
      }
    }

    const coopNum = (v, lo, hi) => {
      const n = Number(v);
      return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : null;
    };
    const coopVec = (v) => (Array.isArray(v) && v.length === 3 && v.every((x) => Number.isFinite(Number(x))) ? v.map(Number) : null);

    function coopCarve(x, y, z, r) {
      const vec = coopCarve.v || (coopCarve.v = new THREE.Vector3());
      vec.set(x, y, z);
      carveSnowAtWorldPos(vec, r, true, true);
      if (mpState.carvedLog.length < 1800) mpState.carvedLog.push([x, y, z, r]);
    }

    function coopSendInit(to) {
      const bosses = enemiesList.map((e) => ({ id: e.id, hp: e.hp, alive: e.alive }));
      const spots = mpState.carvedLog;
      const parts = Math.max(1, Math.ceil(spots.length / COOP_INIT_SPOTS));
      for (let i = 0; i < parts; i++) {
        mpState.room.send('room:init', {
          to,
          part: i,
          parts,
          st: stageIndex,
          lp: loopCount,
          th: currentPlanetIdx,
          b: i === 0 ? bosses : [],
          s: spots.slice(i * COOP_INIT_SPOTS, (i + 1) * COOP_INIT_SPOTS),
        });
      }
    }

    /**
     * Một tin "player:update" mỗi nhịp gộp mọi thứ của một người: vị trí, cấp máy,
     * điểm, chỗ tuyết vừa ủi (bản gốc: snow:carve), cú ném/chiêu (player:action)
     * và đòn trúng trùm (boss:damage). Giảm số tin cho hạn mức Realtime (mục 13.4).
     */
    function coopHandle(event, p, from) {
      if (event === 'room:join') {
        if (mpState.isHost) coopSendInit(from);
        return;
      }
      if (event === 'room:init') {
        if (p.to !== mpState.clientId || from !== mpState.hostId) return;
        if (p.part === 0 && matchState !== 'PLAYING' && matchState !== 'COUNTDOWN') {
          const st = coopNum(p.st, 1, 3) || 1;
          const lp = coopNum(p.lp, 1, 99) || 1;
          stageIndex = Math.round(st);
          loopCount = Math.round(lp);
          resetAllPlanetSnow();
          spawnStageBosses(stageIndex, loopCount);
          const th = coopNum(p.th, 0, PLANET_THEMES.length - 1);
          if (th !== null) switchPlanetTheme(Math.round(th));
          mpState.carvedLog.length = 0;
        }
        if (Array.isArray(p.b)) applyBossSyncList(p.b.slice(0, 8), 0);
        coopCarveList(p.s, COOP_INIT_SPOTS);
        return;
      }
      if (event === 'player:update') {
        const r = coopRacerOf(from);
        const n = coopVec(p.n);
        const f = coopVec(p.f);
        if (!r || !n || !f) return;
        coopSetPose(r, n, f, COOP_TICK_MS);
        r.speed = coopNum(p.s, -50, 50) || 0;
        r.rigTier = coopNum(p.r, 1, 6) || 1;
        r.speedTier = coopNum(p.st, 1, 6) || 1;
        r.snowballRadius = coopNum(p.b, 0.5, 30) || 1.1;
        r.peakSnowballRadius = coopNum(p.pb, 0.5, 30) || r.snowballRadius;
        r.score = Math.round(coopNum(p.sc, 0, 1e7) || 0);
        r.bossKills = Math.round(coopNum(p.k, 0, 999) || 0);
        r.dashAttackTimer = coopNum(p.d, 0, 5) || 0;
        r.abilityActiveTimer = coopNum(p.a, 0, 10) || 0;
        // snow:carve của bản gốc
        coopCarveList(p.c, COOP_TICK_SPOTS);
        // player:action của bản gốc
        if (Array.isArray(p.x)) p.x.slice(0, 4).forEach((a) => {
          if (a === 'SMASH') triggerUniversalSmash(r, true);
          else if (a === 'SPECIAL') triggerPilotSpecial(r, true);
        });
        // boss:damage của bản gốc: [id trùm, sát thương, phản đòn]
        if (Array.isArray(p.h)) p.h.slice(0, 8).forEach((hit) => {
          const enemy = Array.isArray(hit) ? enemiesList.find((e) => e.id === hit[0]) : null;
          const dmg = Array.isArray(hit) ? coopNum(hit[1], 0, 5000) : null;
          if (enemy && enemy.alive && dmg) damageEnemy(enemy, dmg, r, Boolean(hit[2]), true);
        });
        return;
      }
      if (event === 'world:sync') {
        if (from !== mpState.hostId || mpState.isHost) return;
        if (Array.isArray(p.b)) applyBossSyncList(p.b.slice(0, 8), COOP_WORLD_MS);
        if (Array.isArray(p.ai)) p.ai.slice(0, 4).forEach((ai) => {
          const r = racersList[ai && ai.i];
          const n = coopVec(ai && ai.n);
          const f = coopVec(ai && ai.f);
          if (!r || r.isPlayer || r.isRemotePlayer || !n || !f) return;
          coopSetPose(r, n, f, COOP_WORLD_MS);
          if (ai.s !== undefined) r.speed = coopNum(ai.s, -50, 50) || 0;
          if (ai.r !== undefined) r.rigTier = coopNum(ai.r, 1, 6) || 1;
          if (ai.b !== undefined) r.snowballRadius = coopNum(ai.b, 0.5, 30) || 1.1;
          if (ai.sc !== undefined) r.score = Math.round(coopNum(ai.sc, 0, 1e7) || 0);
        });
        return;
      }
      if (event === 'stage:change') {
        const th = coopNum(p.th, 0, PLANET_THEMES.length - 1);
        if (p.reset) {
          stageIndex = Math.round(coopNum(p.st, 1, 3) || 1);
          loopCount = Math.round(coopNum(p.lp, 1, 99) || 1);
          mpState.carvedLog.length = 0;
          advanceToNextStage(true);
        } else if (th !== null) {
          switchPlanetTheme(Math.round(th));
        }
      }
    }

    function coopCarveList(list, max) {
      if (!Array.isArray(list)) return;
      list.slice(0, max).forEach((s) => {
        const v = coopVec(Array.isArray(s) ? s.slice(0, 3) : null);
        const r = Array.isArray(s) ? coopNum(s[3], 0.1, 12) : null;
        if (v && r) coopCarve(v[0], v[1], v[2], r);
      });
    }

    /**
     * Nội suy ở phía nhận: tin tới 4 lần/giây (bạn) hoặc 1 lần/giây (phi công máy
     * của chủ phòng); xe đi mượt từ chỗ đang thấy tới chỗ mới trong đúng một nhịp.
     */
    function coopSetPose(r, n, f, ms) {
      r.netFromN = (r.netFromN || r.normal.clone()).copy(r.normal);
      r.netFromF = (r.netFromF || r.forward.clone()).copy(r.forward);
      r.targetNormal.set(n[0], n[1], n[2]).normalize();
      r.targetForward.set(f[0], f[1], f[2]).normalize();
      r.netT0 = performance.now();
      r.netDur = ms;
    }

    /** Gọi mỗi khung cho xe của bạn và phi công máy theo chủ phòng; false nếu chưa có tin nào. */
    function coopFollowPose(r) {
      if (!r.netT0) return false;
      const t = Math.min(1, (performance.now() - r.netT0) / r.netDur);
      r.normal.copy(r.netFromN).lerp(r.targetNormal, t).normalize();
      r.forward.copy(r.netFromF).lerp(r.targetForward, t).normalize();
      orthogonalizeForward(r.normal, r.forward);
      return true;
    }

    function applyBossSyncList(bosses, ms) {
      for (let i = 0; i < bosses.length; i++) {
        const b = bosses[i] || {};
        const enemy = enemiesList.find((e) => e.id === b.id);
        if (!enemy) continue;
        const hp = coopNum(b.hp, 0, 1e7);
        if (hp !== null && hp < enemy.hp) enemy.hp = hp;
        if (b.alive === false && enemy.alive) {
          enemy.alive = false;
          enemy.hp = 0;
          enemy.group.visible = false;
          if (enemy.floatHudEl) enemy.floatHudEl.style.opacity = '0';
          stageBossKilled = enemiesList.filter((e) => !e.alive).length;
        }
        if (enemy.alive && !mpState.isHost) {
          const n = coopVec(b.n);
          const f = coopVec(b.f);
          // Trùm vẫn tự đi trên máy mình; mỗi khung được kéo dần về chỗ chủ phòng thấy (coopPullBosses).
          if (n) enemy.netN = (enemy.netN || new THREE.Vector3()).set(n[0], n[1], n[2]).normalize();
          if (f) enemy.netF = (enemy.netF || new THREE.Vector3()).set(f[0], f[1], f[2]).normalize();
          if (ms === 0 && enemy.netN) enemy.normal.copy(enemy.netN);
          if (typeof b.state === 'string' && b.state.length < 16) enemy.state = b.state;
        }
      }
    }

    function coopPullBosses(dt) {
      if (mpState.isHost) return;
      const k = Math.min(1, dt * 2.5);
      enemiesList.forEach((e) => {
        if (!e.alive || !e.netN) return;
        e.normal.lerp(e.netN, k).normalize();
        if (e.netF) {
          e.forward.lerp(e.netF, k).normalize();
          orthogonalizeForward(e.normal, e.forward);
        }
      });
    }

    /** Gọi từ carveSnowAtWorldPos: gom chỗ tuyết mình (hoặc phi công máy của chủ phòng) vừa dọn. */
    function coopQueueCarve(x, y, z, r) {
      if (!mpState || !mpState.room) return;
      if (mpState.carvedLog.length < 1800) {
        const last = mpState.carvedLog[mpState.carvedLog.length - 1];
        if (!last || (last[0] - x) ** 2 + (last[1] - y) ** 2 + (last[2] - z) ** 2 >= 0.25) mpState.carvedLog.push([+x.toFixed(2), +y.toFixed(2), +z.toFixed(2), +r.toFixed(2)]);
      }
      if (!coopShared()) return;
      const q = mpState.pendingSnowSpots;
      const last = q[q.length - 1];
      if (last && (last[0] - x) ** 2 + (last[1] - y) ** 2 + (last[2] - z) ** 2 < 0.36) return;
      if (q.length < COOP_TICK_SPOTS) q.push([+x.toFixed(2), +y.toFixed(2), +z.toFixed(2), +r.toFixed(2)]);
    }

    /** Ném, chiêu, đòn trúng trùm: đi cùng nhịp tới, không thành tin riêng. */
    function coopQueueEvent(kind, value) {
      if (!coopShared()) return;
      const list = kind === 'x' ? mpState.pendingActions : mpState.pendingHits;
      if (list.length < 8) list.push(value);
    }

    const r3 = (v) => [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)];
    const near = (a, b, eps) => Array.isArray(a) && Array.isArray(b) && a.every((x, i) => Math.abs(x - b[i]) <= eps);

    /**
     * Nhịp mạng theo đồng hồ thật (setInterval, không theo khung hình: máy yếu vẫn gửi đúng nhịp,
     * máy mạnh 120 Hz không gửi nhiều hơn):
     *   - mỗi người: 1 tin player:update mỗi 250 ms khi đang chơi (4/giây), mỗi 2 giây khi đứng ở màn chờ
     *     và chỉ khi có gì đổi;
     *   - chủ phòng: 1 tin world:sync mỗi giây, chỉ phần đổi (trùm, phi công máy);
     *   - stage:change, room:init chỉ khi có chuyện.
     * Phòng 4 người đang chơi: 4 × 4 + 1 = 17 tin gửi/giây.
     */
    function updateMultiplayerNetwork(dt) {
      // Mỗi khung: chỉ kéo trùm về chỗ chủ phòng thấy. Gửi tin chạy theo đồng hồ riêng (coopNetTick).
      if (coopShared()) coopPullBosses(dt);
    }

    function coopNetTick() {
      if (!coopShared()) return;
      const now = performance.now();
      const playing = matchState === 'PLAYING' || matchState === 'COUNTDOWN';
      const p = racersList[activeRacerIdx];
      if (p && now - mpState.lastTick >= (playing ? COOP_TICK_MS : COOP_IDLE_MS)) {
        const msg = {
          n: r3(p.normal),
          f: r3(p.forward),
          s: +p.speed.toFixed(1),
          r: p.rigTier,
          st: p.speedTier,
          b: +p.snowballRadius.toFixed(2),
          pb: +p.peakSnowballRadius.toFixed(2),
          sc: p.score,
          k: p.bossKills || 0,
          d: +(p.dashAttackTimer || 0).toFixed(2),
          a: +(p.abilityActiveTimer || 0).toFixed(2),
        };
        const extra = mpState.pendingSnowSpots.length || mpState.pendingActions.length || mpState.pendingHits.length;
        const key = JSON.stringify([msg.n, msg.f, msg.s, msg.r, msg.st, msg.b, msg.sc]);
        // Ở màn chờ mà không có gì mới thì im lặng.
        if (playing || extra || key !== mpState.lastKey) {
          mpState.lastTick = now;
          mpState.lastKey = key;
          if (mpState.pendingSnowSpots.length) msg.c = mpState.pendingSnowSpots.splice(0, COOP_TICK_SPOTS);
          if (mpState.pendingActions.length) msg.x = mpState.pendingActions.splice(0);
          if (mpState.pendingHits.length) msg.h = mpState.pendingHits.splice(0);
          coopSend('player:update', msg);
        } else {
          mpState.lastTick = now;
        }
      }
      if (mpState.isHost && now - mpState.lastWorld >= COOP_WORLD_MS) {
        mpState.lastWorld = now;
        const prev = mpState.lastWorldSent;
        const bosses = [];
        enemiesList.forEach((e) => {
          const cur = { id: e.id, hp: Math.round(e.hp), alive: e.alive, state: e.state, n: r3(e.normal), f: r3(e.forward) };
          const old = prev.b[e.id];
          if (old && old.hp === cur.hp && old.alive === cur.alive && old.state === cur.state && near(old.n, cur.n, 0.004)) return;
          prev.b[e.id] = cur;
          bosses.push(e.alive ? cur : { id: e.id, hp: 0, alive: false });
        });
        const ai = [];
        racersList.forEach((r, i) => {
          if (r.isPlayer || r.isRemotePlayer) return;
          const cur = { i, n: r3(r.normal), f: r3(r.forward), s: +r.speed.toFixed(1), r: r.rigTier, b: +r.snowballRadius.toFixed(2), sc: r.score };
          const old = prev.ai[i];
          if (old && near(old.n, cur.n, 0.004) && old.sc === cur.sc && old.b === cur.b) return;
          prev.ai[i] = cur;
          ai.push(cur);
        });
        if (bosses.length || ai.length) coopSend('world:sync', { b: bosses, ai });
      }
    }

    /** Mở bảng "Chơi cùng bạn"; vào phòng theo mã, hoặc mở phòng mới. */
    function coopOpen(code) {
      audio.init();
      if (!COOP_ENABLED) {
        coopToast('Chơi chung đang tạm nghỉ, bạn chơi một mình nhé');
        return;
      }
      // Hỏi máy chủ trước khi tải bất kỳ mã mạng nào.
      coopAllowed().then((ok) => {
        if (ok) coopOpenAllowed(code);
        else coopToast(COOP_ADULT_TEXT);
      });
    }

    function coopOpenAllowed(code) {
      if (!mpState.room && Date.now() < mpState.busyUntil) {
        coopToast(COOP_BUSY_TEXT);
        return;
      }
      coopShowPanel(true);
      if (mpState.room && (!code || code === mpState.roomCode)) {
        coopRenderShare();
        coopRenderRoster();
        return;
      }
      coopSetStatus('Đang tải…');
      loadCoopScripts().then(() => {
        const net = window.SnowPlowNet;
        if (coopEls.name && !coopEls.name.value) coopEls.name.value = coopDefaultName();
        const clean = code ? net.cleanCode(code) : '';
        coopJoin(clean || net.newRoomCode(), !clean);
        if (code && !clean) coopToast('Mã phòng không đúng: đã mở phòng mới cho bạn');
        coopLoadGroup();
      }).catch(() => coopSetStatus('Không tải được phần chơi cùng bạn. Kiểm tra mạng rồi thử lại.', true));
    }

    /** Người chơi trong nhóm bạn: nút "Chơi cùng nhóm" gửi link phòng kèm tên nhóm (không cần bảng mới). */
    function coopLoadGroup() {
      if (coopGroup !== null || !coopEls.group) return;
      coopGroup = false;
      fetch('/api/friends', { credentials: 'same-origin', headers: { Accept: 'application/json' } })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          const g = data && Array.isArray(data.groups) ? data.groups[0] : null;
          if (!g || typeof g.name !== 'string') return;
          coopGroup = { name: g.name.slice(0, 40), nickname: typeof g.nickname === 'string' ? g.nickname : '' };
          coopEls.group.hidden = false;
          coopEls.group.textContent = 'Chơi cùng nhóm';
          let stored = '';
          try { stored = localStorage.getItem(COOP_NAME_KEY) || ''; } catch (_e) { /* chế độ riêng tư */ }
          if (!stored && !coopNet.name && coopGroup.nickname && coopEls.name && mpState.room) {
            coopEls.name.value = window.SnowPlowNet.cleanName(coopGroup.nickname) || coopEls.name.value;
            mpState.room.setMeta({ n: coopEls.name.value });
          }
        })
        .catch(() => {});
    }

    function coopCopy(text) {
      const done = () => coopToast('Đã sao chép link phòng');
      const fallback = () => {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch (_e) { ok = false; }
        ta.remove();
        if (ok) done();
        else coopToast('Chép link ở dòng dưới mã phòng');
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
      else fallback();
    }

    function coopShare(text) {
      const url = coopInviteUrl(mpState.roomCode);
      if (typeof navigator.share === 'function') {
        navigator.share({ title: 'Xe ủi tuyết', text, url }).catch((err) => {
          if (!err || err.name !== 'AbortError') coopCopy(`${text} ${url}`);
        });
      } else {
        coopCopy(`${text} ${url}`);
      }
    }

    // Nút và ô nhập của bảng phòng
    (() => {
      const open = () => coopOpen(mpState.roomCode || '');
      const coopButtons = (show) => ['coop-open-btn', 'summary-coop-btn'].forEach((id) => { const el = document.getElementById(id); if (el) el.hidden = !show; });
      // Ẩn sẵn; chỉ hiện khi máy chủ cho phép chơi qua mạng (người lớn đã đăng nhập, có năm sinh).
      coopButtons(false);
      if (COOP_ENABLED) coopAllowed().then((ok) => { if (ok) coopButtons(true); });
      const btn = document.getElementById('coop-open-btn');
      if (btn) btn.addEventListener('click', open);
      const again = document.getElementById('summary-coop-btn');
      if (again) again.addEventListener('click', open);
      if (coopEls.pill) coopEls.pill.addEventListener('click', open);
      const close = document.getElementById('coop-close');
      if (close) close.addEventListener('click', () => coopShowPanel(false));
      if (coopEls.panel) coopEls.panel.addEventListener('click', (e) => { if (e.target === coopEls.panel) coopShowPanel(false); });
      const copy = document.getElementById('coop-copy');
      if (copy) copy.addEventListener('click', () => mpState.roomCode && coopCopy(coopInviteUrl(mpState.roomCode)));
      if (coopEls.send) coopEls.send.addEventListener('click', () => mpState.roomCode && coopShare(`Vào dọn tuyết cùng mình nhé! Mã phòng ${mpState.roomCode}`));
      if (coopEls.group) coopEls.group.addEventListener('click', () => mpState.roomCode && coopGroup && coopShare(`Nhóm ${coopGroup.name}: vào phòng Xe ủi tuyết, mã ${mpState.roomCode}`));
      if (coopEls.name) {
        const save = () => {
          const net = window.SnowPlowNet;
          if (!net) return;
          const name = net.cleanName(coopEls.name.value);
          if (!name) return;
          coopEls.name.value = name;
          try { localStorage.setItem(COOP_NAME_KEY, name); } catch (_e) { /* chế độ riêng tư */ }
          if (mpState.room) mpState.room.setMeta({ n: name });
        };
        coopEls.name.addEventListener('change', save);
        coopEls.name.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); save(); coopEls.name.blur(); } });
      }
      if (coopEls.joinForm) {
        coopEls.joinForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const net = window.SnowPlowNet;
          const code = net ? net.cleanCode(coopEls.joinInput.value) : '';
          if (!code) {
            coopSetStatus('Mã phòng gồm 6–12 chữ và số, ví dụ K7QM4XPA.', true);
            return;
          }
          coopEls.joinInput.value = '';
          coopJoin(code);
        });
      }
      if (coopEls.leave) {
        coopEls.leave.addEventListener('click', () => {
          if (mpState.room) mpState.room.leave();
          coopForget();
          coopSetStatus('Đã rời phòng. Bấm "Chơi cùng bạn" để mở phòng mới.');
          coopShowPanel(false);
        });
      }
      const start = document.getElementById('coop-start');
      if (start) {
        start.addEventListener('click', () => {
          coopShowPanel(false);
          if (!g9kRound.active) startMatchCountdown();
        });
      }
      window.addEventListener('pagehide', () => { if (mpState.room) mpState.room.leave(); });
      window.setInterval(coopNetTick, 50);
      // Link mời (/play/g9k-snow-plow?room=XXXXXXXX) hoặc nút "Chơi cùng bạn" của trang chủ (?room=new).
      if (coopNet.room) {
        const wanted = coopNet.room.toLowerCase() === 'new' ? '' : coopNet.room;
        window.setTimeout(() => coopOpen(wanted), 300);
      }
      // Cho test tự động: đọc trạng thái phòng.
      window.__snowPlowCoop = {
        state: () => ({
          connected: mpState.connected,
          isHost: mpState.isHost,
          clientId: mpState.clientId,
          hostId: mpState.hostId,
          roomCode: mpState.roomCode,
          players: mpState.players.map((p) => ({ ...p })),
          matchState,
          activeRacerIdx,
          carved: mpState.carvedLog.length,
          sent: mpState.room ? JSON.parse(JSON.stringify(mpState.room.sent)) : null,
          via: mpState.room ? mpState.room.via() : 'none',
          why: mpState.room ? mpState.room.why() : '',
          net: window.SnowPlowNet ? { ...window.SnowPlowNet.stats } : null,
          enabled: COOP_ENABLED,
          racers: racersList.map((r) => ({ remote: r.isRemotePlayer, player: r.isPlayer, name: r.remoteName, n: r3(r.normal) })),
        }),
      };
    })();


    // Start Screen & Gameplay Mobile Bottom Sheets
    const selectTopStackEl = document.querySelector('#char-select-overlay .select-top-stack');
    const selectBottomPanelEl = document.querySelector('#char-select-overlay .select-bottom-panel');
    const selectRoomPillEl = document.querySelector('#char-select-overlay .select-room-pill');
    const combatExplainerBannerEl = document.querySelector('#char-select-overlay .combat-explainer-banner');
    const deployActionRowEl = document.querySelector('#char-select-overlay .deploy-action-row');
    const mobileSheetBackdropEl = document.getElementById('mobile-start-sheet-backdrop');
    const mobileSheetTriggerBtnEl = document.getElementById('mobile-sheet-trigger-btn');
    const mobileSheetCloseBtnEl = document.getElementById('mobile-sheet-close-btn');
    const mobileSheetRoomSlotEl = document.getElementById('mobile-sheet-room-slot');
    const mobileSheetControlsSlotEl = document.getElementById('mobile-sheet-controls-slot');

    const hudZoneTopLeftEl = document.getElementById('hud-zone-top-left');
    const hudZoneTopRightEl = document.getElementById('hud-zone-top-right');
    const brandBarEl = hudZoneTopLeftEl ? hudZoneTopLeftEl.querySelector('.brand-bar') : null;
    const topRightRows = hudZoneTopRightEl ? Array.from(hudZoneTopRightEl.querySelectorAll('.top-right-row')) : [];
    const mobileHudMenuBtnEl = document.getElementById('mobile-hud-menu-btn');
    const mobileHudSheetBackdropEl = document.getElementById('mobile-hud-sheet-backdrop');
    const mobileHudSheetCloseBtnEl = document.getElementById('mobile-hud-sheet-close-btn');
    const mobileHudLeaderboardSlotEl = document.getElementById('mobile-hud-leaderboard-slot');
    const mobileHudControlsSlotEl = document.getElementById('mobile-hud-controls-slot');
    const mobileHudBiomeSlotEl = document.getElementById('mobile-hud-biome-slot');

    function syncMobileStartSheetLayout() {
      const isMobile = window.innerWidth <= 768 || window.innerHeight <= 500;
      if (isMobile) {
        if (selectRoomPillEl && mobileSheetRoomSlotEl && selectRoomPillEl.parentElement !== mobileSheetRoomSlotEl) {
          mobileSheetRoomSlotEl.appendChild(selectRoomPillEl);
        }
        if (combatExplainerBannerEl && mobileSheetControlsSlotEl && combatExplainerBannerEl.parentElement !== mobileSheetControlsSlotEl) {
          mobileSheetControlsSlotEl.appendChild(combatExplainerBannerEl);
        }
        if (mpLeaderboardEl && mobileHudLeaderboardSlotEl && mpLeaderboardEl.parentElement !== mobileHudLeaderboardSlotEl) {
          mobileHudLeaderboardSlotEl.appendChild(mpLeaderboardEl);
        }
        if (mobileHudControlsSlotEl) {
          topRightRows.forEach((row) => {
            if (row.parentElement !== mobileHudControlsSlotEl) {
              mobileHudControlsSlotEl.appendChild(row);
            }
          });
          if (infiniteCardEl && infiniteCardEl.parentElement !== mobileHudControlsSlotEl) {
            mobileHudControlsSlotEl.appendChild(infiniteCardEl);
          }
        }
        if (brandBarEl && mobileHudBiomeSlotEl && brandBarEl.parentElement !== mobileHudBiomeSlotEl) {
          mobileHudBiomeSlotEl.appendChild(brandBarEl);
        }
      } else {
        if (mobileSheetBackdropEl) mobileSheetBackdropEl.classList.remove('open');
        if (mobileHudSheetBackdropEl) mobileHudSheetBackdropEl.classList.remove('open');
        if (selectRoomPillEl && selectTopStackEl && selectRoomPillEl.parentElement !== selectTopStackEl) {
          selectTopStackEl.appendChild(selectRoomPillEl);
        }
        if (combatExplainerBannerEl && selectBottomPanelEl && deployActionRowEl && combatExplainerBannerEl.parentElement !== selectBottomPanelEl) {
          selectBottomPanelEl.insertBefore(combatExplainerBannerEl, deployActionRowEl);
        }
        if (hudZoneTopLeftEl) {
          if (brandBarEl && brandBarEl.parentElement !== hudZoneTopLeftEl) {
            hudZoneTopLeftEl.appendChild(brandBarEl);
          }
          if (mpLeaderboardEl && mpLeaderboardEl.parentElement !== hudZoneTopLeftEl) {
            hudZoneTopLeftEl.appendChild(mpLeaderboardEl);
          }
          if (infiniteCardEl && infiniteCardEl.parentElement !== hudZoneTopLeftEl) {
            hudZoneTopLeftEl.appendChild(infiniteCardEl);
          }
        }
        if (hudZoneTopRightEl) {
          topRightRows.forEach((row) => {
            if (row.parentElement !== hudZoneTopRightEl) {
              hudZoneTopRightEl.appendChild(row);
            }
          });
        }
      }
    }

    syncMobileStartSheetLayout();
    window.addEventListener('resize', syncMobileStartSheetLayout);

    if (mobileSheetTriggerBtnEl && mobileSheetBackdropEl) {
      mobileSheetTriggerBtnEl.addEventListener('click', () => {
        audio.init();
        syncMobileStartSheetLayout();
        mobileSheetBackdropEl.classList.add('open');
      });
    }
    if (mobileSheetCloseBtnEl && mobileSheetBackdropEl) {
      mobileSheetCloseBtnEl.addEventListener('click', () => {
        mobileSheetBackdropEl.classList.remove('open');
      });
    }
    if (mobileSheetBackdropEl) {
      mobileSheetBackdropEl.addEventListener('click', (e) => {
        if (e.target === mobileSheetBackdropEl) {
          mobileSheetBackdropEl.classList.remove('open');
        }
      });
    }

    if (mobileHudMenuBtnEl && mobileHudSheetBackdropEl) {
      mobileHudMenuBtnEl.addEventListener('click', () => {
        audio.init();
        syncMobileStartSheetLayout();
        mobileHudSheetBackdropEl.classList.add('open');
      });
    }
    if (mobileHudSheetCloseBtnEl && mobileHudSheetBackdropEl) {
      mobileHudSheetCloseBtnEl.addEventListener('click', () => {
        mobileHudSheetBackdropEl.classList.remove('open');
      });
    }
    if (mobileHudSheetBackdropEl) {
      mobileHudSheetBackdropEl.addEventListener('click', (e) => {
        if (e.target === mobileHudSheetBackdropEl) {
          mobileHudSheetBackdropEl.classList.remove('open');
        }
      });
    }



    /********************************************************************
     * GAME9K: LƯỢT CHƠI 3 PHÚT, ĐIỂM, BÁO G9K.js, TỰ HẠ CHẤT LƯỢNG
     * docs/nghiep-vu/18-game-xe-ui-tuyet.md mục 3, 5, 6.
     ********************************************************************/
    /**
     * HUD không chồng nhau ở khung vừa (trang /play trên laptop 1440 px cho game khung ~900 px):
     * nếu khối giữa (đồng hồ, tuyết, trùm) chạm theo chiều ngang vào khối trái hoặc phải, hai khối
     * đó xuống dưới khối giữa. Chỉ so chiều ngang nên không bật tắt qua lại.
     */
    function fitHud() {
      const center = document.getElementById('hud-zone-top-center');
      if (!center) return;
      const c = center.getBoundingClientRect();
      const hits = (id) => {
        const el = document.getElementById(id);
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && r.left < c.right + 8 && r.right > c.left - 8;
      };
      const stacked = c.width > 0 && (hits('hud-zone-top-left') || hits('hud-zone-top-right'));
      document.body.classList.toggle('hud-stacked', stacked);
      if (stacked) document.documentElement.style.setProperty('--hud-center-bottom', `${Math.ceil(c.bottom)}px`);
    }
    window.addEventListener('resize', fitHud);
    window.setInterval(fitHud, 500);

    const ROUND_SEC = 180;
    const g9kRound = { active: false, ms: 0, last: 0, base: 0, shownSec: -1, reported: -1 };
    const roundClockEl = document.getElementById('round-clock');
    const g9k = window.G9K || { roundStart() {}, roundEnd() {}, score() {} };

    function playerSnow() {
      const player = racersList[activeRacerIdx];
      return player ? Math.max(0, Math.round((player.tuftsCleared || 0) - g9kRound.base)) : 0;
    }

    /** Điểm = khối tuyết × 180 / max(giây, 180): tốc độ dọn quy về một lượt 3 phút. */
    function roundScore(snow, sec) {
      return Math.round((snow * ROUND_SEC) / Math.max(sec, ROUND_SEC));
    }

    function formatClock(sec) {
      const left = Math.max(0, Math.ceil(sec));
      return `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    }

    function releaseControls() {
      keysDown.up = keysDown.down = keysDown.left = keysDown.right = false;
      joystickInput.active = false;
      joystickInput.x = 0;
      joystickInput.y = 0;
      const knob = document.getElementById('joystick-knob');
      if (knob) knob.style.transform = 'translate(-50%, -50%)';
    }

    // Mọi nút "Bắt đầu" / "Chơi lại" đi qua đây: lượt mới luôn bắt đầu lại từ màn 1.
    function startMatchCountdown() {
      if (g9kRound.active || glLost) return;
      hasMatchStartedOnce = false;
      stageClearedToastShown = false;
      if (celebrationBannerEl) celebrationBannerEl.classList.remove('visible');
      if (runSummaryModalEl) runSummaryModalEl.classList.remove('visible');
      coopShowPanel(false);
      if (!coopShared()) {
        stageIndex = 1;
        loopCount = 1;
        switchPlanetTheme(0);
        spawnStageBosses(1, 1);
        mpState.carvedLog.length = 0;
      }
      // Trong phòng có bạn: vào đúng hành tinh cả phòng đang dọn (màn, trùm, tuyết), không làm lại từ đầu.
      startMatchCountdownRaw();
      g9kRound.active = true;
      g9kRound.ms = 0;
      g9kRound.last = performance.now();
      g9kRound.base = 0;
      g9kRound.shownSec = -1;
      g9kRound.reported = -1;
      document.body.classList.add('round-on');
      if (roundClockEl) roundClockEl.textContent = formatClock(ROUND_SEC);
      g9k.roundStart();
    }

    function endRound(reason) {
      if (!g9kRound.active) return;
      g9kRound.active = false;
      document.body.classList.remove('round-on');
      matchState = 'ENDED';
      releaseControls();
      const mobileHudSheetDom = document.getElementById('mobile-hud-sheet-backdrop');
      if (mobileHudSheetDom) mobileHudSheetDom.classList.remove('open');
      if (celebrationBannerEl) celebrationBannerEl.classList.remove('visible');

      const player = racersList[activeRacerIdx];
      const sec = Math.min(ROUND_SEC, g9kRound.ms / 1000);
      const snow = playerSnow();
      const score = roundScore(snow, sec);
      const perMin = Math.round((snow * 60) / Math.max(sec, ROUND_SEC));
      const set = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
      const vi = (n) => Number(n).toLocaleString('vi-VN');
      set('summary-kicker', reason === 'time' ? 'Hết giờ · 3 phút' : 'Kết thúc lượt');
      set('summary-score', vi(score));
      set('summary-snow-val', `${vi(snow)} khối`);
      set('summary-rate-val', `${vi(perMin)} khối/phút`);
      set('summary-boss-val', `${player ? player.bossKills || 0 : 0} trùm`);
      set('summary-loop-val', `Vòng ${loopCount} · Màn ${stageIndex}`);
      if (runSummaryModalEl) runSummaryModalEl.classList.add('visible');
      g9k.roundEnd(score);
      const again = document.getElementById('summary-restart-btn');
      if (again && reason !== 'lost') again.focus({ preventScroll: true });
    }

    function tickRound(now) {
      if (!g9kRound.active) return;
      const step = Math.min(3000, Math.max(0, now - g9kRound.last));
      g9kRound.last = now;
      const sheetOpen = document.querySelector('.mobile-start-sheet-backdrop.open');
      if (matchState !== 'PLAYING' || document.hidden || sheetOpen) return;
      g9kRound.ms += step;
      const left = ROUND_SEC - g9kRound.ms / 1000;
      const shown = Math.max(0, Math.ceil(left));
      if (shown !== g9kRound.shownSec) {
        g9kRound.shownSec = shown;
        if (roundClockEl) {
          roundClockEl.textContent = formatClock(left);
          roundClockEl.classList.toggle('hurry', shown <= 15);
        }
        const snow = playerSnow();
        if (snow !== g9kRound.reported) {
          g9kRound.reported = snow;
          g9k.score(roundScore(snow, g9kRound.ms / 1000));
        }
      }
      if (left <= 0) endRound('time');
    }
    document.addEventListener('visibilitychange', () => { g9kRound.last = performance.now(); });

    // Tự hạ chất lượng khi FPS thấp, trả lại dần khi máy đủ sức.
    const perf = { frames: 0, since: performance.now(), goodFor: 0, step: 0, dpr: isSoftwareGl ? 1 : QUALITY.dpr };
    const MIN_DPR = 0.6;
    function applyDpr(dpr) {
      perf.dpr = dpr;
      renderer.setPixelRatio(dpr);
      renderer.setSize(window.innerWidth, window.innerHeight);
      snowflakeMat.uniforms.uPixelRatio.value = dpr;
    }
    function degradeOnce() {
      if (snowTexOn) {
        snowTexOn = false;
        snowShaderMat.uniforms.uTexMix.value = 0.0;
      } else if (!snowTuftsReduced) {
        reduceTuftGeometry();
      } else if (perf.dpr > MIN_DPR + 0.01) {
        applyDpr(Math.max(MIN_DPR, Math.round((perf.dpr - 0.25) * 100) / 100));
      } else if (activeSnowflakeCount > 600) {
        activeSnowflakeCount = Math.max(600, Math.floor(activeSnowflakeCount / 2));
        snowflakeGeo.setDrawRange(0, activeSnowflakeCount);
      } else if (cartoonOutlinesOn) {
        cartoonOutlinesOn = false;
        cartoonOutlineMeshes.forEach((m) => { m.visible = false; });
        planetAtmoHaloMesh.visible = false;
      } else {
        return;
      }
      perf.step++;
      rememberStep();
      document.documentElement.dataset.qualityStep = String(perf.step);
    }

    // Nhớ bậc đã hạ cho lần chơi sau, riêng từng hạng máy. Quá 14 ngày thì đo lại từ đầu, để một hôm
    // máy nóng hoặc đang tiết kiệm pin không làm hình xấu mãi. ?quality=… (chụp ảnh, kiểm tra) không đọc, không ghi.
    const STEP_KEY = 'g9k.snowPlow.qualityStep';
    const STEP_DAYS = 14;
    function rememberStep() {
      if (QUALITY.forced || perf.restoring) return;
      try {
        localStorage.setItem(STEP_KEY, JSON.stringify({ tier: QUALITY.tier, step: perf.step, at: Date.now() }));
      } catch (_e) { /* chế độ riêng tư */ }
    }
    function restoreStep() {
      if (QUALITY.forced || isSoftwareGl) return;
      let saved = null;
      try { saved = JSON.parse(localStorage.getItem(STEP_KEY) || 'null'); } catch (_e) { /* chế độ riêng tư */ }
      if (!saved || saved.tier !== QUALITY.tier || !(Date.now() - saved.at < STEP_DAYS * 86400000)) return;
      const target = Math.min(12, Math.floor(Number(saved.step)) || 0);
      perf.restoring = true;
      // Ở hạng có vân tuyết, bậc đầu là gỡ vân: lúc này vân chưa nạp và perf.step > 0 thì sẽ không nạp nữa.
      for (let i = SNOW_TEX_TIER ? 1 : 0; i < target; i++) degradeOnce();
      perf.restoring = false;
      perf.step = target;
      if (target) document.documentElement.dataset.qualityStep = String(target);
    }
    function watchFps(now) {
      // Đo từ lúc đếm ngược và khi thẻ đang hiện; WebGL phần mềm đã tự giãn nhịp, không đo.
      if (isSoftwareGl || (matchState !== 'PLAYING' && matchState !== 'COUNTDOWN') || document.hidden) {
        perf.frames = 0;
        perf.since = now;
        return;
      }
      perf.frames++;
      const span = now - perf.since;
      if (span < 2000) return;
      const fps = (perf.frames * 1000) / span;
      perf.frames = 0;
      perf.since = now;
      // Hai bậc đầu hạ sớm, dưới 50 FPS: hình đổi rất ít (vân tuyết, hình cụm tuyết, một nấc độ nét).
      if (fps < (perf.step < 2 ? 50 : 40)) {
        perf.goodFor = 0;
        degradeOnce();
      } else if (fps > 57 && !QUALITY.phone) {
        perf.goodFor += span;
        if (perf.goodFor >= 10000 && perf.dpr < QUALITY.dpr - 0.01) {
          perf.goodFor = 0;
          applyDpr(Math.min(QUALITY.dpr, perf.dpr + 0.25));
          perf.step = Math.max(0, perf.step - 1);
          rememberStep();
          document.documentElement.dataset.qualityStep = String(perf.step);
        }
      } else {
        perf.goodFor = 0;
      }
    }
    restoreStep();
    window.addEventListener('resize', () => renderer.setPixelRatio(perf.dpr));

    // Điện thoại hết bộ nhớ đồ hoạ: giữ điểm đã có, báo tải lại.
    let glLost = false;
    renderer.domElement.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      glLost = true;
      endRound('lost');
      const note = document.getElementById('gl-note');
      if (note) {
        note.querySelector('p').textContent = 'Máy tạm hết bộ nhớ đồ hoạ. Tải lại trang để chơi tiếp.';
        note.hidden = false;
      }
    });
    renderer.domElement.style.touchAction = 'none';

    // Initialize Pilot 0 & Stage 1 Bosses after mpState is initialized
    selectPilot(0, true);
    spawnStageBosses(1, 1);

    // 60FPS Main Game Loop (paced with afterDraw on software WebGL)
    let lastFrameTime = performance.now();
    let totalElapsed = 0;

    function afterDraw(cb) {
      const gl = renderer.getContext();
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            window.setTimeout(() => cb(performance.now()), 80);
          }
        };
        window.setTimeout(poll, 5);
      } else {
        window.setTimeout(() => cb(performance.now()), 80);
      }
    }

    function scheduleNextFrame() {
      if (isSoftwareGl) {
        afterDraw(animate);
      } else {
        requestAnimationFrame(animate);
      }
    }

    function drawScene() {
      flushSnowHeights();
      renderer.render(scene, camera);
    }

    // Máy cảm ứng: tối đa khoảng 60 khung/giây trên màn 90 hoặc 120 Hz, cho máy mát và đỡ tốn pin.
    // Bước 1/61 giây và dung sai 4 ms để màn 60 Hz không bao giờ bị bỏ khung; mốc cộng dồn để màn 90 Hz vẫn ra 60, không tụt còn 45.
    const FRAME_STEP_MS = 1000 / 61;
    let nextFrameAt = 0;

    function animate(nowMs) {
      const now = typeof nowMs === 'number' ? nowMs : performance.now();
      if (QUALITY.touch && !isSoftwareGl) {
        if (now < nextFrameAt - 4) {
          scheduleNextFrame();
          return;
        }
        nextFrameAt = Math.max(nextFrameAt, now - FRAME_STEP_MS) + FRAME_STEP_MS;
      }
      const rawDt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) * 0.001));
      lastFrameTime = now;
      tickRound(performance.now());
      watchFps(now);

      if (hitstopTimer > 0) {
        hitstopTimer = Math.max(0, hitstopTimer - rawDt);
        if (!COOP_NO_DRAW) drawScene();
        scheduleNextFrame();
        return;
      }

      const dt = rawDt;
      totalElapsed += dt;

      snowShaderMat.uniforms.uTime.value = totalElapsed;
      audio.updateMusic(dt);

      // Update 3 · 2 · 1 · Begin Countdown
      if (matchState === 'COUNTDOWN') {
        countdownTimer -= dt;
        const step = Math.ceil(countdownTimer / 0.65);
        if (step !== countdownLastStep && step >= 0) {
          countdownLastStep = step;
          if (countdownNumeralEl) {
            countdownNumeralEl.classList.remove('pop-anim');
            void countdownNumeralEl.offsetWidth;
            countdownNumeralEl.classList.add('pop-anim');
            if (step > 0) {
              countdownNumeralEl.classList.remove('action-word');
              countdownNumeralEl.textContent = String(step);
              audio.playCountdownTick(step);
            } else {
              countdownNumeralEl.classList.add('action-word');
              countdownNumeralEl.textContent = 'Bắt đầu';
              audio.playCountdownTick('GO');
            }
          }
        }
        if (countdownTimer <= -0.35) {
          matchState = 'PLAYING';
          if (countdownOverlayEl) countdownOverlayEl.classList.remove('active');
        }
      }

      updateDriftingSnowflakes(dt, totalElapsed);
      updateRacers(dt, rawDt, totalElapsed);
      updateEnemies(dt, totalElapsed);
      updateParticlePool(dt);
      updateCamera(dt, totalElapsed);
      updateHudAndLeaderboard(dt);
      updateMultiplayerNetwork(dt);

      if (!COOP_NO_DRAW) drawScene();
      scheduleNextFrame();
    }

    scheduleNextFrame();

    // Người chơi đã bấm "Bắt đầu" trong lúc game còn tải: cú bấm đó không bị mất.
    window.snowPlowReady = true;
    if (startMissionBtnEl && startMissionBtnEl.getAttribute('aria-busy') === 'true') {
      startMissionBtnEl.removeAttribute('aria-busy');
      startMatchCountdown();
    }
})();
