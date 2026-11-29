"""Draws the app icons (a route from the centre to a snowflake on a dark square, as in public/favicon.svg).

Run after changing the drawing, from the project folder:  py tools/make_icons.py
The PNG files it writes into public/icons/ are committed, with their addresses in the manifest and index.html; nothing
runs at build time. Needs Pillow (pip install pillow).
"""
import re
from hashlib import sha256
from io import BytesIO
from math import cos, pi, sin
from pathlib import Path

from PIL import Image, ImageDraw

INK = (14, 42, 51, 255)  # #0e2a33
WHITE = (238, 247, 248, 255)  # #eef7f8
GREEN = (47, 166, 115, 255)  # #2fa673
CYAN = (111, 211, 227, 255)  # #6fd3e3
SUPER = 4  # draw four times larger, then shrink: smooth edges

# Everything below is on the 64 x 64 grid of the favicon.
Point = tuple[float, float]


def line(a: Point, b: Point) -> list[Point]:
    """Points close together along a straight line."""
    steps = max(1, int(max(abs(b[0] - a[0]), abs(b[1] - a[1])) * 24))
    return [(a[0] + (b[0] - a[0]) * i / steps, a[1] + (b[1] - a[1]) * i / steps) for i in range(steps + 1)]


def arc(centre: Point, radius: float, start: float, end: float) -> list[Point]:
    """Points close together along an arc; angles in degrees, clockwise from the right (y points down)."""
    steps = int(abs(end - start) * radius / 2) + 1
    angles = [(start + (end - start) * i / steps) * pi / 180 for i in range(steps + 1)]
    return [(centre[0] + radius * cos(a), centre[1] + radius * sin(a)) for a in angles]


def route() -> list[Point]:
    """The S-shaped route from the centre."""
    return (
        line((16, 48.5), (36.5, 48.5))
        + arc((36.5, 40.75), 7.75, 90, -90)
        + line((36.5, 33), (25, 33))
        + arc((25, 25.25), 7.75, 90, 270)
        + line((25, 17.5), (29.5, 17.5))
    )


def snowflake(cx: float, cy: float, radius: float, branch: float) -> list[Point]:
    """Six arms, each with a small fork near its end."""
    points: list[Point] = []
    for arm in range(6):
        a = pi / 3 * arm - pi / 2
        joint = (cx + cos(a) * radius * 0.58, cy + sin(a) * radius * 0.58)
        points += line((cx, cy), (cx + cos(a) * radius, cy + sin(a) * radius))
        for turn in (pi / 4, -pi / 4):
            points += line(joint, (joint[0] + cos(a + turn) * branch, joint[1] + sin(a + turn) * branch))
    return points


def draw(size: int, rounded: bool, content_scale: float) -> Image.Image:
    big = size * SUPER
    img = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if rounded:
        d.rounded_rectangle((0, 0, big - 1, big - 1), radius=big * 14 // 64, fill=INK)
    else:
        d.rectangle((0, 0, big, big), fill=INK)
    unit = big / 64 * content_scale
    offset = big * (1 - content_scale) / 2

    def dot(point: Point, radius: float, colour: tuple[int, int, int, int]) -> None:
        x, y = offset + point[0] * unit, offset + point[1] * unit
        d.ellipse((x - radius * unit, y - radius * unit, x + radius * unit, y + radius * unit), fill=colour)

    # A thick line with round ends and joints is a row of overlapping dots.
    for point in route():
        dot(point, 5 / 2, WHITE)
    dot((15.5, 48.5), 5.5, GREEN)
    for point in snowflake(44.5, 18, 9.5, 3):
        dot(point, 3 / 2, CYAN)
    # A palette is plenty for a flat drawing (colours move by at most a step) and makes the files several times smaller.
    return img.resize((size, size), Image.LANCZOS).quantize(colors=256, method=Image.Quantize.FASTOCTREE)


def save(picture: Image.Image, stem: str, root: Path) -> None:
    """Writes a picture under a name that holds its fingerprint, and writes that address where it is used.

    Chrome 144 and later take an installed app's icon as unchanged while its address is unchanged, and do not fetch the
    picture again. With the fingerprint in the name, a redrawn icon always has a new address (vite-plugins/icons.test.ts
    fails otherwise).
    """
    buffer = BytesIO()
    picture.save(buffer, "PNG", optimize=True)
    data = buffer.getvalue()
    name = f"{stem}.{sha256(data).hexdigest()[:8]}.png"
    out = root / "public" / "icons"
    for old in out.glob(f"{stem}*.png"):
        old.unlink()
    (out / name).write_bytes(data)
    address = re.compile(rf"/icons/{re.escape(stem)}(\.[0-9a-f]{{8}})?\.png".encode())
    for page in (root / "public" / "manifest.webmanifest", root / "index.html"):
        # Bytes in and out, so that the file keeps its line endings.
        page.write_bytes(address.sub(f"/icons/{name}".encode(), page.read_bytes()))
    print(name, len(data), "bytes")


def main() -> None:
    root = Path(__file__).resolve().parent.parent
    (root / "public" / "icons").mkdir(parents=True, exist_ok=True)
    save(draw(192, rounded=True, content_scale=1.0), "icon-192", root)
    save(draw(512, rounded=True, content_scale=1.0), "icon-512", root)
    # Maskable: the system crops it to a circle or squircle, so keep the drawing inside the central 80 %.
    save(draw(512, rounded=False, content_scale=0.8), "maskable-512", root)
    # iOS rounds the corners itself.
    save(draw(180, rounded=False, content_scale=1.0), "apple-touch-icon", root)


if __name__ == "__main__":
    main()
