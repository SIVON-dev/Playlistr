"""Draw the Playlistr icon: one pile of songs sorted into three. Small sizes have their own pixel-aligned geometry."""
import os

import cairosvg

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'public', 'icons')
TILE, INK, DIM, AMBER = '#2b2d34', '#f0ede6', '#a9a7a0', '#f2a93b'

# size: (corner radius, column width, column x, block height, block pitch, bottom, corner of a block, blocks per column)
GEOMETRY = {
    16: (3, 4, (1, 6, 11), 2, 3, 14, 0, (2, 4, 3)),
    32: (6, 6, (4, 13, 22), 3, 5, 28, 0.5, (2, 5, 3)),
    48: (10, 10, (6, 19, 32), 4, 6, 41, 1, (3, 6, 4)),
    128: (28, 26, (20, 51, 82), 9, 13, 102, 2, (3, 6, 4)),
}


def svg(size: int) -> str:
    r, w, xs, h, pitch, bottom, rx, counts = GEOMETRY[size]
    parts = [f'<rect width="{size}" height="{size}" rx="{r}" fill="{TILE}"/>']
    for x, n, colour in zip(xs, counts, (INK, AMBER, DIM)):
        for i in range(n):
            parts.append(f'<rect x="{x}" y="{bottom - h - i * pitch}" width="{w}" height="{h}" rx="{rx}" fill="{colour}"/>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" width="{size}" height="{size}">' + ''.join(parts) + '</svg>'


os.makedirs(OUT, exist_ok=True)
for size in GEOMETRY:
    cairosvg.svg2png(svg(size).encode(), write_to=os.path.join(OUT, f'icon{size}.png'), output_width=size, output_height=size)
with open(os.path.join(HERE, '..', 'brand', 'icon.svg'), 'w') as fh:
    fh.write(svg(128) + '\n')
