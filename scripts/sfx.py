# Synthesizes the chat sounds into public/sfx/ (original, no samples).
# Usage: python scripts/sfx.py
import os
import wave
import numpy as np

SR = 48000
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "sfx")
os.makedirs(OUT, exist_ok=True)


def save(name, x):
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.9
    data = (x * 32767).astype(np.int16)
    with wave.open(os.path.join(OUT, name), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())


def blip(f0, f1, dur, decay):
    t = np.arange(int(SR * dur)) / SR
    f = np.linspace(f0, f1, t.size)
    ph = 2 * np.pi * np.cumsum(f) / SR
    env = np.exp(-t * decay) * np.minimum(1, t / 0.003)
    return np.sin(ph) * env + 0.25 * np.sin(2 * ph) * env


# received: two soft rising notes
recv = np.concatenate([blip(880, 940, 0.07, 45), np.zeros(int(SR * 0.025)), blip(1320, 1400, 0.14, 30)])
save("recv.wav", recv)

# sent: a quick upward "bloop"
save("send.wav", blip(500, 1100, 0.12, 32))

# keys: random soft clicks for ~4 s (cut to length in the video)
rng = np.random.default_rng(7)
keys = np.zeros(SR * 4)
pos = 0
while pos < keys.size - SR // 10:
    n = int(SR * 0.012)
    t = np.arange(n) / SR
    click = rng.normal(0, 1, n) * np.exp(-t * 600)
    click += np.sin(2 * np.pi * rng.uniform(1800, 2600) * t) * np.exp(-t * 500) * 0.6
    keys[pos:pos + n] += click * rng.uniform(0.5, 1.0)
    pos += int(SR * rng.uniform(0.07, 0.16))
save("keys.wav", keys)
print("wrote", os.listdir(OUT))
