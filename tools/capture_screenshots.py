#!/usr/bin/env python3
"""
Capture high-resolution screenshots of all scenes, characters, props, and live UI
for visual inspection of 《Lydia 的上学大冒险》.

Usage:
  python3 tools/capture_screenshots.py --out /path/to/output_dir
"""

import argparse
import glob
import http.server
import os
import shutil
import socketserver
import subprocess
import sys
import tempfile
import threading
import urllib.parse

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

SHOT_HARNESS_HTML = r"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>Screenshot Harness</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: 1280px; height: 720px; overflow: hidden; background: #1e2130; }
    canvas { display: block; width: 1280px; height: 720px; }
  </style>
</head>
<body>
  <canvas id="shot-canvas" width="1280" height="720"></canvas>

  <script src="js/engine/constants.js"></script>
  <script src="js/engine/audio.js"></script>
  <script src="js/engine/dialogue.js"></script>
  <script src="js/engine/stage-renderer.js"></script>
  <script src="js/engine/game-engine.js"></script>

  <script src="js/art/primitives.js"></script>
  <script src="js/art/props.js"></script>
  <script src="js/art/characters.js"></script>
  <script src="js/art/ui-icons.js"></script>

  <script src="js/scenes/level1-scenes.js"></script>
  <script src="js/scenes/level2-scenes.js"></script>

  <script src="js/content/characters-meta.js"></script>
  <script src="js/content/level1/dialogues.js"></script>
  <script src="js/content/level1/rooms.js"></script>
  <script src="js/content/level1/plot.js"></script>
  <script src="js/content/level2/dialogues.js"></script>
  <script src="js/content/level2/rooms.js"></script>
  <script src="js/content/level2/plot.js"></script>

  <script>
  (function () {
    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot') || 'l1_bedroom';
    const canvas = document.getElementById('shot-canvas');
    const ctx = canvas.getContext('2d');
    const G = window.LydiaGame;
    const C = G.Constants;
    const P = G.Art.Primitives;
    const Props = G.Art.Props;
    const Chars = G.Art.Characters;
    const t = 1.6;

    function baseState(level, room, spawnX, faceDir, plotOverrides, lydiaOverrides) {
      const lvDef = level === 2 ? G.Content.Level2 : G.Content.Level1;
      const plot = lvDef.createPlotState();
      if (plotOverrides) {
        Object.keys(plotOverrides).forEach(function (k) {
          if (k === 'holding' || k === 'inventory') {
            plot[k] = Object.assign({}, plot[k], plotOverrides[k]);
          } else {
            plot[k] = plotOverrides[k];
          }
        });
      }
      return {
        level: level,
        phase: 'playing',
        currentRoom: room,
        visitedRooms: {},
        plot: plot,
        lydia: Object.assign({
          x: spawnX,
          y: C.WALK_Y,
          targetX: spawnX,
          faceDir: faceDir || 1,
          animState: 'idle',
          animTimer: 0,
          walkPhase: 0,
          stepTimer: 0,
          pendingAction: null
        }, lydiaOverrides || {}),
        dialogue: { blocking: false },
        hoveredHotspotId: null,
        hintTimer: 0,
        tapRipple: null,
        particles: [],
        transition: { active: false, alpha: 0 },
        ending: { stage: null, timer: 0, carOffsetX: 0, doorOpen: 0, headlightsOn: false, puffTimer: 0 },
        stats: { startTime: Date.now(), roomChanges: 0, inspections: 0 }
      };
    }

    function drawStudioHeader(title, subtitle) {
      const grad = ctx.createLinearGradient(0, 0, 0, 720);
      grad.addColorStop(0, '#fbf5e8');
      grad.addColorStop(1, '#ede1cb');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1280, 720);

      P.fillStrokeRounded(ctx, 28, 22, 1224, 676, 22, 'rgba(255,252,246,0.68)', '#d2c0a3', 2.4);
      ctx.fillStyle = C.INK;
      ctx.font = '800 28px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(title, 58, 60);
      ctx.fillStyle = '#7b686e';
      ctx.font = '600 16px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText(subtitle, 58, 92);
    }

    function drawCardLabel(x, y, text) {
      ctx.fillStyle = C.INK;
      ctx.font = '700 16px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, x, y);
    }

    function renderCharacterGallery() {
      drawStudioHeader('角色立绘总览 · Characters Showcase', '全部 7 位游戏角色统一比例与表情细节检验（Lydia 三种状态 + 家人、老师与小伙伴们）');

      // Row 1: Kids (Lydia x3 + Yuan Yuan + Joyce + Classmate) — clean uniform height!
      const floorY1 = 338;
      ctx.strokeStyle = 'rgba(130, 108, 90, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(60, floorY1 + 8);
      ctx.lineTo(1220, floorY1 + 8);
      ctx.stroke();

      const fakeLydia = function (x, animState, items) {
        const st = baseState(1, 'bedroom', x, 1, {}, { animState: animState });
        ctx.save();
        ctx.translate(0, floorY1 - C.WALK_Y);
        Chars.drawLydia(ctx, st, t, items);
        ctx.restore();
      };

      fakeLydia(145, 'idle', {});
      drawCardLabel(145, floorY1 + 32, 'Lydia（日常待机）');

      fakeLydia(330, 'idle', { backpack: true, lunch: true });
      drawCardLabel(330, floorY1 + 32, 'Lydia（书包+午饭）');

      fakeLydia(525, 'happy', { backpack: true, artwork: true });
      drawCardLabel(525, floorY1 + 32, 'Lydia（举太阳花）');

      Chars.drawYuanYuan(ctx, 735, floorY1, t);
      drawCardLabel(735, floorY1 + 32, 'Yuan Yuan');

      Chars.drawJoyce(ctx, 925, floorY1, t);
      drawCardLabel(925, floorY1 + 32, 'Joyce');

      Chars.drawClassmate(ctx, 1115, floorY1, true, t);
      drawCardLabel(1115, floorY1 + 32, '小伙伴（开心）');

      // Row 2: Tall Adults (Mom idle, Mom remind, 孟老师, Ms. Sonali) + Worried Classmate (scaled 0.85 so plenty of headroom!)
      const floorY2 = 648;
      ctx.beginPath();
      ctx.moveTo(60, floorY2 + 8);
      ctx.lineTo(1220, floorY2 + 8);
      ctx.stroke();

      const drawScaled = function (x, fn) {
        ctx.save();
        ctx.translate(x, floorY2);
        ctx.scale(0.84, 0.84);
        fn();
        ctx.restore();
      };

      drawScaled(180, function () { Chars.drawMom(ctx, 0, 0, -1, 'idle', t); });
      drawCardLabel(180, floorY2 + 30, '妈妈（待机）');

      drawScaled(400, function () { Chars.drawMom(ctx, 0, 0, -1, 'remind', t); });
      drawCardLabel(400, floorY2 + 30, '妈妈（提醒）');

      drawScaled(640, function () { Chars.drawTeacherMeng(ctx, 0, 0, -1, 'wave', t); });
      drawCardLabel(640, floorY2 + 30, '孟老师（D8 老师）');

      drawScaled(880, function () { Chars.drawMsSonali(ctx, 0, 0, -1, t); });
      drawCardLabel(880, floorY2 + 30, 'Ms. Sonali（D7 老师）');

      drawScaled(1105, function () { Chars.drawClassmate(ctx, 0, 0, false, t); });
      drawCardLabel(1105, floorY2 + 30, '小伙伴（找皮球）');
    }

    function renderPropsGallery() {
      drawStudioHeader('物品与设施总览 · Props & Fixtures Showcase', '核心可拾取道具、校园门牌、家庭汽车（含驾驶位妈妈与乘客 Lydia）及操场设施');

      // Top row cards (small collectibles & props)
      const topCards = [
        { x: 130, y: 210, label: '小书包', fn: function () { Props.drawBackpack(ctx, 130, 192, 1.05); } },
        { x: 290, y: 210, label: '午饭便当', fn: function () { Props.drawLunchBox(ctx, 290, 198, 1.05); } },
        { x: 450, y: 210, label: '太阳花画作', fn: function () { Props.drawSunflowerPainting(ctx, 450, 194, 1.05); } },
        { x: 605, y: 210, label: '彩色小皮球', fn: function () { Props.drawBall(ctx, 605, 196, 36); } },
        { x: 755, y: 210, label: '小兔玩偶', fn: function () { Props.drawPlushBunny(ctx, 755, 206, 1.35); } },
        { x: 910, y: 210, label: '小闹钟', fn: function () { Props.drawAlarmClock(ctx, 910, 198, 1.35); } },
        { x: 1095, y: 210, label: '粉色滑板车', fn: function () { Props.drawPinkScooter(ctx, 1095, 228, 0.8); } }
      ];
      topCards.forEach(function (c) {
        P.fillStrokeRounded(ctx, c.x - 68, 128, 136, 148, 14, '#fffaf0', '#d9c7aa', 1.8);
        c.fn();
        drawCardLabel(c.x, 260, c.label);
      });

      // Bottom left: Family car with Mom & Lydia clearly visible inside windows!
      P.fillStrokeRounded(ctx, 56, 314, 448, 352, 16, '#eef5f8', '#b8cdd8', 2);
      Props.drawFamilyCar(ctx, {
        x: 78,
        y: 558,
        scale: 0.9,
        offsetX: 0,
        doorOpen: 0,
        headlightsOn: true,
        showMom: true,
        lydiaInCar: true,
        t: t,
        bouncing: false
      });
      drawCardLabel(280, 646, '家里的汽车（妈妈驾驶 + Lydia 乘车）');

      // Bottom middle: Playground slide + sandbox + signpost
      P.fillStrokeRounded(ctx, 524, 314, 386, 352, 16, '#eff7ee', '#b5cfb4', 2);
      ctx.save();
      ctx.translate(540, 290);
      ctx.scale(0.84, 0.84);
      Props.drawPlaygroundSlide(ctx, 10, 68);
      Props.drawSandbox(ctx, 210, 272, 148);
      Props.drawSignpost(ctx, 356, 268);
      ctx.restore();
      drawCardLabel(717, 646, '大滑梯 · 沙坑城堡 · 校园指路牌');

      // Bottom right: School Door D8 + Lush Bush
      P.fillStrokeRounded(ctx, 930, 314, 296, 352, 16, '#fbf3e4', '#d9c7aa', 2);
      ctx.save();
      ctx.translate(946, 344);
      ctx.scale(0.76, 0.76);
      Props.drawSchoolDoor(ctx, 24, 58, 175, 292, 'D8 ★', 'Lydia 的教室', '#e07a5f', true, 'sunflower');
      P.drawLushBush(ctx, 280, 286, 0.85, 'afternoon');
      Props.drawBall(ctx, 278, 294, 18);
      ctx.restore();
      drawCardLabel(1078, 646, 'D8 教室门牌 · 灌木丛与小皮球');
    }

    function renderLydiaPosesGallery() {
      drawStudioHeader('Lydia 左右朝向与层次检验 · Lydia Facing & Layering Check', '上排：向右（faceDir = +1）｜下排：向左（faceDir = -1）——近侧手臂与近侧腿始终在前景层');

      const drawRow = function (faceDir, floorY) {
        ctx.strokeStyle = 'rgba(130, 108, 90, 0.25)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(60, floorY + 8);
        ctx.lineTo(1220, floorY + 8);
        ctx.stroke();

        const poses = [
          { x: 155, label: '待机 Idle', anim: 'idle', phase: 0, items: {} },
          { x: 365, label: '迈步 A', anim: 'walk', phase: 1.35, items: { backpack: true } },
          { x: 575, label: '迈步 B', anim: 'walk', phase: -1.35, items: { backpack: true } },
          { x: 785, label: '书包 + 午饭', anim: 'idle', phase: 0, items: { backpack: true, lunch: true } },
          { x: 995, label: '举太阳花', anim: 'idle', phase: 0, items: { backpack: true, artwork: true } },
          { x: 1165, label: '开心', anim: 'happy', phase: 0, items: {} }
        ];
        poses.forEach(function (p) {
          const st = baseState(1, 'bedroom', p.x, faceDir, {}, { animState: p.anim, walkPhase: p.phase });
          ctx.save();
          ctx.translate(0, floorY - C.WALK_Y);
          Chars.drawLydia(ctx, st, t, p.items);
          ctx.restore();
          drawCardLabel(p.x, floorY + 30, (faceDir > 0 ? '→ ' : '← ') + p.label);
        });
      };

      drawRow(1, 345);
      drawRow(-1, 635);
    }

    const SCENES = {
      l1_bedroom: function () {
        const st = baseState(1, 'bedroom', 350, 1);
        G.StageRenderer.render(ctx, G.Content.Level1, st, t);
      },
      l1_kitchen: function () {
        const st = baseState(1, 'kitchen', 470, 1, { inventory: { backpack: true, lunch: false } });
        G.StageRenderer.render(ctx, G.Content.Level1, st, t);
      },
      l1_garage: function () {
        const st = baseState(1, 'garage', 450, 1, { inventory: { backpack: true, lunch: true } });
        G.StageRenderer.render(ctx, G.Content.Level1, st, t);
      },
      l2_dropoff_morning: function () {
        const st = baseState(2, 'dropoff', 465, 1, { stage: 'maze', dropoffCarVisible: true });
        G.StageRenderer.render(ctx, G.Content.Level2, st, t);
      },
      l2_courtyard: function () {
        const st = baseState(2, 'courtyard', 515, 1, { stage: 'maze' });
        G.StageRenderer.render(ctx, G.Content.Level2, st, t);
      },
      l2_corridor_west: function () {
        const st = baseState(2, 'corridor_west', 510, -1, { stage: 'maze' });
        G.StageRenderer.render(ctx, G.Content.Level2, st, t);
      },
      l2_corridor_east: function () {
        const st = baseState(2, 'corridor_east', 495, 1, { stage: 'maze' });
        G.StageRenderer.render(ctx, G.Content.Level2, st, t);
      },
      l2_classroom_d7: function () {
        const st = baseState(2, 'classroom_d7', 275, 1, { stage: 'maze' });
        G.StageRenderer.render(ctx, G.Content.Level2, st, t);
      },
      l2_classroom_d8_art: function () {
        const st = baseState(2, 'classroom', 475, 1, {
          stage: 'art_class',
          holding: { backpack: false, lunch: false, paper: false, crayons: false, artwork: false, ball: false },
          cubbyHasBackpack: true,
          shelfHasLunch: true
        });
        G.StageRenderer.render(ctx, G.Content.Level2, st, t);
      },
      l2_classroom_d8_lunch: function () {
        const st = baseState(2, 'classroom', 780, 1, {
          stage: 'lunch_time',
          holding: { backpack: false, lunch: true, paper: false, crayons: false, artwork: false, ball: false },
          cubbyHasBackpack: true,
          shelfHasLunch: false,
          wallHasArtwork: true
        }, { animState: 'eat' });
        G.StageRenderer.render(ctx, G.Content.Level2, st, t);
      },
      l2_playground_afternoon: function () {
        const st = baseState(2, 'playground', 310, 1, {
          stage: 'playground',
          holding: { backpack: false, lunch: false, paper: false, crayons: false, artwork: false, ball: false },
          cubbyHasBackpack: true,
          shelfHasLunch: true,
          wallHasArtwork: true,
          lunchEaten: true
        });
        G.StageRenderer.render(ctx, G.Content.Level2, st, t);
      },
      l2_playground_sunset: function () {
        const st = baseState(2, 'playground', 560, -1, {
          stage: 'pack_up',
          holding: { backpack: false, lunch: false, paper: false, crayons: false, artwork: false, ball: false },
          cubbyHasBackpack: true,
          shelfHasLunch: true,
          wallHasArtwork: true,
          lunchEaten: true,
          playedToy: true,
          helpedFriend: true,
          teacherInD8: false,
          teacherOnPlayground: true,
          teacherPlaygroundX: 215
        });
        G.StageRenderer.render(ctx, G.Content.Level2, st, t);
      },
      l2_dropoff_sunset: function () {
        const st = baseState(2, 'dropoff', 465, -1, {
          stage: 'pack_up',
          holding: { backpack: true, lunch: true, paper: false, crayons: false, artwork: true, ball: false },
          dropoffCarVisible: true
        });
        G.StageRenderer.render(ctx, G.Content.Level2, st, t);
      },
      gallery_characters: renderCharacterGallery,
      gallery_lydia_poses: renderLydiaPosesGallery,
      gallery_props: renderPropsGallery
    };

    (SCENES[shot] || SCENES.l1_bedroom)();
    document.title = 'DONE:' + shot;
  })();
  </script>
</body>
</html>
"""


def find_headless_browser():
    candidates = sorted(
        glob.glob(os.path.expanduser("~/.cache/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell")),
        reverse=True,
    )
    for path in candidates:
        if os.path.isfile(path) and os.access(path, os.X_OK):
            return path
    for name in ("chromium", "chromium-browser", "google-chrome"):
        found = shutil.which(name)
        if found:
            return found
    return None


class HarnessHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=REPO_ROOT, **kwargs)

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/__shot_harness__.html":
            data = SHOT_HARNESS_HTML.encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return
        super().do_GET()

    def log_message(self, format, *args):
        pass


def capture(browser, url, out_path, width, height, profile_dir):
    env = os.environ.copy()
    env["HOME"] = "/tmp"
    env["XDG_CONFIG_HOME"] = "/tmp"
    env["XDG_CACHE_HOME"] = "/tmp"
    cmd = [
        browser,
        "--no-sandbox",
        "--disable-gpu",
        "--disable-dev-shm-usage",
        "--disable-crash-reporter",
        f"--user-data-dir={profile_dir}",
        "--hide-scrollbars",
        f"--window-size={width},{height}",
        "--virtual-time-budget=1200",
        f"--screenshot={out_path}",
        url,
    ]
    res = subprocess.run(cmd, env=env, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=30)
    if res.returncode != 0 or not os.path.isfile(out_path):
        raise RuntimeError(f"Failed capturing {url}: rc={res.returncode} stderr={res.stderr.decode('utf-8', 'replace')[:400]}")


def main():
    parser = argparse.ArgumentParser(description="Capture scene, character, prop, and UI screenshots.")
    parser.add_argument("--out", required=True, help="Output directory for PNG screenshots")
    parser.add_argument("--only", nargs="*", help="Optional subset of shot names to capture")
    args = parser.parse_args()

    browser = find_headless_browser()
    if not browser:
        print("ERROR: No headless Chromium / chrome-headless-shell found.", file=sys.stderr)
        sys.exit(1)

    os.makedirs(args.out, exist_ok=True)
    server = socketserver.TCPServer(("127.0.0.1", 0), HarnessHandler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()

    canvas_shots = [
        "l1_bedroom",
        "l1_kitchen",
        "l1_garage",
        "l2_dropoff_morning",
        "l2_courtyard",
        "l2_corridor_west",
        "l2_corridor_east",
        "l2_classroom_d7",
        "l2_classroom_d8_art",
        "l2_classroom_d8_lunch",
        "l2_playground_afternoon",
        "l2_playground_sunset",
        "l2_dropoff_sunset",
        "gallery_characters",
        "gallery_lydia_poses",
        "gallery_props",
    ]
    ui_shots = ["ui_start"]
    selected = set(args.only) if args.only else set(canvas_shots + ui_shots)

    try:
        with tempfile.TemporaryDirectory(prefix="lydia-shot-") as profile_dir:
            for name in canvas_shots:
                if name not in selected:
                    continue
                out_path = os.path.join(args.out, f"{name}.png")
                url = f"http://127.0.0.1:{port}/__shot_harness__.html?shot={name}"
                capture(browser, url, out_path, 1280, 720, profile_dir)
                print(f"[OK] {name}.png")

            if "ui_start" in selected:
                out_path = os.path.join(args.out, "ui_start.png")
                url = f"http://127.0.0.1:{port}/index.html"
                capture(browser, url, out_path, 1280, 860, profile_dir)
                print("[OK] ui_start.png")
    finally:
        server.shutdown()
        server.server_close()


if __name__ == "__main__":
    main()
