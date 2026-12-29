"""Generate the landscape shader's albedo and a registration guide from local DEMs."""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
from terrain import MAP, SUN, Relief, sat


def albedo(model):
    # The Snow Sim sampler is linear over the pistes, then compresses the
    # whole skyline into its outer ring. Invert that projection at texel centres.
    cx, cy, width, focus, bend = MAP
    pixels = 3072
    axis = (np.arange(pixels, dtype="f") + .5 - pixels / 2) * width / pixels
    d = np.maximum(0, abs(axis) - focus)
    axis += np.sign(axis) * d**2 / (bend - d)
    z = np.empty((pixels, pixels), dtype="f")
    wood = np.empty_like(z)
    for start in range(0, pixels, 192):
        rows = slice(start, start + 192)
        x, y = np.meshgrid(axis + cx, cy - axis[rows])
        z[rows] = model.heights(x, y)
        wood[rows] = model.trees(x, y, z[rows])

    south, east = np.gradient(z, axis, axis)
    incline = np.hypot(south, east)
    cosine = (SUN[1] - SUN[0] * east - SUN[2] * south) / np.hypot(1, incline)
    rng = np.random.default_rng(16001800)
    grain = rng.standard_normal(z.shape, dtype="f")
    contrast = z - gaussian_filter(z, 2.4)
    spurs = contrast / np.sqrt(np.gradient(axis)[:, None] * np.gradient(axis))
    cliffs = sat((incline - .54 + .23 * spurs + .052 * grain) * 5.5)
    fir = sat(wood * (1.3 + .24 * grain) + gaussian_filter(wood, 1.7) * .7)
    fir *= sat((1.05 - incline) * 3)
    # Slope-directed ambient occlusion, with long afternoon shadows on the snow.
    shade = np.zeros_like(z)
    tops = z + 10 * fir
    for radius in (2, 4, 7, 11, 18, 32, 54, 95, 162, 256, 420):
        dx, dy = round(-SUN[0] * radius), round(SUN[2] * radius)
        run = np.hypot((axis[dx:] - axis[:-dx])[None, :], (axis[dy:] - axis[:-dy])[:, None])
        gap = tops[dy:, :-dx] - tops[:-dy, dx:]
        patch = shade[:-dy, dx:]
        np.maximum(patch, sat((gap / run - SUN[1]) * 6), out=patch)
    light = (.94 + .048 * grain) * (1 - .885 * cliffs) * (1 - .925 * fir)
    light *= .48 + .56 * sat(1.43 * cosine + .26)
    rgb = np.empty((*z.shape, 3), dtype="u1")
    for channel, (snow, canopy, blue) in enumerate(((.92, .63, .6), (.97, .88, .43), (1.08, .96, .24))):
        linear = light * (snow + fir * (canopy - snow)) * (1 - shade * blue)
        rgb[:, :, channel] = 255 * sat(linear)**(1 / 2.2)
    Image.fromarray(rgb).save("src/relief.webp", quality=89)


def guide(model):
    # Orthographic survey render viewed from the north-west. World space is
    # compressed behind the ridge only, leaving the marked ski area unchanged.
    w, h = 2000, 1200
    across = ((np.arange(w) + .5) / w - .65) * 4450
    depth = np.arange(-3360, 2650, 2)[:, None]
    e = (-.36 * across + .933 * depth) / (.36**2 + .933**2)
    n = (-.933 * across - .36 * depth) / (.36**2 + .933**2)
    z = model.ground(e, n)
    trees = model.trees(e, n, z)
    height = .50 * np.minimum(depth, 150) + .94 * (z - 2100)
    # Approximate the skyline with decreasing scale beyond the watershed.
    height += .09 * np.maximum(0, depth - 150)
    pos = (.29 - height / 3000) * h
    rng = np.random.default_rng(73700)
    grain = rng.standard_normal(z.shape, dtype="f")
    along, right = np.gradient(z, 2, 4450/w)
    slope = np.hypot(along, right)
    light = sat((.56 + .4 * along + .69 * right) / np.hypot(1, slope))
    rock = sat((slope - .57 + .09 * grain) * 4)
    wood = sat((trees + gaussian_filter(trees, 1.4) * .8) * (1.16 + grain * .26))
    # Mark village footprints, keeping every building in the survey frame.
    import json
    from PIL import ImageDraw
    town = Image.new("L", (w, len(depth)))
    draw = ImageDraw.Draw(town)
    for x, y, _, length, width, *_ in json.loads(Path("public/les-arcs/valley.json").read_text()):
        u = (.65 + (-.36 * x - .933 * y) / 4450) * w
        v = (3360 + .933 * x - .36 * y) / 2
        a, b = length / 5, width / 4
        draw.rectangle((u-a, v-b, u+a, v+b), fill=255, outline=145)
    houses = np.asarray(town) / 255
    # Each column holds the visible profile. Discard faces hidden by a closer ridge.
    visible = np.diff(np.minimum.accumulate(pos, axis=0), axis=0, prepend=h+1) < 0
    output = np.zeros((h, w, 3), dtype="u1")
    y = np.arange(h)
    for ch, (sky, shadow, lit, cliff, forest, building) in enumerate([
        (55, 121, 255, 75, 16, 189), (147, 168, 251, 95, 71, 100), (211, 210, 235, 113, 78, 42),
    ]):
        colour = shadow + (lit - shadow) * light * 1.3 + grain * 4
        colour += (cliff + 94 * light - colour) * rock
        colour += (forest + light * 55 + grain * 27 - colour) * wood
        colour += (building - colour) * houses
        colour += (209 - colour) * .47 * sat((depth - 150) / 2200)
        for col in range(w):
            valid = visible[:, col]
            output[:, col, ch] = np.interp(y, pos[valid, col][::-1], colour[valid, col][::-1], left=sky).clip(0, 255)
    Image.fromarray(output).save(".check/survey.png")


if __name__ == "__main__":
    relief = Relief()
    guide(relief)
    albedo(relief)
