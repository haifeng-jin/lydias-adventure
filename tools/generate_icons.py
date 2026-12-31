#!/usr/bin/env python3
"""Generate crisp square web/mobile/tablet Home Screen icons from Lydia's classic (可爱宝贝) Canvas 2D artwork."""
import glob
import http.server
import os
import socketserver
import struct
import subprocess
import tempfile
import threading

PROJECT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ICONS_DIR = os.path.join(PROJECT_DIR, "icons")
FAVICON_ICO = os.path.join(PROJECT_DIR, "favicon.ico")

TARGETS = [
    (512, os.path.join(ICONS_DIR, "icon-512.png")),
    (192, os.path.join(ICONS_DIR, "icon-192.png")),
    (180, os.path.join(ICONS_DIR, "apple-touch-icon.png")),
    (32, os.path.join(ICONS_DIR, "favicon-32.png")),
]


def build_render_script(size: int) -> str:
    return f"""
<script>
(function () {{
  window.addEventListener('load', function () {{
    setTimeout(function () {{
      const G = window.LydiaGame;
      const C = G.Constants;
      const P = G.Art.Primitives;
      const size = {size};
      const u = size / 512;

      document.documentElement.style.cssText = 'margin:0;padding:0;overflow:hidden;width:' + size + 'px;height:' + size + 'px;background:#efe2f6;';
      document.body.style.cssText = 'margin:0;padding:0;overflow:hidden;width:' + size + 'px;height:' + size + 'px;background:#efe2f6;';
      document.body.innerHTML = '';

      const cv = document.createElement('canvas');
      cv.width = size;
      cv.height = size;
      cv.style.cssText = 'display:block;width:' + size + 'px;height:' + size + 'px;';
      document.body.appendChild(cv);
      const ctx = cv.getContext('2d');

      // 1. Full-bleed opaque warm cream -> soft lavender background (zero transparent corners for iOS/iPadOS)
      const bg = ctx.createRadialGradient(size * 0.50, size * 0.44, size * 0.06, size * 0.50, size * 0.50, size * 0.72);
      bg.addColorStop(0, '#fffaf1');
      bg.addColorStop(0.58, '#f5e8f8');
      bg.addColorStop(1, '#e1cdef');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, size, size);

      // 2. Soft sunlit pastel halo behind Lydia (comfortably inside Android/iOS mask safe zone)
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.beginPath();
      ctx.arc(size * 0.50, size * 0.52, size * 0.385, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(182, 138, 206, 0.30)';
      ctx.lineWidth = Math.max(1, 5 * u);
      ctx.stroke();
      ctx.restore();

      // 3. Tiny gentle sparkles well inside the safe zone (skip clutter on tiny 32x32 favicon)
      if (size >= 128) {{
        P.drawFourPointStar(ctx, size * 0.21, size * 0.24, 18 * u, '#f8d264');
        P.drawFourPointStar(ctx, size * 0.80, size * 0.22, 14 * u, '#f29bc4');
        P.drawFourPointStar(ctx, size * 0.78, size * 0.74, 13 * u, '#f8d264');
        P.drawFourPointStar(ctx, size * 0.22, size * 0.72, 11 * u, '#9cd8f5');
      }}

      // 4. Crisp portrait crop of 可爱宝贝 (classic Lydia) centered on face, bangs, ribbon & bunny collar
      const previewState = {{
        phase: 'playing',
        skin: 'classic',
        pointer: {{ active: false }},
        lydia: {{
          x: 0,
          y: C.WALK_Y,
          faceDir: 1,
          animState: 'idle',
          walkPhase: 0,
          animTimer: 0,
          motion: {{ speedNorm: 0, lean: 0, hairLag: 0, skirtSway: 0 }}
        }},
        speech: {{ speaker: null, talking: false, mouthOpen: 0, energy: 0, phase: 0 }},
        skeleton: null
      }};
      const charScale = 3.98 * u;
      ctx.save();
      ctx.beginPath();
      ctx.arc(size * 0.50, size * 0.52, size * 0.382, 0, Math.PI * 2);
      ctx.clip();
      ctx.translate(size * 0.515, size * 0.565 + 162 * charScale);
      ctx.scale(charScale, charScale);
      ctx.translate(0, -C.WALK_Y);
      G.Art.Characters.drawLydia(ctx, previewState, 0.25, {{}});
      ctx.restore();
    }}, 160);
  }});
}})();
</script>
"""


def find_browser():
    cands = glob.glob(os.path.expanduser(
        "~/.cache/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell"
    ))
    return cands[0] if cands else None


def read_png_size(path: str):
    with open(path, "rb") as f:
        header = f.read(24)
    assert header[:8] == b"\x89PNG\r\n\x1a\n", f"Invalid PNG signature: {path}"
    w, h = struct.unpack(">II", header[16:24])
    return w, h


def write_png_ico(png_path: str, ico_path: str, size: int = 32):
    """Wrap a PNG image into a standard single-entry Windows/browser ICO file."""
    with open(png_path, "rb") as f:
        png_bytes = f.read()
    w_byte = 0 if size >= 256 else size
    h_byte = 0 if size >= 256 else size
    header = struct.pack("<HHH", 0, 1, 1)
    entry = struct.pack(
        "<BBBBHHII",
        w_byte, h_byte, 0, 0,
        1, 32,
        len(png_bytes),
        6 + 16,
    )
    with open(ico_path, "wb") as f:
        f.write(header + entry + png_bytes)


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=PROJECT_DIR, **kwargs)

    def do_GET(self):
        clean = self.path.split("?", 1)[0]
        if clean.startswith("/__icon_") and clean.endswith(".html"):
            size = int(clean.replace("/__icon_", "").replace(".html", ""))
            with open(os.path.join(PROJECT_DIR, "index.html"), "r", encoding="utf-8") as f:
                page = f.read()
            data = page.replace("</body>", build_render_script(size) + "\n</body>").encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return
        return super().do_GET()

    def log_message(self, fmt, *args):
        pass


def main():
    os.makedirs(ICONS_DIR, exist_ok=True)
    browser = find_browser()
    assert browser, "Headless Chromium not found"

    srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), Handler)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    try:
        with tempfile.TemporaryDirectory() as prof:
            env = dict(os.environ, HOME="/tmp", XDG_CONFIG_HOME="/tmp", XDG_CACHE_HOME="/tmp")
            for size, out_path in TARGETS:
                r = subprocess.run([
                    browser, "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage",
                    "--disable-crash-reporter", f"--user-data-dir={prof}",
                    "--hide-scrollbars", "--force-device-scale-factor=1",
                    f"--window-size={size},{size}",
                    "--virtual-time-budget=2000",
                    f"--screenshot={out_path}",
                    f"http://127.0.0.1:{port}/__icon_{size}.html",
                ], env=env, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=30)
                assert r.returncode == 0 and os.path.isfile(out_path), f"Failed rendering {out_path}"
                w, h = read_png_size(out_path)
                assert (w, h) == (size, size), f"Expected {size}x{size} for {out_path}, got {w}x{h}"
                print(f"[OK] {os.path.relpath(out_path, PROJECT_DIR)} ({w}x{h}, {os.path.getsize(out_path)} bytes)")
    finally:
        srv.shutdown()
        srv.server_close()

    write_png_ico(os.path.join(ICONS_DIR, "favicon-32.png"), FAVICON_ICO, 32)
    print(f"[OK] favicon.ico ({os.path.getsize(FAVICON_ICO)} bytes)")


if __name__ == "__main__":
    main()
