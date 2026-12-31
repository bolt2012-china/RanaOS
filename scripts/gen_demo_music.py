#!/usr/bin/env python3
"""Generate Breakout game stereo WAV BGM tracks for RanaOS.

Produces 3 upbeat 48 kHz 16-bit stereo WAV tracks for the Breakout GBA game:
  - 02_starlight_run.wav  (Breakout default #1: energetic A-minor chiptune)
  - 03_matcha_breeze.wav  (Breakout track #2: cheerful C-major melody)
  - 04_neon_arcade.wav    (Breakout track #3: bright F-major synth-arcade)

RanaPet (Game 2) uses resources/music/01_haruhikage.wav as its dedicated BGM.
"""

import math
import os
import struct
import wave

SR = 48000


def note_freq(midi):
    return 440.0 * (2.0 ** ((midi - 69) / 12.0))


def synth_track(path, bpm, melody, bass, chords):
    beat_sec = 60.0 / bpm
    total_beats = sum(d for _, d in melody)
    total_samples = int(total_beats * beat_sec * SR)
    buf_l = [0.0] * total_samples
    buf_r = [0.0] * total_samples

    # 1. Lead melody (warm pulse + sine harmonic)
    t_beat = 0.0
    for midi, dur in melody:
        if midi > 0:
            f = note_freq(midi)
            s0 = int(t_beat * beat_sec * SR)
            s1 = min(total_samples, int((t_beat + dur * 0.92) * beat_sec * SR))
            length = max(1, s1 - s0)
            for i in range(s0, s1):
                t = (i - s0) / SR
                env = min(1.0, t / 0.015) * math.exp(-2.2 * (i - s0) / length)
                val = 0.34 * env * (
                    0.65 * math.sin(2 * math.pi * f * t)
                    + 0.25 * math.sin(4 * math.pi * f * t)
                    + 0.10 * (1.0 if math.sin(2 * math.pi * f * t) >= 0 else -1.0)
                )
                buf_l[i] += val * 0.95
                buf_r[i] += val * 1.05
        t_beat += dur

    # 2. Bassline (triangle-ish warm low end)
    t_beat = 0.0
    for midi, dur in bass:
        if midi > 0:
            f = note_freq(midi)
            s0 = int(t_beat * beat_sec * SR)
            s1 = min(total_samples, int((t_beat + dur * 0.95) * beat_sec * SR))
            for i in range(s0, s1):
                t = (i - s0) / SR
                env = min(1.0, t / 0.01) * math.exp(-1.5 * t)
                val = 0.30 * env * (0.8 * math.sin(2 * math.pi * f * t) + 0.2 * math.sin(6 * math.pi * f * t))
                buf_l[i] += val
                buf_r[i] += val
        t_beat += dur

    # 3. Soft stereo arpeggio chords
    t_beat = 0.0
    for notes, dur in chords:
        s0 = int(t_beat * beat_sec * SR)
        s1 = min(total_samples, int((t_beat + dur) * beat_sec * SR))
        for i in range(s0, s1):
            t = (i - s0) / SR
            env = min(1.0, t / 0.04) * math.exp(-1.1 * t)
            for k, m in enumerate(notes):
                f = note_freq(m)
                v = 0.10 * env * math.sin(2 * math.pi * f * t)
                pan = 0.35 if (k % 2 == 0) else 0.65
                buf_l[i] += v * (1.0 - pan) * 1.4
                buf_r[i] += v * pan * 1.4
        t_beat += dur

    os.makedirs(os.path.dirname(path), exist_ok=True)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        raw = bytearray(total_samples * 4)
        for i in range(total_samples):
            l = max(-32000, min(32000, int(buf_l[i] * 26000)))
            r = max(-32000, min(32000, int(buf_r[i] * 26000)))
            struct.pack_into("<hh", raw, i * 4, l, r)
        wf.writeframes(raw)
    print("[gen_music] Generated %s (%.1fs, %d bytes)" % (path, total_samples / SR, len(raw) + 44))


def main():
    out_dir = os.path.join(os.path.dirname(__file__), "..", "resources", "music")

    # Track 1: Upbeat cheerful C-major melody ("Matcha Breeze", ~10.7s seamless loop)
    melody1 = [
        (72, 0.5), (76, 0.5), (79, 0.5), (84, 0.5), (83, 0.5), (79, 0.5), (76, 1.0),
        (74, 0.5), (77, 0.5), (81, 0.5), (79, 0.5), (77, 0.5), (76, 0.5), (74, 1.0),
        (72, 0.5), (74, 0.5), (76, 0.5), (79, 0.5), (81, 0.5), (84, 0.5), (83, 1.0),
        (79, 0.5), (76, 0.5), (74, 0.5), (76, 0.5), (72, 2.0),
        (79, 0.5), (81, 0.5), (83, 0.5), (84, 0.5), (86, 0.5), (84, 0.5), (83, 1.0),
        (81, 0.5), (79, 0.5), (76, 0.5), (74, 0.5), (76, 1.0), (79, 1.0),
    ]
    bass1 = [
        (48, 2.0), (55, 2.0), (50, 2.0), (55, 2.0),
        (48, 2.0), (53, 2.0), (55, 2.0), (48, 2.0),
        (53, 2.0), (55, 2.0), (52, 2.0), (55, 2.0),
    ]
    chords1 = [
        ([60, 64, 67], 4.0), ([62, 65, 69], 4.0),
        ([60, 64, 67], 2.0), ([65, 69, 72], 2.0), ([67, 71, 74], 2.0), ([60, 64, 67], 2.0),
        ([65, 69, 72], 2.0), ([67, 71, 74], 2.0), ([64, 67, 71], 2.0), ([67, 71, 74], 2.0),
    ]
    # Breakout Track 2: Cheerful C-major melody ("Matcha Breeze", restored)
    synth_track(os.path.join(out_dir, "03_matcha_breeze.wav"), 135, melody1, bass1, chords1)

    # Breakout Track 1 (default): Energetic A-minor arcade chiptune ("Starlight Run")
    melody2 = [
        (69, 0.5), (72, 0.5), (76, 0.5), (79, 0.5), (81, 1.0), (79, 0.5), (76, 0.5),
        (74, 0.5), (76, 0.5), (79, 0.5), (76, 0.5), (74, 1.0), (72, 1.0),
        (69, 0.5), (72, 0.5), (76, 0.5), (81, 0.5), (83, 1.0), (81, 0.5), (79, 0.5),
        (76, 0.5), (74, 0.5), (72, 0.5), (71, 0.5), (69, 2.0),
    ]
    bass2 = [
        (45, 1.0), (45, 1.0), (48, 1.0), (48, 1.0),
        (50, 1.0), (50, 1.0), (48, 1.0), (47, 1.0),
        (45, 1.0), (45, 1.0), (53, 1.0), (55, 1.0),
        (52, 1.0), (52, 1.0), (45, 2.0),
    ]
    chords2 = [
        ([57, 60, 64], 4.0), ([62, 65, 69], 4.0),
        ([57, 60, 64], 2.0), ([65, 69, 72], 2.0), ([64, 68, 71], 2.0), ([57, 60, 64], 2.0),
    ]
    synth_track(os.path.join(out_dir, "02_starlight_run.wav"), 150, melody2, bass2, chords2)

    # Breakout Track 3: Bright F-major retro arcade synth ("Neon Arcade")
    melody3 = [
        (65, 0.5), (69, 0.5), (72, 0.5), (77, 0.5), (76, 0.5), (72, 0.5), (69, 1.0),
        (70, 0.5), (74, 0.5), (77, 0.5), (79, 0.5), (77, 1.0), (74, 1.0),
        (72, 0.5), (76, 0.5), (79, 0.5), (81, 0.5), (79, 0.5), (76, 0.5), (72, 1.0),
        (74, 0.5), (72, 0.5), (70, 0.5), (69, 0.5), (65, 2.0),
    ]
    bass3 = [
        (41, 1.0), (45, 1.0), (48, 1.0), (41, 1.0),
        (46, 1.0), (50, 1.0), (46, 1.0), (48, 1.0),
        (48, 1.0), (52, 1.0), (55, 1.0), (48, 1.0),
        (46, 1.0), (48, 1.0), (41, 2.0),
    ]
    chords3 = [
        ([53, 57, 60], 4.0), ([58, 62, 65], 4.0),
        ([60, 64, 67], 4.0), ([58, 62, 65], 2.0), ([53, 57, 60], 2.0),
    ]
    synth_track(os.path.join(out_dir, "04_neon_arcade.wav"), 144, melody3, bass3, chords3)


if __name__ == "__main__":
    main()
