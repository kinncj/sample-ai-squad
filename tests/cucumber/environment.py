import subprocess
import time
import os
from playwright.sync_api import sync_playwright

BASE_URL = "http://localhost:4173/sample-ai-squad/"
APP_DIR = os.path.join(os.path.dirname(__file__), "../../app")


def _wait_for_server(url: str, retries: int = 30, delay: float = 1.0) -> bool:
    import urllib.request
    for _ in range(retries):
        try:
            urllib.request.urlopen(url, timeout=2)
            return True
        except Exception:
            time.sleep(delay)
    return False


def before_all(context):
    context.BASE_URL = BASE_URL
    context._server = None

    if not _wait_for_server(BASE_URL, retries=3, delay=0.5):
        context._server = subprocess.Popen(
            ["npm", "run", "preview"],
            cwd=os.path.abspath(APP_DIR),
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        if not _wait_for_server(BASE_URL, retries=30, delay=1.0):
            raise RuntimeError(f"Vite preview server did not start at {BASE_URL}. Run 'npm run build' first.")

    context._playwright = sync_playwright().start()
    context.browser = context._playwright.chromium.launch()


def before_scenario(context, scenario):
    context.page = context.browser.new_page()
    context.page.goto(context.BASE_URL)
    context.page.evaluate("localStorage.clear()")
    context.page.reload()
    context.page.wait_for_load_state("networkidle")


def after_scenario(context, scenario):
    context.page.close()


def after_all(context):
    context.browser.close()
    context._playwright.stop()
    if context._server is not None:
        context._server.terminate()
        context._server.wait()
