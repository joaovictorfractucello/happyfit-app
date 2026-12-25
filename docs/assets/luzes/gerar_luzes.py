from pathlib import Path

import numpy as np
from PIL import Image

OUTPUT = Path(__file__).resolve().parents[3] / "apps/mobile/assets/hatch/light"
random = np.random.default_rng(7)


def smoothstep(value, start, end):
    ratio = np.clip((value - start) / (end - start), 0, 1)
    return ratio * ratio * (3 - 2 * ratio)


def polar_grid(size):
    axis = (np.arange(size) + 0.5) / size * 2 - 1
    x, y = np.meshgrid(axis, axis)
    return x, y, np.hypot(x, y), np.arctan2(y, x)


def save(name, alpha):
    dithered = np.clip(alpha, 0, 1) * 255 + random.uniform(-0.5, 0.5, alpha.shape) * (alpha > 0.002)
    pixels = np.full((*alpha.shape, 4), 255, np.uint8)
    pixels[..., 3] = np.clip(np.round(dithered), 0, 255)
    Image.fromarray(pixels).save(OUTPUT / f"{name}.webp", quality=88, alpha_quality=92, method=6)


def glow(size=320):
    _, _, radius, _ = polar_grid(size)
    edge = 1 - smoothstep(radius, 0.55, 1)
    return (0.75 * np.exp(-((radius / 0.36) ** 2)) + 0.4 * np.exp(-radius / 0.3)) * edge


def fan(width=512, height=768, apex=0.55, spread=0.42):
    x, y = np.meshgrid((np.arange(width) + 0.5) / width * 2 - 1, 1 - (np.arange(height) + 0.5) / height)
    angle = np.arctan2(x * (width / height / 2), y + apex)
    rays = np.zeros_like(angle)
    for center in np.linspace(-spread * 0.8, spread * 0.8, 13):
        middle = center + random.uniform(-0.025, 0.025)
        rays += random.uniform(0.35, 1) * np.exp(-(((angle - middle) / random.uniform(0.012, 0.045)) ** 2))
    body = np.exp(-((angle / (spread * 0.5)) ** 2))
    fade = (1 - smoothstep(y, 0.05, 1)) ** 1.25
    sides = 1 - smoothstep(np.abs(x), 0.62, 1)
    base = smoothstep(y, 0, 0.09)
    return base * (0.6 * body + 0.6 * rays * body) * fade * sides


def burst(size=768, rays=15):
    _, _, radius, angle = polar_grid(size)
    light = np.zeros_like(angle)
    for index in range(rays):
        center = (index + random.uniform(-0.22, 0.22)) / rays * 2 * np.pi - np.pi
        distance = np.abs((angle - center + np.pi) % (2 * np.pi) - np.pi)
        half_width = random.uniform(0.06, 0.13)
        reach = random.uniform(0.72, 1)
        ray = 1 - smoothstep(distance, half_width * 0.55, half_width)
        light = np.maximum(light, ray * (1 - smoothstep(radius, 0.12, reach)) * random.uniform(0.7, 1))
    return light * 0.85


def ring(size=512):
    _, _, radius, _ = polar_grid(size)
    inside = np.exp(-(((0.9 - radius) / 0.1).clip(0) ** 1.3)) * (radius <= 0.9)
    outside = np.exp(-(((radius - 0.9) / 0.03) ** 2)) * (radius > 0.9)
    return (inside + outside) * (1 - smoothstep(radius, 0.95, 1))


def spark(size=96):
    x, y, radius, _ = polar_grid(size)
    arms = np.exp(-np.abs(x) / 0.045 - np.abs(y) / 0.34) + np.exp(-np.abs(y) / 0.045 - np.abs(x) / 0.34)
    return (arms * 1.5 + 0.8 * np.exp(-((radius / 0.17) ** 2))) * (1 - smoothstep(radius, 0.7, 1))


OUTPUT.mkdir(parents=True, exist_ok=True)
for texture in (glow, fan, burst, ring, spark):
    save(texture.__name__, texture())
