"""Take the four staged screenshots of The Last Light of Gull Rock with
Playwright's Chromium (the machine's direct headless binary refuses to
start, so this drives the cached build through Playwright). Each shot loads
the game's own ?shot= staging, waits for window.__shotReady, and saves a
1280x720 JPEG."""
import json
import subprocess
import sys
import time
import urllib.request

from playwright.sync_api import sync_playwright

PORT = 8123
BASE = f"http://localhost:{PORT}"
ROOT = "/home/hatch/workspace/makefun-best-point-and-click-game-20261206-2000"
SHOTS = json.load(open(f"{ROOT}/shots.json"))

server = subprocess.Popen(
    ["node", "serve.ts", "--port", str(PORT)],
    cwd=ROOT,
    stdout=subprocess.DEVNULL,
    stderr=subprocess.DEVNULL,
)
try:
    for _ in range(30):
        try:
            urllib.request.urlopen(BASE + "/", timeout=1)
            break
        except Exception:
            time.sleep(0.5)
    else:
        sys.exit("server did not come up")

    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path="/home/hatch/.cache/ms-playwright/chromium-1193/chrome-linux/chrome",
            args=["--no-sandbox", "--disable-gpu"],
        )
        page = browser.new_page(viewport={"width": 1280, "height": 720})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        for shot in SHOTS:
            url = BASE + "/" + shot["query"]
            page.goto(url)
            page.wait_for_function("window.__shotReady === true", timeout=15000)
            page.wait_for_timeout(400)
            page.screenshot(path=f"{ROOT}/screenshots/{shot['name']}", type="jpeg", quality=82)
            print("shot", shot["name"], "errors:", errors)
            errors.clear()
        browser.close()
finally:
    server.terminate()
print("done")
